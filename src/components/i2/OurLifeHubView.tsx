import { useCallback, useEffect, useState } from 'react';
import {
  BookHeart,
  BookMarked,
  Camera,
  Gift,
  Heart,
  Hourglass,
  KeyRound,
  Lock,
  Mail,
  Plus,
  Shield,
  Sparkles,
  Ticket,
  Trash2,
} from 'lucide-react';
import { apiFetch, ApiError } from '../../lib/api.ts';
import { pickText } from '../../lib/i18n.ts';
import { resizeImageToDataUrl } from '../../lib/imageUpload.ts';
import type {
  AppreciationNote,
  InsideJokeEntry,
  JournalEntry,
  LoveCoupon,
  PhotoRitualItem,
  TimeCapsuleItem,
  VaultDocument,
  WrappedReport,
} from '../../lib/i2Types.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';
import { DailyAndLettersView } from '../DailyAndLettersView.tsx';
import { MemoriesAndBucketView } from '../MemoriesAndBucketView.tsx';
import { PartnerEncyclopediaView } from './PartnerEncyclopediaView.tsx';

export type OurLifeSubTab =
  | 'memories'
  | 'journals'
  | 'letters'
  | 'vault'
  | 'rituals'
  | 'photo_ritual'
  | 'capsules'
  | 'encyclopedia'
  | 'wrapped';

interface OurLifeHubViewProps {
  user: AuthUser;
  partnerName: string;
  lang: LanguageCode;
  initialSubTab?: OurLifeSubTab;
  onDataUpdated: () => Promise<void> | void;
}

