import express from 'express';
import { eq } from 'drizzle-orm';
import { db, isDatabaseConfigured } from './index.ts';
import { coupleSettings } from './schema.ts';
import { i2Store } from './i2Store.ts';
import { memoryStore } from './memoryStore.ts';
import { verifyPassword } from '../lib/crypto.ts';
import { computeCycleInsights, filterCycleForPartner } from '../lib/cycleEngine.ts';
import { matchesMultilingualQuery } from '../lib/darijaSearch.ts';
import {
  applyValidatedMove,
  createInitialGameState,
  sanitizeGameForViewer,
} from '../lib/gameEngine.ts';
import { computeAuthorizedDistance } from '../lib/geo.ts';
import type {
  AvailabilityId,
  CallSignalEvent,
  ConsentSettings,
  GameType,
  JournalCategory,
  MoodOptionId,
  PartnerWidget,
  SupportNeedId,
  WeatherMoodId,
  WrappedReport,
} from '../lib/i2Types.ts';
import { SWIPE_DECKS } from '../data/moroccoAndGames.ts';
import type { PartnerUsername } from '../lib/journeyLogic.ts';
import {
  filterJournalsForViewer,
  filterPartnerLocationForViewer,
  filterVaultForViewer,
  filterWishlistForViewer,
} from '../lib/privacyGuard.ts';
import { chapterEventBus } from '../services/chapterTransitionService.ts';

let dbHydrated = false;

async function ensureI2Hydrated(): Promise<void> {
  if (dbHydrated || !isDatabaseConfigured()) return;
  dbHydrated = true;
  try {
    const [row] = await db
      .select()
      .from(coupleSettings)
      .where(eq(coupleSettings.key, 'i2_universe_state'));
    if (row?.value) {
      i2Store.hydrateFromSnapshot(row.value);
    }
  } catch (err) {
    console.warn('Could not hydrate I² state from DB:', err);
  }
}

async function persistI2Snapshot(): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const now = new Date();
    const snapshot = i2Store.serializeSnapshot();
    await db
      .insert(coupleSettings)
      .values({ key: 'i2_universe_state', value: snapshot, updatedAt: now })
      .onConflictDoUpdate({
        target: coupleSettings.key,
        set: { value: snapshot, updatedAt: now },
      });
  } catch (err) {
    console.warn('Could not persist I² snapshot to DB:', err);
  }
}

function resolveViewer(req: express.Request): PartnerUsername {
  const authUser = (req as { authUser?: { username?: string } }).authUser;
  if (authUser?.username === 'imane' || authUser?.username === 'idriss') {
    return authUser.username;
  }
  const hdr = String(req.headers['x-viewer-username'] ?? '').trim().toLowerCase();
  if (hdr === 'imane') return 'imane';
  if (hdr === 'idriss') return 'idriss';
  const cookieVal = String(req.cookies?.idriss_imane_viewer ?? '').trim().toLowerCase();
  if (cookieVal === 'imane') return 'imane';
  return 'idriss';
}

function getPartnerUsername(viewer: PartnerUsername): PartnerUsername {
  return viewer === 'idriss' ? 'imane' : 'idriss';
}

function emitLiveUpdate(type: string, actorUsername: PartnerUsername, extra: Record<string, unknown> = {}) {
  chapterEventBus.emit('couple_event', {
    type,
    actorUsername,
    timestamp: new Date().toISOString(),
    ...extra,
  });
}

function sanitizeMediaUri(raw: unknown, allowAudio = false): string {
  const val = typeof raw === 'string' ? raw.trim() : '';
  if (!val || val.length > 5_000_000) return '';
  if (val.startsWith('/src/assets/images/')) return val;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val)) return val;
  if (allowAudio && /^data:audio\/(webm|ogg|mp4|mpeg|wav)(;codecs=[^;]+)?;base64,[A-Za-z0-9+/=]+$/.test(val)) {
    return val;
  }
  return '';
}

