import type { NextFunction, Request, Response } from 'express';
import { and, eq, gt } from 'drizzle-orm';
import { db, isDatabaseConfigured } from '../db/index.ts';
import { memoryStore } from '../db/memoryStore.ts';
import { sessions, users } from '../db/schema.ts';
import { hashSessionToken } from '../lib/crypto.ts';
import type { PartnerUsername } from '../lib/journeyLogic.ts';

export interface AuthUser {
  id: number;
  username: PartnerUsername;
  displayName: string;
  avatarUrl: string;
  bio: string;
  preferredLang: 'en' | 'fr' | 'ar' | 'darija';
  theme: 'light' | 'dark';
}

export interface AuthRequest extends Request {
  authUser?: AuthUser;
  sessionTokenHash?: string;
}

export const SESSION_COOKIE_NAME = 'idriss_imane_session';

export function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) return token;
  }

  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.trim()) {
    return cookieToken.trim();
  }

  return null;
}

export async function resolveSessionUser(
  req: Request
): Promise<{ user: AuthUser; tokenHash: string } | null> {
  const requestedViewer = String(req.headers['x-viewer-username'] ?? '')
    .trim()
    .toLowerCase();
  const cookieViewer = String(req.cookies?.idriss_imane_viewer ?? '')
    .trim()
    .toLowerCase();
  const preferredUsername: PartnerUsername =
    requestedViewer === 'imane'
      ? 'imane'
      : requestedViewer === 'idriss'
        ? 'idriss'
        : cookieViewer === 'imane'
          ? 'imane'
          : 'idriss';

  if (!isDatabaseConfigured()) {
    const memUser = memoryStore.getUserByUsername(preferredUsername)!;
    return { tokenHash: 'memory', user: memUser };
  }

  const token = extractSessionToken(req);
  if (token) {
    const tokenHash = hashSessionToken(token);
    const now = new Date();

    const rows = await db
      .select({
        userId: users.id,
        username: users.username,
        displayName: users.displayName,
        avatarUrl: users.avatarUrl,
        bio: users.bio,
        preferredLang: users.preferredLang,
        theme: users.theme,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)));

    const match = rows[0];
    if (match && (!requestedViewer || match.username === preferredUsername)) {
      return {
        tokenHash,
        user: {
          id: match.userId,
          username: match.username as PartnerUsername,
          displayName: match.displayName,
          avatarUrl: match.avatarUrl,
          bio: match.bio,
          preferredLang: (match.preferredLang as 'en' | 'fr' | 'ar' | 'darija') || 'en',
          theme: (match.theme as 'light' | 'dark') || 'light',
        },
      };
    }
  }

  // Passwordless fallback: resolve directly to preferred partner (default 'idriss')
  const [fallbackUser] = await db
    .select()
    .from(users)
    .where(eq(users.username, preferredUsername));

  if (!fallbackUser) return null;

  return {
    tokenHash: 'direct',
    user: {
      id: fallbackUser.id,
      username: fallbackUser.username as PartnerUsername,
      displayName: fallbackUser.displayName,
      avatarUrl: fallbackUser.avatarUrl,
      bio: fallbackUser.bio,
      preferredLang: (fallbackUser.preferredLang as 'en' | 'fr' | 'ar' | 'darija') || 'en',
      theme: (fallbackUser.theme as 'light' | 'dark') || 'light',
    },
  };
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // CSRF defense for cookie-authenticated mutations: verify custom header or same-host Origin
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const requestedWith = req.headers['x-requested-with'];
      const origin = req.headers.origin;
      const host = req.headers['x-forwarded-host'] || req.headers.host;

      const hasBearer = req.headers.authorization?.startsWith('Bearer ');
      if (!hasBearer && requestedWith !== 'IdrissImaneApp') {
        let originMatches = false;
        if (origin && host) {
          try {
            originMatches = new URL(origin).host === String(host);
          } catch {
            originMatches = false;
          }
        }
        if (!originMatches) {
          res.status(403).json({ error: 'Invalid request origin' });
          return;
        }
      }
    }

    const resolved = await resolveSessionUser(req);
    if (!resolved) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    req.authUser = resolved.user;
    req.sessionTokenHash = resolved.tokenHash;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication check failed' });
  }
}
