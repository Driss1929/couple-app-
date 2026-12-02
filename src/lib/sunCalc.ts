/**
 * Zero-API astronomical sunrise, sunset, golden hour & lunar phase helper
 * for the Virtual Sunset and Our Little Sky widgets.
 */

const RAD = Math.PI / 180;

export interface SkyTelemetry {
  sunriseUtcHour: number;
  sunsetUtcHour: number;
  sunriseLabel: string;
  sunsetLabel: string;
  isDaylightNow: boolean;
  moonPhaseName: string;
  moonEmoji: string;
  moonIlluminationPct: number;
}

function dayOfYear(d: Date): number {
  const start = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000);
}

function formatHourOffset(utcHour: number, tzOffsetHours: number): string {
  const local = ((utcHour + tzOffsetHours) % 24 + 24) % 24;
  const h = Math.floor(local);
  const m = Math.round((local - h) * 60) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getMoonPhase(date = new Date()): {
  name: string;
  emoji: string;
  illuminationPct: number;
} {
  // Known new moon epoch: 2000-01-06T18:14:00Z
  const synodicDays = 29.53058867;
  const epochMs = Date.UTC(2000, 0, 6, 18, 14, 0);
  const daysSince = (date.getTime() - epochMs) / 86_400_000;
  const phase = ((daysSince % synodicDays) + synodicDays) % synodicDays / synodicDays;
  const illuminationPct = Math.round((1 - Math.cos(phase * 2 * Math.PI)) * 50);

  if (phase < 0.0625 || phase >= 0.9375) return { name: 'New Moon', emoji: '🌑', illuminationPct };
  if (phase < 0.1875) return { name: 'Waxing Crescent', emoji: '🌒', illuminationPct };
  if (phase < 0.3125) return { name: 'First Quarter', emoji: '🌓', illuminationPct };
  if (phase < 0.4375) return { name: 'Waxing Gibbous', emoji: '🌔', illuminationPct };
  if (phase < 0.5625) return { name: 'Full Moon', emoji: '🌕', illuminationPct };
  if (phase < 0.6875) return { name: 'Waning Gibbous', emoji: '🌖', illuminationPct };
  if (phase < 0.8125) return { name: 'Last Quarter', emoji: '🌗', illuminationPct };
  return { name: 'Waning Crescent', emoji: '🌘', illuminationPct };
}

export function computeCitySky(
  lat: number,
  lng: number,
  tzOffsetHours = 1,
  date = new Date()
): SkyTelemetry {
  const n = dayOfYear(date);
  const declination = 23.44 * Math.sin(((360 / 365) * (n - 81)) * RAD);
  const latRad = lat * RAD;
  const declRad = declination * RAD;
  const cosH = Math.max(
    -0.99,
    Math.min(0.99, (Math.cos(90.833 * RAD) - Math.sin(latRad) * Math.sin(declRad)) / (Math.cos(latRad) * Math.cos(declRad)))
  );
  const hourAngleDeg = Math.acos(cosH) / RAD;
  const solarNoonUtc = 12 - lng / 15;
  const sunriseUtcHour = solarNoonUtc - hourAngleDeg / 15;
  const sunsetUtcHour = solarNoonUtc + hourAngleDeg / 15;

  const nowUtcHour = date.getUTCHours() + date.getUTCMinutes() / 60;
  const norm = (h: number) => ((h % 24) + 24) % 24;
  const sr = norm(sunriseUtcHour);
  const ss = norm(sunsetUtcHour);
  const isDaylightNow = sr < ss ? nowUtcHour >= sr && nowUtcHour <= ss : nowUtcHour >= sr || nowUtcHour <= ss;

  const moon = getMoonPhase(date);
  return {
    sunriseUtcHour: sr,
    sunsetUtcHour: ss,
    sunriseLabel: formatHourOffset(sr, tzOffsetHours),
    sunsetLabel: formatHourOffset(ss, tzOffsetHours),
    isDaylightNow,
    moonPhaseName: moon.name,
    moonEmoji: moon.emoji,
    moonIlluminationPct: moon.illuminationPct,
  };
}
