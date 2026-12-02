import type { ConsentSettings, CyclePeriodLog, CycleWellnessLog } from './i2Types.ts';

export type CyclePhaseId =
  | 'menstrual'
  | 'follicular'
  | 'ovulatory_window'
  | 'luteal'
  | 'unknown';

export interface CycleInsights {
  hasEnoughData: boolean;
  loggedCyclesCount: number;
  averageCycleLength: number | null;
  averagePeriodLength: number | null;
  cycleDay: number | null;
  isIrregular: boolean;
  uncertaintyDays: number;
  estimatedPhase: CyclePhaseId;
  estimatedNextPeriodStart: string | null;
  estimatedNextPeriodWindowEnd: string | null;
  estimatedOvulationDate: string | null;
  disclaimer: string;
}

function parseDayUtc(dateKey: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const ts = Date.parse(`${dateKey}T00:00:00Z`);
  return Number.isFinite(ts) ? ts : null;
}

function addDaysUtc(dateKey: string, days: number): string {
  const ts = parseDayUtc(dateKey);
  if (ts === null) return dateKey;
  return new Date(ts + days * 86_400_000).toISOString().slice(0, 10);
}

function diffDaysUtc(laterKey: string, earlierKey: string): number {
  const a = parseDayUtc(laterKey);
  const b = parseDayUtc(earlierKey);
  if (a === null || b === null) return 0;
  return Math.round((a - b) / 86_400_000);
}

/**
 * Calculates statistical estimates from Imane's logged menstrual cycles.
 * Never claims medical diagnosis or contraception certainty.
 */
export function computeCycleInsights(
  periods: CyclePeriodLog[],
  todayKey = new Date().toISOString().slice(0, 10)
): CycleInsights {
  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate));
  const disclaimer =
    'Estimates are based only on logged dates and cycle averages. They are not medical diagnoses and must not be used as contraception.';

  if (sorted.length === 0) {
    return {
      hasEnoughData: false,
      loggedCyclesCount: 0,
      averageCycleLength: null,
      averagePeriodLength: null,
      cycleDay: null,
      isIrregular: false,
      uncertaintyDays: 4,
      estimatedPhase: 'unknown',
      estimatedNextPeriodStart: null,
      estimatedNextPeriodWindowEnd: null,
      estimatedOvulationDate: null,
      disclaimer,
    };
  }

  // Period lengths (default 5 if end date omitted)
  const periodDurations: number[] = [];
  for (const p of sorted) {
    if (p.endDate) {
      const len = diffDaysUtc(p.endDate, p.startDate) + 1;
      if (len >= 1 && len <= 15) periodDurations.push(len);
    }
  }
  const averagePeriodLength =
    periodDurations.length > 0
      ? Math.round(periodDurations.reduce((s, v) => s + v, 0) / periodDurations.length)
      : 5;

  // Cycle intervals between consecutive period starts
  const cycleLengths: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const gap = diffDaysUtc(sorted[i].startDate, sorted[i - 1].startDate);
    if (gap >= 15 && gap <= 65) {
      cycleLengths.push(gap);
    }
  }

  const averageCycleLength =
    cycleLengths.length > 0
      ? Math.round(cycleLengths.reduce((s, v) => s + v, 0) / cycleLengths.length)
      : 28;

  let uncertaintyDays = cycleLengths.length === 0 ? 4 : 2;
  let isIrregular = false;
  if (cycleLengths.length >= 2) {
    const min = Math.min(...cycleLengths);
    const max = Math.max(...cycleLengths);
    const spread = max - min;
    if (spread > 7) {
      isIrregular = true;
      uncertaintyDays = Math.min(8, Math.ceil(spread / 2));
    }
  }

  const latest = sorted[sorted.length - 1];
  const rawDay = diffDaysUtc(todayKey, latest.startDate) + 1;
  const cycleDay = rawDay >= 1 ? rawDay : 1;

  let estimatedPhase: CyclePhaseId = 'unknown';
  if (cycleDay <= averagePeriodLength) {
    estimatedPhase = 'menstrual';
  } else if (cycleDay < Math.max(averagePeriodLength + 1, averageCycleLength - 16)) {
    estimatedPhase = 'follicular';
  } else if (cycleDay <= averageCycleLength - 11) {
    estimatedPhase = 'ovulatory_window';
  } else {
    estimatedPhase = 'luteal';
  }

  const estimatedNextPeriodStart = addDaysUtc(latest.startDate, averageCycleLength);
  const estimatedNextPeriodWindowEnd = addDaysUtc(estimatedNextPeriodStart, uncertaintyDays);
  const estimatedOvulationDate = addDaysUtc(estimatedNextPeriodStart, -14);

  return {
    hasEnoughData: true,
    loggedCyclesCount: sorted.length,
    averageCycleLength,
    averagePeriodLength,
    cycleDay,
    isIrregular,
    uncertaintyDays,
    estimatedPhase,
    estimatedNextPeriodStart,
    estimatedNextPeriodWindowEnd,
    estimatedOvulationDate,
    disclaimer,
  };
}