export function OurLifeHubView({
  user,
  partnerName,
  lang,
  initialSubTab = 'memories',
  onDataUpdated,
}: OurLifeHubViewProps) {
  const [subTab, setSubTab] = useState<OurLifeSubTab>(initialSubTab);

  // Journals
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [jTitle, setJTitle] = useState('');
  const [jBody, setJBody] = useState('');
  const [jCategory, setJCategory] = useState<JournalEntry['category']>('private');
  const [jVisibility, setJVisibility] = useState<JournalEntry['visibility']>('private');
  const [jUnlockDate, setJUnlockDate] = useState('');

  // Vault
  const [vaultDocs, setVaultDocs] = useState<VaultDocument[]>([]);
  const [vaultLocked, setVaultLocked] = useState(false);
  const [hasVaultPin, setHasVaultPin] = useState(false);
  const [vaultPinInput, setVaultPinInput] = useState('');
  const [activeVaultPin, setActiveVaultPin] = useState('');
  const [vaultError, setVaultError] = useState<string | null>(null);
  const [vTitle, setVTitle] = useState('');
  const [vType, setVType] = useState<VaultDocument['docType']>('passport');
  const [vVisibility, setVVisibility] = useState<'private' | 'shared'>('private');
  const [vRef, setVRef] = useState('');
  const [vNotes, setVNotes] = useState('');

  // Rituals
  const [jar, setJar] = useState<AppreciationNote[]>([]);
  const [coupons, setCoupons] = useState<LoveCoupon[]>([]);
  const [jokes, setJokes] = useState<InsideJokeEntry[]>([]);
  const [jarDraft, setJarDraft] = useState('');
  const [couponTitle, setCouponTitle] = useState('');
  const [couponDesc, setCouponDesc] = useState('');
  const [jokeTerm, setJokeTerm] = useState('');
  const [jokeMeaning, setJokeMeaning] = useState('');

  // Photo Rituals & Time Capsules
  const [photoRituals, setPhotoRituals] = useState<PhotoRitualItem[]>([]);
  const [prImageUrl, setPrImageUrl] = useState('');
  const [prCaption, setPrCaption] = useState('');
  const [capsules, setCapsules] = useState<Array<TimeCapsuleItem & { isLocked?: boolean }>>([]);
  const [capTitle, setCapTitle] = useState('');
  const [capBody, setCapBody] = useState('');
  const [capKind, setCapKind] = useState<TimeCapsuleItem['kind']>('open_when');
  const [capUnlockDate, setCapUnlockDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [capTag, setCapTag] = useState('When missing each other');

  // Wrapped
  const [wrapped, setWrapped] = useState<WrappedReport | null>(null);

  const loadJournals = useCallback(async () => {
    const res = await apiFetch<{ journals: JournalEntry[] }>('/api/i2/journals');
    setJournals(res.journals);
  }, []);

  const loadVault = useCallback(async (pinOverride?: string) => {
    setVaultError(null);
    try {
      const headers: Record<string, string> = {};
      const pinToUse = pinOverride ?? activeVaultPin;
      if (pinToUse) headers['x-vault-pin'] = pinToUse;
      const res = await apiFetch<{ docs: VaultDocument[]; hasVaultPin: boolean }>('/api/i2/vault', {
        headers,
      });
      setVaultDocs(res.docs);
      setHasVaultPin(res.hasVaultPin);
      setVaultLocked(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        setVaultLocked(true);
        setHasVaultPin(true);
        if (pinOverride) setVaultError('Incorrect Vault PIN.');
      }
    }
  }, [activeVaultPin]);

  const loadRituals = useCallback(async () => {
    const res = await apiFetch<{
      appreciationJar: AppreciationNote[];
      loveCoupons: LoveCoupon[];
      insideJokes: InsideJokeEntry[];
    }>('/api/i2/rituals');
    setJar(res.appreciationJar);
    setCoupons(res.loveCoupons);
    setJokes(res.insideJokes);
  }, []);

  const loadPhotoRituals = useCallback(async () => {
    const res = await apiFetch<{ rituals: PhotoRitualItem[] }>('/api/i2/rituals/photo');
    setPhotoRituals(res.rituals);
  }, []);

  const loadCapsules = useCallback(async () => {
    const res = await apiFetch<{ capsules: Array<TimeCapsuleItem & { isLocked?: boolean }> }>('/api/i2/capsules');
    setCapsules(res.capsules);
  }, []);

  const loadWrapped = useCallback(async () => {
    const res = await apiFetch<{ report: WrappedReport }>('/api/i2/wrapped');
    setWrapped(res.report);
  }, []);

  useEffect(() => {
    if (subTab === 'journals') void loadJournals();
    if (subTab === 'vault') void loadVault();
    if (subTab === 'rituals') void loadRituals();
    if (subTab === 'photo_ritual') void loadPhotoRituals();
    if (subTab === 'capsules') void loadCapsules();
    if (subTab === 'wrapped') void loadWrapped();
  }, [subTab, user.username, loadJournals, loadVault, loadRituals, loadPhotoRituals, loadCapsules, loadWrapped]);

  const createJournal = async () => {
    if (!jTitle.trim() || !jBody.trim()) return;
    await apiFetch('/api/i2/journals', {
      method: 'POST',
      body: JSON.stringify({
        title: jTitle.trim(),
        body: jBody.trim(),
        category: jCategory,
        visibility: jVisibility,
        unlockDate: jVisibility === 'scheduled' ? jUnlockDate : null,
      }),
    });
    setJTitle('');
    setJBody('');
    await loadJournals();
  };

  const addVaultDoc = async () => {
    if (!vTitle.trim()) return;
    await apiFetch('/api/i2/vault', {
      method: 'POST',
      headers: activeVaultPin ? { 'x-vault-pin': activeVaultPin } : {},
      body: JSON.stringify({
        title: vTitle.trim(),
        docType: vType,
        visibility: vVisibility,
        referenceNumber: vRef.trim(),
        notes: vNotes.trim(),
      }),
    });
    setVTitle('');
    setVRef('');
    setVNotes('');
    await loadVault();
  };

  const setNewPin = async () => {
    if (!/^\d{4,8}$/.test(vaultPinInput.trim())) {
      setVaultError('PIN must be 4 to 8 digits.');
      return;
    }
    const pin = vaultPinInput.trim();
    await apiFetch('/api/i2/vault/pin', {
      method: 'POST',
      body: JSON.stringify({ pin }),
    });
    setActiveVaultPin(pin);
    setVaultPinInput('');
    await loadVault(pin);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'memories' as const, label: pickText(lang, 'Memory Wall', 'Souvenirs', 'Dikrayat', 'الذكريات'), icon: Camera },
          { id: 'journals' as const, label: pickText(lang, 'Journals', 'Journaux', 'Modakkirat', 'اليوميات'), icon: BookHeart },
          { id: 'letters' as const, label: pickText(lang, 'Secret Letters', 'Lettres', 'Briyat', 'رسائل سرية'), icon: Mail },
          { id: 'photo_ritual' as const, label: pickText(lang, 'Daily 1-Photo', 'Rituel Photo', 'Taswira D-Youm', 'صورة اليوم'), icon: Camera },
          { id: 'capsules' as const, label: pickText(lang, 'Time Capsules', 'Capsules & Ouvrir Quand', 'Capsules', 'كبسولات الزمن'), icon: Hourglass },
          { id: 'encyclopedia' as const, label: pickText(lang, 'Encyclopedia', 'Encyclopédie', 'Mawsu3a', 'موسوعتنا'), icon: BookMarked },
          { id: 'vault' as const, label: pickText(lang, 'Private Vault', 'Coffre-fort', 'Koffor', 'الخزنة الخاصة'), icon: Shield },
          { id: 'rituals' as const, label: pickText(lang, 'Jar & Coupons', 'Rituels & Bons', 'Boita & Bons', 'الامتنان والكوبونات'), icon: Ticket },
          { id: 'wrapped' as const, label: pickText(lang, 'Our Wrapped', 'Rétrospective', 'Wrapped Dyalna', 'ملخصنا'), icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[#7A1C3D] text-white border-[#7A1C3D] dark:bg-[#E06C93] dark:text-[#1A0D13]'
                  : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'memories' && (
        <MemoriesAndBucketView
          key={user.username}
          mode="memories"
          user={user}
          lang={lang}
          onDataUpdated={onDataUpdated}
        />
      )}

      {subTab === 'letters' && (
        <DailyAndLettersView
          key={user.username}
          user={user}
          partnerDisplayName={partnerName}
          lang={lang}
          onActivityCompleted={onDataUpdated}
        />
      )}

      {/* Journals */}
      {subTab === 'journals' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h2 className="text-lg font-semibold">Write a Journal Entry</h2>
            <input
              type="text"
              value={jTitle}
              onChange={(e) => setJTitle(e.target.value)}
              placeholder="Title..."
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={jCategory}
                onChange={(e) => setJCategory(e.target.value as JournalEntry['category'])}
                className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2 text-xs"
              >
                <option value="private">Private Reflection</option>
                <option value="shared">Shared Story</option>
                <option value="gratitude">Gratitude</option>
                <option value="emotional">Emotional Check-in</option>
                <option value="dream">Future Dream</option>
                <option value="travel">Travel Note</option>
                <option value="unsent_letter">Unsent Letter</option>
                <option value="one_sentence">One-Sentence Daily</option>
                <option value="five_year">5-Year Prompt</option>
                <option value="parallel_diary">Parallel Diary</option>
                <option value="voice_diary">Voice Diary Note</option>
                <option value="gratitude_exchange">Gratitude Exchange</option>
                <option value="achievement">Achievement Log</option>
                <option value="date_review">Date Review</option>
                <option value="monthly_reflection">Monthly Reflection</option>
                <option value="before_after">Before &amp; After</option>
                <option value="photo_a_day">Photo-a-Day Note</option>
              </select>
              <select
                value={jVisibility}
                onChange={(e) => setJVisibility(e.target.value as JournalEntry['visibility'])}
                className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2 text-xs"
              >
                <option value="private">Private (Only Me)</option>
                <option value="shared_now">Shared Now</option>
                <option value="scheduled">Scheduled Unlock</option>
              </select>
            </div>
            {jVisibility === 'scheduled' && (
              <input
                type="date"
                value={jUnlockDate}
                onChange={(e) => setJUnlockDate(e.target.value)}
                className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            )}
            <textarea
              rows={5}
              value={jBody}
              onChange={(e) => setJBody(e.target.value)}
              placeholder="Pour your thoughts safely here..."
              className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-3 text-xs"
            />
            <button
              type="button"
              onClick={() => void createJournal()}
              className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Save Journal
            </button>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {journals.length === 0 ? (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center text-sm text-[#6E5D68]">
                No visible journal entries yet. Private entries stay strictly hidden from everyone else.
              </div>
            ) : (
              journals.map((j) => (
                <div key={j.id} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
                      {j.category} · {j.visibility === 'private' ? '🔒 Private' : j.visibility === 'scheduled' ? `⏳ Unlocks ${j.unlockDate}` : '🤝 Shared'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[#6E5D68]">by {j.authorUsername}</span>
                      {j.authorUsername === user.username && (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/i2/journals/${j.id}`, { method: 'DELETE' });
                            await loadJournals();
                          }}
                          className="text-red-500"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold">{j.title}</h3>
                  <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] whitespace-pre-wrap">{j.body}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Private Vault */}
      {subTab === 'vault' && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Lock size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                Private &amp; Shared Document Vault
              </h2>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                Passports, booking references, emergency info. Private documents never show to your partner.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={vaultPinInput}
                onChange={(e) => setVaultPinInput(e.target.value)}
                placeholder={hasVaultPin ? 'Enter or update 4-8 digit PIN' : 'Set 4-8 digit Vault PIN'}
                className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              {vaultLocked ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveVaultPin(vaultPinInput);
                    void loadVault(vaultPinInput);
                  }}
                  className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center gap-1"
                >
                  <KeyRound size={13} /> Unlock
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void setNewPin()}
                  className="h-9 px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold"
                >
                  {hasVaultPin ? 'Change PIN' : 'Set PIN'}
                </button>
              )}
            </div>
          </div>

          {vaultError && <p className="text-xs text-red-500">{vaultError}</p>}

          {vaultLocked ? (
            <div className="rounded-2xl border border-dashed border-[#EAE0E5] dark:border-[#38293E] p-8 text-center text-sm text-[#6E5D68]">
              Vault is locked. Enter your personal PIN above to decrypt your view.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-5 space-y-2.5 border border-[#EAE0E5] dark:border-[#38293E] rounded-2xl p-4">
                <input
                  type="text"
                  value={vTitle}
                  onChange={(e) => setVTitle(e.target.value)}
                  placeholder="Document title (e.g., Passport, Flight Ref)"
                  className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={vType}
                    onChange={(e) => setVType(e.target.value as VaultDocument['docType'])}
                    className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2 text-xs"
                  >
                    <option value="passport">Passport</option>
                    <option value="id_card">ID Card</option>
                    <option value="ticket">Ticket / Boarding</option>
                    <option value="reservation">Hotel / Reservation</option>
                    <option value="insurance">Insurance</option>
                    <option value="note">Private Note</option>
                  </select>
                  <select
                    value={vVisibility}
                    onChange={(e) => setVVisibility(e.target.value as 'private' | 'shared')}
                    className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2 text-xs"
                  >
                    <option value="private">Strictly Private</option>
                    <option value="shared">Shared with {partnerName}</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={vRef}
                  onChange={(e) => setVRef(e.target.value)}
                  placeholder="Reference / Code (optional)"
                  className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                />
                <textarea
                  rows={2}
                  value={vNotes}
                  onChange={(e) => setVNotes(e.target.value)}
                  placeholder="Notes..."
                  className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void addVaultDoc()}
                  className="w-full min-h-[40px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                >
                  Save to Vault
                </button>
              </div>

              <div className="lg:col-span-7 space-y-2.5">
                {vaultDocs.map((doc) => (
                  <div key={doc.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#7A1C3D] dark:text-[#E67A9E] uppercase">
                        {doc.docType.replace('_', ' ')} · {doc.visibility}
                      </p>
                      <h4 className="font-semibold text-sm">{doc.title}</h4>
                      {doc.referenceNumber && <p className="text-xs font-mono mt-0.5">{doc.referenceNumber}</p>}
                      {doc.notes && <p className="text-xs text-[#6E5D68] mt-1">{doc.notes}</p>}
                    </div>
                    {doc.ownerUsername === user.username && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/i2/vault/${doc.id}`, {
                            method: 'DELETE',
                            headers: activeVaultPin ? { 'x-vault-pin': activeVaultPin } : {},
                          });
                          await loadVault();
                        }}
                        className="text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rituals: Jar, Coupons, Dictionary */}
      {subTab === 'rituals' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Appreciation Jar */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold flex items-center gap-2"><Heart size={16} className="text-[#7A1C3D]" /> Appreciation Jar</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={jarDraft}
                onChange={(e) => setJarDraft(e.target.value)}
                placeholder="Thank you for..."
                className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!jarDraft.trim()) return;
                  await apiFetch('/api/i2/rituals/jar', { method: 'POST', body: JSON.stringify({ text: jarDraft }) });
                  setJarDraft('');
                  await loadRituals();
                }}
                className="min-h-[38px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {jar.map((n) => (
                <div key={n.id} className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3 text-xs">
                  <p>{n.text}</p>
                  <p className="text-[10px] text-[#6E5D68] mt-1">— {n.authorUsername}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Love Coupons */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold flex items-center gap-2"><Gift size={16} className="text-[#7A1C3D]" /> Love Coupons</h3>
            <div className="space-y-2">
              <input
                type="text"
                value={couponTitle}
                onChange={(e) => setCouponTitle(e.target.value)}
                placeholder="Coupon title..."
                className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponDesc}
                  onChange={(e) => setCouponDesc(e.target.value)}
                  placeholder="Reward details..."
                  className="flex-1 min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!couponTitle.trim()) return;
                    await apiFetch('/api/i2/rituals/coupons', {
                      method: 'POST',
                      body: JSON.stringify({ title: couponTitle, description: couponDesc }),
                    });
                    setCouponTitle('');
                    setCouponDesc('');
                    await loadRituals();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                >
                  Gift
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {coupons.map((c) => (
                <div key={c.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-semibold">
                    <span>{c.emoji} {c.title}</span>
                    {c.redeemedBy ? (
                      <span className="text-[#2D6A4F]">Redeemed</span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/i2/rituals/coupons/${c.id}/redeem`, { method: 'POST' });
                          await loadRituals();
                        }}
                        className="px-2 py-0.5 rounded-lg bg-[#7A1C3D] text-white text-[10px]"
                      >
                        Redeem
                      </button>
                    )}
                  </div>
                  {c.description && <p className="text-[#6E5D68]">{c.description}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Inside Joke & Darija Dictionary */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold">Our Inside-Joke Dictionary</h3>
            <div className="space-y-2">
              <input
                type="text"
                value={jokeTerm}
                onChange={(e) => setJokeTerm(e.target.value)}
                placeholder="Phrase or nickname..."
                className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={jokeMeaning}
                  onChange={(e) => setJokeMeaning(e.target.value)}
                  placeholder="Meaning / story..."
                  className="flex-1 min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!jokeTerm.trim() || !jokeMeaning.trim()) return;
                    await apiFetch('/api/i2/rituals/dictionary', {
                      method: 'POST',
                      body: JSON.stringify({ term: jokeTerm, meaning: jokeMeaning }),
                    });
                    setJokeTerm('');
                    setJokeMeaning('');
                    await loadRituals();
                  }}
                  className="min-h-[36px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                >
                  Save
                </button>
              </div>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {jokes.map((j) => (
                <div key={j.id} className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3 text-xs">
                  <p className="font-semibold">{j.term}</p>
                  <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5">{j.meaning}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily 1-Photo Ritual */}
      {subTab === 'photo_ritual' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
            <h2 className="text-xl font-semibold">Today’s Gentle 1-Photo Check-In</h2>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              Share one real snapshot from your day — or skip guilt-free anytime you need a quiet day.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="min-h-[40px] rounded-xl border border-dashed border-[#D8C7D0] dark:border-[#493650] px-3 flex items-center text-xs cursor-pointer">
                <span>{prImageUrl ? 'Photo selected ✓' : 'Choose / upload photo...'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const compressed = await resizeImageToDataUrl(file);
                    setPrImageUrl(compressed);
                  }}
                />
              </label>
              <input
                type="text"
                value={prCaption}
                onChange={(e) => setPrCaption(e.target.value)}
                placeholder="Little caption for today..."
                className="min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!prImageUrl}
                  onClick={async () => {
                    if (!prImageUrl) return;
                    await apiFetch('/api/i2/rituals/photo', {
                      method: 'POST',
                      body: JSON.stringify({ imageUrl: prImageUrl, caption: prCaption }),
                    });
                    setPrImageUrl('');
                    setPrCaption('');
                    await loadPhotoRituals();
                  }}
                  className="flex-1 min-h-[40px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold disabled:opacity-50"
                >
                  Post Snapshot
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch('/api/i2/rituals/photo', {
                      method: 'POST',
                      body: JSON.stringify({ skip: true }),
                    });
                    await loadPhotoRituals();
                  }}
                  className="min-h-[40px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold"
                >
                  Skip Day
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {photoRituals.map((r) => (
              <div key={r.id} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#7A1C3D]">{r.dateKey}</span>
                  {r.skippedBy.length > 0 && <span className="text-[#6E5D68]">Rest day: {r.skippedBy.join(', ')}</span>}
                </div>
                <p className="text-xs text-[#6E5D68]">{r.prompt}</p>
                <div className="grid grid-cols-2 gap-3">
                  {(['idriss', 'imane'] as const).map((u) => {
                    const sub = r.submissions[u];
                    return (
                      <div key={u} className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-2.5 text-xs space-y-1.5">
                        <p className="font-semibold capitalize">{u}</p>
                        {sub ? (
                          <>
                            <img src={sub.imageUrl} alt={sub.caption || u} className="w-full h-36 object-cover rounded-xl" />
                            {sub.caption && <p className="text-[11px]">{sub.caption}</p>}
                          </>
                        ) : (
                          <p className="text-[11px] text-[#6E5D68]">No photo posted yet</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Time Capsules, Predictions & Open-When Letters */}
      {subTab === 'capsules' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h2 className="text-lg font-semibold">Seal a Capsule or Open-When Letter</h2>
            <select
              value={capKind}
              onChange={(e) => setCapKind(e.target.value as TimeCapsuleItem['kind'])}
              className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value="open_when">Open When... Letter</option>
              <option value="time_capsule">Time Capsule (Date-Locked)</option>
              <option value="future_prediction">Future Prediction</option>
            </select>
            <input
              type="text"
              value={capTitle}
              onChange={(e) => setCapTitle(e.target.value)}
              placeholder="Title (e.g., Open when you feel overwhelmed)"
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            {capKind === 'open_when' ? (
              <input
                type="text"
                value={capTag}
                onChange={(e) => setCapTag(e.target.value)}
                placeholder="Mood tag (sad, stressed, happy, missing each other...)"
                className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            ) : (
              <input
                type="date"
                value={capUnlockDate}
                onChange={(e) => setCapUnlockDate(e.target.value)}
                className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            )}
            <textarea
              rows={4}
              value={capBody}
              onChange={(e) => setCapBody(e.target.value)}
              placeholder="Write your heartfelt words..."
              className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-3 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!capTitle.trim() || !capBody.trim()) return;
                await apiFetch('/api/i2/capsules', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: capTitle.trim(),
                    body: capBody.trim(),
                    kind: capKind,
                    unlockDate: capUnlockDate,
                    openWhenTag: capTag,
                  }),
                });
                setCapTitle('');
                setCapBody('');
                await loadCapsules();
              }}
              className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Seal Letter / Capsule
            </button>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {capsules.length === 0 ? (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center text-sm text-[#6E5D68]">
                No capsules sealed yet. Leave an Open-When letter for {partnerName}!
              </div>
            ) : (
              capsules.map((c) => (
                <div key={c.id} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase text-[#7A1C3D]">
                      {c.kind.replace('_', ' ')} {c.openWhenTag ? `· ${c.openWhenTag}` : `· Unlocks ${c.unlockDate}`}
                    </span>
                    <span className="text-[#6E5D68]">from {c.authorUsername}</span>
                  </div>
                  <h3 className="text-base font-semibold">{c.title}</h3>
                  {c.isLocked ? (
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-[#6E5D68]">
                        {c.kind === 'open_when'
                          ? 'Sealed envelope — tap Open when this moment fits.'
                          : `Time-locked until ${c.unlockDate}.`}
                      </span>
                      {c.kind === 'open_when' && c.authorUsername !== user.username && (
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/i2/capsules/${c.id}/open`, { method: 'POST' });
                            await loadCapsules();
                          }}
                          className="min-h-[34px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                        >
                          Open Letter
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] whitespace-pre-wrap">{c.body}</p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Partner Encyclopedia */}
      {subTab === 'encyclopedia' && (
        <PartnerEncyclopediaView viewer={user.username} partnerName={partnerName} />
      )}

      {/* Relationship Wrapped */}
      {subTab === 'wrapped' && wrapped && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-gradient-to-br from-[#7A1C3D] to-[#3B1024] text-white p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-widest text-white/75">{wrapped.periodLabel}</p>
              <h2 className="font-display text-3xl font-semibold mt-1">I² Relationship Wrapped</h2>
            </div>
            <span className="px-3 py-1 rounded-xl bg-white/15 text-xs font-mono">
              {wrapped.totalEvents} shared events
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Messages', val: wrapped.messagesCount },
              { label: 'Voice Notes', val: wrapped.voiceNotesCount },
              { label: 'Widget Updates', val: wrapped.widgetsSharedCount },
              { label: 'Affections Sent', val: wrapped.affectionGesturesCount },
              { label: 'Chapters Done', val: wrapped.chaptersCompletedCount },
              { label: 'Daily Answers', val: wrapped.dailyQuestionsAnswered },
              { label: 'Memories', val: wrapped.sharedMemoriesCount },
              { label: 'Games Created', val: wrapped.gamesPlayedCount },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white/10 p-4 backdrop-blur-xs">
                <p className="text-2xl font-bold tabular-nums">{stat.val}</p>
                <p className="text-xs text-white/80 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-black/20 p-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F6D5A7]">Story Highlights</p>
            <ul className="space-y-1 text-sm">
              {wrapped.highlights.map((h, i) => (
                <li key={i}>• {h}</li>
              ))}
            </ul>
          </div>

          <p className="text-[11px] text-white/75 flex items-center gap-1.5">
            <Shield size={13} />
            {wrapped.privacyNotice}
          </p>
        </div>
      )}
    </div>
  );
}