export function createI2ApiRouter(): express.Router {
  const router = express.Router();

  router.use(async (_req, _res, next) => {
    await ensureI2Hydrated();
    next();
  });

  // ==================== WORKSPACE & COUNTDOWNS ====================

  router.get('/workspace', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const { perUserVaultPinHash, ...safeWorkspace } = i2Store.workspace;
    res.json({
      viewer,
      partner,
      workspace: {
        ...safeWorkspace,
        hasVaultPin: Boolean(perUserVaultPinHash[viewer]),
      },
      myConsent: i2Store.consent[viewer],
    });
  });

  router.patch('/workspace', async (req, res) => {
    const viewer = resolveViewer(req);
    const body = req.body ?? {};
    const ws = i2Store.workspace;

    if (typeof body.coupleNickname === 'string' && body.coupleNickname.trim()) {
      ws.coupleNickname = body.coupleNickname.trim().slice(0, 60);
    }
    for (const dateKey of [
      'relationshipStartDate',
      'firstMeetingDate',
      'nextMeetingDate',
      'anniversaryDate',
    ] as const) {
      if (dateKey in body) {
        const val = body[dateKey];
        ws[dateKey] = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}/.test(val) ? val.slice(0, 16) : null;
      }
    }
    if (typeof body.sharedTimezone === 'string' && body.sharedTimezone.trim()) {
      ws.sharedTimezone = body.sharedTimezone.trim().slice(0, 60);
    }
    if (['simple', 'standard', 'universe'].includes(body.experienceMode)) {
      ws.perUserMode[viewer] = body.experienceMode;
    }
    if (['together', 'long_distance'].includes(body.connectionMode)) {
      ws.perUserConnectionMode[viewer] = body.connectionMode;
    }
    if (
      [
        'romantic_cream',
        'burgundy',
        'midnight',
        'soft_lavender',
        'ocean_blue',
        'forest_green',
        'ramadan',
      ].includes(body.themePreset)
    ) {
      ws.perUserThemePreset[viewer] = body.themePreset;
    }
    if (typeof body.timezone === 'string' && body.timezone.trim()) {
      ws.perUserTimezone[viewer] = body.timezone.trim().slice(0, 60);
    }
    if (['en', 'fr', 'ar', 'darija'].includes(body.language)) {
      ws.perUserLanguage[viewer] = body.language;
    }
    if (typeof body.onboardingCompleted === 'boolean') {
      ws.onboardingCompleted[viewer] = body.onboardingCompleted;
    }
    if (Array.isArray(body.hiddenModules)) {
      ws.hiddenModules[viewer] = body.hiddenModules
        .map((m: unknown) => String(m).slice(0, 40))
        .slice(0, 20);
    }

    await persistI2Snapshot();
    const { perUserVaultPinHash, ...safeWorkspace } = ws;
    res.json({
      workspace: {
        ...safeWorkspace,
        hasVaultPin: Boolean(perUserVaultPinHash[viewer]),
      },
    });
  });

  router.post('/countdowns', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 80);
    const targetIso = String(req.body?.targetIso ?? '').trim();
    if (!title || !targetIso || Number.isNaN(Date.parse(targetIso))) {
      res.status(400).json({ error: 'Valid countdown title and date are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      title,
      targetIso,
      category: (['meeting', 'anniversary', 'birthday', 'holiday', 'trip', 'custom'].includes(
        req.body?.category
      )
        ? req.body.category
        : 'custom') as WorkspaceConfigCountdownCategory,
      emoji: String(req.body?.emoji ?? '✨').slice(0, 8),
      accent: String(req.body?.accent ?? '#7A1C3D').slice(0, 20),
      createdBy: viewer,
    };
    i2Store.workspace.countdowns.push(created);
    await persistI2Snapshot();
    res.status(201).json({ countdown: created, countdowns: i2Store.workspace.countdowns });
  });

  router.delete('/countdowns/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.workspace.countdowns = i2Store.workspace.countdowns.filter((c) => c.id !== id);
    await persistI2Snapshot();
    res.json({ countdowns: i2Store.workspace.countdowns });
  });

  // ==================== CONSENT, ACCESS AUDIT, EXPORT, DELETE ====================

  router.get('/consent', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    res.json({
      myConsent: i2Store.consent[viewer],
      partnerConsentSummary: {
        gps_distance: i2Store.consent[partner].gps_distance,
        gps_map: i2Store.consent[partner].gps_map,
        gps_precision: i2Store.consent[partner].gps_precision,
        mood_visibility: i2Store.consent[partner].mood_visibility,
        availability_visibility: i2Store.consent[partner].availability_visibility,
        read_receipts: i2Store.consent[partner].read_receipts,
        emergency_card_visible: i2Store.consent[partner].emergency_card_visible,
      },
      accessLogs: i2Store.accessLogs.filter(
        (l) => l.targetUsername === viewer || l.actorUsername === viewer
      ).slice(0, 60),
    });
  });

  router.patch('/consent', async (req, res) => {
    const viewer = resolveViewer(req);
    const current = i2Store.consent[viewer];
    const body = req.body ?? {};
    const changedKeys: string[] = [];

    const boolKeys: Array<keyof ConsentSettings> = [
      'gps_distance',
      'gps_map',
      'mood_visibility',
      'availability_visibility',
      'read_receipts',
      'cycle_next_period',
      'cycle_phase',
      'cycle_wellness',
      'cycle_symptoms',
      'cycle_support',
      'ai_assistant',
      'emergency_card_visible',
      'notifications_sensitive_preview',
    ];

    for (const key of boolKeys) {
      if (typeof body[key] === 'boolean' && body[key] !== current[key]) {
        (current as unknown as Record<string, unknown>)[key] = body[key];
        changedKeys.push(`${key}=${String(body[key])}`);
      }
    }
    if (body.gps_precision === 'approximate' || body.gps_precision === 'precise') {
      if (body.gps_precision !== current.gps_precision) {
        current.gps_precision = body.gps_precision;
        changedKeys.push(`gps_precision=${body.gps_precision}`);
      }
    }
    if ('gps_expires_at' in body) {
      current.gps_expires_at =
        typeof body.gps_expires_at === 'string' ? body.gps_expires_at : null;
      changedKeys.push('gps_expires_at_updated');
    }

    current.consentVersion += 1;
    current.updatedAt = new Date().toISOString();

    if (changedKeys.length > 0) {
      i2Store.recordSensitiveAccess(
        viewer,
        viewer,
        'consent_change',
        'Updated privacy & consent settings',
        changedKeys.join(', ')
      );
      emitLiveUpdate('consent_updated', viewer);
      await persistI2Snapshot();
    }

    res.json({ myConsent: current });
  });

  router.get('/export', (req, res) => {
    const viewer = resolveViewer(req);
    i2Store.recordSensitiveAccess(
      viewer,
      viewer,
      'data_export',
      'Exported personal workspace bundle',
      `Exported owned data for ${viewer}`
    );
    res.json({
      exportedAt: new Date().toISOString(),
      owner: viewer,
      consent: i2Store.consent[viewer],
      presence: i2Store.presence[viewer],
      checkIns: i2Store.checkIns.filter((c) => c.username === viewer),
      journals: i2Store.journals.filter((j) => j.authorUsername === viewer),
      vaultDocs: i2Store.vaultDocs.filter((v) => v.ownerUsername === viewer),
      cycle:
        viewer === 'imane'
          ? { periods: i2Store.cyclePeriods, wellness: i2Store.cycleWellness }
          : undefined,
      chatMessages: i2Store.chatMessages.filter((m) => m.senderUsername === viewer),
      calendarEvents: i2Store.calendarEvents.filter((e) => e.ownerUsername === viewer),
      wishlist: i2Store.wishlist.filter((w) => w.ownerUsername === viewer),
    });
  });

  router.post('/delete-category', async (req, res) => {
    const viewer = resolveViewer(req);
    const category = String(req.body?.category ?? '');
    if (category === 'location') {
      i2Store.locations[viewer] = null;
      i2Store.checkIns = i2Store.checkIns.filter((c) => c.username !== viewer);
    } else if (category === 'journals') {
      i2Store.journals = i2Store.journals.filter((j) => j.authorUsername !== viewer);
    } else if (category === 'cycle') {
      if (viewer !== 'imane') {
        res.status(403).json({ error: 'Only Imane can delete cycle records.' });
        return;
      }
      i2Store.cyclePeriods = [];
      i2Store.cycleWellness = [];
      i2Store.recordSensitiveAccess(
        'imane',
        'imane',
        'cycle_delete',
        'Permanently deleted all cycle records',
        'User requested full cycle data wipe'
      );
    } else if (category === 'vault') {
      i2Store.vaultDocs = i2Store.vaultDocs.filter((v) => v.ownerUsername !== viewer);
    } else {
      res.status(400).json({ error: 'Unsupported delete category.' });
      return;
    }
    await persistI2Snapshot();
    res.json({ ok: true, deletedCategory: category });
  });

  // ==================== LIVE PARTNER WIDGETS ====================

  router.get('/widgets', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    res.json({
      incomingWidget: i2Store.widgets[viewer], // sent by partner to viewer
      outgoingWidget: i2Store.widgets[partner], // sent by viewer to partner
    });
  });

  router.put('/widgets', async (req, res) => {
    const viewer = resolveViewer(req);
    const recipient = getPartnerUsername(viewer);
    const targetWidget = i2Store.widgets[recipient];
    const body = req.body ?? {};
    const now = new Date().toISOString();

    const title = typeof body.title === 'string' && body.title.trim()
      ? body.title.trim().slice(0, 60)
      : targetWidget.title;
    const widgetType: PartnerWidget['widgetType'] = [
      'love_message',
      'drawing',
      'photo_note',
      'countdown',
      'mood',
      'pet_note',
      'secret_scratch',
      'shared_sky',
      'heart_jar',
      'interactive_plant',
      'voice_widget',
      'sticky_note',
      'custom',
    ].includes(body.widgetType)
      ? body.widgetType
      : 'custom';
    const background =
      typeof body.background === 'string' && body.background.trim()
        ? body.background.trim().slice(0, 140)
        : targetWidget.background;

    const elements = Array.isArray(body.elements)
      ? body.elements.slice(0, 16).map((el: Record<string, unknown>, idx: number) => ({
          id: String(el.id || `el_${Date.now()}_${idx}`),
          kind: (['text', 'sticker', 'photo', 'countdown', 'mood_badge'].includes(String(el.kind))
            ? el.kind
            : 'text') as PartnerWidget['elements'][number]['kind'],
          content:
            el.kind === 'photo'
              ? sanitizeMediaUri(el.content)
              : String(el.content ?? '').slice(0, 280),
          x: Math.max(5, Math.min(95, Number(el.x ?? 50))),
          y: Math.max(5, Math.min(95, Number(el.y ?? 50))),
          scale: Math.max(0.5, Math.min(2.5, Number(el.scale ?? 1))),
          rotation: Math.max(-45, Math.min(45, Number(el.rotation ?? 0))),
          color: typeof el.color === 'string' ? el.color.slice(0, 24) : '#FFFFFF',
          fontStyle: (['serif', 'sans', 'mono'].includes(String(el.fontStyle))
            ? el.fontStyle
            : 'serif') as 'serif' | 'sans' | 'mono',
        }))
      : targetWidget.elements;

    const strokes = Array.isArray(body.strokes)
      ? body.strokes.slice(0, 2500).map((s: Record<string, unknown>) => ({
          x: Math.max(0, Math.min(1, Number(s.x ?? 0))),
          y: Math.max(0, Math.min(1, Number(s.y ?? 0))),
          color: String(s.color ?? '#FFFFFF').slice(0, 20),
          size: Math.max(1, Math.min(24, Number(s.size ?? 3))),
          isNewStroke: Boolean(s.isNewStroke),
          t: Number(s.t ?? 0),
        }))
      : targetWidget.strokes;

    if (typeof body.secretHiddenText === 'string') {
      targetWidget.secretHiddenText = body.secretHiddenText.trim().slice(0, 220);
    }
    if (body.voiceAudioUrl !== undefined) {
      targetWidget.voiceAudioUrl = sanitizeMediaUri(body.voiceAudioUrl, true) || undefined;
    }
    if (body.voiceDurationSec !== undefined) {
      targetWidget.voiceDurationSec = Math.max(1, Math.min(120, Number(body.voiceDurationSec) || 1));
    }
    if (typeof body.scheduledAt === 'string' || body.scheduledAt === null) {
      targetWidget.scheduledAt = body.scheduledAt ? String(body.scheduledAt).slice(0, 32) : null;
    }
    if (typeof body.rotationEnabled === 'boolean') {
      targetWidget.rotationEnabled = body.rotationEnabled;
    }

    const nextRevision = targetWidget.revision + 1;
    targetWidget.title = title;
    targetWidget.widgetType = widgetType;
    targetWidget.background = background;
    targetWidget.elements = elements;
    targetWidget.strokes = strokes;
    targetWidget.revision = nextRevision;
    targetWidget.updatedAt = now;
    targetWidget.revisions.unshift({
      revision: nextRevision,
      title,
      widgetType,
      background,
      elements,
      strokes,
      updatedBy: viewer,
      updatedAt: now,
    });
    if (targetWidget.revisions.length > 15) {
      targetWidget.revisions = targetWidget.revisions.slice(0, 15);
    }

    i2Store.recordEvent('widget_updated', viewer, {
      widgetType,
      revision: nextRevision,
      hasDrawing: strokes.length > 0,
    });
    emitLiveUpdate('widget_updated', viewer, { recipient, revision: nextRevision });
    await persistI2Snapshot();
    res.json({ outgoingWidget: targetWidget });
  });

  router.post('/widgets/plant/water', async (req, res) => {
    const viewer = resolveViewer(req);
    const incoming = i2Store.widgets[viewer];
    incoming.plantGrowth = Math.min(100, (incoming.plantGrowth ?? 15) + 10);
    emitLiveUpdate('widget_updated', viewer, { kind: 'interactive_plant' });
    await persistI2Snapshot();
    res.json({ incomingWidget: incoming });
  });

  router.post('/widgets/heart-jar/tap', async (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const target = req.body?.target === 'outgoing' ? i2Store.widgets[partner] : i2Store.widgets[viewer];
    target.heartJarCount = (target.heartJarCount ?? 0) + 1;
    i2Store.awardAffectionXp(viewer, 1);
    emitLiveUpdate('widget_reaction', viewer, { kind: 'heart_jar' });
    await persistI2Snapshot();
    res.json({ widget: target });
  });

  router.post('/widgets/restore', async (req, res) => {
    const viewer = resolveViewer(req);
    const recipient = getPartnerUsername(viewer);
    const targetWidget = i2Store.widgets[recipient];
    const revNum = Number(req.body?.revision);
    const match = targetWidget.revisions.find((r) => r.revision === revNum);
    if (!match) {
      res.status(404).json({ error: 'Widget revision not found.' });
      return;
    }
    const now = new Date().toISOString();
    targetWidget.title = match.title;
    targetWidget.widgetType = match.widgetType;
    targetWidget.background = match.background;
    targetWidget.elements = match.elements;
    targetWidget.strokes = match.strokes;
    targetWidget.revision += 1;
    targetWidget.updatedAt = now;
    emitLiveUpdate('widget_updated', viewer, { recipient, revision: targetWidget.revision });
    await persistI2Snapshot();
    res.json({ outgoingWidget: targetWidget });
  });

  router.patch('/widgets/recipient', async (req, res) => {
    const viewer = resolveViewer(req);
    const incoming = i2Store.widgets[viewer];
    if (typeof req.body?.acceptedByRecipient === 'boolean') {
      incoming.acceptedByRecipient = req.body.acceptedByRecipient;
    }
    if (typeof req.body?.mutedByRecipient === 'boolean') {
      incoming.mutedByRecipient = req.body.mutedByRecipient;
    }
    await persistI2Snapshot();
    res.json({ incomingWidget: incoming });
  });

  router.post('/widgets/react', async (req, res) => {
    const viewer = resolveViewer(req);
    const incoming = i2Store.widgets[viewer];
    const emoji = String(req.body?.emoji ?? '❤️').slice(0, 12);
    incoming.reactions.unshift({ username: viewer, emoji, createdAt: new Date().toISOString() });
    incoming.reactions = incoming.reactions.slice(0, 30);
    emitLiveUpdate('widget_reaction', viewer, { emoji });
    await persistI2Snapshot();
    res.json({ incomingWidget: incoming });
  });

  router.post('/widgets/reply', async (req, res) => {
    const viewer = resolveViewer(req);
    const incoming = i2Store.widgets[viewer];
    const text = String(req.body?.text ?? '').trim().slice(0, 280);
    if (!text) {
      res.status(400).json({ error: 'Reply text is required.' });
      return;
    }
    const now = new Date().toISOString();
    incoming.replies.push({ id: i2Store.allocateId(), username: viewer, text, createdAt: now });
    // Mirror reply neatly into private chat as well
    i2Store.chatMessages.push({
      id: i2Store.allocateId(),
      senderUsername: viewer,
      kind: 'text',
      body: `[Widget Reply] ${text}`,
      reactions: [],
      pinned: false,
      bookmarkedBy: [],
      deletedForUsers: [],
      deletedForEveryone: false,
      deliveredAt: now,
      createdAt: now,
    });
    emitLiveUpdate('chat_message', viewer);
    await persistI2Snapshot();
    res.json({ incomingWidget: incoming });
  });

  // ==================== PRIVATE CHAT, SEARCH, VOICE NOTES, STICKERS ====================

  router.get('/chat', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const q = String(req.query.q ?? '').trim();
    const nowIso = new Date().toISOString();

    const visible = i2Store.chatMessages
      .filter((m) => !m.deletedForUsers.includes(viewer))
      .filter((m) => {
        if (m.scheduledFor && m.scheduledFor > nowIso && m.senderUsername !== viewer) {
          return false;
        }
        return true;
      })
      .filter((m) => (!q ? true : matchesMultilingualQuery(m.body, q)));

    const partnerReceiptAllowed = i2Store.consent[partner].read_receipts;
    const sanitized = visible.map((m) => ({
      ...m,
      body: m.deletedForEveryone ? 'This message was unsent.' : m.body,
      readByRecipientAt:
        m.senderUsername === viewer && !partnerReceiptAllowed ? null : m.readByRecipientAt,
    }));

    const typing = i2Store.typingState[partner];
    const isPartnerTyping =
      typing.isTyping && Date.now() - Date.parse(typing.updatedAt) < 6000;

    res.json({
      messages: sanitized,
      partnerTyping: isPartnerTyping,
      partnerReadReceiptsEnabled: partnerReceiptAllowed,
    });
  });

  router.post('/chat', async (req, res) => {
    const viewer = resolveViewer(req);
    const body = req.body ?? {};
    const clientMessageId = typeof body.clientMessageId === 'string' ? body.clientMessageId.slice(0, 80) : undefined;

    if (clientMessageId) {
      const existing = i2Store.chatMessages.find((m) => m.clientMessageId === clientMessageId);
      if (existing) {
        res.json({ message: existing, deduplicated: true });
        return;
      }
    }

    const kind = [
      'text',
      'voice',
      'image',
      'sticker',
      'drawing',
      'poll',
      'affection',
      'checkin',
    ].includes(body.kind)
      ? body.kind
      : 'text';

    const textBody = String(body.body ?? '').trim().slice(0, 3000);
    const mediaUrl = sanitizeMediaUri(body.mediaUrl, kind === 'voice');

    if (kind === 'text' && !textBody) {
      res.status(400).json({ error: 'Message text cannot be empty.' });
      return;
    }
    if (kind === 'voice' && !mediaUrl) {
      res.status(400).json({ error: 'Valid voice note audio is required.' });
      return;
    }

    const now = new Date().toISOString();
    const created = {
      id: i2Store.allocateId(),
      clientMessageId,
      senderUsername: viewer,
      kind,
      body: textBody || (kind === 'voice' ? 'Voice Note' : kind === 'drawing' ? 'Drawing' : ''),
      mediaUrl: mediaUrl || undefined,
      durationSec: typeof body.durationSec === 'number' ? Math.max(1, Math.min(300, Math.round(body.durationSec))) : undefined,
      strokes: Array.isArray(body.strokes) ? body.strokes.slice(0, 2000) : undefined,
      poll:
        kind === 'poll' && body.poll?.question && Array.isArray(body.poll?.options)
          ? {
              question: String(body.poll.question).slice(0, 160),
              options: body.poll.options.slice(0, 6).map((opt: { id?: string; label?: string }, i: number) => ({
                id: String(opt.id || `opt_${i}`),
                label: String(opt.label || `Option ${i + 1}`).slice(0, 80),
                votes: [] as PartnerUsername[],
              })),
            }
          : undefined,
      replyToId: Number.isInteger(Number(body.replyToId)) ? Number(body.replyToId) : null,
      reactions: [],
      pinned: false,
      bookmarkedBy: [],
      deletedForUsers: [],
      deletedForEveryone: false,
      scheduledFor:
        typeof body.scheduledFor === 'string' && !Number.isNaN(Date.parse(body.scheduledFor))
          ? body.scheduledFor
          : null,
      deliveredAt: now,
      readByRecipientAt: null,
      createdAt: now,
    };

    i2Store.chatMessages.push(created);
    i2Store.typingState[viewer] = { isTyping: false, updatedAt: now };

    i2Store.recordEvent(
      kind === 'voice' ? 'voice_note_sent' : 'message_sent',
      viewer,
      { kind },
      clientMessageId
    );
    emitLiveUpdate('chat_message', viewer, { messageId: created.id, kind });
    await persistI2Snapshot();
    res.status(201).json({ message: created });
  });

  router.post('/chat/typing', (req, res) => {
    const viewer = resolveViewer(req);
    const isTyping = Boolean(req.body?.isTyping);
    i2Store.typingState[viewer] = { isTyping, updatedAt: new Date().toISOString() };
    emitLiveUpdate('chat_typing', viewer, { isTyping });
    res.json({ ok: true });
  });

  router.post('/chat/read', async (req, res) => {
    const viewer = resolveViewer(req);
    const now = new Date().toISOString();
    let changed = false;
    for (const msg of i2Store.chatMessages) {
      if (msg.senderUsername !== viewer && !msg.readByRecipientAt) {
        msg.readByRecipientAt = now;
        changed = true;
      }
    }
    if (changed && i2Store.consent[viewer].read_receipts) {
      emitLiveUpdate('chat_read', viewer);
      await persistI2Snapshot();
    }
    res.json({ ok: true });
  });

  router.patch('/chat/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const msg = i2Store.chatMessages.find((m) => m.id === id);
    if (!msg) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }

    const action = String(req.body?.action ?? '');
    if (action === 'react') {
      const emoji = String(req.body?.emoji ?? '❤️').slice(0, 12);
      const idx = msg.reactions.findIndex((r) => r.username === viewer && r.emoji === emoji);
      if (idx >= 0) msg.reactions.splice(idx, 1);
      else msg.reactions.push({ username: viewer, emoji });
    } else if (action === 'pin') {
      msg.pinned = !msg.pinned;
    } else if (action === 'bookmark') {
      if (msg.bookmarkedBy.includes(viewer)) {
        msg.bookmarkedBy = msg.bookmarkedBy.filter((u) => u !== viewer);
      } else {
        msg.bookmarkedBy.push(viewer);
      }
    } else if (action === 'edit') {
      if (msg.senderUsername !== viewer) {
        res.status(403).json({ error: 'You can only edit your own messages.' });
        return;
      }
      const nextBody = String(req.body?.body ?? '').trim().slice(0, 3000);
      if (!nextBody) {
        res.status(400).json({ error: 'Edited message cannot be empty.' });
        return;
      }
      msg.editHistory = [...(msg.editHistory ?? []), msg.body];
      msg.body = nextBody;
      msg.editedAt = new Date().toISOString();
    } else if (action === 'delete_me') {
      if (!msg.deletedForUsers.includes(viewer)) {
        msg.deletedForUsers.push(viewer);
      }
    } else if (action === 'delete_everyone') {
      if (msg.senderUsername !== viewer) {
        res.status(403).json({ error: 'Only the sender can unsend for everyone.' });
        return;
      }
      msg.deletedForEveryone = true;
      msg.mediaUrl = undefined;
    } else if (action === 'vote' && msg.poll) {
      const optionId = String(req.body?.optionId ?? '');
      for (const opt of msg.poll.options) {
        opt.votes = opt.votes.filter((u) => u !== viewer);
        if (opt.id === optionId) opt.votes.push(viewer);
      }
    }

    emitLiveUpdate('chat_updated', viewer, { messageId: msg.id, action });
    await persistI2Snapshot();
    res.json({ message: msg });
  });

  // ==================== PRESENCE (MOOD, WEATHER, AVAILABILITY) & AFFECTION ====================

  router.get('/presence', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const pConsent = i2Store.consent[partner];
    const rawPartner = i2Store.presence[partner];

    const partnerVisible = {
      username: partner,
      moodShared: pConsent.mood_visibility,
      availabilityShared: pConsent.availability_visibility,
      moods: pConsent.mood_visibility ? rawPartner.moods : [],
      customMood: pConsent.mood_visibility ? rawPartner.customMood : undefined,
      intensity: pConsent.mood_visibility ? rawPartner.intensity : null,
      note: pConsent.mood_visibility ? rawPartner.note : '',
      supportNeed: pConsent.mood_visibility ? rawPartner.supportNeed : null,
      weather: pConsent.mood_visibility ? rawPartner.weather : null,
      availability: pConsent.availability_visibility ? rawPartner.availability : null,
      availabilityNote: pConsent.availability_visibility ? rawPartner.availabilityNote : '',
      updatedAt: rawPartner.updatedAt,
    };

    res.json({
      myPresence: i2Store.presence[viewer],
      partnerPresence: partnerVisible,
      recentAffections: i2Store.affections.slice(0, 12),
    });
  });

  router.put('/presence', async (req, res) => {
    const viewer = resolveViewer(req);
    const current = i2Store.presence[viewer];
    const body = req.body ?? {};
    if (Array.isArray(body.moods)) {
      current.moods = body.moods.slice(0, 4) as MoodOptionId[];
    }
    if (typeof body.customMood === 'string') {
      current.customMood = body.customMood.trim().slice(0, 40) || undefined;
    }
    if (typeof body.intensity === 'number') {
      current.intensity = Math.max(1, Math.min(5, Math.round(body.intensity)));
    }
    if (typeof body.note === 'string') {
      current.note = body.note.trim().slice(0, 200);
    }
    if (typeof body.supportNeed === 'string') {
      current.supportNeed = body.supportNeed.slice(0, 30) as SupportNeedId;
    }
    if (typeof body.weather === 'string') {
      current.weather = body.weather.slice(0, 30) as WeatherMoodId;
    }
    if (typeof body.availability === 'string') {
      current.availability = body.availability.slice(0, 30) as AvailabilityId;
    }
    if (typeof body.availabilityNote === 'string') {
      current.availabilityNote = body.availabilityNote.trim().slice(0, 120);
    }
    current.updatedAt = new Date().toISOString();

    i2Store.recordEvent('mood_updated', viewer, {
      mood: current.moods[0] ?? 'peaceful',
      weather: current.weather,
    });
    emitLiveUpdate('presence_updated', viewer);
    await persistI2Snapshot();
    res.json({ myPresence: current });
  });

  router.post('/affection', async (req, res) => {
    const viewer = resolveViewer(req);
    const recipient = getPartnerUsername(viewer);
    const gestureId = String(req.body?.gestureId ?? 'kiss').slice(0, 30);
    const label = String(req.body?.label ?? 'Kiss').slice(0, 60);
    const emoji = String(req.body?.emoji ?? '😘').slice(0, 12);
    const note = String(req.body?.note ?? '').trim().slice(0, 160);
    const now = new Date().toISOString();

    const event = {
      id: i2Store.allocateId(),
      senderUsername: viewer,
      recipientUsername: recipient,
      gestureId,
      label,
      emoji,
      note,
      createdAt: now,
    };
    i2Store.affections.unshift(event);
    i2Store.affections = i2Store.affections.slice(0, 80);

    const grantedXp = i2Store.awardAffectionXp(viewer, 3);
    i2Store.recordEvent('affection_sent', viewer, { gestureId });
    emitLiveUpdate('affection_received', viewer, { emoji, label, note });
    await persistI2Snapshot();
    res.status(201).json({
      affection: event,
      grantedXp,
      coins: i2Store.workspace.coins,
      xp: i2Store.workspace.xp,
    });
  });

  // ==================== CONSENT-GATED GPS DISTANCE & CHECK-INS ====================

  router.get('/location', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const viewerConsent = i2Store.consent[viewer];
    const partnerConsent = i2Store.consent[partner];
    const viewerLoc = i2Store.locations[viewer];
    const partnerLoc = i2Store.locations[partner];

    const distance = computeAuthorizedDistance(
      viewer,
      i2Store.locations,
      i2Store.consent
    );
    const partnerLocationView = filterPartnerLocationForViewer(partnerLoc, partnerConsent);

    if (partnerLocationView.shared && partnerLoc) {
      i2Store.recordSensitiveAccess(
        viewer,
        partner,
        'gps_view',
        'Viewed authorized partner location/distance',
        `Precision: ${partnerLocationView.precision}`
      );
    }

    res.json({
      myLocation: viewerLoc,
      distance,
      partnerLocation: partnerLocationView,
      checkIns: i2Store.checkIns.slice(0, 15),
    });
  });

  router.put('/location', async (req, res) => {
    const viewer = resolveViewer(req);
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    const accuracyMeters = Number(req.body?.accuracyMeters ?? 50);
    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      res.status(400).json({ error: 'Valid geographic coordinates are required.' });
      return;
    }

    i2Store.locations[viewer] = {
      username: viewer,
      lat,
      lng,
      accuracyMeters: Math.max(5, Math.min(50000, accuracyMeters)),
      batteryPct:
        typeof req.body?.batteryPct === 'number'
          ? Math.max(0, Math.min(100, Math.round(req.body.batteryPct)))
          : null,
      cityLabel: typeof req.body?.cityLabel === 'string' ? req.body.cityLabel.trim().slice(0, 60) : undefined,
      updatedAt: new Date().toISOString(),
    };
    emitLiveUpdate('location_updated', viewer);
    await persistI2Snapshot();
    res.json({ myLocation: i2Store.locations[viewer] });
  });

  router.post('/location/pause', async (req, res) => {
    const viewer = resolveViewer(req);
    i2Store.consent[viewer].gps_distance = false;
    i2Store.consent[viewer].gps_map = false;
    i2Store.consent[viewer].updatedAt = new Date().toISOString();
    i2Store.locations[viewer] = null;
    i2Store.recordSensitiveAccess(
      viewer,
      viewer,
      'consent_change',
      'Paused GPS location sharing immediately',
      'Cleared live location and disabled GPS sharing'
    );
    emitLiveUpdate('location_paused', viewer);
    await persistI2Snapshot();
    res.json({ ok: true, myConsent: i2Store.consent[viewer] });
  });

  router.post('/checkins', async (req, res) => {
    const viewer = resolveViewer(req);
    const status = ['arrived', 'leaving', 'on_my_way', 'safe', 'late', 'home', 'custom'].includes(
      req.body?.status
    )
      ? req.body.status
      : 'safe';
    const label = String(req.body?.label ?? 'Arrived safely').trim().slice(0, 80);
    const note = String(req.body?.note ?? '').trim().slice(0, 200);
    const etaMinutes =
      typeof req.body?.etaMinutes === 'number' ? Math.max(1, Math.min(1440, Math.round(req.body.etaMinutes))) : null;
    const now = new Date().toISOString();

    const created = {
      id: i2Store.allocateId(),
      username: viewer,
      status,
      label,
      etaMinutes,
      note,
      createdAt: now,
    };
    i2Store.checkIns.unshift(created);
    i2Store.checkIns = i2Store.checkIns.slice(0, 60);
    i2Store.recordEvent('checkin_sent', viewer, { status });
    emitLiveUpdate('checkin_sent', viewer, { label, status });
    await persistI2Snapshot();
    res.status(201).json({ checkIn: created });
  });

  // ==================== IMANE'S PRIVATE CYCLE & WELLNESS TRACKER ====================

  router.get('/cycle', (req, res) => {
    const viewer = resolveViewer(req);
    const insights = computeCycleInsights(i2Store.cyclePeriods);

    if (viewer === 'imane') {
      res.json({
        isOwner: true,
        periods: i2Store.cyclePeriods,
        wellness: i2Store.cycleWellness,
        insights,
        imaneConsent: {
          cycle_next_period: i2Store.consent.imane.cycle_next_period,
          cycle_phase: i2Store.consent.imane.cycle_phase,
          cycle_wellness: i2Store.consent.imane.cycle_wellness,
          cycle_symptoms: i2Store.consent.imane.cycle_symptoms,
          cycle_support: i2Store.consent.imane.cycle_support,
        },
        accessLog: i2Store.accessLogs.filter((l) => l.category.startsWith('cycle_')).slice(0, 30),
      });
      return;
    }

    const filtered = filterCycleForPartner(insights, i2Store.cycleWellness, i2Store.consent.imane);
    i2Store.recordSensitiveAccess(
      'idriss',
      'imane',
      'cycle_view',
      'Viewed partner-permitted cycle summary',
      `Allowed fields: nextPeriod=${i2Store.consent.imane.cycle_next_period}, phase=${i2Store.consent.imane.cycle_phase}, wellness=${i2Store.consent.imane.cycle_wellness}`
    );
    res.json({
      isOwner: false,
      partnerSummary: filtered,
    });
  });

  router.post('/cycle/periods', async (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer !== 'imane') {
      res.status(403).json({ error: 'Only Imane can manage her private cycle logs.' });
      return;
    }
    const startDate = String(req.body?.startDate ?? '').trim();
    const endDate = req.body?.endDate ? String(req.body.endDate).trim() : null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate)) {
      res.status(400).json({ error: 'Valid YYYY-MM-DD start date is required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      startDate,
      endDate: endDate && /^\d{4}-\d{2}-\d{2}$/.test(endDate) ? endDate : null,
      flow: (['light', 'medium', 'heavy'].includes(req.body?.flow) ? req.body.flow : 'medium') as
        | 'light'
        | 'medium'
        | 'heavy',
      notes: String(req.body?.notes ?? '').trim().slice(0, 400),
      createdAt: new Date().toISOString(),
    };
    i2Store.cyclePeriods.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ period: created, insights: computeCycleInsights(i2Store.cyclePeriods) });
  });

  router.delete('/cycle/periods/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer !== 'imane') {
      res.status(403).json({ error: 'Only Imane can delete cycle logs.' });
      return;
    }
    const id = Number(req.params.id);
    i2Store.cyclePeriods = i2Store.cyclePeriods.filter((p) => p.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true, insights: computeCycleInsights(i2Store.cyclePeriods) });
  });

  router.post('/cycle/wellness', async (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer !== 'imane') {
      res.status(403).json({ error: 'Only Imane can add cycle wellness entries.' });
      return;
    }
    const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.dateKey ?? ''))
      ? String(req.body.dateKey)
      : new Date().toISOString().slice(0, 10);

    const created = {
      id: i2Store.allocateId(),
      dateKey,
      painLevel: Math.max(0, Math.min(5, Number(req.body?.painLevel ?? 0))),
      energyLevel: Math.max(1, Math.min(5, Number(req.body?.energyLevel ?? 3))),
      sleepHours: Math.max(0, Math.min(18, Number(req.body?.sleepHours ?? 7))),
      waterGlasses: Math.max(0, Math.min(20, Number(req.body?.waterGlasses ?? 6))),
      symptoms: Array.isArray(req.body?.symptoms)
        ? req.body.symptoms.map((s: unknown) => String(s).slice(0, 40)).slice(0, 12)
        : [],
      moodTags: Array.isArray(req.body?.moodTags)
        ? req.body.moodTags.map((s: unknown) => String(s).slice(0, 40)).slice(0, 8)
        : [],
      supportRequest: String(req.body?.supportRequest ?? '').trim().slice(0, 200),
      privateNote: String(req.body?.privateNote ?? '').trim().slice(0, 500),
      createdAt: new Date().toISOString(),
    };
    i2Store.cycleWellness.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ wellness: created });
  });

  router.get('/cycle/export', (req, res) => {
    const viewer = resolveViewer(req);
    if (viewer !== 'imane') {
      res.status(403).json({ error: 'Only Imane can export her private cycle records.' });
      return;
    }
    i2Store.recordSensitiveAccess('imane', 'imane', 'cycle_export', 'Exported cycle data JSON', 'Full cycle backup');
    res.json({
      exportedAt: new Date().toISOString(),
      periods: i2Store.cyclePeriods,
      wellness: i2Store.cycleWellness,
      insights: computeCycleInsights(i2Store.cyclePeriods),
    });
  });

  // ==================== JOURNALS & PRIVATE VAULT ====================

  router.get('/journals', (req, res) => {
    const viewer = resolveViewer(req);
    res.json({ journals: filterJournalsForViewer(i2Store.journals, viewer) });
  });

  router.post('/journals', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    const body = String(req.body?.body ?? '').trim().slice(0, 5000);
    if (!title || !body) {
      res.status(400).json({ error: 'Journal title and body are required.' });
      return;
    }
    const visibility = ['private', 'shared_now', 'scheduled'].includes(req.body?.visibility)
      ? req.body.visibility
      : 'private';
    const now = new Date().toISOString();
    const allowedCategories: JournalCategory[] = [
      'private',
      'shared',
      'gratitude',
      'emotional',
      'dream',
      'travel',
      'daily',
      'future_letter',
      'unsent_letter',
      'one_sentence',
      'five_year',
      'parallel_diary',
      'voice_diary',
      'gratitude_exchange',
      'achievement',
      'date_review',
      'monthly_reflection',
      'before_after',
      'photo_a_day',
    ];
    const entry = {
      id: i2Store.allocateId(),
      authorUsername: viewer,
      category: (allowedCategories.includes(req.body?.category)
        ? req.body.category
        : 'private') as JournalCategory,
      visibility,
      unlockDate:
        visibility === 'scheduled' && /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.unlockDate ?? ''))
          ? String(req.body.unlockDate)
          : null,
      title,
      body,
      checklist: Array.isArray(req.body?.checklist)
        ? req.body.checklist.slice(0, 20).map((c: { text?: string; done?: boolean }, i: number) => ({
            id: `chk_${i}_${Date.now()}`,
            text: String(c.text ?? '').slice(0, 140),
            done: Boolean(c.done),
          }))
        : [],
      moodTag: String(req.body?.moodTag ?? 'reflective').slice(0, 30),
      tags: Array.isArray(req.body?.tags)
        ? req.body.tags.map((t: unknown) => String(t).slice(0, 30)).slice(0, 8)
        : [],
      imageUrl: sanitizeMediaUri(req.body?.imageUrl) || undefined,
      audioUrl: sanitizeMediaUri(req.body?.audioUrl, true) || undefined,
      themeColor: String(req.body?.themeColor ?? '#7A1C3D').slice(0, 20),
      reactions: [],
      comments: [],
      createdAt: now,
      updatedAt: now,
    };
    i2Store.journals.unshift(entry);
    if (visibility === 'shared_now') {
      i2Store.recordEvent('journal_shared', viewer, { category: entry.category });
      emitLiveUpdate('journal_shared', viewer);
    }
    await persistI2Snapshot();
    res.status(201).json({ entry });
  });

  router.post('/journals/:id/react', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const entry = filterJournalsForViewer(i2Store.journals, viewer).find((j) => j.id === id);
    if (!entry) {
      res.status(404).json({ error: 'Journal not visible.' });
      return;
    }
    const emoji = String(req.body?.emoji ?? '❤️').slice(0, 12);
    entry.reactions.push({ username: viewer, emoji });
    await persistI2Snapshot();
    res.json({ entry });
  });

  router.post('/journals/:id/comment', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const entry = filterJournalsForViewer(i2Store.journals, viewer).find((j) => j.id === id);
    if (!entry) {
      res.status(404).json({ error: 'Journal not visible.' });
      return;
    }
    const text = String(req.body?.text ?? '').trim().slice(0, 400);
    if (!text) {
      res.status(400).json({ error: 'Comment text is required.' });
      return;
    }
    entry.comments.push({
      id: i2Store.allocateId(),
      username: viewer,
      text,
      createdAt: new Date().toISOString(),
    });
    await persistI2Snapshot();
    res.json({ entry });
  });

  router.delete('/journals/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    i2Store.journals = i2Store.journals.filter((j) => !(j.id === id && j.authorUsername === viewer));
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  // Vault PIN & Documents
  router.post('/vault/pin', async (req, res) => {
    const viewer = resolveViewer(req);
    const pin = String(req.body?.pin ?? '').trim();
    if (!/^\d{4,8}$/.test(pin)) {
      res.status(400).json({ error: 'Vault PIN must be 4 to 8 digits.' });
      return;
    }
    i2Store.setVaultPin(viewer, pin);
    await persistI2Snapshot();
    res.json({ hasVaultPin: true });
  });

  router.get('/vault', (req, res) => {
    const viewer = resolveViewer(req);
    const pinHash = i2Store.workspace.perUserVaultPinHash[viewer];
    if (pinHash) {
      const provided = String(req.headers['x-vault-pin'] ?? '');
      if (!provided || !verifyPassword(provided, pinHash)) {
        res.status(403).json({ error: 'Vault locked. Enter your personal PIN.', code: 'VAULT_LOCKED' });
        return;
      }
      i2Store.recordSensitiveAccess(viewer, viewer, 'vault_unlock', 'Unlocked personal/shared vault', 'Verified PIN');
    }
    res.json({ docs: filterVaultForViewer(i2Store.vaultDocs, viewer), hasVaultPin: Boolean(pinHash) });
  });

  router.post('/vault', async (req, res) => {
    const viewer = resolveViewer(req);
    const pinHash = i2Store.workspace.perUserVaultPinHash[viewer];
    if (pinHash) {
      const provided = String(req.headers['x-vault-pin'] ?? '');
      if (!provided || !verifyPassword(provided, pinHash)) {
        res.status(403).json({ error: 'Vault locked. Enter your personal PIN.', code: 'VAULT_LOCKED' });
        return;
      }
    }
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    if (!title) {
      res.status(400).json({ error: 'Document title is required.' });
      return;
    }
    const doc = {
      id: i2Store.allocateId(),
      ownerUsername: viewer,
      visibility: (req.body?.visibility === 'shared' ? 'shared' : 'private') as 'private' | 'shared',
      docType: (['passport', 'id_card', 'ticket', 'insurance', 'reservation', 'certificate', 'note'].includes(
        req.body?.docType
      )
        ? req.body.docType
        : 'note') as typeof i2Store.vaultDocs[number]['docType'],
      title,
      referenceNumber: String(req.body?.referenceNumber ?? '').trim().slice(0, 80),
      expiryDate: String(req.body?.expiryDate ?? '').trim().slice(0, 20),
      notes: String(req.body?.notes ?? '').trim().slice(0, 1000),
      fileUrl: sanitizeMediaUri(req.body?.fileUrl) || undefined,
      createdAt: new Date().toISOString(),
    };
    i2Store.vaultDocs.unshift(doc);
    await persistI2Snapshot();
    res.status(201).json({ doc });
  });

  router.delete('/vault/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    i2Store.vaultDocs = i2Store.vaultDocs.filter((d) => !(d.id === id && d.ownerUsername === viewer));
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  // ==================== APPRECIATION JAR, LOVE COUPONS, INSIDE JOKES ====================

  router.get('/rituals', (_req, res) => {
    res.json({
      appreciationJar: i2Store.appreciationJar,
      loveCoupons: i2Store.loveCoupons,
      insideJokes: i2Store.insideJokes,
    });
  });

  router.post('/rituals/jar', async (req, res) => {
    const viewer = resolveViewer(req);
    const text = String(req.body?.text ?? '').trim().slice(0, 400);
    if (!text) {
      res.status(400).json({ error: 'Gratitude note text is required.' });
      return;
    }
    const note = {
      id: i2Store.allocateId(),
      authorUsername: viewer,
      text,
      createdAt: new Date().toISOString(),
    };
    i2Store.appreciationJar.unshift(note);
    await persistI2Snapshot();
    res.status(201).json({ note });
  });

  router.post('/rituals/coupons', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 80);
    if (!title) {
      res.status(400).json({ error: 'Coupon title is required.' });
      return;
    }
    const coupon = {
      id: i2Store.allocateId(),
      creatorUsername: viewer,
      title,
      description: String(req.body?.description ?? '').trim().slice(0, 240),
      emoji: String(req.body?.emoji ?? '🎟️').slice(0, 8),
      redeemedBy: null,
      redeemedAt: null,
      createdAt: new Date().toISOString(),
    };
    i2Store.loveCoupons.unshift(coupon);
    await persistI2Snapshot();
    res.status(201).json({ coupon });
  });

  router.post('/rituals/coupons/:id/redeem', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const coupon = i2Store.loveCoupons.find((c) => c.id === id);
    if (!coupon) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    coupon.redeemedBy = viewer;
    coupon.redeemedAt = new Date().toISOString();
    emitLiveUpdate('coupon_redeemed', viewer, { title: coupon.title });
    await persistI2Snapshot();
    res.json({ coupon });
  });

  router.post('/rituals/dictionary', async (req, res) => {
    const viewer = resolveViewer(req);
    const term = String(req.body?.term ?? '').trim().slice(0, 80);
    const meaning = String(req.body?.meaning ?? '').trim().slice(0, 300);
    if (!term || !meaning) {
      res.status(400).json({ error: 'Term and meaning are required.' });
      return;
    }
    const entry = {
      id: i2Store.allocateId(),
      term,
      meaning,
      originStory: String(req.body?.originStory ?? '').trim().slice(0, 400),
      languageTag: (['darija', 'fr', 'en', 'ar', 'mixed'].includes(req.body?.languageTag)
        ? req.body.languageTag
        : 'mixed') as typeof i2Store.insideJokes[number]['languageTag'],
      addedBy: viewer,
      createdAt: new Date().toISOString(),
    };
    i2Store.insideJokes.unshift(entry);
    await persistI2Snapshot();
    res.status(201).json({ entry });
  });

  // ==================== MULTIPLAYER GAMES, COURT & VIRTUAL PET ====================

  router.get('/games', (req, res) => {
    const viewer = resolveViewer(req);
    res.json({
      games: i2Store.games.slice(0, 20).map((g) => sanitizeGameForViewer(g, viewer)),
      courtCases: i2Store.courtCases.slice(0, 20),
      pet: i2Store.pet,
      coins: i2Store.workspace.coins,
      xp: i2Store.workspace.xp,
    });
  });

  router.post('/games', async (req, res) => {
    const viewer = resolveViewer(req);
    const allowedGames: GameType[] = [
      'tic_tac_toe',
      'connect_four',
      'rps',
      'memory_match',
      'two_truths',
      'chess',
      'checkers',
      'hangman',
      'battleship',
      'dots_and_boxes',
      'sudoku',
      'draw_and_guess',
      'finish_sentence',
      'mind_reading',
      'build_a_story',
      'one_word',
      'cooking_battle',
    ];
    const gameType: GameType = allowedGames.includes(req.body?.gameType)
      ? req.body.gameType
      : 'tic_tac_toe';

    const now = new Date().toISOString();
    const session = {
      id: i2Store.allocateId(),
      gameType,
      status: 'active' as const,
      createdBy: viewer,
      turn: viewer,
      winner: null,
      state: createInitialGameState(gameType, viewer, req.body),
      movesCount: 0,
      createdAt: now,
      updatedAt: now,
    };
    i2Store.games.unshift(session);
    emitLiveUpdate('game_created', viewer, { gameType, gameId: session.id });
    await persistI2Snapshot();
    res.status(201).json({ game: sanitizeGameForViewer(session, viewer) });
  });

  router.post('/games/:id/move', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const session = i2Store.games.find((g) => g.id === id);
    if (!session) {
      res.status(404).json({ error: 'Game session not found.' });
      return;
    }
    try {
      const updated = applyValidatedMove(session, viewer, req.body ?? {});
      Object.assign(session, updated);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid move.' });
      return;
    }
    if (session.status === 'finished') {
      i2Store.workspace.coins += 15;
      i2Store.workspace.xp += 10;
      i2Store.recordEvent('game_finished', viewer, { gameType: session.gameType });
    }
    emitLiveUpdate('game_move', viewer, { gameId: session.id, status: session.status });
    await persistI2Snapshot();
    res.json({
      game: sanitizeGameForViewer(session, viewer),
      coins: i2Store.workspace.coins,
      xp: i2Store.workspace.xp,
    });
  });

  router.post('/court', async (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const charge = String(req.body?.charge ?? '').trim().slice(0, 400);
    if (!title || !charge) {
      res.status(400).json({ error: 'Case title and charge are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      filedBy: viewer,
      accused: partner,
      title,
      charge,
      evidenceIdriss: viewer === 'idriss' ? String(req.body?.evidence ?? '').slice(0, 300) : '',
      evidenceImane: viewer === 'imane' ? String(req.body?.evidence ?? '').slice(0, 300) : '',
      votes: { idriss: null, imane: null },
      verdict: null,
      createdAt: new Date().toISOString(),
    };
    i2Store.courtCases.unshift(created);
    emitLiveUpdate('court_filed', viewer, { title });
    await persistI2Snapshot();
    res.status(201).json({ courtCase: created });
  });

  router.post('/court/:id/vote', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const c = i2Store.courtCases.find((x) => x.id === id);
    if (!c) {
      res.status(404).json({ error: 'Case not found.' });
      return;
    }
    if (typeof req.body?.evidence === 'string' && req.body.evidence.trim()) {
      if (viewer === 'idriss') c.evidenceIdriss = req.body.evidence.trim().slice(0, 300);
      else c.evidenceImane = req.body.evidence.trim().slice(0, 300);
    }
    const vote = req.body?.vote;
    if (vote === 'guilty_cute' || vote === 'innocent' || vote === 'settlement') {
      c.votes[viewer] = vote;
    }
    if (c.votes.idriss && c.votes.imane) {
      c.verdict =
        c.votes.idriss === c.votes.imane
          ? `Unanimous Verdict: ${c.votes.idriss.replace('_', ' ')}`
          : 'Peaceful Settlement: Both owe a sweet treat!';
    }
    await persistI2Snapshot();
    res.json({ courtCase: c });
  });

  router.post('/pet/action', async (req, res) => {
    const viewer = resolveViewer(req);
    const action = String(req.body?.action ?? '');
    const pet = i2Store.pet;
    const now = new Date().toISOString();

    if (action === 'adopt') {
      pet.adopted = true;
      if (['cat', 'dog', 'rabbit', 'penguin', 'panda', 'fennec'].includes(req.body?.species)) {
        pet.species = req.body.species;
      }
      if (typeof req.body?.name === 'string' && req.body.name.trim()) {
        pet.name = req.body.name.trim().slice(0, 30);
      }
      pet.lastActionLabel = `${viewer === 'idriss' ? 'Idriss' : 'Imane'} welcomed ${pet.name} home!`;
    } else if (action === 'feed') {
      pet.fullness = Math.min(100, pet.fullness + 18);
      pet.happiness = Math.min(100, pet.happiness + 8);
      pet.xp += 12;
      pet.lastActionLabel = `${viewer === 'idriss' ? 'Idriss' : 'Imane'} fed ${pet.name}`;
    } else if (action === 'play') {
      pet.happiness = Math.min(100, pet.happiness + 20);
      pet.energy = Math.max(35, pet.energy - 8);
      pet.xp += 15;
      pet.lastActionLabel = `${viewer === 'idriss' ? 'Idriss' : 'Imane'} played with ${pet.name}`;
    } else if (action === 'rest') {
      pet.energy = Math.min(100, pet.energy + 25);
      pet.happiness = Math.min(100, pet.happiness + 6);
      pet.xp += 10;
      pet.lastActionLabel = `${pet.name} took a cozy nap`;
    } else if (action === 'dress' && ['none', 'scarf', 'glasses', 'crown', 'flower'].includes(req.body?.accessory)) {
      pet.accessory = req.body.accessory;
      pet.lastActionLabel = `New look for ${pet.name}: ${pet.accessory}`;
    } else {
      res.status(400).json({ error: 'Unknown pet action.' });
      return;
    }

    // Gentle floor guarantee (no guilt / no death)
    pet.happiness = Math.max(35, pet.happiness);
    pet.energy = Math.max(35, pet.energy);
    pet.fullness = Math.max(35, pet.fullness);
    pet.level = 1 + Math.floor(pet.xp / 50);
    pet.lastInteractionBy = viewer;
    pet.diary.unshift({
      id: i2Store.allocateId(),
      actor: viewer,
      action: pet.lastActionLabel,
      timestamp: now,
    });
    pet.diary = pet.diary.slice(0, 25);

    i2Store.recordEvent('pet_cared', viewer, { action });
    emitLiveUpdate('pet_updated', viewer, { label: pet.lastActionLabel });
    await persistI2Snapshot();
    res.json({ pet });
  });

  // ==================== PLANNER HUB: CALENDAR, TASKS, NOTES, FINANCES, WISHLIST ====================

  router.get('/planner', (req, res) => {
    const viewer = resolveViewer(req);
    const calendar = i2Store.calendarEvents
      .filter((e) => e.ownerUsername === viewer || e.privacy !== 'private')
      .map((e) =>
        e.ownerUsername !== viewer && e.privacy === 'busy_only'
          ? { ...e, title: 'Busy', notes: '' }
          : e
      );

    res.json({
      calendar,
      tasks: i2Store.tasks,
      notes: i2Store.notes,
      expenses: i2Store.expenses,
      wishlist: filterWishlistForViewer(i2Store.wishlist, viewer),
    });
  });

  router.post('/planner/calendar', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const dateKey = String(req.body?.dateKey ?? '').trim();
    if (!title || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
      res.status(400).json({ error: 'Valid event title and YYYY-MM-DD date are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      ownerUsername: viewer,
      title,
      dateKey,
      timeStr: String(req.body?.timeStr ?? '19:00').slice(0, 10),
      category: (['date', 'anniversary', 'birthday', 'holiday', 'work_study', 'trip', 'personal'].includes(
        req.body?.category
      )
        ? req.body.category
        : 'date') as typeof i2Store.calendarEvents[number]['category'],
      privacy: (['shared', 'busy_only', 'private'].includes(req.body?.privacy)
        ? req.body.privacy
        : 'shared') as 'shared' | 'busy_only' | 'private',
      notes: String(req.body?.notes ?? '').trim().slice(0, 300),
      createdAt: new Date().toISOString(),
    };
    i2Store.calendarEvents.push(created);
    await persistI2Snapshot();
    res.status(201).json({ event: created });
  });

  router.delete('/planner/calendar/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    i2Store.calendarEvents = i2Store.calendarEvents.filter(
      (e) => !(e.id === id && e.ownerUsername === viewer)
    );
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/planner/tasks', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    if (!title) {
      res.status(400).json({ error: 'Task title is required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      creatorUsername: viewer,
      assignedTo: (['idriss', 'imane', 'both'].includes(req.body?.assignedTo)
        ? req.body.assignedTo
        : 'both') as PartnerUsername | 'both',
      title,
      listType: (['task', 'grocery', 'packing'].includes(req.body?.listType)
        ? req.body.listType
        : 'task') as 'task' | 'grocery' | 'packing',
      priority: (['low', 'medium', 'high'].includes(req.body?.priority)
        ? req.body.priority
        : 'medium') as 'low' | 'medium' | 'high',
      dueDate: String(req.body?.dueDate ?? '').slice(0, 20),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    i2Store.tasks.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ task: created });
  });

  router.patch('/planner/tasks/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const task = i2Store.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = Boolean(req.body?.completed);
      if (task.completed) i2Store.recordEvent('goal_completed', viewer, { kind: 'task' });
      await persistI2Snapshot();
    }
    res.json({ task });
  });

  router.delete('/planner/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.tasks = i2Store.tasks.filter((t) => t.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/planner/notes', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const content = String(req.body?.content ?? '').trim().slice(0, 3000);
    if (!title || !content) {
      res.status(400).json({ error: 'Note title and content are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      authorUsername: viewer,
      title,
      content,
      tags: Array.isArray(req.body?.tags)
        ? req.body.tags.map((t: unknown) => String(t).slice(0, 24)).slice(0, 6)
        : [],
      pinned: Boolean(req.body?.pinned),
      updatedAt: new Date().toISOString(),
    };
    i2Store.notes.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ note: created });
  });

  router.delete('/planner/notes/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.notes = i2Store.notes.filter((n) => n.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/planner/expenses', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const amount = Number(req.body?.amount);
    if (!title || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Valid expense title and positive amount are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      paidBy: (req.body?.paidBy === 'imane' || req.body?.paidBy === 'idriss'
        ? req.body.paidBy
        : viewer) as PartnerUsername,
      title,
      amount: Math.round(amount * 100) / 100,
      currency: (['MAD', 'EUR', 'USD'].includes(req.body?.currency) ? req.body.currency : 'MAD') as
        | 'MAD'
        | 'EUR'
        | 'USD',
      category: (['date', 'travel', 'food', 'gift', 'home', 'other'].includes(req.body?.category)
        ? req.body.category
        : 'date') as typeof i2Store.expenses[number]['category'],
      splitType: (['shared_50_50', 'treat', 'personal'].includes(req.body?.splitType)
        ? req.body.splitType
        : 'shared_50_50') as 'shared_50_50' | 'treat' | 'personal',
      dateKey: /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.dateKey ?? ''))
        ? String(req.body.dateKey)
        : new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
    };
    i2Store.expenses.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ expense: created });
  });

  router.delete('/planner/expenses/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.expenses = i2Store.expenses.filter((e) => e.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/planner/wishlist', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    if (!title) {
      res.status(400).json({ error: 'Gift title is required.' });
      return;
    }
    const targetFor: PartnerUsername = req.body?.targetFor === 'imane' || req.body?.targetFor === 'idriss'
      ? req.body.targetFor
      : viewer;
    const isSecretSurprise = Boolean(req.body?.isSecretSurprise) && targetFor !== viewer;
    const created = {
      id: i2Store.allocateId(),
      ownerUsername: viewer,
      targetFor,
      isSecretSurprise,
      title,
      category: String(req.body?.category ?? 'gift').slice(0, 30),
      estimatedPrice: String(req.body?.estimatedPrice ?? '').slice(0, 40),
      notes: String(req.body?.notes ?? '').trim().slice(0, 300),
      purchased: false,
      createdAt: new Date().toISOString(),
    };
    i2Store.wishlist.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ item: created });
  });

  router.patch('/planner/wishlist/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const visible = filterWishlistForViewer(i2Store.wishlist, viewer).find((w) => w.id === id);
    if (visible) {
      visible.purchased = Boolean(req.body?.purchased);
      await persistI2Snapshot();
    }
    res.json({ item: visible });
  });

  router.delete('/planner/wishlist/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    i2Store.wishlist = i2Store.wishlist.filter((w) => !(w.id === id && w.ownerUsername === viewer));
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  // ==================== RELATIONSHIP WRAPPED (PRIVACY-SAFE EVENT LEDGER) ====================

  router.get('/wrapped', (_req, res) => {
    const ledger = i2Store.eventLedger;
    const chaptersCompletedCount = !isDatabaseConfigured()
      ? memoryStore.chapterProgress.filter((p) => p.resultsUnlocked).length
      : ledger.filter((e) => e.eventType === 'chapter_completed').length;

    const sharedJournalsCount = i2Store.journals.filter((j) => j.visibility === 'shared_now').length;
    const dailyQuestionsAnswered = !isDatabaseConfigured()
      ? memoryStore.dailyAnswers.length
      : ledger.filter((e) => e.eventType === 'daily_answered').length;
    const sharedMemoriesCount = !isDatabaseConfigured()
      ? memoryStore.memories.length
      : ledger.filter((e) => e.eventType === 'memory_added').length;

    const messagesCount = i2Store.chatMessages.filter((m) => !m.deletedForEveryone).length;
    const voiceNotesCount = i2Store.chatMessages.filter(
      (m) => m.kind === 'voice' && !m.deletedForEveryone
    ).length;
    const widgetsSharedCount = ledger.filter((e) => e.eventType === 'widget_updated').length;
    const affectionGesturesCount = i2Store.affections.length;
    const gamesPlayedCount = i2Store.games.length;

    const highlights: string[] = [];
    if (messagesCount > 0) highlights.push(`${messagesCount} private messages exchanged`);
    if (voiceNotesCount > 0) highlights.push(`${voiceNotesCount} heartfelt voice notes shared`);
    if (widgetsSharedCount > 0) highlights.push(`${widgetsSharedCount} live widget updates delivered`);
    if (affectionGesturesCount > 0) highlights.push(`${affectionGesturesCount} affectionate gestures sent`);
    if (chaptersCompletedCount > 0) highlights.push(`${chaptersCompletedCount} story chapters unlocked together`);
    if (highlights.length === 0) {
      highlights.push('Your I² Universe story is just beginning — every shared moment counts here.');
    }

    const report: WrappedReport = {
      generatedAt: new Date().toISOString(),
      periodLabel: 'All-Time Shared Story',
      totalEvents: ledger.length,
      messagesCount,
      voiceNotesCount,
      widgetsSharedCount,
      affectionGesturesCount,
      chaptersCompletedCount,
      dailyQuestionsAnswered,
      sharedMemoriesCount,
      sharedJournalsCount,
      gamesPlayedCount,
      topSenderMoodNote:
        i2Store.consent.imane.mood_visibility || i2Store.consent.idriss.mood_visibility
          ? 'Built from shared moments and permitted events only.'
          : 'Mood details kept private per your settings.',
      highlights,
      privacyNotice:
        'Wrapped strictly summarizes shared events only. Private journals, private vault items, secret surprise gifts, and private cycle details are never included.',
    };

    res.json({ report });
  });

  // ==================== VIRTUAL HOME, ROOMS, GARDEN & COINS ====================

  router.get('/world', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const myDream = i2Store.virtualHome.dreamHomeProposals[viewer] ?? null;
    const partnerDreamRaw = i2Store.virtualHome.dreamHomeProposals[partner] ?? null;
    const bothSubmittedDream = Boolean(myDream && partnerDreamRaw);
    res.json({
      virtualHome: {
        ...i2Store.virtualHome,
        dreamHomeProposals: {
          [viewer]: myDream,
          [partner]: bothSubmittedDream ? partnerDreamRaw : partnerDreamRaw ? { hidden: true } : null,
        },
        dreamHomeRevealed: bothSubmittedDream,
      },
      coins: i2Store.workspace.coins,
      xp: i2Store.workspace.xp,
    });
  });

  router.post('/world', async (req, res) => {
    const body = req.body ?? {};
    const validRooms = ['living_room', 'bedroom', 'kitchen', 'garden', 'game_room', 'pet_room', 'memory_room', 'music_room'];
    if (validRooms.includes(body.activeRoom)) {
      i2Store.virtualHome.activeRoom = body.activeRoom;
    }
    if (typeof body.wallTheme === 'string' && body.wallTheme.trim()) {
      i2Store.virtualHome.wallTheme = body.wallTheme.trim().slice(0, 60);
    }
    if (['warm_lantern', 'daylight', 'starlight'].includes(body.lightingMood)) {
      i2Store.virtualHome.lightingMood = body.lightingMood;
    }
    await persistI2Snapshot();
    res.json({ virtualHome: i2Store.virtualHome });
  });

  router.post('/world/furniture', async (req, res) => {
    const viewer = resolveViewer(req);
    const item = String(req.body?.item ?? '').trim().slice(0, 50);
    const emoji = String(req.body?.emoji ?? '✨').slice(0, 8);
    const room = String(req.body?.room ?? i2Store.virtualHome.activeRoom);
    const cost = Math.max(0, Number(req.body?.cost ?? 20));
    if (!item) {
      res.status(400).json({ error: 'Furniture item name required.' });
      return;
    }
    const unlocked = i2Store.virtualHome.unlockedFurniture.includes(item);
    if (!unlocked) {
      if (i2Store.workspace.coins < cost) {
        res.status(400).json({ error: `Need ${cost} coins to unlock ${item}.` });
        return;
      }
      i2Store.workspace.coins -= cost;
      i2Store.virtualHome.unlockedFurniture.push(item);
      i2Store.virtualHome.coinLedger.unshift({
        id: i2Store.allocateId(),
        actor: viewer,
        delta: -cost,
        reason: `Unlocked ${item}`,
        createdAt: new Date().toISOString(),
      });
    }
    i2Store.virtualHome.placedItems.push({
      id: `item_${Date.now()}`,
      room,
      item,
      emoji,
    });
    await persistI2Snapshot();
    res.json({ virtualHome: i2Store.virtualHome, coins: i2Store.workspace.coins });
  });

  router.post('/world/garden/water', async (req, res) => {
    const viewer = resolveViewer(req);
    const plantId = Number(req.body?.plantId);
    const plant = i2Store.virtualHome.gardenPlants.find((p) => p.id === plantId) ?? i2Store.virtualHome.gardenPlants[0];
    if (plant) {
      plant.growthPct = Math.min(100, plant.growthPct + 12);
      plant.wateredBy = viewer;
      plant.wateredAt = new Date().toISOString();
    }
    i2Store.workspace.xp += 5;
    emitLiveUpdate('world_updated', viewer, { garden: true });
    await persistI2Snapshot();
    res.json({ virtualHome: i2Store.virtualHome });
  });

  router.post('/world/dream-home', async (req, res) => {
    const viewer = resolveViewer(req);
    const location = String(req.body?.location ?? '').trim().slice(0, 80);
    const style = String(req.body?.style ?? '').trim().slice(0, 80);
    const mustHave = String(req.body?.mustHave ?? '').trim().slice(0, 140);
    const budgetNote = String(req.body?.budgetNote ?? '').trim().slice(0, 100);
    if (!location || !style) {
      res.status(400).json({ error: 'Location and style are required.' });
      return;
    }
    i2Store.virtualHome.dreamHomeProposals[viewer] = { location, style, mustHave, budgetNote };
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  // ==================== LOVE MAP (OUR PLACES) ====================

  router.get('/lovemap', (_req, res) => {
    res.json({ places: i2Store.loveMapPlaces });
  });

  router.post('/lovemap', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 80);
    const city = String(req.body?.city ?? '').trim().slice(0, 60);
    const lat = Number(req.body?.lat);
    const lng = Number(req.body?.lng);
    if (!title || !Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid place title and coordinates required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      addedBy: viewer,
      title,
      city,
      lat,
      lng,
      visitedDate: String(req.body?.visitedDate ?? new Date().toISOString().slice(0, 10)).slice(0, 12),
      category: (['first_date', 'cafe', 'travel', 'favorite_spot', 'restaurant'].includes(req.body?.category)
        ? req.body.category
        : 'favorite_spot') as typeof i2Store.loveMapPlaces[number]['category'],
      memoryNote: String(req.body?.memoryNote ?? '').trim().slice(0, 300),
      photoUrl: sanitizeMediaUri(req.body?.photoUrl) || undefined,
      createdAt: new Date().toISOString(),
    };
    i2Store.loveMapPlaces.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ place: created, places: i2Store.loveMapPlaces });
  });

  router.delete('/lovemap/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.loveMapPlaces = i2Store.loveMapPlaces.filter((p) => p.id !== id);
    await persistI2Snapshot();
    res.json({ places: i2Store.loveMapPlaces });
  });

  // ==================== SWIPE-TO-MATCH (PRIVACY-SAFE MUTUAL REVEAL) ====================

  router.get('/swipe/:deckKey', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const deckKey = req.params.deckKey as keyof typeof SWIPE_DECKS;
    if (!SWIPE_DECKS[deckKey]) {
      res.status(404).json({ error: 'Unknown deck.' });
      return;
    }
    const state = i2Store.swipeDecks[deckKey];
    const myVotes = state.votes[viewer] ?? {};
    const partnerVotes = state.votes[partner] ?? {};
    const mutualMatchIds = Object.keys(myVotes).filter(
      (itemId) => myVotes[itemId] === 'like' && partnerVotes[itemId] === 'like'
    );
    res.json({
      deckKey,
      items: SWIPE_DECKS[deckKey],
      myVotes,
      mutualMatchIds,
    });
  });

  router.post('/swipe/:deckKey', async (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const deckKey = req.params.deckKey as keyof typeof SWIPE_DECKS;
    const state = i2Store.swipeDecks[deckKey];
    if (!state) {
      res.status(404).json({ error: 'Unknown deck.' });
      return;
    }
    const itemId = String(req.body?.itemId ?? '').trim();
    const vote = req.body?.vote === 'like' ? 'like' : req.body?.vote === 'pass' ? 'pass' : null;
    if (!itemId || !vote) {
      res.status(400).json({ error: 'Valid itemId and like/pass vote required.' });
      return;
    }
    state.votes[viewer][itemId] = vote;
    const isMutualMatch = vote === 'like' && state.votes[partner]?.[itemId] === 'like';
    if (isMutualMatch) {
      emitLiveUpdate('swipe_match', viewer, { deckKey, itemId });
    }
    await persistI2Snapshot();
    const mutualMatchIds = Object.keys(state.votes[viewer]).filter(
      (id) => state.votes[viewer][id] === 'like' && state.votes[partner]?.[id] === 'like'
    );
    res.json({ myVotes: state.votes[viewer], mutualMatchIds, isMutualMatch });
  });

  // ==================== PHOTO RITUAL & TIME CAPSULES / OPEN-WHEN ====================

  router.get('/rituals/photo', (_req, res) => {
    res.json({ rituals: i2Store.photoRituals.slice(0, 30) });
  });

  router.post('/rituals/photo', async (req, res) => {
    const viewer = resolveViewer(req);
    const dateKey = new Date().toISOString().slice(0, 10);
    let ritual = i2Store.photoRituals.find((r) => r.dateKey === dateKey);
    if (!ritual) {
      ritual = {
        id: i2Store.allocateId(),
        dateKey,
        prompt: 'Today’s gentle 1-photo check-in — show what makes you feel calm right now',
        submissions: {},
        skippedBy: [],
      };
      i2Store.photoRituals.unshift(ritual);
    }
    if (req.body?.skip === true) {
      if (!ritual.skippedBy.includes(viewer)) ritual.skippedBy.push(viewer);
    } else {
      const imageUrl = sanitizeMediaUri(req.body?.imageUrl);
      if (!imageUrl) {
        res.status(400).json({ error: 'Valid photo required.' });
        return;
      }
      ritual.submissions[viewer] = {
        imageUrl,
        caption: String(req.body?.caption ?? '').trim().slice(0, 140),
        submittedAt: new Date().toISOString(),
      };
    }
    await persistI2Snapshot();
    res.json({ ritual, rituals: i2Store.photoRituals.slice(0, 30) });
  });

  router.get('/capsules', (req, res) => {
    const viewer = resolveViewer(req);
    const todayKey = new Date().toISOString().slice(0, 10);
    const visible = i2Store.timeCapsules.map((c) => {
      const locked = c.authorUsername !== viewer && c.unlockDate > todayKey && c.kind !== 'open_when';
      const lockedOpenWhen = c.authorUsername !== viewer && c.kind === 'open_when' && !c.openedByRecipient;
      if (locked || lockedOpenWhen) {
        return { ...c, body: '', isLocked: true };
      }
      return { ...c, isLocked: false };
    });
    res.json({ capsules: visible });
  });

  router.post('/capsules', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const body = String(req.body?.body ?? '').trim().slice(0, 3000);
    if (!title || !body) {
      res.status(400).json({ error: 'Capsule title and message required.' });
      return;
    }
    const kind = (['time_capsule', 'future_prediction', 'open_when'].includes(req.body?.kind)
      ? req.body.kind
      : 'time_capsule') as typeof i2Store.timeCapsules[number]['kind'];
    const created = {
      id: i2Store.allocateId(),
      authorUsername: viewer,
      title,
      body,
      unlockDate: /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.unlockDate ?? ''))
        ? String(req.body.unlockDate)
        : new Date().toISOString().slice(0, 10),
      kind,
      openWhenTag: kind === 'open_when' ? String(req.body?.openWhenTag ?? 'missing_you').slice(0, 40) : undefined,
      openedByRecipient: false,
      createdAt: new Date().toISOString(),
    };
    i2Store.timeCapsules.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ capsule: created });
  });

  router.post('/capsules/:id/open', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const cap = i2Store.timeCapsules.find((c) => c.id === id);
    if (!cap) {
      res.status(404).json({ error: 'Capsule not found.' });
      return;
    }
    const todayKey = new Date().toISOString().slice(0, 10);
    if (cap.kind !== 'open_when' && cap.unlockDate > todayKey && cap.authorUsername !== viewer) {
      res.status(403).json({ error: `Locked until ${cap.unlockDate}.` });
      return;
    }
    if (cap.authorUsername !== viewer) {
      cap.openedByRecipient = true;
      await persistI2Snapshot();
    }
    res.json({ capsule: cap });
  });

  // ==================== LONG-DISTANCE SIGNALS, MOROCCO PASSPORT & LINKS ====================

  router.get('/connection', (_req, res) => {
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/thinking', async (req, res) => {
    const viewer = resolveViewer(req);
    i2Store.connectionSignals.thinkingOfYouCount[viewer] += 1;
    i2Store.awardAffectionXp(viewer, 1);
    emitLiveUpdate('thinking_of_you', viewer, { count: i2Store.connectionSignals.thinkingOfYouCount[viewer] });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/touch', async (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    i2Store.connectionSignals.lastSimultaneousTouchAt[viewer] = nowIso;
    const partnerIso = i2Store.connectionSignals.lastSimultaneousTouchAt[partner];
    const synchronized = Boolean(partnerIso && Math.abs(nowMs - Date.parse(partnerIso)) <= 8000);
    if (synchronized) {
      emitLiveUpdate('simultaneous_touch', viewer, { synchronized: true });
    }
    await persistI2Snapshot();
    res.json({ synchronized, connection: i2Store.connectionSignals });
  });

  router.post('/connection/together', async (req, res) => {
    const viewer = resolveViewer(req);
    const label = String(req.body?.label ?? 'In-person time together').trim().slice(0, 80);
    const minutesSpent = Math.max(5, Math.min(14400, Number(req.body?.minutesSpent ?? 60)));
    i2Store.connectionSignals.togetherSessions.unshift({
      id: i2Store.allocateId(),
      label,
      minutesSpent,
      dateKey: /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.dateKey ?? ''))
        ? String(req.body.dateKey)
        : new Date().toISOString().slice(0, 10),
      recordedBy: viewer,
    });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/focus', async (req, res) => {
    const viewer = resolveViewer(req);
    const active = Boolean(req.body?.active);
    const minutes = Math.max(5, Math.min(120, Number(req.body?.minutes ?? 25)));
    i2Store.connectionSignals.silentFocusSession = active
      ? {
          active: true,
          startedBy: viewer,
          endsAt: new Date(Date.now() + minutes * 60_000).toISOString(),
          label: String(req.body?.label ?? 'Silent Study & Calm Focus').slice(0, 60),
        }
      : { active: false, startedBy: null, endsAt: null, label: 'Silent Study & Calm Focus' };
    emitLiveUpdate('focus_updated', viewer, { active });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/morocco', async (req, res) => {
    const citySlug = typeof req.body?.citySlug === 'string' ? req.body.citySlug.trim() : '';
    const dishId = typeof req.body?.dishId === 'string' ? req.body.dishId.trim() : '';
    if (citySlug) {
      const list = i2Store.connectionSignals.moroccoVisitedCities;
      i2Store.connectionSignals.moroccoVisitedCities = list.includes(citySlug)
        ? list.filter((c) => c !== citySlug)
        : [...list, citySlug];
    }
    if (dishId) {
      const list = i2Store.connectionSignals.moroccoTriedDishes;
      i2Store.connectionSignals.moroccoTriedDishes = list.includes(dishId)
        ? list.filter((d) => d !== dishId)
        : [...list, dishId];
    }
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/links', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 90);
    const url = String(req.body?.url ?? '').trim().slice(0, 300);
    if (!title || !/^https?:\/\//i.test(url)) {
      res.status(400).json({ error: 'Title and valid http(s) URL required.' });
      return;
    }
    i2Store.connectionSignals.sharedLinks.unshift({
      id: i2Store.allocateId(),
      addedBy: viewer,
      title,
      url,
      category: String(req.body?.category ?? 'saved').slice(0, 30),
      createdAt: new Date().toISOString(),
    });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.delete('/connection/links/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.connectionSignals.sharedLinks = i2Store.connectionSignals.sharedLinks.filter((l) => l.id !== id);
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/restaurants', async (req, res) => {
    const name = String(req.body?.name ?? '').trim().slice(0, 80);
    if (!name) {
      res.status(400).json({ error: 'Restaurant or café name required.' });
      return;
    }
    i2Store.connectionSignals.restaurantPassport.unshift({
      id: i2Store.allocateId(),
      name,
      city: String(req.body?.city ?? '').trim().slice(0, 60),
      visitedDate: String(req.body?.visitedDate ?? new Date().toISOString().slice(0, 10)).slice(0, 12),
      favoriteDish: String(req.body?.favoriteDish ?? '').trim().slice(0, 80),
    });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/contacts', async (req, res) => {
    const name = String(req.body?.name ?? '').trim().slice(0, 80);
    const phone = String(req.body?.phone ?? '').trim().slice(0, 40);
    if (!name || !phone) {
      res.status(400).json({ error: 'Contact name and phone required.' });
      return;
    }
    i2Store.connectionSignals.sharedContacts.unshift({
      id: i2Store.allocateId(),
      name,
      role: String(req.body?.role ?? 'Family / Trusted').trim().slice(0, 50),
      phone,
    });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.post('/connection/reminders', async (req, res) => {
    const viewer = resolveViewer(req);
    const text = String(req.body?.text ?? '').trim().slice(0, 140);
    if (!text) {
      res.status(400).json({ error: 'Reminder text required.' });
      return;
    }
    i2Store.connectionSignals.partnerReminders.unshift({
      id: i2Store.allocateId(),
      ownerUsername: viewer,
      text,
      dueDate: String(req.body?.dueDate ?? '').slice(0, 16),
      done: false,
    });
    await persistI2Snapshot();
    res.json({ connection: i2Store.connectionSignals });
  });

  router.patch('/connection/reminders/:id', async (req, res) => {
    const id = Number(req.params.id);
    const r = i2Store.connectionSignals.partnerReminders.find((x) => x.id === id);
    if (r) {
      r.done = Boolean(req.body?.done);
      await persistI2Snapshot();
    }
    res.json({ connection: i2Store.connectionSignals });
  });

  // ==================== PARTNER ENCYCLOPEDIA ====================

  router.get('/encyclopedia', (_req, res) => {
    res.json({ entries: i2Store.encyclopedia });
  });

  router.post('/encyclopedia', async (req, res) => {
    const viewer = resolveViewer(req);
    const validSections = [
      'facts',
      'learned_about_you',
      'want_you_to_know',
      'remember_this',
      'happy_list',
      'comfort_guide',
      'current_interests',
      'sizes_card',
      'relationship_faq',
    ];
    const section = validSections.includes(req.body?.section) ? req.body.section : 'facts';
    const key = String(req.body?.key ?? '').trim().slice(0, 80);
    const value = String(req.body?.value ?? '').trim().slice(0, 500);
    if (!key || !value) {
      res.status(400).json({ error: 'Label and detail are required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      ownerUsername: (req.body?.ownerUsername === 'imane' || req.body?.ownerUsername === 'idriss'
        ? req.body.ownerUsername
        : viewer) as PartnerUsername,
      section,
      key,
      value,
      updatedAt: new Date().toISOString(),
    };
    i2Store.encyclopedia.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ entry: created, entries: i2Store.encyclopedia });
  });

  router.delete('/encyclopedia/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.encyclopedia = i2Store.encyclopedia.filter((e) => e.id !== id);
    await persistI2Snapshot();
    res.json({ entries: i2Store.encyclopedia });
  });

  // ==================== LIFESTYLE: WATCH, RADIO, RECIPES, TRAVEL, SUBSCRIPTIONS, DECISIONS, SUPPORT ====================

  router.get('/lifestyle', (_req, res) => {
    res.json({
      watchList: i2Store.watchList,
      radioPlaylist: i2Store.radioPlaylist,
      recipes: i2Store.recipes,
      travelPlans: i2Store.travelPlans,
      subscriptions: i2Store.subscriptions,
      decisions: i2Store.decisions,
      supportReflections: i2Store.supportReflections,
    });
  });

  router.post('/lifestyle/watch', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    if (!title) {
      res.status(400).json({ error: 'Title required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      addedBy: viewer,
      title,
      kind: (req.body?.kind === 'series' ? 'series' : 'movie') as 'movie' | 'series',
      genre: String(req.body?.genre ?? 'Drama / Cozy').slice(0, 40),
      status: (['watchlist', 'watching', 'watched'].includes(req.body?.status)
        ? req.body.status
        : 'watchlist') as 'watchlist' | 'watching' | 'watched',
      progressLabel: String(req.body?.progressLabel ?? 'Ep 1').slice(0, 40),
      createdAt: new Date().toISOString(),
    };
    i2Store.watchList.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ item: created });
  });

  router.patch('/lifestyle/watch/:id', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const item = i2Store.watchList.find((w) => w.id === id);
    if (item) {
      if (['watchlist', 'watching', 'watched'].includes(req.body?.status)) item.status = req.body.status;
      if (typeof req.body?.progressLabel === 'string') item.progressLabel = req.body.progressLabel.slice(0, 40);
      if (typeof req.body?.rating === 'number' && req.body.rating >= 1 && req.body.rating <= 5) {
        if (viewer === 'idriss') item.ratingIdriss = req.body.rating;
        else item.ratingImane = req.body.rating;
      }
      await persistI2Snapshot();
    }
    res.json({ item });
  });

  router.delete('/lifestyle/watch/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.watchList = i2Store.watchList.filter((w) => w.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/lifestyle/radio', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    if (!title) {
      res.status(400).json({ error: 'Track title required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      addedBy: viewer,
      title,
      artist: String(req.body?.artist ?? '').trim().slice(0, 80),
      linkUrl: String(req.body?.linkUrl ?? '').trim().slice(0, 300),
      dedicationNote: String(req.body?.dedicationNote ?? '').trim().slice(0, 180),
      createdAt: new Date().toISOString(),
    };
    i2Store.radioPlaylist.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ track: created });
  });

  router.delete('/lifestyle/radio/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.radioPlaylist = i2Store.radioPlaylist.filter((r) => r.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/lifestyle/recipes', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const ingredients = Array.isArray(req.body?.ingredients)
      ? req.body.ingredients.map((i: unknown) => String(i).trim().slice(0, 80)).filter(Boolean)
      : String(req.body?.ingredients ?? '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
    if (!title || ingredients.length === 0) {
      res.status(400).json({ error: 'Recipe title and ingredients required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      addedBy: viewer,
      title,
      ingredients,
      instructions: String(req.body?.instructions ?? '').trim().slice(0, 2000),
      mealDay: typeof req.body?.mealDay === 'string' ? req.body.mealDay.slice(0, 24) : undefined,
      createdAt: new Date().toISOString(),
    };
    i2Store.recipes.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ recipe: created });
  });

  router.post('/lifestyle/recipes/:id/to-grocery', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const recipe = i2Store.recipes.find((r) => r.id === id);
    if (!recipe) {
      res.status(404).json({ error: 'Recipe not found.' });
      return;
    }
    const now = new Date().toISOString();
    for (const ing of recipe.ingredients) {
      i2Store.tasks.unshift({
        id: i2Store.allocateId(),
        creatorUsername: viewer,
        assignedTo: 'both',
        title: `${ing} (${recipe.title})`,
        listType: 'grocery',
        priority: 'medium',
        dueDate: '',
        completed: false,
        createdAt: now,
      });
    }
    await persistI2Snapshot();
    res.json({ addedCount: recipe.ingredients.length });
  });

  router.post('/lifestyle/travel', async (req, res) => {
    const viewer = resolveViewer(req);
    const destination = String(req.body?.destination ?? '').trim().slice(0, 90);
    if (!destination) {
      res.status(400).json({ error: 'Destination required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      createdBy: viewer,
      destination,
      startDate: String(req.body?.startDate ?? '').slice(0, 12),
      endDate: String(req.body?.endDate ?? '').slice(0, 12),
      accommodation: String(req.body?.accommodation ?? '').trim().slice(0, 140),
      estimatedBudgetMad: Math.max(0, Number(req.body?.estimatedBudgetMad ?? 0)),
      itineraryNotes: String(req.body?.itineraryNotes ?? '').trim().slice(0, 1200),
      packingChecklist: Array.isArray(req.body?.packingChecklist)
        ? req.body.packingChecklist.map((p: unknown, idx: number) => ({
            id: `pack_${idx}_${Date.now()}`,
            label: String(p).slice(0, 80),
            packed: false,
          }))
        : [
            { id: `pack_1_${Date.now()}`, label: 'Passports & IDs', packed: false },
            { id: `pack_2_${Date.now()}`, label: 'Phone Chargers & Power Bank', packed: false },
          ],
      createdAt: new Date().toISOString(),
    };
    i2Store.travelPlans.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ plan: created });
  });

  router.patch('/lifestyle/travel/:id', async (req, res) => {
    const id = Number(req.params.id);
    const plan = i2Store.travelPlans.find((p) => p.id === id);
    if (plan && typeof req.body?.togglePackId === 'string') {
      const item = plan.packingChecklist.find((p) => p.id === req.body.togglePackId);
      if (item) item.packed = !item.packed;
      await persistI2Snapshot();
    }
    res.json({ plan });
  });

  router.post('/lifestyle/subscriptions', async (req, res) => {
    const name = String(req.body?.name ?? '').trim().slice(0, 80);
    const amount = Number(req.body?.amount ?? 0);
    if (!name || !Number.isFinite(amount) || amount <= 0) {
      res.status(400).json({ error: 'Subscription name and positive amount required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      name,
      amount: Math.round(amount * 100) / 100,
      currency: (['MAD', 'EUR', 'USD'].includes(req.body?.currency) ? req.body.currency : 'MAD') as 'MAD' | 'EUR' | 'USD',
      cycle: (req.body?.cycle === 'yearly' ? 'yearly' : 'monthly') as 'monthly' | 'yearly',
      renewalDay: String(req.body?.renewalDay ?? '01').slice(0, 12),
      paidBy: (['idriss', 'imane', 'split'].includes(req.body?.paidBy) ? req.body.paidBy : 'split') as PartnerUsername | 'split',
    };
    i2Store.subscriptions.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ subscription: created });
  });

  router.delete('/lifestyle/subscriptions/:id', async (req, res) => {
    const id = Number(req.params.id);
    i2Store.subscriptions = i2Store.subscriptions.filter((s) => s.id !== id);
    await persistI2Snapshot();
    res.json({ ok: true });
  });

  router.post('/lifestyle/decisions', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    if (!title) {
      res.status(400).json({ error: 'Decision topic required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      createdBy: viewer,
      title,
      pros: Array.isArray(req.body?.pros) ? req.body.pros.map((s: unknown) => String(s).slice(0, 100)) : [],
      cons: Array.isArray(req.body?.cons) ? req.body.cons.map((s: unknown) => String(s).slice(0, 100)) : [],
      votes: { idriss: null, imane: null },
    };
    i2Store.decisions.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ decision: created });
  });

  router.post('/lifestyle/decisions/:id/vote', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const d = i2Store.decisions.find((x) => x.id === id);
    if (d && ['yes', 'no', 'discuss'].includes(req.body?.vote)) {
      d.votes[viewer] = req.body.vote;
      await persistI2Snapshot();
    }
    res.json({ decision: d });
  });

  router.post('/lifestyle/support', async (req, res) => {
    const viewer = resolveViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 100);
    const body = String(req.body?.body ?? '').trim().slice(0, 1000);
    if (!title || !body) {
      res.status(400).json({ error: 'Title and reflection text required.' });
      return;
    }
    const created = {
      id: i2Store.allocateId(),
      authorUsername: viewer,
      kind: (['weekly_reflection', 'apology', 'promise', 'agreement', 'boundary'].includes(req.body?.kind)
        ? req.body.kind
        : 'weekly_reflection') as typeof i2Store.supportReflections[number]['kind'],
      title,
      body,
      acknowledgedByPartner: false,
      createdAt: new Date().toISOString(),
    };
    i2Store.supportReflections.unshift(created);
    await persistI2Snapshot();
    res.status(201).json({ item: created });
  });

  router.post('/lifestyle/support/:id/ack', async (req, res) => {
    const viewer = resolveViewer(req);
    const id = Number(req.params.id);
    const item = i2Store.supportReflections.find((x) => x.id === id);
    if (item && item.authorUsername !== viewer) {
      item.acknowledgedByPartner = true;
      await persistI2Snapshot();
    }
    res.json({ item });
  });

  // ==================== WELLNESS: CONSENT-GUARDED EMERGENCY CARD & PERSONAL HABITS ====================

  router.get('/wellness/emergency', (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const myCard = i2Store.emergencyCards[viewer] ?? null;
    const partnerPermitted = i2Store.consent[partner].emergency_card_visible === true;
    const partnerCard = partnerPermitted ? i2Store.emergencyCards[partner] ?? null : null;
    if (partnerPermitted && partnerCard) {
      i2Store.recordSensitiveAccess(
        viewer,
        partner,
        'emergency_card_view',
        'Viewed partner-permitted emergency card',
        'Explicit consent active'
      );
    }
    res.json({
      myCard,
      partnerCard,
      partnerPermitted,
      blockedReason: partnerPermitted ? null : 'hidden_by_consent',
    });
  });

  router.put('/wellness/emergency', async (req, res) => {
    const viewer = resolveViewer(req);
    const card = {
      ownerUsername: viewer,
      bloodType: String(req.body?.bloodType ?? '').trim().slice(0, 16),
      allergies: String(req.body?.allergies ?? '').trim().slice(0, 240),
      medications: String(req.body?.medications ?? '').trim().slice(0, 240),
      emergencyContact: String(req.body?.emergencyContact ?? '').trim().slice(0, 160),
      importantNotes: String(req.body?.importantNotes ?? '').trim().slice(0, 400),
      selfEnteredDisclaimer: true as const,
      updatedAt: new Date().toISOString(),
    };
    i2Store.emergencyCards[viewer] = card;
    await persistI2Snapshot();
    res.json({ myCard: card });
  });

  router.get('/wellness/habits', (req, res) => {
    const viewer = resolveViewer(req);
    res.json({ habits: i2Store.habits.filter((h) => h.ownerUsername === viewer).slice(0, 30) });
  });

  router.post('/wellness/habits', async (req, res) => {
    const viewer = resolveViewer(req);
    const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(String(req.body?.dateKey ?? ''))
      ? String(req.body.dateKey)
      : new Date().toISOString().slice(0, 10);
    const existing = i2Store.habits.find((h) => h.ownerUsername === viewer && h.dateKey === dateKey);
    const entry = {
      id: existing?.id ?? i2Store.allocateId(),
      ownerUsername: viewer,
      dateKey,
      waterGlasses: Math.max(0, Math.min(20, Number(req.body?.waterGlasses ?? existing?.waterGlasses ?? 0))),
      sleepHours: Math.max(0, Math.min(18, Number(req.body?.sleepHours ?? existing?.sleepHours ?? 7))),
      walkMinutes: Math.max(0, Math.min(600, Number(req.body?.walkMinutes ?? existing?.walkMinutes ?? 0))),
      studyMinutes: Math.max(0, Math.min(900, Number(req.body?.studyMinutes ?? existing?.studyMinutes ?? 0))),
      meditationMinutes: Math.max(0, Math.min(300, Number(req.body?.meditationMinutes ?? existing?.meditationMinutes ?? 0))),
      note: String(req.body?.note ?? existing?.note ?? '').trim().slice(0, 200),
    };
    if (!existing) {
      i2Store.habits.unshift(entry);
    } else {
      Object.assign(existing, entry);
    }
    await persistI2Snapshot();
    res.json({ habit: entry, habits: i2Store.habits.filter((h) => h.ownerUsername === viewer).slice(0, 30) });
  });

  // ==================== WEBRTC AUDIO/VIDEO CALL SIGNALING & NOTIFICATIONS PREFS ====================

  router.get('/calls/history', (_req, res) => {
    res.json({ callLogs: i2Store.callLogs.slice(0, 30) });
  });

  router.post('/calls/signal', async (req, res) => {
    const viewer = resolveViewer(req);
    const partner = getPartnerUsername(viewer);
    const type = (['offer', 'answer', 'ice', 'end', 'ring'].includes(req.body?.type)
      ? req.body.type
      : 'ring') as CallSignalEvent['type'];
    const mode = req.body?.mode === 'video' ? 'video' : 'audio';
    const signal: CallSignalEvent = {
      id: i2Store.allocateId(),
      from: viewer,
      to: partner,
      type,
      mode,
      payload: req.body?.payload ?? null,
      createdAt: new Date().toISOString(),
    };

    if (type === 'ring' || type === 'offer') {
      const existingRinging = i2Store.callLogs.find((c) => c.status === 'ringing' || c.status === 'active');
      if (!existingRinging) {
        i2Store.callLogs.unshift({
          id: i2Store.allocateId(),
          caller: viewer,
          callee: partner,
          mode,
          status: type === 'offer' ? 'active' : 'ringing',
          startedAt: signal.createdAt,
        });
      }
    } else if (type === 'answer') {
      const current = i2Store.callLogs.find((c) => c.status === 'ringing');
      if (current) current.status = 'active';
    } else if (type === 'end') {
      const current = i2Store.callLogs.find((c) => c.status === 'ringing' || c.status === 'active');
      if (current) {
        current.status = 'ended';
        current.endedAt = signal.createdAt;
        i2Store.recordEvent('call_ended', viewer, { mode });
      }
    }

    emitLiveUpdate('call_signal', viewer, { signal });
    await persistI2Snapshot();
    res.json({ ok: true, signal, callLogs: i2Store.callLogs.slice(0, 20) });
  });

  router.patch('/notifications/prefs', async (req, res) => {
    const viewer = resolveViewer(req);
    const prefs = i2Store.workspace.perUserNotifications[viewer];
    const body = req.body ?? {};
    if (typeof body.quietHoursEnabled === 'boolean') prefs.quietHoursEnabled = body.quietHoursEnabled;
    if (typeof body.quietStart === 'string' && /^\d{2}:\d{2}$/.test(body.quietStart)) prefs.quietStart = body.quietStart;
    if (typeof body.quietEnd === 'string' && /^\d{2}:\d{2}$/.test(body.quietEnd)) prefs.quietEnd = body.quietEnd;
    if (typeof body.lowDataMode === 'boolean') prefs.lowDataMode = body.lowDataMode;
    if (typeof body.batterySaverMode === 'boolean') prefs.batterySaverMode = body.batterySaverMode;
    if (typeof body.ramadanMode === 'boolean') prefs.ramadanMode = body.ramadanMode;
    if (body.categories && typeof body.categories === 'object') {
      for (const k of Object.keys(prefs.categories) as Array<keyof typeof prefs.categories>) {
        if (typeof body.categories[k] === 'boolean') {
          prefs.categories[k] = body.categories[k];
        }
      }
    }
    await persistI2Snapshot();
    res.json({ notifications: prefs });
  });

  return router;
}

type WorkspaceConfigCountdownCategory =
  | 'meeting'
  | 'anniversary'
  | 'birthday'
  | 'holiday'
  | 'trip'
  | 'custom';
