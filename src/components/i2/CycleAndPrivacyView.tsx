import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Download,
  Eye,
  HeartPulse,
  Lock,
  Palette,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import type { CycleInsights, PartnerCycleSummary } from '../../lib/cycleEngine.ts';
import { pickText } from '../../lib/i18n.ts';
import type {
  ConsentSettings,
  CyclePeriodLog,
  CycleWellnessLog,
  ExperienceMode,
  SensitiveAccessLogEntry,
  ThemePreset,
  WorkspaceConfig,
} from '../../lib/i2Types.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';
import { PWAInstallCard } from '../PWAControls.tsx';
import { SupportAndCareExtras } from './SupportAndCareExtras.tsx';

interface CycleAndPrivacyViewProps {
  user: AuthUser;
  lang: LanguageCode;
  workspace: Omit<WorkspaceConfig, 'perUserVaultPinHash'>;
  onWorkspaceUpdated: () => Promise<void> | void;
}

const THEME_PRESETS: Array<{ id: ThemePreset; label: string; swatch: string }> = [
  { id: 'romantic_cream', label: 'Romantic Cream', swatch: '#FCF8F7' },
  { id: 'burgundy', label: 'Royal Burgundy', swatch: '#7A1C3D' },
  { id: 'midnight', label: 'Midnight Stars', swatch: '#120D14' },
  { id: 'soft_lavender', label: 'Soft Lavender', swatch: '#F5F0FA' },
  { id: 'ocean_blue', label: 'Mediterranean', swatch: '#EEF5FA' },
  { id: 'forest_green', label: 'Atlas Cedar', swatch: '#EEF5F0' },
  { id: 'ramadan', label: 'Warm Lantern', swatch: '#FAF3E6' },
];

