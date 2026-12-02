import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Bell,
  Download,
  HeartHandshake,
  Lock,
  RefreshCw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import {
  decryptPortableBackup,
  encryptPortableBackup,
  webSyncEngine,
  type EncryptedPortableBackupEnvelope,
} from '../../lib/offlineSync.ts';
import type { SyncDiagnostics } from '../../contracts/repositories.ts';
import type {
  EmergencyCardData,
  HabitLogItem,
  NotificationCategoryPrefs,
  SupportReflectionItem,
} from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface SupportAndCareExtrasProps {
  viewer: PartnerUsername;
  partnerName: string;
  notifications: NotificationCategoryPrefs;
  onUpdated: () => Promise<void> | void;
}

export function SupportAndCareExtras({
  viewer,
  partnerName,
  notifications,
  onUpdated,
}: SupportAndCareExtrasProps) {
  // Emergency Card
  const [myCard, setMyCard] = useState<EmergencyCardData | null>(null);
  const [partnerCard, setPartnerCard] = useState<EmergencyCardData | null>(null);
  const [partnerCardPermitted, setPartnerCardPermitted] = useState(false);
  const [bloodType, setBloodType] = useState('');
  const [allergies, setAllergies] = useState('');
  const [meds, setMeds] = useState('');
  const [emContact, setEmContact] = useState('');
  const [cardSavedMsg, setCardSavedMsg] = useState<string | null>(null);

  // Habits
  const [habits, setHabits] = useState<HabitLogItem[]>([]);
  const [water, setWater] = useState(6);
  const [sleep, setSleep] = useState(7.5);
  const [walk, setWalk] = useState(30);

  // Support Reflections (Apologies, Promises, Boundaries, Weekly)
  const [reflections, setReflections] = useState<SupportReflectionItem[]>([]);
  const [supKind, setSupKind] = useState<SupportReflectionItem['kind']>('weekly_reflection');
  const [supTitle, setSupTitle] = useState('');
  const [supBody, setSupBody] = useState('');

  // Offline Sync & Encrypted Backup
  const [syncDiag, setSyncDiag] = useState<SyncDiagnostics | null>(null);
  const [passphrase, setPassphrase] = useState('');
  const [backupStatus, setBackupStatus] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    const [emRes, habRes, lifeRes, diag] = await Promise.all([
      apiFetch<{ myCard: EmergencyCardData | null; partnerCard: EmergencyCardData | null; partnerPermitted: boolean }>(
        '/api/i2/wellness/emergency'
      ),
      apiFetch<{ habits: HabitLogItem[] }>('/api/i2/wellness/habits'),
      apiFetch<{ supportReflections: SupportReflectionItem[] }>('/api/i2/lifestyle'),
      webSyncEngine.getDiagnostics(),
    ]);
    setMyCard(emRes.myCard);
    setPartnerCard(emRes.partnerCard);
    setPartnerCardPermitted(emRes.partnerPermitted);
    if (emRes.myCard) {
      setBloodType(emRes.myCard.bloodType);
      setAllergies(emRes.myCard.allergies);
      setMeds(emRes.myCard.medications);
      setEmContact(emRes.myCard.emergencyContact);
    }
    setHabits(habRes.habits);
    setReflections(lifeRes.supportReflections);
    setSyncDiag(diag);
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll, viewer]);

  const patchNotificationPrefs = async (patch: Record<string, unknown>) => {
    await apiFetch('/api/i2/notifications/prefs', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
    await onUpdated();
  };

  const handleExportEncryptedBackup = async () => {
    setBackupStatus(null);
    if (passphrase.trim().length < 6) {
      setBackupStatus('Enter a passphrase of at least 6 characters.');
      return;
    }
    const rawBundle = await apiFetch<Record<string, unknown>>('/api/i2/export');
    const encrypted = await encryptPortableBackup(rawBundle, passphrase.trim());
    const blob = new Blob([JSON.stringify(encrypted, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `i2-encrypted-backup-${viewer}-${new Date().toISOString().slice(0, 10)}.i2bak.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupStatus('AES-256-GCM encrypted backup exported locally.');
  };

  const handleVerifyBackupImport = async (file: File) => {
    setBackupStatus(null);
    try {
      const text = await file.text();
      const env = JSON.parse(text) as EncryptedPortableBackupEnvelope;
      const decrypted = await decryptPortableBackup<{ owner?: string; exportedAt?: string }>(
        env,
        passphrase.trim()
      );
      setBackupStatus(
        `Verified AES-256-GCM backup for ${decrypted.owner ?? viewer} (exported ${decrypted.exportedAt?.slice(0, 10) ?? 'valid'}).`
      );
    } catch (err) {
      setBackupStatus(err instanceof Error ? err.message : 'Wrong passphrase or invalid backup file.');
    }
  };

  return (
    <div className="space-y-6 mt-6">
      {/* 1. Consent-Gated Emergency Card */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <ShieldAlert size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              Emergency Medical Card (Self-Entered &amp; Consent-Gated)
            </h2>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              Self-entered quick reference for emergencies only — not clinical verification. Hidden unless you toggle consent in Privacy Matrix.
            </p>
          </div>
          {cardSavedMsg && <span className="text-xs font-semibold text-[#2D6A4F]">{cardSavedMsg}</span>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
          <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2.5">
            <p className="font-semibold">My Emergency Info ({myCard ? 'Saved' : 'Not filled'})</p>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={bloodType} onChange={(e) => setBloodType(e.target.value)} placeholder="Blood type (e.g., O+)" className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
              <input type="text" value={emContact} onChange={(e) => setEmContact(e.target.value)} placeholder="Emergency contact phone" className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            </div>
            <input type="text" value={allergies} onChange={(e) => setAllergies(e.target.value)} placeholder="Allergies (food, medication...)" className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="text" value={meds} onChange={(e) => setMeds(e.target.value)} placeholder="Current medications / notes" className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <button
              type="button"
              onClick={async () => {
                await apiFetch('/api/i2/wellness/emergency', {
                  method: 'PUT',
                  body: JSON.stringify({ bloodType, allergies, medications: meds, emergencyContact: emContact }),
                });
                setCardSavedMsg('Saved!');
                await loadAll();
              }}
              className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
            >
              Save My Emergency Card
            </button>
          </div>

          <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-2">
            <p className="font-semibold flex items-center gap-1.5">
              <Lock size={13} /> {partnerName}&apos;s Emergency Card
            </p>
            {partnerCardPermitted && partnerCard ? (
              <div className="space-y-1">
                <p>Blood Type: <strong>{partnerCard.bloodType || '—'}</strong></p>
                <p>Allergies: <strong>{partnerCard.allergies || 'None listed'}</strong></p>
                <p>Medications: <strong>{partnerCard.medications || 'None listed'}</strong></p>
                <p>Emergency Contact: <strong>{partnerCard.emergencyContact || '—'}</strong></p>
              </div>
            ) : (
              <p className="text-[#6E5D68]">
                Protected by consent. {partnerName} can enable &quot;Emergency Medical Card Visible&quot; in their Privacy Matrix anytime.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 2. Personal Habits & Relationship Support Center */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3 text-xs">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Activity size={17} className="text-[#2D6A4F]" /> Daily Personal Habits
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <label>
              Water (glasses)
              <input type="number" min={0} max={20} value={water} onChange={(e) => setWater(Number(e.target.value))} className="mt-1 w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-transparent" />
            </label>
            <label>
              Sleep (hrs)
              <input type="number" step="0.5" min={0} max={18} value={sleep} onChange={(e) => setSleep(Number(e.target.value))} className="mt-1 w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-transparent" />
            </label>
            <label>
              Walk (mins)
              <input type="number" min={0} max={600} value={walk} onChange={(e) => setWalk(Number(e.target.value))} className="mt-1 w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-transparent" />
            </label>
          </div>
          <button
            type="button"
            onClick={async () => {
              await apiFetch('/api/i2/wellness/habits', {
                method: 'POST',
                body: JSON.stringify({ waterGlasses: water, sleepHours: sleep, walkMinutes: walk }),
              });
              await loadAll();
            }}
            className="min-h-[38px] px-4 rounded-xl bg-[#2D6A4F] text-white font-semibold"
          >
            Log Today&apos;s Care
          </button>
          {habits.slice(0, 3).map((h) => (
            <div key={h.id} className="rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-2 flex justify-between">
              <span>{h.dateKey}</span>
              <span>💧 {h.waterGlasses} · 😴 {h.sleepHours}h · 🚶 {h.walkMinutes}m</span>
            </div>
          ))}
        </div>

        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3 text-xs">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <HeartHandshake size={17} className="text-[#7A1C3D]" /> Relationship Care, Promises &amp; Reflections
          </h3>
          <div className="flex gap-2">
            <select value={supKind} onChange={(e) => setSupKind(e.target.value as SupportReflectionItem['kind'])} className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2">
              <option value="weekly_reflection">Weekly Check-in</option>
              <option value="promise">Promise</option>
              <option value="apology">Apology &amp; Repair</option>
              <option value="agreement">Shared Agreement</option>
              <option value="boundary">Gentle Boundary</option>
            </select>
            <input type="text" value={supTitle} onChange={(e) => setSupTitle(e.target.value)} placeholder="Title..." className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
          </div>
          <div className="flex gap-2">
            <input type="text" value={supBody} onChange={(e) => setSupBody(e.target.value)} placeholder="Write calmly and honestly..." className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <button
              type="button"
              onClick={async () => {
                if (!supTitle.trim() || !supBody.trim()) return;
                await apiFetch('/api/i2/lifestyle/support', {
                  method: 'POST',
                  body: JSON.stringify({ kind: supKind, title: supTitle, body: supBody }),
                });
                setSupTitle('');
                setSupBody('');
                await loadAll();
              }}
              className="h-9 px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
            >
              Share
            </button>
          </div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {reflections.map((r) => (
              <div key={r.id} className="rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-2 flex items-center justify-between gap-2">
                <div>
                  <span className="font-semibold">{r.title}</span>
                  <p className="text-[#6E5D68]">{r.body}</p>
                </div>
                {r.authorUsername !== viewer && !r.acknowledgedByPartner && (
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/lifestyle/support/${r.id}/ack`, { method: 'POST' });
                      await loadAll();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#2D6A4F] text-white shrink-0"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Notifications, Quiet Hours, Ramadan/Low-Data Modes, Outbox & AES-256 Encrypted Backup */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <Bell size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
            Notifications, Quiet Hours, Modes &amp; Encrypted Backup
          </h2>
          {syncDiag && (
            <span className="text-[#6E5D68] dark:text-[#B9A9B8] inline-flex items-center gap-1.5">
              <RefreshCw size={12} /> Sync Queue: {syncDiag.pendingCount} pending · {syncDiag.retryingCount} retrying
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { key: 'quietHoursEnabled', label: `Quiet Hours (${notifications.quietStart}–${notifications.quietEnd})` },
              { key: 'ramadanMode', label: 'Ramadan Mode (Warm Crescent)' },
              { key: 'lowDataMode', label: 'Low-Data Mode' },
              { key: 'batterySaverMode', label: 'Battery Saver (Calm Motion)' },
            ] as const
          ).map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-2 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3.5 cursor-pointer">
              <span className="font-medium">{item.label}</span>
              <input
                type="checkbox"
                checked={Boolean(notifications[item.key])}
                onChange={(e) => void patchNotificationPrefs({ [item.key]: e.target.checked })}
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {(Object.keys(notifications.categories) as Array<keyof NotificationCategoryPrefs['categories']>).map((cat) => (
            <label key={cat} className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-1.5 cursor-pointer capitalize">
              <input
                type="checkbox"
                checked={notifications.categories[cat]}
                onChange={(e) =>
                  void patchNotificationPrefs({ categories: { [cat]: e.target.checked } })
                }
              />
              <span>{cat.replace('_', ' ')}</span>
            </label>
          ))}
        </div>

        {/* Encrypted Portable Backup */}
        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-2.5">
          <p className="font-semibold">AES-256-GCM Encrypted Portable Backup (.i2bak.json)</p>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Backup passphrase (min 6 chars)"
              className="flex-1 min-w-[200px] min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#16101B] px-3"
            />
            <button
              type="button"
              onClick={() => void handleExportEncryptedBackup()}
              className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold inline-flex items-center gap-1.5"
            >
              <Download size={14} /> Export Encrypted
            </button>
            <label className="min-h-[38px] px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#16101B] font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <Upload size={14} /> Verify / Decrypt File
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void handleVerifyBackupImport(f);
                }}
                className="sr-only"
              />
            </label>
          </div>
          {backupStatus && <p className="font-medium text-[#7A1C3D] dark:text-[#E67A9E]">{backupStatus}</p>}
        </div>
      </section>
    </div>
  );
}
