import type { PartnerUsername } from './journeyLogic.ts';
import type { ConsentSettings, StoredLocationRecord } from './i2Types.ts';

const EARTH_RADIUS_METERS = 6_371_000;

export function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes straight-line distance in meters between two WGS84 coordinates using Haversine.
 */
export function calculateHaversineMeters(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  if (
    !Number.isFinite(lat1) ||
    !Number.isFinite(lng1) ||
    !Number.isFinite(lat2) ||
    !Number.isFinite(lng2)
  ) {
    throw new Error('Invalid coordinates');
  }
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(EARTH_RADIUS_METERS * c);
}

/**
 * Formats straight-line distance cleanly in meters or kilometers.
 */
export function formatDistance(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  if (meters < 10_000) return `${(meters / 1000).toFixed(2)} km`;
  return `${Math.round(meters / 1000)} km`;
}

/**
 * Snaps coordinates to an approximate ~1.5 km grid for privacy-preserving approximate sharing.
 */
export function snapApproximateCoords(lat: number, lng: number): { lat: number; lng: number } {
  const step = 0.014; // ~1.55 km latitude
  return {
    lat: Number((Math.round(lat / step) * step).toFixed(4)),
    lng: Number((Math.round(lng / step) * step).toFixed(4)),
  };
}

/**
 * Marks location data stale after 30 minutes by default.
 */
export function isLocationStale(updatedAtIso: string, maxAgeMinutes = 30): boolean {
  const ts = Date.parse(updatedAtIso);
  if (!Number.isFinite(ts)) return true;
  return Date.now() - ts > maxAgeMinutes * 60_000;
}

/**
 * Computes straight-line partner distance only when BOTH partners have authorized `gps_distance`
 * (or viewer asks with both having active coordinates + active consent).
 */
export function computeAuthorizedDistance(
  viewer: PartnerUsername,
  locations: Record<PartnerUsername, StoredLocationRecord | null>,
  consents: Record<PartnerUsername, ConsentSettings>
): {
  available: boolean;
  reason?: string;
  meters: number | null;
  formatted: string;
  lastUpdatedAt: string | null;
  stale: boolean;
} {
  const partner: PartnerUsername = viewer === 'idriss' ? 'imane' : 'idriss';
  const myConsent = consents[viewer];
  const partnerConsent = consents[partner];

  if (!partnerConsent.gps_distance && !partnerConsent.gps_map) {
    return {
      available: false,
      reason: 'partner_paused',
      meters: null,
      formatted: 'Paused',
      lastUpdatedAt: null,
      stale: true,
    };
  }

  if (!myConsent.gps_distance && !myConsent.gps_map) {
    return {
      available: false,
      reason: 'viewer_paused',
      meters: null,
      formatted: 'Enable your location share to measure',
      lastUpdatedAt: null,
      stale: true,
    };
  }

  const myLoc = locations[viewer];
  const partnerLoc = locations[partner];
  if (!myLoc || !partnerLoc) {
    return {
      available: false,
      reason: 'missing_fix',
      meters: null,
      formatted: 'Waiting for GPS update',
      lastUpdatedAt: partnerLoc?.updatedAt ?? myLoc?.updatedAt ?? null,
      stale: true,
    };
  }

  const partnerCoords =
    partnerConsent.gps_precision === 'approximate'
      ? snapApproximateCoords(partnerLoc.lat, partnerLoc.lng)
      : { lat: partnerLoc.lat, lng: partnerLoc.lng };

  const meters = calculateHaversineMeters(
    myLoc.lat,
    myLoc.lng,
    partnerCoords.lat,
    partnerCoords.lng
  );
  const oldest =
    Date.parse(myLoc.updatedAt) < Date.parse(partnerLoc.updatedAt)
      ? myLoc.updatedAt
      : partnerLoc.updatedAt;

  return {
    available: true,
    meters,
    formatted: formatDistance(meters),
    lastUpdatedAt: partnerLoc.updatedAt,
    stale: isLocationStale(oldest),
  };
}
