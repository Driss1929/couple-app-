import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import {
  BookOpen,
  Calendar,
  Camera,
  Clock,
  HeartHandshake,
  MapPin,
  MessageCircle,
  PauseCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { formatDualCalendarDate, formatTimeInZone, pickText } from '../../lib/i18n.ts';
import { resizeImageToDataUrl } from '../../lib/imageUpload.ts';
import type {
  AvailabilityId,
  ConnectionMode,
  ConnectionSignalsState,
  ExperienceMode,
  MoodOptionId,
  PartnerPresenceState,
  PartnerWidget,
  SafeCheckIn,
  SupportNeedId,
  WeatherMoodId,
  WorkspaceConfig,
} from '../../lib/i2Types.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';
import { LiveWidgetStudio } from './LiveWidgetStudio.tsx';
import { InteractiveMapPanel } from './InteractiveMapPanel.tsx';

interface HomeUniverseViewProps {
  user: AuthUser;
  partner: { username: string; displayName: string; avatarUrl: string; bio: string } | null;
  couplePhotoUrl: string;
  lang: LanguageCode;
  experienceMode: ExperienceMode;
  workspace: Omit<WorkspaceConfig, 'perUserVaultPinHash'>;
  completedChaptersCount: number;
  totalChapters: number;
  activeChapterTitle?: string;
  activeChapterNumber?: number;
  onCouplePhotoUpdated: () => Promise<void> | void;
  onWorkspaceUpdated: () => Promise<void> | void;
  onNavigateTab: (tab: 'chat' | 'play' | 'life' | 'planner' | 'profile', sub?: string) => void;
  onOpenChapter: (chapterNumber: number) => void;
}

const MOOD_CHIPS: Array<{ id: MoodOptionId; label: string; emoji: string }> = [
  { id: 'happy', label: 'Happy', emoji: '😊' },
  { id: 'romantic', label: 'Romantic', emoji: '🥰' },
  { id: 'peaceful', label: 'Peaceful', emoji: '🕊️' },
  { id: 'grateful', label: 'Grateful', emoji: '🤲' },
  { id: 'missing_you', label: 'Missing You', emoji: '💭' },
  { id: 'tired', label: 'Tired', emoji: '🥱' },
  { id: 'stressed', label: 'Stressed', emoji: '😵‍💫' },
  { id: 'excited', label: 'Excited', emoji: '✨' },
];

const WEATHER_CHIPS: Array<{ id: WeatherMoodId; label: string }> = [
  { id: 'sunny', label: '☀️ Sunny' },
  { id: 'partly_cloudy', label: '⛅ Calm' },
  { id: 'rainy', label: '🌧️ Heavy' },
  { id: 'rainbow', label: '🌈 Hopeful' },
];

const AVAILABILITY_CHIPS: Array<{ id: AvailabilityId; label: string }> = [
  { id: 'free', label: 'Free to talk' },
  { id: 'call_me', label: 'Call me' },
  { id: 'studying', label: 'Working / Studying' },
  { id: 'busy', label: 'Busy' },
  { id: 'resting', label: 'Resting' },
];

const SUPPORT_CHIPS: Array<{ id: SupportNeedId; label: string }> = [
  { id: 'all_good', label: 'All good' },
  { id: 'hug', label: 'Need a hug' },
  { id: 'listen', label: 'Just listen' },
  { id: 'encouragement', label: 'Encouragement' },
  { id: 'space', label: 'Need quiet space' },
];

const AFFECTION_GESTURES = [
  { id: 'kiss', emoji: '😘', label: 'Kiss' },
  { id: 'hug', emoji: '🫂', label: 'Warm Hug' },
  { id: 'thinking', emoji: '💭', label: 'Thinking of You' },
  { id: 'heartbeat', emoji: '💓', label: 'Heartbeat' },
  { id: 'tea', emoji: '🫖', label: 'Mint Tea' },
  { id: 'goodnight', emoji: '🌙', label: 'Goodnight' },
];

export function HomeUniverseView({
  user,
  partner,
  couplePhotoUrl,
  lang,
  experienceMode,
  workspace,
  completedChaptersCount,
  totalChapters,
  activeChapterTitle,
  activeChapterNumber,
  onCouplePhotoUpdated,
  onWorkspaceUpdated,
  onNavigateTab,
  onOpenChapter,
}: HomeUniverseViewProps) {
  const partnerName = partner?.displayName ?? (user.username === 'idriss' ? 'Imane' : 'Idriss');
  const partnerUsername = user.username === 'idriss' ? 'imane' : 'idriss';
  const connMode: ConnectionMode = workspace.perUserConnectionMode[user.username] ?? 'together';

  const [incomingWidget, setIncomingWidget] = useState<PartnerWidget | null>(null);
  const [outgoingWidget, setOutgoingWidget] = useState<PartnerWidget | null>(null);
  const [myPresence, setMyPresence] = useState<PartnerPresenceState | null>(null);
  const [partnerPresence, setPartnerPresence] = useState<{
    moodShared: boolean;
    availabilityShared: boolean;
    moods: MoodOptionId[];
    weather: WeatherMoodId | null;
    availability: AvailabilityId | null;
    supportNeed: SupportNeedId | null;
    note: string;
  } | null>(null);

  const [distanceState, setDistanceState] = useState<{
    distance: { available: boolean; formatted: string; reason?: string };
    checkIns: SafeCheckIn[];
  } | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [editingDates, setEditingDates] = useState(false);
  const [startDateDraft, setStartDateDraft] = useState(workspace.relationshipStartDate ?? '');
  const [countdownTitle, setCountdownTitle] = useState('');
  const [countdownDate, setCountdownDate] = useState('');
  const [affectionFeedback, setAffectionFeedback] = useState<string | null>(null);
  const [connection, setConnection] = useState<ConnectionSignalsState | null>(null);
  const [touchStatus, setTouchStatus] = useState<string | null>(null);
  const [geoBusy, setGeoBusy] = useState(false);
  const [nowClock, setNowClock] = useState(() => new Date());

  const loadHomeModules = useCallback(async () => {
    const [wRes, pRes, lRes, cRes] = await Promise.all([
      apiFetch<{ incomingWidget: PartnerWidget; outgoingWidget: PartnerWidget }>('/api/i2/widgets'),
      apiFetch<{ myPresence: PartnerPresenceState; partnerPresence: typeof partnerPresence }>(
        '/api/i2/presence'
      ),
      apiFetch<{
        distance: { available: boolean; formatted: string; reason?: string };
        checkIns: SafeCheckIn[];
      }>('/api/i2/location'),
      apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection'),
    ]);
    setIncomingWidget(wRes.incomingWidget);
    setOutgoingWidget(wRes.outgoingWidget);
    setMyPresence(pRes.myPresence);
    setPartnerPresence(pRes.partnerPresence);
    setDistanceState({ distance: lRes.distance, checkIns: lRes.checkIns });
    setConnection(cRes.connection);
  }, []);

  useEffect(() => {
    void loadHomeModules();
  }, [loadHomeModules, user.username]);

  useEffect(() => {
    const timer = setInterval(() => setNowClock(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1280, 0.86);
      await apiFetch('/api/couple-photo', {
        method: 'PUT',
        body: JSON.stringify({ imageUrl: dataUrl }),
      });
      await onCouplePhotoUpdated();
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleToggleConnectionMode = async (next: ConnectionMode) => {
    await apiFetch('/api/i2/workspace', {
      method: 'PATCH',
      body: JSON.stringify({ connectionMode: next }),
    });
    await onWorkspaceUpdated();
  };

  const handleSaveDates = async () => {
    await apiFetch('/api/i2/workspace', {
      method: 'PATCH',
      body: JSON.stringify({ relationshipStartDate: startDateDraft || null }),
    });
    setEditingDates(false);
    await onWorkspaceUpdated();
  };

  const handleAddCountdown = async () => {
    if (!countdownTitle.trim() || !countdownDate) return;
    await apiFetch('/api/i2/countdowns', {
      method: 'POST',
      body: JSON.stringify({ title: countdownTitle.trim(), targetIso: countdownDate }),
    });
    setCountdownTitle('');
    setCountdownDate('');
    await onWorkspaceUpdated();
  };

  const handleDeleteCountdown = async (id: number) => {
    await apiFetch(`/api/i2/countdowns/${id}`, { method: 'DELETE' });
    await onWorkspaceUpdated();
  };

  const updatePresenceField = async (patch: Partial<PartnerPresenceState>) => {
    const res = await apiFetch<{ myPresence: PartnerPresenceState }>('/api/i2/presence', {
      method: 'PUT',
      body: JSON.stringify(patch),
    });
    setMyPresence(res.myPresence);
  };

  const handleSendAffection = async (g: (typeof AFFECTION_GESTURES)[number]) => {
    const res = await apiFetch<{ grantedXp: number }>('/api/i2/affection', {
      method: 'POST',
      body: JSON.stringify({ gestureId: g.id, emoji: g.emoji, label: g.label }),
    });
    setAffectionFeedback(
      `${g.emoji} Sent "${g.label}" to ${partnerName}${res.grantedXp > 0 ? ` (+${res.grantedXp} XP)` : ''}`
    );
    setTimeout(() => setAffectionFeedback(null), 3500);
  };

  const handleShareLocationNow = () => {
    if (!navigator.geolocation) return;
    setGeoBusy(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await apiFetch('/api/i2/consent', {
            method: 'PATCH',
            body: JSON.stringify({ gps_distance: true }),
          });
          await apiFetch('/api/i2/location', {
            method: 'PUT',
            body: JSON.stringify({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              accuracyMeters: pos.coords.accuracy || 50,
            }),
          });
          await loadHomeModules();
        } finally {
          setGeoBusy(false);
        }
      },
      () => {
        setGeoBusy(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handlePauseGps = async () => {
    await apiFetch('/api/i2/location/pause', { method: 'POST' });
    await loadHomeModules();
  };

  const handleSafeCheckIn = async (status: SafeCheckIn['status'], label: string) => {
    await apiFetch('/api/i2/checkins', {
      method: 'POST',
      body: JSON.stringify({ status, label }),
    });
    await loadHomeModules();
  };

  const daysTogether = (() => {
    if (!workspace.relationshipStartDate) return null;
    const ms = Date.now() - Date.parse(workspace.relationshipStartDate);
    if (Number.isNaN(ms) || ms < 0) return null;
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  })();

  const myTz = workspace.perUserTimezone[user.username] || 'Africa/Casablanca';
  const partnerTz = workspace.perUserTimezone[partnerUsername] || 'Africa/Casablanca';
  const dualToday = formatDualCalendarDate(nowClock, lang);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* 1. Hero Relationship Card */}
      <section className="rounded-3xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] shadow-sm grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 relative h-[250px] sm:h-[290px] bg-[#3E1326]">
          <img
            src={couplePhotoUrl || '/src/assets/images/idriss_imane_couple.jpg'}
            alt={`${user.displayName} & ${partnerName}`}
            className="absolute inset-0 w-full h-full object-cover object-[50%_46%]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A0812]/85 via-[#1A0812]/20 to-transparent" />
          <label className="absolute top-3 right-3 min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/60 text-white text-xs font-medium backdrop-blur-sm border border-white/20 cursor-pointer">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => void handlePhotoChange(e)}
              disabled={uploadingPhoto}
              className="sr-only"
            />
            <Camera size={14} />
            <span>{uploadingPhoto ? '...' : pickText(lang, 'Photo', 'Photo', 'Tswira', 'صورة')}</span>
          </label>
          <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 text-white">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                <img src={user.avatarUrl} alt={user.displayName} className="w-10 h-10 rounded-full object-cover border-2 border-white" />
                {partner && <img src={partner.avatarUrl} alt={partner.displayName} className="w-10 h-10 rounded-full object-cover border-2 border-white" />}
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-white/75">{workspace.coupleNickname}</p>
                <p className="text-base font-semibold font-display">{user.displayName} &amp; {partnerName}</p>
              </div>
            </div>
            {daysTogether !== null && (
              <div className="text-right">
                <p className="text-xl font-bold tabular-nums leading-none">{daysTogether}</p>
                <p className="text-[10px] uppercase tracking-wider text-white/80">days</p>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                {dualToday.gregorian}{dualToday.hijri ? ` · ${dualToday.hijri}` : ''}
              </p>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-1">
                {pickText(lang, `Welcome back, ${user.displayName}`, `Bon retour, ${user.displayName}`, `Marhba bik, ${user.displayName}`, `مرحبا بعودتك، ${user.displayName}`)}
              </h1>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                {myTz.split('/')[1]?.replace('_', ' ') ?? 'Local'} <strong className="tabular-nums text-[#231820] dark:text-[#FAF5F7]">{formatTimeInZone(nowClock, myTz, lang)}</strong>
                {' · '}
                {partnerName} <strong className="tabular-nums text-[#231820] dark:text-[#FAF5F7]">{formatTimeInZone(nowClock, partnerTz, lang)}</strong>
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] p-1 bg-[#FCF8F7] dark:bg-[#16101B]">
              {(['together', 'long_distance'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => void handleToggleConnectionMode(m)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    connMode === m
                      ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                      : 'text-[#6E5D68] dark:text-[#B9A9B8]'
                  }`}
                >
                  {m === 'together' ? 'Together' : 'Long Distance'}
                </button>
              ))}
            </div>
          </div>

          {/* Anniversary Date & Custom Countdowns */}
          <div className="space-y-2.5">
            {daysTogether === null || editingDates ? (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-3">
                <Calendar size={15} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                <span className="text-xs font-medium">Relationship Start Date:</span>
                <input
                  type="date"
                  value={startDateDraft}
                  onChange={(e) => setStartDateDraft(e.target.value)}
                  className="min-h-[34px] rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] px-2 text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleSaveDates()}
                  className="min-h-[34px] px-3 rounded-lg bg-[#7A1C3D] text-white text-xs font-semibold"
                >
                  Save Date
                </button>
                {editingDates && (
                  <button type="button" onClick={() => setEditingDates(false)} className="text-xs underline">
                    Cancel
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setEditingDates(true)}
                className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] hover:underline"
              >
                Since {workspace.relationshipStartDate} · Edit dates
              </button>
            )}

            {experienceMode !== 'simple' && (
              <div className="flex flex-wrap items-center gap-2">
                {workspace.countdowns.map((cd) => {
                  const diffDays = Math.ceil((Date.parse(cd.targetIso) - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div
                      key={cd.id}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] text-xs"
                    >
                      <span>{cd.emoji}</span>
                      <span className="font-medium">{cd.title}</span>
                      <span className="font-mono font-semibold text-[#7A1C3D] dark:text-[#E67A9E] tabular-nums">
                        {diffDays >= 0 ? `in ${diffDays}d` : `${Math.abs(diffDays)}d ago`}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDeleteCountdown(cd.id)}
                        className="text-[#6E5D68] hover:text-red-500"
                        aria-label="Remove countdown"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  );
                })}
                <div className="inline-flex items-center gap-1.5">
                  <input
                    type="text"
                    value={countdownTitle}
                    onChange={(e) => setCountdownTitle(e.target.value)}
                    placeholder="Next trip / date..."
                    className="h-8 w-32 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#16101B] px-2 text-xs"
                  />
                  <input
                    type="date"
                    value={countdownDate}
                    onChange={(e) => setCountdownDate(e.target.value)}
                    className="h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#16101B] px-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => void handleAddCountdown()}
                    className="h-8 px-2.5 rounded-lg bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Plus size={12} /> Countdown
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Jump Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeChapterNumber && (
              <button
                type="button"
                onClick={() => onOpenChapter(activeChapterNumber)}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
              >
                <BookOpen size={15} />
                Ch.{activeChapterNumber}: {activeChapterTitle} ({completedChaptersCount}/{totalChapters})
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigateTab('chat')}
              className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold"
            >
              <MessageCircle size={15} />
              {pickText(lang, 'Open Chat', 'Ouvrir Messages', 'Ftah Chatt', 'فتح المحادثة')}
            </button>
          </div>
        </div>
      </section>

      {/* 2. Live Partner Widget Frame + Studio */}
      {incomingWidget && outgoingWidget && (
        <LiveWidgetStudio
          lang={lang}
          partnerName={partnerName}
          incomingWidget={incomingWidget}
          outgoingWidget={outgoingWidget}
          onUpdated={loadHomeModules}
        />
      )}

      {/* 3. Mood, Availability, Instant Affection & GPS Distance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Presence & Affection */}
        <section className="lg:col-span-7 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <Sun size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              {pickText(lang, 'Mood, Presence & Quick Love', 'Humeur, Disponibilité & Tendresse', 'L-Mood w T-Tawasol', 'المزاج والحالة والمودة')}
            </h2>
            <span className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] tabular-nums">
              {workspace.xp} XP · {workspace.coins} Coins
            </span>
          </div>

          {/* Partner Status Banner */}
          <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
              {partnerName}&apos;s Status
            </p>
            {partnerPresence?.moodShared ? (
              <p className="text-sm">
                Feeling{' '}
                <strong>
                  {partnerPresence.moods
                    .map((id) => MOOD_CHIPS.find((c) => c.id === id)?.emoji + ' ' + id.replace('_', ' '))
                    .join(', ') || 'peaceful'}
                </strong>
                {partnerPresence.weather && ` · Weather: ${partnerPresence.weather.replace('_', ' ')}`}
                {partnerPresence.supportNeed && partnerPresence.supportNeed !== 'all_good' && (
                  <span className="text-[#7A1C3D] dark:text-[#E67A9E]">
                    {' '}
                    · Needs: {partnerPresence.supportNeed.replace('_', ' ')}
                  </span>
                )}
              </p>
            ) : (
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                Mood hidden per {partnerName}&apos;s privacy settings.
              </p>
            )}
            {partnerPresence?.availabilityShared && partnerPresence.availability && (
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                Availability: <strong>{partnerPresence.availability.replace('_', ' ')}</strong>
              </p>
            )}
          </div>

          {/* My Mood & Availability Update */}
          {myPresence && (
            <div className="space-y-3">
              <p className="text-xs font-semibold text-[#6E5D68] dark:text-[#B9A9B8]">Update Your Mood:</p>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_CHIPS.map((m) => {
                  const active = myPresence.moods.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => void updatePresenceField({ moods: [m.id] })}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                        active
                          ? 'bg-[#7A1C3D] text-white border-[#7A1C3D] dark:bg-[#E06C93] dark:text-[#1A0D13]'
                          : 'border-[#EAE0E5] dark:border-[#38293E]'
                      }`}
                    >
                      {m.emoji} {m.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <select
                  aria-label="Emotional weather"
                  value={myPresence.weather}
                  onChange={(e) => void updatePresenceField({ weather: e.target.value as WeatherMoodId })}
                  className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
                >
                  {WEATHER_CHIPS.map((w) => (
                    <option key={w.id} value={w.id}>{w.label}</option>
                  ))}
                </select>
                <select
                  aria-label="Availability"
                  value={myPresence.availability}
                  onChange={(e) => void updatePresenceField({ availability: e.target.value as AvailabilityId })}
                  className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
                >
                  {AVAILABILITY_CHIPS.map((a) => (
                    <option key={a.id} value={a.id}>{a.label}</option>
                  ))}
                </select>
                <select
                  aria-label="Support needed"
                  value={myPresence.supportNeed}
                  onChange={(e) => void updatePresenceField({ supportNeed: e.target.value as SupportNeedId })}
                  className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
                >
                  {SUPPORT_CHIPS.map((s) => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* 1-Tap Instant Affection */}
          <div className="border-t border-[#EAE0E5] dark:border-[#38293E] pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <HeartHandshake size={14} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                Send Instant Affection
              </p>
              {affectionFeedback && (
                <span className="text-xs font-medium text-[#2D6A4F] dark:text-[#6EE7B7]">
                  {affectionFeedback}
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {AFFECTION_GESTURES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => void handleSendAffection(g)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] hover:border-[#7A1C3D] text-xs font-medium inline-flex items-center gap-1.5"
                >
                  <span>{g.emoji}</span>
                  <span>{g.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Consent-Gated GPS Distance & Safe Check-ins */}
        <section className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <MapPin size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              {pickText(lang, 'Distance & Safety', 'Distance & Sécurité', 'L-Masafa w L-Aman', 'المسافة والأمان')}
            </h2>
            <ShieldCheck size={16} className="text-[#2D6A4F] dark:text-[#6EE7B7]" />
          </div>

          <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-2">
            {distanceState?.distance.available ? (
              <div>
                <p className="text-2xl font-display font-semibold text-[#7A1C3D] dark:text-[#E67A9E] tabular-nums">
                  {distanceState.distance.formatted} apart
                </p>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                  Calculated with mutual consent via real GPS coordinates.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-sm font-medium">
                  {distanceState?.distance.reason === 'partner_paused' ||
                  distanceState?.distance.reason === 'viewer_paused'
                    ? 'Distance sharing is paused (Privacy-first).'
                    : 'Both partners must share a live coordinate to compute distance.'}
                </p>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                  We never fabricate or guess GPS coordinates.
                </p>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                disabled={geoBusy}
                onClick={handleShareLocationNow}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
              >
                {geoBusy ? 'Locating...' : 'Share My Location'}
              </button>
              <button
                type="button"
                onClick={() => void handlePauseGps()}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium inline-flex items-center gap-1"
              >
                <PauseCircle size={13} /> Pause GPS Now
              </button>
            </div>
          </div>

          {/* Safe Check-ins */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#6E5D68] dark:text-[#B9A9B8]">Quick Check-ins:</p>
            <div className="flex flex-wrap gap-1.5">
              {[
                { status: 'arrived' as const, label: '🏠 Arrived safely' },
                { status: 'on_my_way' as const, label: '🚕 On my way' },
                { status: 'home' as const, label: '✨ Back home' },
              ].map((btn) => (
                <button
                  key={btn.status}
                  type="button"
                  onClick={() => void handleSafeCheckIn(btn.status, btn.label)}
                  className="min-h-[36px] px-3 py-1 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {distanceState && distanceState.checkIns.length > 0 && (
              <div className="space-y-1.5 pt-2 max-h-36 overflow-y-auto">
                {distanceState.checkIns.slice(0, 4).map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between text-xs rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-2"
                  >
                    <span>
                      <strong>{c.username === 'idriss' ? 'Idriss' : 'Imane'}</strong>: {c.label}
                    </span>
                    <span className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8] inline-flex items-center gap-1">
                      <Clock size={11} />
                      {formatTimeInZone(c.createdAt, myTz, lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('profile')}
            className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium inline-flex items-center justify-center gap-1.5"
          >
            <Sparkles size={13} /> Manage Consent &amp; Privacy Matrix
          </button>
        </section>
      </div>

      {/* 4. Unique Long-Distance Connection Bar */}
      {connection && (
        <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
          <button
            type="button"
            onClick={async () => {
              const res = await apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection/thinking', {
                method: 'POST',
              });
              setConnection(res.connection);
            }}
            className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 text-left hover:border-[#7A1C3D]"
          >
            <p className="font-semibold text-sm">💭 Thinking of You</p>
            <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              You: {connection.thinkingOfYouCount[user.username]} · {partnerName}:{' '}
              {connection.thinkingOfYouCount[partnerUsername]}
            </p>
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await apiFetch<{ synchronized: boolean; connection: ConnectionSignalsState }>(
                '/api/i2/connection/touch',
                { method: 'POST' }
              );
              setConnection(res.connection);
              setTouchStatus(
                res.synchronized
                  ? `✨ Connected Touch! Both touched within 8s!`
                  : `Holding pad... tell ${partnerName} to tap now!`
              );
              if (res.synchronized && typeof navigator !== 'undefined' && navigator.vibrate) {
                navigator.vibrate([80, 40, 120]);
              }
            }}
            className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 text-left hover:border-[#7A1C3D]"
          >
            <p className="font-semibold text-sm">🫶 Simultaneous Touch</p>
            <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {touchStatus || 'Tap together at the same moment'}
            </p>
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection/focus', {
                method: 'POST',
                body: JSON.stringify({
                  active: !connection.silentFocusSession.active,
                  minutes: 25,
                }),
              });
              setConnection(res.connection);
            }}
            className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 text-left hover:border-[#2D6A4F]"
          >
            <p className="font-semibold text-sm">🎧 Silent Companionship</p>
            <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {connection.silentFocusSession.active
                ? `Active (${connection.silentFocusSession.startedBy}) — Tap to end`
                : 'Start calm 25m co-study/focus'}
            </p>
          </button>

          <button
            type="button"
            onClick={async () => {
              const res = await apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection/together', {
                method: 'POST',
                body: JSON.stringify({ label: 'In-person hangout', minutesSpent: 120 }),
              });
              setConnection(res.connection);
            }}
            className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4 text-left hover:border-[#7A1C3D]"
          >
            <p className="font-semibold text-sm">🤝 Together Counter (+2h)</p>
            <p className="text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              Logged: {Math.round(connection.togetherSessions.reduce((a, b) => a + b.minutesSpent, 0) / 60)}h across{' '}
              {connection.togetherSessions.length} visits
            </p>
          </button>
        </section>
      )}

      {/* 5. Interactive Leaflet Map, Love Radar, Virtual Sunset & Morocco Passport */}
      {experienceMode !== 'simple' && (
        <InteractiveMapPanel viewer={user.username} partnerName={partnerName} />
      )}
    </div>
  );
}
