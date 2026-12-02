import type { PartnerUsername } from './journeyLogic.ts';
import { snapApproximateCoords } from './geo.ts';
import type {
  ConsentSettings,
  JournalEntry,
  StoredLocationRecord,
  VaultDocument,
  WishlistGiftItem,
} from './i2Types.ts';

export function filterJournalsForViewer(
  journals: JournalEntry[],
  viewer: PartnerUsername,
  todayKey = new Date().toISOString().slice(0, 10)
): JournalEntry[] {
  return journals.filter((j) => {
    if (j.authorUsername === viewer) return true;
    if (j.visibility === 'private') return false;
    if (j.visibility === 'shared_now') return true;
    if (j.visibility === 'scheduled') {
      return Boolean(j.unlockDate && j.unlockDate <= todayKey);
    }
    return false;
  });
}

export function filterWishlistForViewer(
  items: WishlistGiftItem[],
  viewer: PartnerUsername
): WishlistGiftItem[] {
  return items.filter((item) => {
    // Secret gift ideas planned by owner for viewer must NEVER be visible to viewer!
    if (item.isSecretSurprise && item.ownerUsername !== viewer && item.targetFor === viewer) {
      return false;
    }
    return true;
  });
}

export function filterVaultForViewer(
  docs: VaultDocument[],
  viewer: PartnerUsername
): VaultDocument[] {
  return docs.filter((d) => d.ownerUsername === viewer || d.visibility === 'shared');
}

export function filterPartnerLocationForViewer(
  partnerLocation: StoredLocationRecord | null,
  partnerConsent: ConsentSettings
): {
  shared: boolean;
  precision: 'none' | 'approximate' | 'precise';
  location: { lat: number; lng: number; accuracyMeters: number; updatedAt: string; cityLabel?: string } | null;
} {
  if (!partnerConsent.gps_map || !partnerLocation) {
    return { shared: false, precision: 'none', location: null };
  }
  if (partnerConsent.gps_precision === 'approximate') {
    const snapped = snapApproximateCoords(partnerLocation.lat, partnerLocation.lng);
    return {
      shared: true,
      precision: 'approximate',
      location: {
        lat: snapped.lat,
        lng: snapped.lng,
        accuracyMeters: Math.max(1500, partnerLocation.accuracyMeters),
        updatedAt: partnerLocation.updatedAt,
        cityLabel: partnerLocation.cityLabel,
      },
    };
  }
  return {
    shared: true,
    precision: 'precise',
    location: {
      lat: partnerLocation.lat,
      lng: partnerLocation.lng,
      accuracyMeters: partnerLocation.accuracyMeters,
      updatedAt: partnerLocation.updatedAt,
      cityLabel: partnerLocation.cityLabel,
    },
  };
}

export function isValidHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