export interface PartnerCycleSummary {
  sharedAny: boolean;
  estimatedPhase?: CyclePhaseId;
  estimatedNextPeriodStart?: string | null;
  uncertaintyDays?: number;
  latestWellness?: {
    dateKey: string;
    energyLevel: number;
    painLevel: number;
    sleepHours: number;
  } | null;
  sharedSymptoms?: string[];
  supportRequest?: string | null;
  supportiveTips: string[];
  disclaimer: string;
}

/**
 * Respectful general partner tips that never stereotype or blame mood on menstruation.
 */
export function getSupportivePartnerTips(phase?: CyclePhaseId, supportRequest?: string | null): string[] {
  const tips: string[] = [
    'Ask gently how she is feeling today without assuming.',
    'Offer practical help with errands, tea, or cozy comfort if she wants.',
  ];
  if (supportRequest && supportRequest.trim()) {
    tips.unshift(`Requested support: "${supportRequest.trim()}"`);
  }
  if (phase === 'menstrual') {
    tips.push('Warm drinks, rest time, and extra patience are always thoughtful.');
  }
  return tips;
}

/**
 * Strictly filters Imane's cycle & wellness data before returning to Idriss.
 * Never returns raw period history, private notes, or unshared categories.
 */
export function filterCycleForPartner(
  insights: CycleInsights,
  wellnessLogs: CycleWellnessLog[],
  imaneConsent: ConsentSettings
): PartnerCycleSummary {
  const anyAllowed =
    imaneConsent.cycle_phase ||
    imaneConsent.cycle_next_period ||
    imaneConsent.cycle_wellness ||
    imaneConsent.cycle_symptoms ||
    imaneConsent.cycle_support;

  if (!anyAllowed) {
    return {
      sharedAny: false,
      supportiveTips: [],
      disclaimer: insights.disclaimer,
    };
  }

  const latestLog = [...wellnessLogs].sort((a, b) => b.dateKey.localeCompare(a.dateKey))[0] ?? null;

  return {
    sharedAny: true,
    estimatedPhase: imaneConsent.cycle_phase ? insights.estimatedPhase : undefined,
    estimatedNextPeriodStart: imaneConsent.cycle_next_period
      ? insights.estimatedNextPeriodStart
      : undefined,
    uncertaintyDays: imaneConsent.cycle_next_period ? insights.uncertaintyDays : undefined,
    latestWellness:
      imaneConsent.cycle_wellness && latestLog
        ? {
            dateKey: latestLog.dateKey,
            energyLevel: latestLog.energyLevel,
            painLevel: latestLog.painLevel,
            sleepHours: latestLog.sleepHours,
          }
        : undefined,
    sharedSymptoms:
      imaneConsent.cycle_symptoms && latestLog ? [...latestLog.symptoms] : undefined,
    supportRequest:
      imaneConsent.cycle_support && latestLog ? latestLog.supportRequest || null : undefined,
    supportiveTips: getSupportivePartnerTips(
      imaneConsent.cycle_phase ? insights.estimatedPhase : undefined,
      imaneConsent.cycle_support ? latestLog?.supportRequest : null
    ),
    disclaimer: insights.disclaimer,
  };
}