export function CycleAndPrivacyView({
  user,
  lang,
  workspace,
  onWorkspaceUpdated,
}: CycleAndPrivacyViewProps) {
  const [consent, setConsent] = useState<ConsentSettings | null>(null);
  const [accessLogs, setAccessLogs] = useState<SensitiveAccessLogEntry[]>([]);

  // Cycle state
  const [isCycleOwner, setIsCycleOwner] = useState(user.username === 'imane');
  const [periods, setPeriods] = useState<CyclePeriodLog[]>([]);
  const [wellness, setWellness] = useState<CycleWellnessLog[]>([]);
  const [insights, setInsights] = useState<CycleInsights | null>(null);
  const [partnerCycleSummary, setPartnerCycleSummary] = useState<PartnerCycleSummary | null>(null);

  const [pStart, setPStart] = useState(() => new Date().toISOString().slice(0, 10));
  const [pEnd, setPEnd] = useState('');
  const [pFlow, setPFlow] = useState<'light' | 'medium' | 'heavy'>('medium');

  const [painLevel, setPainLevel] = useState(1);
  const [energyLevel, setEnergyLevel] = useState(3);
  const [supportReq, setSupportReq] = useState('');

  const loadAll = useCallback(async () => {
    const [cRes, cycRes] = await Promise.all([
      apiFetch<{ myConsent: ConsentSettings; accessLogs: SensitiveAccessLogEntry[] }>('/api/i2/consent'),
      apiFetch<{
        isOwner: boolean;
        periods?: CyclePeriodLog[];
        wellness?: CycleWellnessLog[];
        insights?: CycleInsights;
        partnerSummary?: PartnerCycleSummary;
      }>('/api/i2/cycle'),
    ]);
    setConsent(cRes.myConsent);
    setAccessLogs(cRes.accessLogs);
    setIsCycleOwner(cycRes.isOwner);
    if (cycRes.isOwner) {
      setPeriods(cycRes.periods ?? []);
      setWellness(cycRes.wellness ?? []);
      setInsights(cycRes.insights ?? null);
    } else {
      setPartnerCycleSummary(cycRes.partnerSummary ?? null);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll, user.username]);

  const toggleConsent = async (key: keyof ConsentSettings, value: boolean | string) => {
    const res = await apiFetch<{ myConsent: ConsentSettings }>('/api/i2/consent', {
      method: 'PATCH',
      body: JSON.stringify({ [key]: value }),
    });
    setConsent(res.myConsent);
    await loadAll();
  };

  const updateWorkspacePref = async (patch: {
    experienceMode?: ExperienceMode;
    themePreset?: ThemePreset;
  }) => {
    await apiFetch('/api/i2/workspace', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await onWorkspaceUpdated();
  };

  const exportPersonalJson = async () => {
    const data = await apiFetch<Record<string, unknown>>('/api/i2/export');
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `i2-universe-export-${user.username}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentMode = workspace.perUserMode[user.username] ?? 'universe';
  const currentPreset = workspace.perUserThemePreset[user.username] ?? 'romantic_cream';

  return (
    <div className="space-y-6 mt-6">
      {/* 1. Experience Mode, Theme Preset & PWA Install */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Palette size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
            {pickText(lang, 'Universe Mode, Theme & App Install', 'Mode, Thème & Application', 'L-Mode w T-Theme', 'الوضع والمظهر والتثبيت')}
          </h2>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#6E5D68] dark:text-[#B9A9B8]">Experience Complexity (per user):</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(
              [
                { id: 'simple', label: 'Simple Mode', desc: 'Home, Chat, Quiz & Privacy only' },
                { id: 'standard', label: 'Standard Mode', desc: 'Balanced daily widgets & tools' },
                { id: 'universe', label: 'Universe Mode', desc: 'All games, pet, planner & wrapped' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => void updateWorkspacePref({ experienceMode: m.id })}
                className={`text-left p-3.5 rounded-2xl border transition-colors ${
                  currentMode === m.id
                    ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726]'
                    : 'border-[#EAE0E5] dark:border-[#38293E]'
                }`}
              >
                <p className="text-xs font-semibold">{m.label}</p>
                <p className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#6E5D68] dark:text-[#B9A9B8]">Surface Mood Preset:</p>
          <div className="flex flex-wrap gap-2">
            {THEME_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => void updateWorkspacePref({ themePreset: preset.id })}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium ${
                  currentPreset === preset.id
                    ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726]'
                    : 'border-[#EAE0E5] dark:border-[#38293E]'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full border border-black/15" style={{ backgroundColor: preset.swatch }} />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <PWAInstallCard lang={lang} />
      </section>

      {/* 2. Imane's Private Period & Cycle Care Tracker */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <HeartPulse size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              {isCycleOwner
                ? pickText(lang, "Imane's Private Cycle & Care Space", 'Mon Espace Cycle & Bien-être', 'L-Cycle w Raha Dyal Imane', 'مساحة إيمان الخاصة للدورة والعناية')
                : pickText(lang, "Imane's Shared Care Summary", 'Soutien & Soin Partagés', 'Kifach N3awen Imane', 'ملخص الرعاية المشترك')}
            </h2>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              Estimates only — not medical advice. Strictly owned &amp; controlled by Imane.
            </p>
          </div>
          {isCycleOwner && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const data = await apiFetch<Record<string, unknown>>('/api/i2/cycle/export');
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `imane-cycle-export.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="min-h-[36px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs inline-flex items-center gap-1"
              >
                <Download size={13} /> Export
              </button>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch('/api/i2/delete-category', {
                    method: 'POST',
                    body: JSON.stringify({ category: 'cycle' }),
                  });
                  await loadAll();
                }}
                className="min-h-[36px] px-3 rounded-xl border border-red-300 text-red-600 text-xs inline-flex items-center gap-1"
              >
                <Trash2 size={13} /> Delete All
              </button>
            </div>
          )}
        </div>

        {isCycleOwner ? (
          <div className="space-y-5">
            {insights && (
              <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[#6E5D68]">Estimated Phase</span>
                  <p className="font-semibold text-sm capitalize mt-0.5">{insights.estimatedPhase.replace('_', ' ')}</p>
                </div>
                <div>
                  <span className="text-[#6E5D68]">Next Window</span>
                  <p className="font-semibold text-sm mt-0.5">
                    {insights.estimatedNextPeriodStart ?? 'Log 1+ cycles'}
                  </p>
                </div>
                <div>
                  <span className="text-[#6E5D68]">Avg Cycle</span>
                  <p className="font-semibold text-sm tabular-nums mt-0.5">
                    {insights.averageCycleLength ? `${insights.averageCycleLength}d ±${insights.uncertaintyDays}d` : '—'}
                  </p>
                </div>
                <div>
                  <span className="text-[#6E5D68]">Logged Cycles</span>
                  <p className="font-semibold text-sm tabular-nums mt-0.5">{periods.length}</p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2.5">
                <h3 className="text-sm font-semibold">Log Period Dates</h3>
                <div className="grid grid-cols-2 gap-2">
                  <input type="date" value={pStart} onChange={(e) => setPStart(e.target.value)} className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs" />
                  <input type="date" value={pEnd} onChange={(e) => setPEnd(e.target.value)} placeholder="End date" className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs" />
                </div>
                <div className="flex gap-2">
                  <select value={pFlow} onChange={(e) => setPFlow(e.target.value as 'light' | 'medium' | 'heavy')} className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs">
                    <option value="light">Light flow</option>
                    <option value="medium">Medium flow</option>
                    <option value="heavy">Heavy flow</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch('/api/i2/cycle/periods', {
                        method: 'POST',
                        body: JSON.stringify({ startDate: pStart, endDate: pEnd || null, flow: pFlow }),
                      });
                      await loadAll();
                    }}
                    className="flex-1 h-9 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                  >
                    Save Period Log
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2.5">
                <h3 className="text-sm font-semibold">Daily Wellness Check-in</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label>
                    Pain (0–5):
                    <input type="number" min={0} max={5} value={painLevel} onChange={(e) => setPainLevel(Number(e.target.value))} className="mt-1 w-full h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-transparent" />
                  </label>
                  <label>
                    Energy (1–5):
                    <input type="number" min={1} max={5} value={energyLevel} onChange={(e) => setEnergyLevel(Number(e.target.value))} className="mt-1 w-full h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-transparent" />
                  </label>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={supportReq}
                    onChange={(e) => setSupportReq(e.target.value)}
                    placeholder="What helps today? (e.g., Warm tea, extra patience)"
                    className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch('/api/i2/cycle/wellness', {
                        method: 'POST',
                        body: JSON.stringify({ painLevel, energyLevel, supportRequest: supportReq }),
                      });
                      setSupportReq('');
                      await loadAll();
                    }}
                    className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                  >
                    Save
                  </button>
                </div>
                {wellness.length > 0 && (
                  <p className="text-[11px] text-[#6E5D68]">Latest: Energy {wellness[0].energyLevel}/5 · Pain {wellness[0].painLevel}/5</p>
                )}
              </div>
            </div>

            {consent && (
              <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2">
                <p className="text-xs font-semibold flex items-center gap-1.5">
                  <Lock size={13} /> Granular Sharing with Idriss (OFF by default):
                </p>
                <div className="flex flex-wrap gap-3 text-xs">
                  {(
                    [
                      { key: 'cycle_next_period', label: 'Next Estimated Window' },
                      { key: 'cycle_phase', label: 'Current Phase Name' },
                      { key: 'cycle_wellness', label: 'Comfort / Energy Summary' },
                      { key: 'cycle_support', label: 'Supportive Partner Tips' },
                    ] as const
                  ).map((item) => (
                    <label key={item.key} className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(consent[item.key])}
                        onChange={(e) => void toggleConsent(item.key, e.target.checked)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-5 space-y-3 text-xs">
            {partnerCycleSummary ? (
              <>
                <p className="text-sm font-medium">{partnerCycleSummary.disclaimer}</p>
                {partnerCycleSummary.estimatedPhase && (
                  <p>Phase shared by Imane: <strong className="capitalize">{partnerCycleSummary.estimatedPhase.replace('_', ' ')}</strong></p>
                )}
                {partnerCycleSummary.estimatedNextPeriodStart && (
                  <p>Estimated next window: <strong>{partnerCycleSummary.estimatedNextPeriodStart} (±{partnerCycleSummary.uncertaintyDays}d)</strong></p>
                )}
                {partnerCycleSummary.latestWellness && (
                  <p>
                    Comfort check-in: <strong>Energy {partnerCycleSummary.latestWellness.energyLevel}/5 · Comfort {5 - partnerCycleSummary.latestWellness.painLevel}/5</strong>
                  </p>
                )}
                {partnerCycleSummary.supportRequest && <p>How you can support Imane: <strong>{partnerCycleSummary.supportRequest}</strong></p>}
                {partnerCycleSummary.supportiveTips.length > 0 && (
                  <ul className="space-y-1 pt-1 text-[#6E5D68] dark:text-[#B9A9B8]">
                    {partnerCycleSummary.supportiveTips.map((tip, i) => (
                      <li key={i}>• {tip}</li>
                    ))}
                  </ul>
                )}
              </>
            ) : (
              <p>Loading partner care summary...</p>
            )}
          </div>
        )}
      </section>

      {/* 3. Consent Matrix, Data Export & Sensitive Access Log */}
      {consent && (
        <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <ShieldCheck size={18} className="text-[#2D6A4F] dark:text-[#6EE7B7]" />
              Privacy &amp; Consent Matrix
            </h2>
            <button
              type="button"
              onClick={() => void exportPersonalJson()}
              className="min-h-[38px] px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download size={14} /> Export My Data (JSON)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            {(
              [
                { key: 'gps_distance', label: 'Share Distance Calculation' },
                { key: 'gps_map', label: 'Share Location Coordinates' },
                { key: 'mood_visibility', label: 'Mood & Emotional Weather Visible' },
                { key: 'availability_visibility', label: 'Availability Status Visible' },
                { key: 'read_receipts', label: 'Chat Read Receipts' },
                { key: 'emergency_card_visible', label: 'Share Emergency Medical Card' },
                { key: 'notifications_sensitive_preview', label: 'Sensitive Content in Notifications' },
              ] as const
            ).map((row) => (
              <label
                key={row.key}
                className="flex items-center justify-between gap-2 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3.5 cursor-pointer"
              >
                <span className="font-medium">{row.label}</span>
                <input
                  type="checkbox"
                  checked={Boolean(consent[row.key])}
                  onChange={(e) => void toggleConsent(row.key, e.target.checked)}
                />
              </label>
            ))}

            <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3.5">
              <span className="font-medium">GPS Precision</span>
              <select
                value={consent.gps_precision}
                onChange={(e) => void toggleConsent('gps_precision', e.target.value)}
                className="rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-2 py-1"
              >
                <option value="approximate">Approximate (~1.5km)</option>
                <option value="precise">Exact Coordinates</option>
              </select>
            </div>
          </div>

          {/* Sensitive Access Audit Log */}
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold flex items-center gap-1.5 text-[#6E5D68] dark:text-[#B9A9B8]">
              <Eye size={14} /> Transparent Sensitive Access Audit Log
            </p>
            {accessLogs.length === 0 ? (
              <p className="text-xs text-[#6E5D68]">No sensitive accesses logged yet.</p>
            ) : (
              <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs">
                {accessLogs.slice(0, 12).map((log) => (
                  <div key={log.id} className="rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-2 flex items-center justify-between gap-2">
                    <span>
                      <Activity size={12} className="inline mr-1.5 text-[#7A1C3D]" />
                      <strong>{log.actorUsername}</strong> · {log.action} ({log.detail})
                    </span>
                    <span className="text-[10px] text-[#6E5D68] tabular-nums">{log.createdAt.slice(0, 16).replace('T', ' ')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <p className="text-[11px] text-[#6E5D68] flex items-center gap-1.5">
            <Sparkles size={12} /> Consent Version v{consent.consentVersion} · Every sensitive toggle change is logged and immediately enforced on the server.
          </p>
        </section>
      )}

      <SupportAndCareExtras
        viewer={user.username}
        partnerName={user.username === 'idriss' ? 'Imane' : 'Idriss'}
        notifications={workspace.perUserNotifications[user.username]}
        onUpdated={onWorkspaceUpdated}
      />
    </div>
  );
}
