import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar,
  Gamepad2,
  Heart,
  Home,
  Lock,
  MessageCircle,
  Moon,
  Sparkles,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import { apiFetch, ApiError, getActivePartner, setActivePartner } from './lib/api.ts';
import { isRtlLanguage, pickText, UI_COPY } from './lib/i18n.ts';
import type { CallSignalEvent, ExperienceMode, WorkspaceConfig } from './lib/i2Types.ts';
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
import { OfflineIndicator } from './components/PWAControls.tsx';
import { HomeUniverseView } from './components/i2/HomeUniverseView.tsx';
import { ChatHubView } from './components/i2/ChatHubView.tsx';
import { PlayHubView } from './components/i2/PlayHubView.tsx';
import { OurLifeHubView, type OurLifeSubTab } from './components/i2/OurLifeHubView.tsx';
import { PlannerHubView } from './components/i2/PlannerHubView.tsx';
import { CycleAndPrivacyView } from './components/i2/CycleAndPrivacyView.tsx';
import { CallOverlay } from './components/i2/CallOverlay.tsx';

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

type SafeWorkspace = Omit<WorkspaceConfig, 'perUserVaultPinHash'> & { hasVaultPin?: boolean };

type AppRoute =
  | { view: 'home' }
  | { view: 'chat' }
  | { view: 'play' }
  | { view: 'life'; subTab?: OurLifeSubTab }
  | { view: 'planner' }
  | { view: 'profile' }
  | { view: 'chapter'; chapterNumber: number }
  | { view: 'daily' }
  | { view: 'memories' }
  | { view: 'bucket' }
  | { view: 'final-report' };

