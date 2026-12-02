import type { PartnerUsername } from '../lib/journeyLogic.ts';

/**
 * Dependency-free deterministic validation schemas usable on Web, Express API, and React Native.
 */

export type ValidationResult<T> =
  | {
      ok: true;
      data: T;
    }
  | {
      ok: false;
      error: string;
    };

export function isPartnerUsername(v: unknown): v is PartnerUsername {
  return v === 'idriss' || v === 'imane';
}

export function isIsoDateKey(v: unknown): v is string {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
}

export function validateCoordinates(
  latRaw: unknown,
  lngRaw: unknown
): { ok: true; lat: number; lng: number } | { ok: false; error: string } {
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return { ok: false, error: 'Valid latitude (-90..90) and longitude (-180..180) are required.' };
  }
  return { ok: true, lat, lng };
}

export function validatePinFormat(pinRaw: unknown): { ok: true; pin: string } | { ok: false; error: string } {
  const pin = String(pinRaw ?? '').trim();
  if (!/^\d{4,8}$/.test(pin)) {
    return { ok: false, error: 'PIN must contain 4 to 8 numeric digits.' };
  }
  return { ok: true, pin };
}

export function validateNonEmptyText(
  raw: unknown,
  label: string,
  maxLength = 2000
): { ok: true; text: string } | { ok: false; error: string } {
  const text = String(raw ?? '').trim().slice(0, maxLength);
  if (!text) {
    return { ok: false, error: `${label} is required.` };
  }
  return { ok: true, text };
}

export function validatePositiveAmount(
  raw: unknown,
  label = 'Amount'
): { ok: true; amount: number } | { ok: false; error: string } {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) {
    return { ok: false, error: `${label} must be greater than zero.` };
  }
  return { ok: true, amount: Math.round(n * 100) / 100 };
}

export function validatePgSafeContent(text: string): boolean {
  const blocked = /\b(nsfw|explicit|porn|erotic|nude|naked|fetish|kink)\b/i;
  return !blocked.test(text);
}
