import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import {
  BookOpen,
  CalendarHeart,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Heart,
  Lock,
  Moon,
  Sparkles,
  Sun,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { apiFetch, ApiError, getActivePartner, setActivePartner } from './lib/api.ts';
import { pickText, UI_COPY } from './lib/i18n.ts';
import { resizeImageToDataUrl } from './lib/imageUpload.ts';
import { CONTEXTUAL_MESSAGES, pickContextualMessage } from './data/extras.ts';
import type { LanguageCode } from './types/quiz.ts';
import type { AuthUser } from './middleware/auth.ts';
import { FloatingHearts } from './components/FloatingHearts.tsx';
import { ChapterView } from './components/ChapterView.tsx';
import { FinalReportView } from './components/FinalReportView.tsx';
import { DailyAndLettersView } from './components/DailyAndLettersView.tsx';
import { MemoriesAndBucketView } from './components/MemoriesAndBucketView.tsx';
import {
  ProfileAndAchievementsView,
  type AchievementRow,
  type CoupleStats,
} from './components/ProfileAndAchievementsView.tsx';

interface UnlockedChapterCard {
  id: number;
  chapterNumber: number;
  slug: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  subtitleEn: string;
  subtitleFr: string;
  subtitleDarija: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionDarija: string;
  themeAccent: string;
  iconName: string;
  totalQuestions: number;
  requiredQuestions: number;
  myAnsweredCount: number;
  myCompletionPercentage: number;
  myDone: boolean;
  partnerDone: boolean;
  resultsUnlocked: boolean;
  state: 'in_progress' | 'waiting' | 'ready_for_results';
  needsCelebration: boolean;
}

interface DashboardResponse {
  viewer: AuthUser;
  partner: {
    username: string;
    displayName: string;
    avatarUrl: string;
    bio: string;
  } | null;
  couplePhotoUrl?: string;
  unlockedChapters: UnlockedChapterCard[];
  hiddenLockedCount: number;
  totalChapters: number;
  completedChaptersCount: number;
  finalReportUnlocked: boolean;
  overallJourneyPercentage: number;
  stats: CoupleStats;
  achievements: AchievementRow[];
  recentEvents: Array<{
    id: number;
    eventType: string;
    payload: Record<string, unknown>;
    createdAt: string;
  }>;
}

type AppRoute =
  | { view: 'journey' }
  | { view: 'chapter'; chapterNumber: number }
  | { view: 'daily' }
  | { view: 'memories' }
  | { view: 'bucket' }
  | { view: 'profile' }
  | { view: 'final-report' };

const JOURNEY_HERO_COVER = '/src/assets/images/idriss_imane_couple.jpg';

function parseRouteFromLocation(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '');
  const rawPath = hash || window.location.pathname;
  const chapterMatch = rawPath.match(/^\/chapter\/(\d+)/);
  if (chapterMatch) {
    return { view: 'chapter', chapterNumber: Number(chapterMatch[1]) };
  }
  if (rawPath.startsWith('/daily')) return { view: 'daily' };
  if (rawPath.startsWith('/memories')) return { view: 'memories' };
  if (rawPath.startsWith('/bucket')) return { view: 'bucket' };
  if (rawPath.startsWith('/profile')) return { view: 'profile' };
  if (rawPath.startsWith('/final-report')) return { view: 'final-report' };
  return { view: 'journey' };
}

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [routeBlockedMsg, setRouteBlockedMsg] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const [couplePhotoUploading, setCouplePhotoUploading] = useState(false);
  const [couplePhotoError, setCouplePhotoError] = useState<string | null>(null);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const loadDashboard = useCallback(async () => {
    try {
      const data = await apiFetch<DashboardResponse>('/api/dashboard');
      setDashboard(data);
      setUser(data.viewer);
      setLang(data.viewer.preferredLang || 'en');
      setTheme(data.viewer.theme || 'light');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setUser(null);
        setDashboard(null);
      }
    }
  }, []);

  // Load active partner directly on initial boot (no login required)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const data = await apiFetch<DashboardResponse>('/api/dashboard');
        if (!active) return;
        setDashboard(data);
        setUser(data.viewer);
        setLang(data.viewer.preferredLang || 'en');
        setTheme(data.viewer.theme || 'light');
      } catch {
        // fallback retry via session endpoint
        try {
          const session = await apiFetch<{ authenticated: boolean; user: AuthUser | null }>(
            '/api/auth/session'
          );
          if (!active) return;
          if (session.user) {
            setUser(session.user);
            setLang(session.user.preferredLang || 'en');
            setTheme(session.user.theme || 'light');
            await loadDashboard();
          }
        } catch {
          // ignore
        }
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  // Listen to browser hash/history changes & prevent direct URL bypass to locked chapters
  useEffect(() => {
    const onNav = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('hashchange', onNav);
    window.addEventListener('popstate', onNav);
    return () => {
      window.removeEventListener('hashchange', onNav);
      window.removeEventListener('popstate', onNav);
    };
  }, []);

  // Guard against direct URL bypass whenever dashboard or route updates
  useEffect(() => {
    if (!dashboard) return;
    if (route.view === 'chapter') {
      const isUnlocked = dashboard.unlockedChapters.some(
        (ch) => ch.chapterNumber === route.chapterNumber
      );
      if (!isUnlocked) {
        setRouteBlockedMsg(
          pickText(
            lang,
            `Chapter ${route.chapterNumber} is still a surprise! Complete your current chapter together first.`,
            `Le chapitre ${route.chapterNumber} est encore caché ! Terminez d’abord votre chapitre actuel ensemble.`,
            `L-fassl ${route.chapterNumber} baqi mkhazzi! Kammalo l-fassl l-hali bjouj lwel.`
          )
        );
        window.location.hash = '#/journey';
        setRoute({ view: 'journey' });
      }
    } else if (route.view === 'final-report' && !dashboard.finalReportUnlocked) {
      setRouteBlockedMsg(UI_COPY[lang].finalReportLocked);
      window.location.hash = '#/journey';
      setRoute({ view: 'journey' });
    }
  }, [dashboard, route, lang]);

  // Real-time SSE updates when signed in
  useEffect(() => {
    if (!user) return;
    const es = new EventSource('/api/events/stream', { withCredentials: true });
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data) as {
          type?: string;
          actorUsername?: string;
          chapterNumber?: number;
        };
        if (parsed.actorUsername && parsed.actorUsername !== user.username) {
          if (parsed.type === 'next_chapter_unlocked') {
            setLiveToast(
              pickText(
                lang,
                `Chapter ${parsed.chapterNumber} results & the next chapter just unlocked!`,
                `Les résultats du chapitre ${parsed.chapterNumber} et la suite viennent de s’ouvrir !`,
                `Nata2ij l-fassl ${parsed.chapterNumber} w l-fassl j-jay t-fta7o!`
              )
            );
          } else if (parsed.type === 'partner_waiting') {
            setLiveToast(
              pickText(
                lang,
                `${dashboard?.partner?.displayName ?? 'Your partner'} just finished Chapter ${parsed.chapterNumber}!`,
                `${dashboard?.partner?.displayName ?? 'Ton partenaire'} vient de terminer le Chapitre ${parsed.chapterNumber} !`,
                `${dashboard?.partner?.displayName ?? 'Charik dyalk'} kammal l-fassl ${parsed.chapterNumber}!`
              )
            );
          } else if (parsed.type === 'couple_photo_updated') {
            setLiveToast(
              pickText(
                lang,
                `${dashboard?.partner?.displayName ?? 'Your partner'} just updated your shared couple photo!`,
                `${dashboard?.partner?.displayName ?? 'Ton partenaire'} vient de mettre à jour votre photo de couple !`,
                `${dashboard?.partner?.displayName ?? 'Charik dyalk'} baddal tswirtkom bjouj!`
              )
            );
          }
          void loadDashboard();
        }
      } catch {
        // ignore heartbeat/malformed frames
      }
    };
    return () => {
      es.close();
    };
  }, [user, lang, dashboard?.partner?.displayName, loadDashboard]);

  const navigate = (nextRoute: AppRoute) => {
    setRouteBlockedMsg(null);
    setRoute(nextRoute);
    if (nextRoute.view === 'journey') window.location.hash = '#/journey';
    else if (nextRoute.view === 'chapter') window.location.hash = `#/chapter/${nextRoute.chapterNumber}`;
    else if (nextRoute.view === 'daily') window.location.hash = '#/daily';
    else if (nextRoute.view === 'memories') window.location.hash = '#/memories';
    else if (nextRoute.view === 'bucket') window.location.hash = '#/bucket';
    else if (nextRoute.view === 'profile') window.location.hash = '#/profile';
    else if (nextRoute.view === 'final-report') window.location.hash = '#/final-report';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeLang = async (nextLang: LanguageCode) => {
    setLang(nextLang);
    if (user) {
      try {
        const res = await apiFetch<{ user: AuthUser }>('/api/profile', {
          method: 'PATCH',
          body: JSON.stringify({ preferredLang: nextLang }),
        });
        setUser(res.user);
      } catch {
        // local state updated
      }
    }
  };

  const handleToggleTheme = async () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (user) {
      try {
        const res = await apiFetch<{ user: AuthUser }>('/api/profile', {
          method: 'PATCH',
          body: JSON.stringify({ theme: nextTheme }),
        });
        setUser(res.user);
      } catch {
        // local state updated
      }
    }
  };

  const handleSwitchPartner = async () => {
    const current = user?.username ?? getActivePartner();
    const nextPartner = current === 'idriss' ? 'imane' : 'idriss';
    setActivePartner(nextPartner);
    try {
      await apiFetch('/api/auth/switch', {
        method: 'POST',
        body: JSON.stringify({ username: nextPartner }),
      });
    } catch {
      // header X-Viewer-Username handles switching even without cookies
    }
    setRoute({ view: 'journey' });
    window.location.hash = '#/journey';
    await loadDashboard();
  };

  const handleCouplePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCouplePhotoUploading(true);
    setCouplePhotoError(null);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 1280, 0.86);
      await apiFetch<{ couplePhotoUrl: string }>('/api/couple-photo', {
        method: 'PUT',
        body: JSON.stringify({ imageUrl: dataUrl }),
      });
      await loadDashboard();
      setLiveToast(
        pickText(
          lang,
          'Your shared couple photo is saved!',
          'Votre photo de couple est enregistrée !',
          'Tswirtkom bjouj thafdat!'
        )
      );
    } catch (err) {
      setCouplePhotoError(
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : 'Could not upload couple photo.'
      );
    } finally {
      setCouplePhotoUploading(false);
    }
  };

  if (!authChecked || !user) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#FCF8F7] dark:bg-[#120D14]">
        <div className="w-9 h-9 rounded-full border-2 border-[#7A1C3D] border-t-transparent animate-spin" />
      </div>
    );
  }

  const copy = UI_COPY[lang];
  const partnerName =
    dashboard?.partner?.displayName ?? (user.username === 'idriss' ? 'Imane' : 'Idriss');

  const activeChapter =
    dashboard?.unlockedChapters.find((c) => c.state !== 'ready_for_results') ??
    dashboard?.unlockedChapters[dashboard.unlockedChapters.length - 1] ??
    null;

  return (
    <div className="relative min-h-dvh bg-[#FCF8F7] dark:bg-[#120D14] text-[#231820] dark:text-[#FAF5F7] pb-24 md:pb-12">
      <FloatingHearts />

      {/* Desktop & Mobile Top Bar (strictly 3 clean zones on desktop) */}
      <header className="sticky top-0 z-30 h-16 border-b border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7]/90 dark:bg-[#120D14]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Identity */}
          <button
            type="button"
            onClick={() => navigate({ view: 'journey' })}
            className="flex items-center gap-2.5 text-left min-h-[44px] shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] flex items-center justify-center shadow-sm">
              <Heart size={18} />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
              {copy.brand}
            </span>
          </button>

          {/* Zone 2: Desktop Primary Nav (4 centered tabs) */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {[
              { id: 'journey' as const, label: copy.navJourney },
              { id: 'daily' as const, label: copy.navDaily },
              { id: 'memories' as const, label: copy.navMemories },
              { id: 'bucket' as const, label: copy.navBucket },
            ].map((item) => {
              const isActive =
                route.view === item.id ||
                (item.id === 'journey' &&
                  (route.view === 'chapter' || route.view === 'final-report'));
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate({ view: item.id })}
                  className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                      : 'text-[#6E5D68] dark:text-[#B9A9B8] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Language/Theme Controls + User Profile Action */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => void handleChangeLang(e.target.value as LanguageCode)}
              className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] px-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="darija">Darija</option>
            </select>

            <button
              type="button"
              onClick={() => void handleToggleTheme()}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-[#6E5D68] dark:text-[#B9A9B8]"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'profile' })}
              aria-label="Open profile and settings"
              className={`min-h-[40px] inline-flex items-center gap-2 p-1.5 sm:pl-1.5 sm:pr-3 sm:py-1 rounded-xl border transition-colors ${
                route.view === 'profile'
                  ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726]'
                  : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]'
              }`}
            >
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-lg object-cover"
              />
              <span className="hidden sm:inline text-xs font-semibold">
                {user.displayName}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Live / Security Toast Banners */}
      <div className="relative z-10 max-w-6xl mx-auto px-4">
        {routeBlockedMsg && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-[#A67C52]/40 bg-[#FFF8F0] dark:bg-[#2B1F16] px-4 py-3 text-sm text-[#6E4922] dark:text-[#F6D5A7] flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <Lock size={16} />
              <span>{routeBlockedMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setRouteBlockedMsg(null)}
              className="text-xs font-semibold underline"
            >
              OK
            </button>
          </div>
        )}

        {liveToast && (
          <div className="mt-4 rounded-2xl border border-[#7A1C3D]/30 bg-[#FDF5F7] dark:bg-[#2B1726] px-4 py-3 text-sm text-[#7A1C3D] dark:text-[#F3B6CA] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles size={16} />
              <span>{liveToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setLiveToast(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </div>
        )}
        {couplePhotoError && (
          <div
            role="alert"
            className="mt-4 rounded-2xl border border-[#C1121F]/30 bg-[#FFF0F1] dark:bg-[#3A161D] px-4 py-3 text-sm text-[#9B1C26] dark:text-[#F8A8B0] flex items-center justify-between gap-3"
          >
            <span>{couplePhotoError}</span>
            <button
              type="button"
              onClick={() => setCouplePhotoError(null)}
              className="text-xs font-semibold underline"
            >
              OK
            </button>
          </div>
        )}
      </div>

      {/* Main Page Content */}
      <main className="relative z-10">
        {route.view === 'journey' && dashboard && (
          <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-8">
            {/* Hero Journey Card */}
            <section className="rounded-3xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] shadow-sm grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 relative overflow-hidden h-[280px] sm:h-[320px] lg:h-[360px] bg-[#3E1326]">
                <img
                  src={dashboard.couplePhotoUrl || JOURNEY_HERO_COVER}
                  alt={`${user.displayName} & ${partnerName}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-[50%_46%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1A0812]/80 via-[#1A0812]/25 to-transparent" />
                <label className="absolute top-3 right-3 min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#1A0812]/70 hover:bg-[#1A0812]/85 text-white text-xs font-medium backdrop-blur-sm border border-white/20 cursor-pointer transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => void handleCouplePhotoUpload(e)}
                    disabled={couplePhotoUploading}
                    className="sr-only"
                  />
                  <Camera size={15} />
                  <span>
                    {couplePhotoUploading
                      ? '...'
                      : dashboard.couplePhotoUrl
                        ? pickText(lang, 'Change Photo', 'Changer Photo', 'Baddal Tswira')
                        : pickText(lang, 'Set Couple Photo', 'Notre Photo', 'Tswirtna')}
                  </span>
                </label>
                <div className="absolute bottom-4 left-4 right-4 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <img
                      src={user.avatarUrl}
                      alt={user.displayName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-full object-cover border-2 border-white"
                    />
                    {dashboard.partner && (
                      <img
                        src={dashboard.partner.avatarUrl}
                        alt={dashboard.partner.displayName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border-2 border-white"
                      />
                    )}
                  </div>
                  <div className="text-white">
                    <p className="text-xs text-white/80">
                      {copy.welcomeBack}, {user.displayName}
                    </p>
                    <p className="text-sm font-semibold">
                      {user.displayName} &amp; {partnerName}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
                      {copy.journeyProgress}
                    </span>
                    <span className="text-sm font-semibold tabular-nums">
                      {dashboard.completedChaptersCount} / {dashboard.totalChapters}{' '}
                      ({dashboard.overallJourneyPercentage}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#F5EFF3] dark:bg-[#261C2B] overflow-hidden mb-5">
                    <div
                      className="h-full rounded-full bg-[#7A1C3D] dark:bg-[#E06C93] transition-all duration-500"
                      style={{ width: `${Math.max(4, dashboard.overallJourneyPercentage)}%` }}
                    />
                  </div>

                  <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-tight">
                    {activeChapter
                      ? `${pickText(lang, 'Chapter', 'Chapitre', 'Fassl')} ${activeChapter.chapterNumber}: ${pickText(
                          lang,
                          activeChapter.titleEn,
                          activeChapter.titleFr,
                          activeChapter.titleDarija
                        )}`
                      : copy.finalReportTitle}
                  </h1>
                  <p className="mt-2 text-sm text-[#6E5D68] dark:text-[#B9A9B8] leading-relaxed">
                    {activeChapter
                      ? pickText(
                          lang,
                          activeChapter.descriptionEn,
                          activeChapter.descriptionFr,
                          activeChapter.descriptionDarija
                        )
                      : copy.finalReportReady}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {activeChapter && (
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ view: 'chapter', chapterNumber: activeChapter.chapterNumber })
                      }
                      className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm shadow-sm hover:opacity-95 transition-opacity"
                    >
                      <BookOpen size={17} />
                      {activeChapter.state === 'waiting'
                        ? copy.waitingLabel
                        : activeChapter.state === 'ready_for_results'
                          ? copy.viewReport
                          : activeChapter.myAnsweredCount > 0
                            ? copy.continueQuiz
                            : copy.openChapter}
                    </button>
                  )}

                  {dashboard.finalReportUnlocked && (
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'final-report' })}
                      className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[#A67C52] text-[#7A1C3D] dark:text-[#FAF5F7] font-medium text-sm"
                    >
                      <Trophy size={17} />
                      {copy.finalReportReady}
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Unlocked Chapters Grid */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl sm:text-2xl font-semibold">
                  {pickText(lang, 'Unlocked Chapters', 'Chapitres Débloqués', 'L-Fosol L-Maftoha')}
                </h2>
                <span className="text-xs font-medium text-[#6E5D68] dark:text-[#B9A9B8] tabular-nums">
                  {dashboard.completedChaptersCount} {copy.chaptersCompleted}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dashboard.unlockedChapters.map((ch) => {
                  const partnerWaitingPrompt =
                    !ch.myDone && ch.partnerDone
                      ? pickContextualMessage(
                          user.username === 'idriss'
                            ? CONTEXTUAL_MESSAGES.partnerFinishedFirst.toIdriss[lang]
                            : CONTEXTUAL_MESSAGES.partnerFinishedFirst.toImane[lang],
                          ch.chapterNumber
                        )
                      : null;

                  return (
                    <div
                      key={ch.id}
                      className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 flex flex-col justify-between gap-5 shadow-xs hover:shadow-md transition-shadow"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
                            {pickText(lang, 'Chapter', 'Chapitre', 'Fassl')} {ch.chapterNumber}
                          </span>
                          {ch.resultsUnlocked ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#2D6A4F] dark:text-[#6EE7B7]">
                              <CheckCircle2 size={14} />
                              {pickText(lang, 'Revealed', 'Dévoilé', 'Maftoh')}
                            </span>
                          ) : ch.state === 'waiting' ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#A67C52] dark:text-[#E7C093]">
                              <Clock size={14} />
                              {copy.waitingLabel}
                            </span>
                          ) : (
                            <span className="text-xs font-medium tabular-nums text-[#6E5D68] dark:text-[#B9A9B8]">
                              {ch.myAnsweredCount}/{ch.totalQuestions}
                            </span>
                          )}
                        </div>

                        <h3 className="text-xl font-semibold leading-snug">
                          {pickText(lang, ch.titleEn, ch.titleFr, ch.titleDarija)}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                          {pickText(lang, ch.subtitleEn, ch.subtitleFr, ch.subtitleDarija)}
                        </p>

                        {partnerWaitingPrompt && (
                          <p className="mt-3 text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
                            {partnerWaitingPrompt}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex items-center justify-between text-xs text-[#6E5D68] dark:text-[#B9A9B8] mb-1">
                            <span>{pickText(lang, 'Your progress', 'Ta progression', 'Taqaddomek')}</span>
                            <span className="tabular-nums font-semibold">{ch.myCompletionPercentage}%</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#F5EFF3] dark:bg-[#261C2B] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#7A1C3D] dark:bg-[#E06C93]"
                              style={{ width: `${ch.myCompletionPercentage}%` }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            navigate({ view: 'chapter', chapterNumber: ch.chapterNumber })
                          }
                          className={`w-full min-h-[44px] rounded-xl text-sm font-medium transition-colors ${
                            ch.resultsUnlocked
                              ? 'border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] hover:bg-[#F5EFF3] dark:hover:bg-[#312338]'
                              : 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                          }`}
                        >
                          {ch.resultsUnlocked
                            ? copy.viewReport
                            : ch.state === 'waiting'
                              ? copy.waitingLabel
                              : ch.myAnsweredCount > 0
                                ? copy.continueQuiz
                                : copy.openChapter}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Mystery Sealed Chapters & Grand Final Report Teaser */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dashboard.hiddenLockedCount > 0 && (
                <div className="rounded-3xl border border-dashed border-[#D8C7D0] dark:border-[#493650] bg-[#FAF4F6] dark:bg-[#19121D] p-6 flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#EFE2E8] dark:bg-[#2A1F2F] flex items-center justify-center text-[#7A1C3D] dark:text-[#E67A9E] shrink-0">
                    <Lock size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold tabular-nums">
                      {dashboard.hiddenLockedCount}{' '}
                      {pickText(lang, 'Surprise Chapters Sealed', 'Chapitres Surprises Scellés', 'Fosol Mkhabyin')}
                    </h3>
                    <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1 leading-relaxed">
                      {dashboard.hiddenLockedCount} {copy.hiddenChaptersNote}.
                    </p>
                  </div>
                </div>
              )}

              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-[#F5EFF3] dark:bg-[#261C2B] flex items-center justify-center text-[#A67C52] shrink-0">
                    <Trophy size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{copy.finalReportTitle}</h3>
                    <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1 leading-relaxed">
                      {dashboard.finalReportUnlocked
                        ? pickText(
                            lang,
                            'All 20 chapters completed! Your full relationship dossier is open.',
                            'Les 20 chapitres sont terminés ! Votre bilan complet est prêt.',
                            'Kammalto 20 fassl! Taqrirkom l-kabir wajed.'
                          )
                        : copy.finalReportLocked}
                    </p>
                    {dashboard.finalReportUnlocked && (
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'final-report' })}
                        className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-medium"
                      >
                        {copy.finalReportReady}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {route.view === 'chapter' && (
          <ChapterView
            chapterNumber={route.chapterNumber}
            user={user}
            partnerDisplayName={partnerName}
            lang={lang}
            onBack={() => navigate({ view: 'journey' })}
            onChapterStateChanged={() => void loadDashboard()}
            onOpenNextChapter={(nextNum) => {
              void loadDashboard();
              navigate({ view: 'chapter', chapterNumber: nextNum });
            }}
          />
        )}

        {route.view === 'final-report' && (
          <FinalReportView
            lang={lang}
            onBack={() => navigate({ view: 'journey' })}
          />
        )}

        {route.view === 'daily' && (
          <DailyAndLettersView
            key={user.username}
            user={user}
            partnerDisplayName={partnerName}
            lang={lang}
            onActivityCompleted={() => void loadDashboard()}
          />
        )}

        {(route.view === 'memories' || route.view === 'bucket') && (
          <MemoriesAndBucketView
            key={user.username}
            mode={route.view}
            user={user}
            lang={lang}
            onDataUpdated={() => void loadDashboard()}
          />
        )}

        {route.view === 'profile' && dashboard && (
          <ProfileAndAchievementsView
            key={user.username}
            user={user}
            partner={dashboard.partner}
            couplePhotoUrl={dashboard.couplePhotoUrl ?? ''}
            lang={lang}
            theme={theme}
            completedChaptersCount={dashboard.completedChaptersCount}
            achievements={dashboard.achievements}
            stats={dashboard.stats}
            onUserUpdated={(updated) => {
              setUser(updated);
              void loadDashboard();
            }}
            onCouplePhotoUpdated={() => void loadDashboard()}
            onChangeLang={(code) => void handleChangeLang(code)}
            onToggleTheme={() => void handleToggleTheme()}
            onSwitchPartner={() => void handleSwitchPartner()}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (sticky, compact <= 68px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7]/95 dark:bg-[#120D14]/95 backdrop-blur-md grid grid-cols-5"
      >
        {[
          { id: 'journey' as const, label: pickText(lang, 'Journey', 'Aventure', 'L-Qissa'), icon: BookOpen },
          { id: 'daily' as const, label: pickText(lang, 'Daily', 'Jour', 'L-Youm'), icon: CalendarHeart },
          { id: 'memories' as const, label: pickText(lang, 'Memories', 'Souvenirs', 'Dikrayat'), icon: Camera },
          { id: 'bucket' as const, label: pickText(lang, 'Dates', 'Rêves', 'Ahdaf'), icon: Compass },
          { id: 'profile' as const, label: copy.navProfile, icon: UserIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const active =
            route.view === tab.id ||
            (tab.id === 'journey' &&
              (route.view === 'chapter' || route.view === 'final-report'));
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate({ view: tab.id })}
              className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                active
                  ? 'text-[#7A1C3D] dark:text-[#E67A9E]'
                  : 'text-[#6E5D68] dark:text-[#B9A9B8]'
              }`}
            >
              <Icon size={18} />
              <span className="truncate max-w-[68px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