function parseRouteFromLocation(): AppRoute {
  const hash = window.location.hash.replace(/^#/, '');
  const rawPath = hash || window.location.pathname;
  const chapterMatch = rawPath.match(/^\/chapter\/(\d+)/);
  if (chapterMatch) return { view: 'chapter', chapterNumber: Number(chapterMatch[1]) };
  if (rawPath.startsWith('/chat')) return { view: 'chat' };
  if (rawPath.startsWith('/play') || rawPath.startsWith('/journey')) return { view: 'play' };
  if (rawPath.startsWith('/life')) return { view: 'life' };
  if (rawPath.startsWith('/planner')) return { view: 'planner' };
  if (rawPath.startsWith('/daily')) return { view: 'daily' };
  if (rawPath.startsWith('/memories')) return { view: 'memories' };
  if (rawPath.startsWith('/bucket')) return { view: 'bucket' };
  if (rawPath.startsWith('/profile')) return { view: 'profile' };
  if (rawPath.startsWith('/final-report')) return { view: 'final-report' };
  return { view: 'home' };
}

export default function App() {
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [workspace, setWorkspace] = useState<SafeWorkspace | null>(null);
  const [lang, setLang] = useState<LanguageCode>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [routeBlockedMsg, setRouteBlockedMsg] = useState<string | null>(null);
  const [liveToast, setLiveToast] = useState<string | null>(null);
  const [liveEventCounter, setLiveEventCounter] = useState(0);
  const [callModal, setCallModal] = useState<{ open: boolean; mode: 'audio' | 'video' }>({
    open: false,
    mode: 'audio',
  });
  const [incomingCallSignal, setIncomingCallSignal] = useState<CallSignalEvent | null>(null);

  // Sync Tailwind dark class, RTL dir, and theme preset on <html>
  useEffect(() => {
    const activePreset = user && workspace ? workspace.perUserThemePreset[user.username] : 'romantic_cream';
    const effectiveDark = theme === 'dark' || activePreset === 'midnight';
    document.documentElement.classList.toggle('dark', effectiveDark);
    document.documentElement.setAttribute('dir', isRtlLanguage(lang) ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', lang === 'darija' ? 'ar-MA' : lang);
    document.documentElement.setAttribute('data-theme-preset', activePreset);
  }, [theme, lang, user, workspace]);

  const loadWorkspace = useCallback(async () => {
    try {
      const wsRes = await apiFetch<{ workspace: SafeWorkspace }>('/api/i2/workspace');
      setWorkspace(wsRes.workspace);
    } catch {
      // ignore
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const [data] = await Promise.all([
        apiFetch<DashboardResponse>('/api/dashboard'),
        loadWorkspace(),
      ]);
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
  }, [loadWorkspace]);

  // Initial load directly into I² Universe (no login gate)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await loadDashboard();
      } finally {
        if (active) setAuthChecked(true);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  // Listen to browser hash/history changes
  useEffect(() => {
    const onNav = () => setRoute(parseRouteFromLocation());
    window.addEventListener('hashchange', onNav);
    window.addEventListener('popstate', onNav);
    return () => {
      window.removeEventListener('hashchange', onNav);
      window.removeEventListener('popstate', onNav);
    };
  }, []);

  // Guard against direct URL bypass to locked chapters / final report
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
        window.location.hash = '#/play';
        setRoute({ view: 'play' });
      }
    } else if (route.view === 'final-report' && !dashboard.finalReportUnlocked) {
      setRouteBlockedMsg(UI_COPY[lang].finalReportLocked);
      window.location.hash = '#/play';
      setRoute({ view: 'play' });
    }
  }, [dashboard, route, lang]);

  // Real-time SSE updates
  useEffect(() => {
    if (!user) return;
    const es = new EventSource('/api/events/stream', { withCredentials: true });
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data) as {
          type?: string;
          actorUsername?: string;
          chapterNumber?: number;
          label?: string;
          emoji?: string;
          signal?: CallSignalEvent;
        };
        setLiveEventCounter((c) => c + 1);
        if (parsed.actorUsername && parsed.actorUsername !== user.username) {
          const pName = dashboard?.partner?.displayName ?? 'Partner';
          if (parsed.type === 'call_signal' && parsed.signal) {
            setIncomingCallSignal(parsed.signal);
            if (parsed.signal.type === 'ring' || parsed.signal.type === 'offer') {
              setCallModal({ open: true, mode: parsed.signal.mode });
              setLiveToast(`${pName} is starting a ${parsed.signal.mode} call...`);
            }
          } else if (parsed.type === 'next_chapter_unlocked') {
            setLiveToast(`Chapter ${parsed.chapterNumber} results & the next chapter unlocked!`);
          } else if (parsed.type === 'partner_waiting') {
            setLiveToast(`${pName} finished Chapter ${parsed.chapterNumber}!`);
          } else if (parsed.type === 'widget_updated') {
            setLiveToast(`${pName} sent a new Live Widget on your Home screen!`);
          } else if (parsed.type === 'affection_received') {
            setLiveToast(`${pName} sent you ${parsed.emoji ?? '❤️'} ${parsed.label ?? 'love'}!`);
          } else if (parsed.type === 'thinking_of_you') {
            setLiveToast(`${pName} sent a silent "Thinking of You" heart 💛`);
          } else if (parsed.type === 'simultaneous_touch') {
            setLiveToast(`Synchronized touch with ${pName} ✨`);
          } else if (parsed.type === 'checkin_sent') {
            setLiveToast(`${pName}: ${parsed.label ?? 'Checked in'}`);
          } else if (parsed.type === 'chat_message') {
            setLiveToast(`New private message from ${pName}`);
          }
          void loadDashboard();
        }
      } catch {
        // ignore
      }
    };
    return () => es.close();
  }, [user, dashboard?.partner?.displayName, loadDashboard]);

  const navigate = (nextRoute: AppRoute) => {
    setRouteBlockedMsg(null);
    setRoute(nextRoute);
    if (nextRoute.view === 'home') window.location.hash = '#/home';
    else if (nextRoute.view === 'chat') window.location.hash = '#/chat';
    else if (nextRoute.view === 'play') window.location.hash = '#/play';
    else if (nextRoute.view === 'life') window.location.hash = '#/life';
    else if (nextRoute.view === 'planner') window.location.hash = '#/planner';
    else if (nextRoute.view === 'profile') window.location.hash = '#/profile';
    else if (nextRoute.view === 'chapter') window.location.hash = `#/chapter/${nextRoute.chapterNumber}`;
    else if (nextRoute.view === 'daily') window.location.hash = '#/daily';
    else if (nextRoute.view === 'memories') window.location.hash = '#/memories';
    else if (nextRoute.view === 'bucket') window.location.hash = '#/bucket';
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
      // X-Viewer-Username handles switching cleanly
    }
    await loadDashboard();
  };

  if (!authChecked || !user || !dashboard) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[#FCF8F7] dark:bg-[#120D14]">
        <div className="w-9 h-9 rounded-full border-2 border-[#7A1C3D] border-t-transparent animate-spin" />
      </div>
    );
  }

  const copy = UI_COPY[lang];
  const partnerName =
    dashboard.partner?.displayName ?? (user.username === 'idriss' ? 'Imane' : 'Idriss');
  const experienceMode: ExperienceMode = workspace?.perUserMode[user.username] ?? 'universe';
  const myTimezone = workspace?.perUserTimezone[user.username] ?? 'Africa/Casablanca';

  const activeChapter =
    dashboard.unlockedChapters.find((c) => c.state !== 'ready_for_results') ??
    dashboard.unlockedChapters[dashboard.unlockedChapters.length - 1] ??
    null;

  const desktopNavItems =
    experienceMode === 'simple'
      ? [
          { id: 'home' as const, label: copy.navHome },
          { id: 'chat' as const, label: copy.navChat },
          { id: 'play' as const, label: copy.navPlay },
          { id: 'profile' as const, label: copy.navProfile },
        ]
      : [
          { id: 'home' as const, label: copy.navHome },
          { id: 'chat' as const, label: copy.navChat },
          { id: 'play' as const, label: copy.navPlay },
          { id: 'life' as const, label: copy.navLife },
          { id: 'planner' as const, label: copy.navPlanner },
        ];

  const mobileTabs =
    experienceMode === 'simple'
      ? [
          { id: 'home' as const, label: copy.navHome, icon: Home },
          { id: 'chat' as const, label: copy.navChat, icon: MessageCircle },
          { id: 'play' as const, label: copy.navPlay, icon: Gamepad2 },
          { id: 'profile' as const, label: copy.navProfile, icon: UserIcon },
        ]
      : [
          { id: 'home' as const, label: copy.navHome, icon: Home },
          { id: 'chat' as const, label: copy.navChat, icon: MessageCircle },
          { id: 'play' as const, label: copy.navPlay, icon: Gamepad2 },
          { id: 'life' as const, label: copy.navLife, icon: Heart },
          { id: 'planner' as const, label: copy.navPlanner, icon: Calendar },
          { id: 'profile' as const, label: copy.navProfile, icon: UserIcon },
        ];

  return (
    <div className="relative min-h-dvh bg-transparent text-[#231820] dark:text-[#FAF5F7] pb-24 md:pb-12">
      <FloatingHearts />
      <OfflineIndicator lang={lang} />

      {/* Top Header (3 crisp zones on desktop) */}
      <header className="sticky top-0 z-30 h-16 border-b border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7]/90 dark:bg-[#120D14]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Identity */}
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="flex items-center gap-2.5 text-left min-h-[44px] shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] flex items-center justify-center shadow-sm font-display font-bold text-sm">
              I²
            </div>
            <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
              {copy.brand}
            </span>
          </button>

          {/* Zone 2: Desktop Primary Nav */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {desktopNavItems.map((item) => {
              const isActive =
                route.view === item.id ||
                (item.id === 'play' &&
                  (route.view === 'chapter' || route.view === 'final-report' || route.view === 'daily')) ||
                (item.id === 'life' && route.view === 'memories') ||
                (item.id === 'planner' && route.view === 'bucket');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate({ view: item.id })}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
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

          {/* Zone 3: Language, Theme, Quick Switch & Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => void handleChangeLang(e.target.value as LanguageCode)}
              className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] px-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
            >
              <option value="en">EN</option>
              <option value="fr">FR</option>
              <option value="ar">AR</option>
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
              onClick={() => void handleSwitchPartner()}
              title={`Switch active view to ${partnerName}`}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-2.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E]"
            >
              <ArrowLeftRight size={14} />
              <span className="hidden lg:inline">{partnerName}</span>
            </button>

            <button
              type="button"
              onClick={() => navigate({ view: 'profile' })}
              aria-label="Open profile and privacy"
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
              <span className="hidden sm:inline text-xs font-semibold">{user.displayName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Toasts & Guard Alerts */}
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
            <button type="button" onClick={() => setRouteBlockedMsg(null)} className="text-xs font-semibold underline">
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
            <button type="button" onClick={() => setLiveToast(null)} className="text-xs font-semibold underline">
              Dismiss
            </button>
          </div>
        )}
      </div>

      {/* Main Content */}
      <main className="relative z-10">
        {route.view === 'home' && workspace && (
          <HomeUniverseView
            user={user}
            partner={dashboard.partner}
            couplePhotoUrl={dashboard.couplePhotoUrl ?? ''}
            lang={lang}
            experienceMode={experienceMode}
            workspace={workspace}
            completedChaptersCount={dashboard.completedChaptersCount}
            totalChapters={dashboard.totalChapters}
            activeChapterNumber={activeChapter?.chapterNumber}
            activeChapterTitle={
              activeChapter
                ? pickText(lang, activeChapter.titleEn, activeChapter.titleFr, activeChapter.titleDarija)
                : undefined
            }
            onCouplePhotoUpdated={loadDashboard}
            onWorkspaceUpdated={loadWorkspace}
            onNavigateTab={(tab) => navigate({ view: tab })}
            onOpenChapter={(num) => navigate({ view: 'chapter', chapterNumber: num })}
          />
        )}

        {route.view === 'chat' && (
          <ChatHubView
            key={user.username}
            user={user}
            partnerName={partnerName}
            lang={lang}
            timezone={myTimezone}
            liveEventCounter={liveEventCounter}
            onOpenCall={(mode) => setCallModal({ open: true, mode })}
          />
        )}

        {route.view === 'play' && (
          <PlayHubView
            user={user}
            partnerName={partnerName}
            lang={lang}
            unlockedChapters={dashboard.unlockedChapters}
            hiddenLockedCount={dashboard.hiddenLockedCount}
            completedChaptersCount={dashboard.completedChaptersCount}
            totalChapters={dashboard.totalChapters}
            finalReportUnlocked={dashboard.finalReportUnlocked}
            liveEventCounter={liveEventCounter}
            onOpenChapter={(num) => navigate({ view: 'chapter', chapterNumber: num })}
            onOpenFinalReport={() => navigate({ view: 'final-report' })}
            onActivityCompleted={loadDashboard}
          />
        )}

        {route.view === 'life' && (
          <OurLifeHubView
            key={user.username}
            user={user}
            partnerName={partnerName}
            lang={lang}
            initialSubTab={route.subTab}
            onDataUpdated={loadDashboard}
          />
        )}

        {route.view === 'planner' && (
          <PlannerHubView
            key={user.username}
            user={user}
            partnerName={partnerName}
            lang={lang}
            onDataUpdated={loadDashboard}
          />
        )}

        {route.view === 'chapter' && (
          <ChapterView
            chapterNumber={route.chapterNumber}
            user={user}
            partnerDisplayName={partnerName}
            lang={lang}
            onBack={() => navigate({ view: 'play' })}
            onChapterStateChanged={() => void loadDashboard()}
            onOpenNextChapter={(nextNum) => {
              void loadDashboard();
              navigate({ view: 'chapter', chapterNumber: nextNum });
            }}
          />
        )}

        {route.view === 'final-report' && (
          <FinalReportView lang={lang} onBack={() => navigate({ view: 'play' })} />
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

        {route.view === 'profile' && (
          <div className="max-w-5xl mx-auto px-4">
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
            {workspace && (
              <CycleAndPrivacyView
                user={user}
                lang={lang}
                workspace={workspace}
                onWorkspaceUpdated={loadWorkspace}
              />
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Tab Bar (compact <= 64px height) */}
      <nav
        aria-label="Mobile navigation"
        className={`md:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7]/95 dark:bg-[#120D14]/95 backdrop-blur-md grid ${
          mobileTabs.length === 4 ? 'grid-cols-4' : 'grid-cols-6'
        }`}
      >
        {mobileTabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            route.view === tab.id ||
            (tab.id === 'play' &&
              (route.view === 'chapter' || route.view === 'final-report' || route.view === 'daily'));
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
              <Icon size={17} />
              <span className="truncate max-w-[60px]">{tab.label}</span>
            </button>
          );
        })}
      </nav>
      <CallOverlay
        open={callModal.open}
        initialMode={callModal.mode}
        viewer={user.username}
        partnerName={partnerName}
        incomingSignal={incomingCallSignal}
        onClose={() => setCallModal((p) => ({ ...p, open: false }))}
      />
    </div>
  );
}
