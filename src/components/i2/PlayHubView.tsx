import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CalendarHeart,
  CheckCircle2,
  Clock,
  Flame,
  Gamepad2,
  Gavel,
  Home,
  Lock,
  PawPrint,
  Plus,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { pickText } from '../../lib/i18n.ts';
import type { CourtCase, GameType, MultiplayerGameSession, VirtualPetState } from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';
import {
  BINGO_PROMPTS,
  CROSSWORD_PUZZLES,
  ESCAPE_ROOMS,
  FAMILY_FEUD_BOARDS,
  GEOGRAPHY_PROMPTS,
  MILLIONAIRE_QUESTIONS,
  MONOPOLY_SPACES,
  MYSTERY_CASES,
  NEVER_HAVE_I_EVER_PG,
  THE_36_QUESTIONS,
} from '../../data/moroccoAndGames.ts';
import { DailyAndLettersView } from '../DailyAndLettersView.tsx';
import { VirtualHomeAndGarden } from './VirtualHomeAndGarden.tsx';

export interface PlayChapterCard {
  id: number;
  chapterNumber: number;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  subtitleEn: string;
  subtitleFr: string;
  subtitleDarija: string;
  totalQuestions: number;
  myAnsweredCount: number;
  myCompletionPercentage: number;
  myDone: boolean;
  partnerDone: boolean;
  resultsUnlocked: boolean;
  state: 'in_progress' | 'waiting' | 'ready_for_results';
}

interface PlayHubViewProps {
  user: AuthUser;
  partnerName: string;
  lang: LanguageCode;
  unlockedChapters: PlayChapterCard[];
  hiddenLockedCount: number;
  completedChaptersCount: number;
  totalChapters?: number;
  finalReportUnlocked: boolean;
  liveEventCounter: number;
  onOpenChapter: (chapterNumber: number) => void;
  onOpenFinalReport: () => void;
  onActivityCompleted: () => Promise<void> | void;
}

const PET_EMOJI: Record<VirtualPetState['species'], string> = {
  cat: '🐱',
  dog: '🐶',
  rabbit: '🐰',
  penguin: '🐧',
  panda: '🐼',
  fennec: '🦊',
};

const ACCESSORY_EMOJI: Record<VirtualPetState['accessory'], string> = {
  none: '',
  scarf: '🧣',
  glasses: '🕶️',
  crown: '👑',
  flower: '🌸',
};

const CHESS_GLYPHS: Record<string, string> = {
  K: '♔',
  Q: '♕',
  R: '♖',
  B: '♗',
  N: '♘',
  P: '♙',
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

const GAME_CATALOG: Array<{ id: GameType; label: string }> = [
  { id: 'tic_tac_toe', label: '+ Tic-Tac-Toe' },
  { id: 'connect_four', label: '+ Connect Four' },
  { id: 'rps', label: '+ Rock Paper Scissors' },
  { id: 'memory_match', label: '+ Memory Match' },
  { id: 'two_truths', label: '+ Two Truths & a Lie' },
  { id: 'chess', label: '+ Chess' },
  { id: 'checkers', label: '+ Checkers' },
  { id: 'hangman', label: '+ Hangman' },
  { id: 'battleship', label: '+ Battleship' },
  { id: 'dots_and_boxes', label: '+ Dots & Boxes' },
  { id: 'sudoku', label: '+ Co-Op Sudoku' },
  { id: 'draw_and_guess', label: '+ Draw & Guess' },
  { id: 'finish_sentence', label: '+ Finish Sentence' },
  { id: 'mind_reading', label: '+ Mind Reading' },
  { id: 'build_a_story', label: '+ Build a Story' },
  { id: 'one_word', label: '+ One-Word Poem' },
  { id: 'cooking_battle', label: '+ Cooking Battle' },
];

type SwipeDeckKey = 'movies' | 'food' | 'date_ideas' | 'travel' | 'gifts';

interface SwipeCardItem {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
}

export function PlayHubView({
  user,
  partnerName,
  lang,
  unlockedChapters,
  hiddenLockedCount,
  completedChaptersCount,
  totalChapters = 50,
  finalReportUnlocked,
  liveEventCounter,
  onOpenChapter,
  onOpenFinalReport,
  onActivityCompleted,
}: PlayHubViewProps) {
  const [subTab, setSubTab] = useState<
    'quiz' | 'daily' | 'games' | 'party' | 'swipe' | 'home_world' | 'court' | 'pet'
  >('quiz');
  const [games, setGames] = useState<MultiplayerGameSession[]>([]);
  const [courtCases, setCourtCases] = useState<CourtCase[]>([]);
  const [pet, setPet] = useState<VirtualPetState | null>(null);
  const [coins, setCoins] = useState(0);
  const [gameNotice, setGameNotice] = useState<string | null>(null);

  // Selected piece coordinates per chess/checkers game id
  const [selectedSquare, setSelectedSquare] = useState<Record<number, [number, number] | null>>({});

  // Game-specific draft states keyed cleanly
  const [truthInputs, setTruthInputs] = useState(['', '', '']);
  const [lieIndex, setLieIndex] = useState(2);
  const [sudokuDigit, setSudokuDigit] = useState<Record<number, number>>({});
  const [textDrafts, setTextDrafts] = useState<Record<number, string>>({});
  const [dishDrafts, setDishDrafts] = useState<Record<number, { dishName: string; description: string }>>({});
  const [customSecretDraft, setCustomSecretDraft] = useState('');
  const [drawStrokes, setDrawStrokes] = useState<
    Record<number, Array<{ x: number; y: number; color: string; size: number; isNewStroke: boolean }>>
  >({});
  const isDrawingRef = useRef<Record<number, boolean>>({});

  // Co-Op Party & Trivia local state
  const [partyMode, setPartyMode] = useState<
    | 'questions36'
    | 'escape'
    | 'crossword'
    | 'geography'
    | 'monopoly'
    | 'millionaire'
    | 'feud'
    | 'mystery'
    | 'bingo'
    | 'nhie'
  >('questions36');
  const [q36Set, setQ36Set] = useState<1 | 2 | 3>(1);
  const [escapeAnswers, setEscapeAnswers] = useState<Record<string, string>>({});
  const [crosswordAnswers, setCrosswordAnswers] = useState<Record<string, string>>({});
  const [geoAnswers, setGeoAnswers] = useState<Record<number, string>>({});
  const [monopolyPos, setMonopolyPos] = useState<Record<PartnerUsername, number>>({ idriss: 0, imane: 0 });
  const [monopolyLastRoll, setMonopolyLastRoll] = useState<number | null>(null);
  const [millionaireStep, setMillionaireStep] = useState(0);
  const [millionaireFeedback, setMillionaireFeedback] = useState<string | null>(null);
  const [feudRevealed, setFeudRevealed] = useState<Record<string, boolean>>({});
  const [mysteryChoice, setMysteryChoice] = useState<string>('');
  const [bingoMarked, setBingoMarked] = useState<Record<number, boolean>>({ 12: true });
  const [nhieIdx, setNhieIdx] = useState(0);

  // Swipe-to-Match state
  const [swipeDeckKey, setSwipeDeckKey] = useState<SwipeDeckKey>('date_ideas');
  const [swipeItems, setSwipeItems] = useState<SwipeCardItem[]>([]);
  const [swipeMyVotes, setSwipeMyVotes] = useState<Record<string, 'like' | 'pass'>>({});
  const [swipeMutualIds, setSwipeMutualIds] = useState<string[]>([]);

  // Court form
  const [caseTitle, setCaseTitle] = useState('');
  const [caseCharge, setCaseCharge] = useState('');
  const [caseEvidence, setCaseEvidence] = useState('');

  // Pet adopt form
  const [adoptSpecies, setAdoptSpecies] = useState<VirtualPetState['species']>('fennec');
  const [adoptName, setAdoptName] = useState('Mochi');

  const loadPlayState = useCallback(async () => {
    const res = await apiFetch<{
      games: MultiplayerGameSession[];
      courtCases: CourtCase[];
      pet: VirtualPetState;
      coins: number;
    }>('/api/i2/games');
    setGames(res.games);
    setCourtCases(res.courtCases);
    setPet(res.pet);
    setCoins(res.coins);
  }, []);

  const loadSwipeDeck = useCallback(async (deckKey: SwipeDeckKey) => {
    const res = await apiFetch<{
      items: SwipeCardItem[];
      myVotes: Record<string, 'like' | 'pass'>;
      mutualMatchIds: string[];
    }>(`/api/i2/swipe/${deckKey}`);
    setSwipeItems(res.items);
    setSwipeMyVotes(res.myVotes);
    setSwipeMutualIds(res.mutualMatchIds);
  }, []);

  useEffect(() => {
    void loadPlayState();
  }, [loadPlayState, liveEventCounter, user.username]);

  useEffect(() => {
    if (subTab === 'swipe') {
      void loadSwipeDeck(swipeDeckKey);
    }
  }, [subTab, swipeDeckKey, loadSwipeDeck, liveEventCounter, user.username]);

  const startGame = async (gameType: GameType) => {
    setGameNotice(null);
    const body: Record<string, unknown> = { gameType };
    if (gameType === 'hangman' && customSecretDraft.trim().length >= 3) {
      body.secretWord = customSecretDraft.trim();
      setCustomSecretDraft('');
    }
    if (gameType === 'draw_and_guess' && customSecretDraft.trim().length >= 2) {
      body.secretWord = customSecretDraft.trim();
      setCustomSecretDraft('');
    }
    await apiFetch('/api/i2/games', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    await loadPlayState();
  };

  const makeMove = async (gameId: number, payload: Record<string, unknown>) => {
    setGameNotice(null);
    try {
      await apiFetch(`/api/i2/games/${gameId}/move`, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      await loadPlayState();
    } catch (err) {
      setGameNotice(err instanceof Error ? err.message : 'Move could not be applied.');
    }
  };

  const fileCase = async () => {
    if (!caseTitle.trim() || !caseCharge.trim()) return;
    await apiFetch('/api/i2/court', {
      method: 'POST',
      body: JSON.stringify({ title: caseTitle.trim(), charge: caseCharge.trim(), evidence: caseEvidence.trim() }),
    });
    setCaseTitle('');
    setCaseCharge('');
    setCaseEvidence('');
    await loadPlayState();
  };

  const voteCase = async (id: number, vote: 'guilty_cute' | 'innocent' | 'settlement') => {
    await apiFetch(`/api/i2/court/${id}/vote`, {
      method: 'POST',
      body: JSON.stringify({ vote }),
    });
    await loadPlayState();
  };

  const runPetAction = async (action: string, extra: Record<string, unknown> = {}) => {
    const res = await apiFetch<{ pet: VirtualPetState }>('/api/i2/pet/action', {
      method: 'POST',
      body: JSON.stringify({ action, ...extra }),
    });
    setPet(res.pet);
  };

  const submitSwipeVote = async (itemId: string, vote: 'like' | 'pass') => {
    const res = await apiFetch<{
      myVotes: Record<string, 'like' | 'pass'>;
      mutualMatchIds: string[];
    }>(`/api/i2/swipe/${swipeDeckKey}`, {
      method: 'POST',
      body: JSON.stringify({ itemId, vote }),
    });
    setSwipeMyVotes(res.myVotes);
    setSwipeMutualIds(res.mutualMatchIds);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'quiz' as const, label: pickText(lang, `${totalChapters}-Chapter Quiz`, `Quiz ${totalChapters} Chapitres`, `L-Fosol (${totalChapters})`, `رحلة ${totalChapters} فصلا`), icon: BookOpen },
          { id: 'daily' as const, label: pickText(lang, 'Daily & Challenges', 'Question du Jour', 'So2al L-Youm', 'سؤال اليوم'), icon: CalendarHeart },
          { id: 'games' as const, label: pickText(lang, 'Couple Games (17)', 'Jeux à Deux (17)', 'Al3ab Bjouj (17)', 'ألعابنا (١٧)'), icon: Gamepad2 },
          { id: 'party' as const, label: pickText(lang, 'Co-Op & Trivia', 'Co-Op & Quiz', 'Co-Op w Trivia', 'تحديات جماعية'), icon: Sparkles },
          { id: 'swipe' as const, label: pickText(lang, 'Swipe-to-Match', 'Swipe Duo', 'Swipe Match', 'تطابق الاختيارات'), icon: Flame },
          { id: 'home_world' as const, label: pickText(lang, 'Our Home & Garden', 'Maison & Jardin', 'Darna & Jarda', 'بيتنا وحديقتنا'), icon: Home },
          { id: 'court' as const, label: pickText(lang, 'Love Court', 'Tribunal Doux', 'Mahkama', 'محكمة الحب'), icon: Gavel },
          { id: 'pet' as const, label: pickText(lang, 'Shared Pet', 'Compagnon', 'Hayawan', 'رفيقنا'), icon: PawPrint },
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

      {/* 1. 50-Chapter Quiz */}
      {subTab === 'quiz' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold">
                {pickText(
                  lang,
                  `Our ${totalChapters}-Chapter Adventure`,
                  `Notre Aventure en ${totalChapters} Chapitres`,
                  `Qissatna f ${totalChapters} Fassl`,
                  `مغامرتنا من ${totalChapters} فصلا`
                )}
              </h1>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                {completedChaptersCount} / {totalChapters} completed together · Answers stay sealed until both finish.
              </p>
            </div>
            {finalReportUnlocked && (
              <button
                type="button"
                onClick={onOpenFinalReport}
                className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
              >
                <Trophy size={15} /> Open Grand Relationship Report
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {unlockedChapters.map((ch) => (
              <div
                key={ch.id}
                className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
                      Chapter {ch.chapterNumber}
                    </span>
                    {ch.resultsUnlocked ? (
                      <span className="inline-flex items-center gap-1 text-[#2D6A4F] dark:text-[#6EE7B7] font-medium">
                        <CheckCircle2 size={13} /> Revealed
                      </span>
                    ) : ch.state === 'waiting' ? (
                      <span className="inline-flex items-center gap-1 text-[#A67C52] font-medium">
                        <Clock size={13} /> Waiting
                      </span>
                    ) : (
                      <span className="tabular-nums text-[#6E5D68]">{ch.myAnsweredCount}/{ch.totalQuestions}</span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold">
                    {pickText(lang, ch.titleEn, ch.titleFr, ch.titleDarija)}
                  </h3>
                  <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                    {pickText(lang, ch.subtitleEn, ch.subtitleFr, ch.subtitleDarija)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChapter(ch.chapterNumber)}
                  className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
                >
                  {ch.resultsUnlocked
                    ? 'View Comparison'
                    : ch.state === 'waiting'
                      ? 'Waiting for Partner'
                      : ch.myAnsweredCount > 0
                        ? 'Continue Chapter'
                        : 'Start Chapter'}
                </button>
              </div>
            ))}
          </div>

          {hiddenLockedCount > 0 && (
            <div className="rounded-2xl border border-dashed border-[#D8C7D0] dark:border-[#493650] p-5 flex items-center gap-3 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
              <Lock size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              <span>{hiddenLockedCount} surprise chapters stay sealed until you unlock them together.</span>
            </div>
          )}
        </div>
      )}

      {/* 2. Daily & Challenges */}
      {subTab === 'daily' && (
        <DailyAndLettersView
          key={user.username}
          user={user}
          partnerDisplayName={partnerName}
          lang={lang}
          onActivityCompleted={onActivityCompleted}
        />
      )}

      {/* 3. Multiplayer Games (All 17 Game Types) */}
      {subTab === 'games' && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Live Couple Game Room (17 Games)</h2>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                  Server-validated turns &amp; secret redaction synced live · Balance:{' '}
                  <strong className="tabular-nums">{coins} coins</strong>
                </p>
              </div>
              <input
                type="text"
                value={customSecretDraft}
                onChange={(e) => setCustomSecretDraft(e.target.value)}
                placeholder="Optional secret word (Hangman / Draw)..."
                className="min-h-[38px] w-64 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {GAME_CATALOG.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => void startGame(g.id)}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
                >
                  {g.label}
                </button>
              ))}
            </div>

            {gameNotice && (
              <p className="text-xs text-red-600 dark:text-red-400 font-medium">{gameNotice}</p>
            )}
          </div>

          {games.length === 0 ? (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center text-sm text-[#6E5D68]">
              Pick any of the 17 games above to challenge {partnerName}!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {games.slice(0, 10).map((game) => (
                <div
                  key={game.id}
                  className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
                      {game.gameType.replace(/_/g, ' ')} #{game.id}
                    </span>
                    <span className="font-medium">
                      {game.status === 'finished'
                        ? game.winner === 'draw'
                          ? 'Shared Draw!'
                          : `Winner: ${game.winner}`
                        : `Turn: ${game.turn === user.username ? 'You' : partnerName}`}
                    </span>
                  </div>

                  {/* Tic-Tac-Toe */}
                  {game.gameType === 'tic_tac_toe' && (
                    <div className="grid grid-cols-3 gap-2 max-w-[220px] mx-auto">
                      {(game.state.board as Array<'X' | 'O' | null>).map((cell, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={game.status !== 'active' || game.turn !== user.username || cell !== null}
                          onClick={() => void makeMove(game.id, { index: idx })}
                          className="h-16 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] text-xl font-bold disabled:opacity-70"
                        >
                          {cell === 'X' ? '✕' : cell === 'O' ? '○' : ''}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Connect Four */}
                  {game.gameType === 'connect_four' && (
                    <div className="space-y-2">
                      <div className="grid grid-cols-7 gap-1">
                        {Array.from({ length: 7 }).map((_, col) => (
                          <button
                            key={col}
                            type="button"
                            disabled={game.status !== 'active' || game.turn !== user.username}
                            onClick={() => void makeMove(game.id, { col })}
                            className="h-7 rounded-lg bg-[#7A1C3D] text-white text-[10px] font-semibold disabled:opacity-40"
                          >
                            ↓
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-7 gap-1 bg-[#2A1D2E] p-2 rounded-2xl">
                        {(game.state.board as Array<Array<string | null>>).flatMap((row, r) =>
                          row.map((cell, c) => (
                            <div
                              key={`${r}_${c}`}
                              className={`h-7 rounded-full ${
                                cell === 'R'
                                  ? 'bg-[#F6D5A7]'
                                  : cell === 'G'
                                    ? 'bg-[#E06C93]'
                                    : 'bg-[#16101B]'
                              }`}
                            />
                          ))
                        )}
                      </div>
                    </div>
                  )}

                  {/* Rock Paper Scissors */}
                  {game.gameType === 'rps' && (
                    <div className="space-y-3">
                      <p className="text-xs text-[#6E5D68]">Choices stay sealed until both lock in!</p>
                      <div className="flex gap-2">
                        {(['rock', 'paper', 'scissors'] as const).map((choice) => (
                          <button
                            key={choice}
                            type="button"
                            disabled={game.status !== 'active'}
                            onClick={() => void makeMove(game.id, { choice })}
                            className="flex-1 min-h-[42px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold capitalize hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
                          >
                            {choice === 'rock' ? '🪨 Rock' : choice === 'paper' ? '📄 Paper' : '✂️ Scissors'}
                          </button>
                        ))}
                      </div>
                      {game.status === 'finished' && (
                        <p className="text-xs font-medium">
                          Idriss: {String((game.state.choices as Record<string, string>).idriss)} · Imane:{' '}
                          {String((game.state.choices as Record<string, string>).imane)}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Memory Match */}
                  {game.gameType === 'memory_match' && (
                    <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
                      {(game.state.deck as string[]).map((symbol, idx) => {
                        const flipped = (game.state.flipped as number[]).includes(idx);
                        const matched = Boolean((game.state.matched as boolean[])[idx]);
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={game.status !== 'active' || game.turn !== user.username || matched}
                            onClick={() => void makeMove(game.id, { cardIndex: idx })}
                            className={`h-14 rounded-xl border text-xl flex items-center justify-center ${
                              flipped || matched
                                ? 'bg-[#FDF5F7] dark:bg-[#2B1726] border-[#7A1C3D]'
                                : 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                            }`}
                          >
                            {flipped || matched ? symbol : '?'}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Two Truths & a Lie */}
                  {game.gameType === 'two_truths' && (
                    <div className="space-y-2">
                      {(game.state.statements as string[]).length === 0 ? (
                        game.state.author === user.username ? (
                          <div className="space-y-2">
                            <p className="text-xs font-medium">Enter 3 statements &amp; mark the playful lie:</p>
                            {truthInputs.map((val, idx) => (
                              <div key={idx} className="flex items-center gap-2">
                                <input
                                  type="radio"
                                  checked={lieIndex === idx}
                                  onChange={() => setLieIndex(idx)}
                                  name={`lie_${game.id}`}
                                />
                                <input
                                  type="text"
                                  value={val}
                                  onChange={(e) =>
                                    setTruthInputs((prev) => prev.map((x, i) => (i === idx ? e.target.value : x)))
                                  }
                                  placeholder={`Statement ${idx + 1}`}
                                  className="flex-1 h-9 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-2.5 text-xs"
                                />
                              </div>
                            ))}
                            <button
                              type="button"
                              disabled={truthInputs.some((s) => !s.trim())}
                              onClick={() => {
                                void makeMove(game.id, { statements: truthInputs, lieIndex });
                                setTruthInputs(['', '', '']);
                              }}
                              className="min-h-[36px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold disabled:opacity-50"
                            >
                              Submit Statements
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-[#6E5D68]">
                            Waiting for {partnerName} to write 2 truths &amp; 1 lie...
                          </p>
                        )
                      ) : (
                        <div className="space-y-1.5">
                          <p className="text-xs text-[#6E5D68]">
                            {game.status === 'finished'
                              ? game.state.guessedRight
                                ? 'Spotted the lie!'
                                : `Fooled! Statement #${Number(game.state.lieIndex) + 1} was the lie.`
                              : game.state.author === user.username
                                ? `Waiting for ${partnerName} to guess:`
                                : 'Spot the lie:'}
                          </p>
                          {(game.state.statements as string[]).map((st, idx) => (
                            <button
                              key={idx}
                              type="button"
                              disabled={game.status !== 'active' || game.state.author === user.username}
                              onClick={() => void makeMove(game.id, { guessIndex: idx })}
                              className={`w-full text-left px-3 py-2 rounded-xl border text-xs ${
                                game.status === 'finished' && Number(game.state.lieIndex) === idx
                                  ? 'border-[#2D6A4F] bg-[#EDF7F1] dark:bg-[#193024] font-semibold'
                                  : 'border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]'
                              }`}
                            >
                              {idx + 1}. {st}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Chess (8x8) */}
                  {game.gameType === 'chess' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#6E5D68]">
                        {user.username === 'idriss' ? 'You play White (bottom)' : 'You play Black (top)'} · Tap source piece then destination.
                      </p>
                      <div className="grid grid-cols-8 gap-0.5 max-w-[288px] mx-auto border border-[#EAE0E5] dark:border-[#38293E]">
                        {(game.state.board as Array<Array<string | null>>).map((row, r) =>
                          row.map((piece, c) => {
                            const sel = selectedSquare[game.id];
                            const isSelected = sel && sel[0] === r && sel[1] === c;
                            const darkSquare = (r + c) % 2 === 1;
                            return (
                              <button
                                key={`${r}_${c}`}
                                type="button"
                                disabled={game.status !== 'active' || game.turn !== user.username}
                                onClick={() => {
                                  if (!sel) {
                                    if (piece) setSelectedSquare((p) => ({ ...p, [game.id]: [r, c] }));
                                  } else if (sel[0] === r && sel[1] === c) {
                                    setSelectedSquare((p) => ({ ...p, [game.id]: null }));
                                  } else {
                                    void makeMove(game.id, { from: sel, to: [r, c] });
                                    setSelectedSquare((p) => ({ ...p, [game.id]: null }));
                                  }
                                }}
                                className={`h-9 flex items-center justify-center text-lg ${
                                  isSelected
                                    ? 'bg-[#E06C93] text-white'
                                    : darkSquare
                                      ? 'bg-[#D8C7D0] dark:bg-[#2D2132]'
                                      : 'bg-[#FCF8F7] dark:bg-[#1C1420]'
                                }`}
                              >
                                {piece ? CHESS_GLYPHS[piece] ?? piece : ''}
                              </button>
                            );
                          })
                        )}
                      </div>
                      {game.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => void makeMove(game.id, { resign: true })}
                          className="text-[11px] underline text-[#6E5D68]"
                        >
                          Offer Friendly Resign
                        </button>
                      )}
                    </div>
                  )}

                  {/* Checkers (8x8) */}
                  {game.gameType === 'checkers' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#6E5D68]">
                        {user.username === 'idriss' ? 'You play Burgundy pieces' : 'You play Gold pieces'} · Move diagonally 1 step or jump!
                      </p>
                      <div className="grid grid-cols-8 gap-0.5 max-w-[288px] mx-auto border border-[#EAE0E5] dark:border-[#38293E]">
                        {(game.state.board as Array<Array<string | null>>).map((row, r) =>
                          row.map((piece, c) => {
                            const sel = selectedSquare[game.id];
                            const isSelected = sel && sel[0] === r && sel[1] === c;
                            const darkSquare = (r + c) % 2 === 1;
                            return (
                              <button
                                key={`${r}_${c}`}
                                type="button"
                                disabled={game.status !== 'active' || game.turn !== user.username}
                                onClick={() => {
                                  if (!sel) {
                                    if (piece) setSelectedSquare((p) => ({ ...p, [game.id]: [r, c] }));
                                  } else if (sel[0] === r && sel[1] === c) {
                                    setSelectedSquare((p) => ({ ...p, [game.id]: null }));
                                  } else {
                                    void makeMove(game.id, { from: sel, to: [r, c] });
                                    setSelectedSquare((p) => ({ ...p, [game.id]: null }));
                                  }
                                }}
                                className={`h-9 flex items-center justify-center ${
                                  isSelected
                                    ? 'bg-[#E06C93]/60'
                                    : darkSquare
                                      ? 'bg-[#493650]'
                                      : 'bg-[#FCF8F7] dark:bg-[#1C1420]'
                                }`}
                              >
                                {piece && (
                                  <span
                                    className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[10px] font-bold ${
                                      piece === 'i' || piece === 'I'
                                        ? 'bg-[#7A1C3D] text-white border border-white/60'
                                        : 'bg-[#F6D5A7] text-[#231820] border border-[#A67C52]'
                                    }`}
                                  >
                                    {piece === 'I' || piece === 'M' ? '👑' : ''}
                                  </span>
                                )}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* Hangman */}
                  {game.gameType === 'hangman' && (
                    <div className="space-y-3">
                      <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3 text-center">
                        <p className="font-mono text-xl font-bold tracking-[0.25em]">
                          {String(game.state.maskedWord ?? game.state.secretWord ?? '')}
                        </p>
                        <p className="text-[11px] text-[#6E5D68] mt-1">
                          Wrong guesses ({((game.state.wrongLetters as string[]) ?? []).length}/
                          {Number(game.state.maxWrong ?? 6)}):{' '}
                          {((game.state.wrongLetters as string[]) ?? []).join(', ') || 'None yet'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 justify-center">
                        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter) => {
                          const used = ((game.state.guessedLetters as string[]) ?? []).includes(letter);
                          return (
                            <button
                              key={letter}
                              type="button"
                              disabled={
                                game.status !== 'active' ||
                                used ||
                                game.state.author === user.username
                              }
                              onClick={() => void makeMove(game.id, { letter })}
                              className={`w-7 h-7 rounded-lg text-[11px] font-semibold border ${
                                used
                                  ? 'opacity-35 border-[#EAE0E5] dark:border-[#38293E]'
                                  : 'border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#7A1C3D] hover:text-white'
                              }`}
                            >
                              {letter}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Battleship (6x6) */}
                  {game.gameType === 'battleship' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#6E5D68]">
                        Your secret fleet: {((game.state.ships as Record<string, string[]>)?.[user.username] ?? []).join(' · ')}
                      </p>
                      <div className="grid grid-cols-6 gap-1 max-w-[230px] mx-auto">
                        {Array.from({ length: 36 }).map((_, idx) => {
                          const r = Math.floor(idx / 6);
                          const c = idx % 6;
                          const myShots =
                            ((game.state.shots as Record<string, Array<{ r: number; c: number; hit: boolean }>>)?.[
                              user.username
                            ]) ?? [];
                          const shot = myShots.find((s) => s.r === r && s.c === c);
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={game.status !== 'active' || game.turn !== user.username || Boolean(shot)}
                              onClick={() => void makeMove(game.id, { r, c })}
                              className={`h-8 rounded-lg border text-xs font-bold ${
                                shot
                                  ? shot.hit
                                    ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                                    : 'bg-[#E5E0E6] dark:bg-[#2B2230] text-[#6E5D68]'
                                  : 'border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#FAF4F6]'
                              }`}
                            >
                              {shot ? (shot.hit ? '💥' : '•') : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Dots & Boxes (3x3 boxes) */}
                  {game.gameType === 'dots_and_boxes' && (
                    <div className="space-y-2">
                      <p className="text-[11px] text-[#6E5D68]">
                        Score — Idriss: {Number((game.state.scores as Record<string, number>)?.idriss ?? 0)} · Imane:{' '}
                        {Number((game.state.scores as Record<string, number>)?.imane ?? 0)}
                      </p>
                      <div className="space-y-1 max-w-[230px] mx-auto">
                        {[0, 1, 2, 3].map((r) => (
                          <div key={r} className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              {[0, 1, 2].map((c) => {
                                const drawn = ((game.state.hEdges as Array<Array<string | null>>)?.[r]?.[c]) ?? null;
                                return (
                                  <div key={`h_${r}_${c}`} className="flex items-center flex-1 gap-1">
                                    <span className="w-2 h-2 rounded-full bg-[#7A1C3D]" />
                                    <button
                                      type="button"
                                      disabled={game.status !== 'active' || game.turn !== user.username || Boolean(drawn)}
                                      onClick={() => void makeMove(game.id, { kind: 'h', r, c })}
                                      className={`flex-1 h-2 rounded-full ${
                                        drawn === 'idriss'
                                          ? 'bg-[#7A1C3D]'
                                          : drawn === 'imane'
                                            ? 'bg-[#E06C93]'
                                            : 'bg-[#EAE0E5] dark:bg-[#38293E] hover:bg-[#A67C52]'
                                      }`}
                                    />
                                  </div>
                                );
                              })}
                              <span className="w-2 h-2 rounded-full bg-[#7A1C3D]" />
                            </div>
                            {r < 3 && (
                              <div className="flex items-center justify-between gap-1 h-9">
                                {[0, 1, 2, 3].map((c) => {
                                  const vDrawn = ((game.state.vEdges as Array<Array<string | null>>)?.[r]?.[c]) ?? null;
                                  const boxOwner =
                                    c < 3 ? ((game.state.boxes as Array<Array<string | null>>)?.[r]?.[c]) ?? null : null;
                                  return (
                                    <div key={`v_${r}_${c}`} className="flex items-center h-full flex-1 gap-1">
                                      <button
                                        type="button"
                                        disabled={game.status !== 'active' || game.turn !== user.username || Boolean(vDrawn)}
                                        onClick={() => void makeMove(game.id, { kind: 'v', r, c })}
                                        className={`w-2 h-full rounded-full ${
                                          vDrawn === 'idriss'
                                            ? 'bg-[#7A1C3D]'
                                            : vDrawn === 'imane'
                                              ? 'bg-[#E06C93]'
                                              : 'bg-[#EAE0E5] dark:bg-[#38293E] hover:bg-[#A67C52]'
                                        }`}
                                      />
                                      {c < 3 && (
                                        <div className="flex-1 h-full rounded-lg flex items-center justify-center text-xs font-bold bg-[#FAF4F6] dark:bg-[#261C2B]">
                                          {boxOwner === 'idriss' ? 'I' : boxOwner === 'imane' ? 'M' : ''}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Co-Op Sudoku (4x4) */}
                  {game.gameType === 'sudoku' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center gap-2 text-xs">
                        <span>Active Digit:</span>
                        {[1, 2, 3, 4].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setSudokuDigit((prev) => ({ ...prev, [game.id]: d }))}
                            className={`w-8 h-8 rounded-lg font-bold border ${
                              (sudokuDigit[game.id] ?? 1) === d
                                ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                                : 'border-[#EAE0E5] dark:border-[#38293E]'
                            }`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 max-w-[200px] mx-auto">
                        {(game.state.grid as Array<Array<number | null>>).map((row, r) =>
                          row.map((val, c) => {
                            const isFixed = Boolean((game.state.fixed as boolean[][])?.[r]?.[c]);
                            return (
                              <button
                                key={`${r}_${c}`}
                                type="button"
                                disabled={game.status !== 'active' || isFixed}
                                onClick={() =>
                                  void makeMove(game.id, { r, c, value: sudokuDigit[game.id] ?? 1 })
                                }
                                className={`h-11 rounded-xl border text-base font-bold ${
                                  isFixed
                                    ? 'bg-[#FAF4F6] dark:bg-[#261C2B] border-[#D8C7D0]'
                                    : 'border-[#EAE0E5] dark:border-[#38293E]'
                                }`}
                              >
                                {val ?? ''}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}

                  {/* Draw & Guess */}
                  {game.gameType === 'draw_and_guess' && (
                    <div className="space-y-2">
                      <p className="text-xs text-[#6E5D68]">
                        {game.state.drawer === user.username
                          ? `Draw this secret prompt: "${String(game.state.secretWord ?? '')}"`
                          : `Guess what ${partnerName} is sketching!`}
                      </p>
                      <svg
                        viewBox="0 0 260 130"
                        className="w-full h-32 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] touch-none"
                        onPointerDown={(e) => {
                          if (game.status !== 'active' || game.state.drawer !== user.username) return;
                          isDrawingRef.current[game.id] = true;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = ((e.clientX - rect.left) / rect.width) * 260;
                          const y = ((e.clientY - rect.top) / rect.height) * 130;
                          const base =
                            drawStrokes[game.id] ??
                            ((game.state.strokes as Array<{ x: number; y: number; color: string; size: number; isNewStroke: boolean }>) ?? []);
                          setDrawStrokes((p) => ({
                            ...p,
                            [game.id]: [...base, { x, y, color: '#7A1C3D', size: 3, isNewStroke: true }],
                          }));
                        }}
                        onPointerMove={(e) => {
                          if (!isDrawingRef.current[game.id]) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const x = ((e.clientX - rect.left) / rect.width) * 260;
                          const y = ((e.clientY - rect.top) / rect.height) * 130;
                          setDrawStrokes((p) => ({
                            ...p,
                            [game.id]: [...(p[game.id] ?? []), { x, y, color: '#7A1C3D', size: 3, isNewStroke: false }],
                          }));
                        }}
                        onPointerUp={() => {
                          isDrawingRef.current[game.id] = false;
                        }}
                      >
                        {(
                          drawStrokes[game.id] ??
                          ((game.state.strokes as Array<{ x: number; y: number; color: string; size: number; isNewStroke: boolean }>) ?? [])
                        ).map((pt, idx, arr) => {
                          if (pt.isNewStroke || idx === 0) return null;
                          const prev = arr[idx - 1];
                          return (
                            <line
                              key={idx}
                              x1={prev.x}
                              y1={prev.y}
                              x2={pt.x}
                              y2={pt.y}
                              stroke={pt.color}
                              strokeWidth={pt.size}
                              strokeLinecap="round"
                            />
                          );
                        })}
                      </svg>
                      {game.state.drawer === user.username ? (
                        <button
                          type="button"
                          disabled={game.status !== 'active'}
                          onClick={() =>
                            void makeMove(game.id, { strokes: drawStrokes[game.id] ?? game.state.strokes ?? [] })
                          }
                          className="min-h-[34px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                        >
                          Sync Drawing
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={textDrafts[game.id] ?? ''}
                            onChange={(e) => setTextDrafts((p) => ({ ...p, [game.id]: e.target.value }))}
                            placeholder="Type your guess..."
                            className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3 text-xs"
                          />
                          <button
                            type="button"
                            disabled={game.status !== 'active'}
                            onClick={() => {
                              void makeMove(game.id, { guess: textDrafts[game.id] ?? '' });
                              setTextDrafts((p) => ({ ...p, [game.id]: '' }));
                            }}
                            className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                          >
                            Guess
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Finish the Sentence */}
                  {game.gameType === 'finish_sentence' && (
                    <div className="space-y-2.5 text-xs">
                      <p className="font-semibold">"{String(game.state.prompt ?? '')}"</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={textDrafts[game.id] ?? ''}
                          onChange={(e) => setTextDrafts((p) => ({ ...p, [game.id]: e.target.value }))}
                          placeholder="Complete the thought..."
                          disabled={game.status !== 'active'}
                          className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3"
                        />
                        <button
                          type="button"
                          disabled={game.status !== 'active'}
                          onClick={() => {
                            void makeMove(game.id, { text: textDrafts[game.id] ?? '' });
                            setTextDrafts((p) => ({ ...p, [game.id]: '' }));
                          }}
                          className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold"
                        >
                          Lock
                        </button>
                      </div>
                      <div className="rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] p-2.5 space-y-1">
                        <p>Idriss: {String((game.state.submissions as Record<string, string | null>)?.idriss ?? 'Waiting...')}</p>
                        <p>Imane: {String((game.state.submissions as Record<string, string | null>)?.imane ?? 'Waiting...')}</p>
                      </div>
                    </div>
                  )}

                  {/* Mind Reading */}
                  {game.gameType === 'mind_reading' && (
                    <div className="space-y-2.5 text-xs">
                      <p className="font-semibold">{String(game.state.prompt ?? '')}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {((game.state.options as string[]) ?? []).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            disabled={game.status !== 'active'}
                            onClick={() => void makeMove(game.id, { answer: opt })}
                            className={`px-3 py-2 rounded-xl border text-left ${
                              (game.state.picks as Record<string, string | null>)?.[user.username] === opt
                                ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726] font-semibold'
                                : 'border-[#EAE0E5] dark:border-[#38293E]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                      {game.status === 'finished' && (
                        <p className="font-semibold text-[#2D6A4F] dark:text-[#6EE7B7]">
                          {game.state.synced
                            ? 'Telepathic Sync! You picked the exact same answer!'
                            : `Idriss: ${String((game.state.picks as Record<string, string>)?.idriss)} · Imane: ${String((game.state.picks as Record<string, string>)?.imane)}`}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Build a Story */}
                  {game.gameType === 'build_a_story' && (
                    <div className="space-y-2.5 text-xs">
                      <div className="space-y-1 max-h-36 overflow-y-auto rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3">
                        {((game.state.lines as Array<{ by: string; text: string }>) ?? []).map((ln, i) => (
                          <p key={i}>
                            <strong className="capitalize">{ln.by}:</strong> {ln.text}
                          </p>
                        ))}
                      </div>
                      {game.status === 'active' && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={textDrafts[game.id] ?? ''}
                            onChange={(e) => setTextDrafts((p) => ({ ...p, [game.id]: e.target.value }))}
                            placeholder="Add the next story sentence..."
                            disabled={game.turn !== user.username}
                            className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3"
                          />
                          <button
                            type="button"
                            disabled={game.turn !== user.username}
                            onClick={() => {
                              void makeMove(game.id, { text: textDrafts[game.id] ?? '' });
                              setTextDrafts((p) => ({ ...p, [game.id]: '' }));
                            }}
                            className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold disabled:opacity-45"
                          >
                            Add
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* One-Word Poem */}
                  {game.gameType === 'one_word' && (
                    <div className="space-y-2.5 text-xs">
                      <p className="text-[#6E5D68]">{String(game.state.theme ?? '')}</p>
                      <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3 font-medium">
                        {((game.state.words as Array<{ word: string }>) ?? []).map((w) => w.word).join(' ') ||
                          'Start with the very first word...'}
                      </div>
                      {game.status === 'active' && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={textDrafts[game.id] ?? ''}
                            onChange={(e) => setTextDrafts((p) => ({ ...p, [game.id]: e.target.value }))}
                            placeholder="One word..."
                            disabled={game.turn !== user.username}
                            className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3"
                          />
                          <button
                            type="button"
                            disabled={game.turn !== user.username}
                            onClick={() => {
                              void makeMove(game.id, { word: textDrafts[game.id] ?? '' });
                              setTextDrafts((p) => ({ ...p, [game.id]: '' }));
                            }}
                            className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold disabled:opacity-45"
                          >
                            Word
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Cooking Battle */}
                  {game.gameType === 'cooking_battle' && (
                    <div className="space-y-2.5 text-xs">
                      <p className="font-semibold">
                        Mystery Basket: {((game.state.basket as string[]) ?? []).join(' · ')}
                      </p>
                      {game.status === 'active' ? (
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            value={dishDrafts[game.id]?.dishName ?? ''}
                            onChange={(e) =>
                              setDishDrafts((p) => ({
                                ...p,
                                [game.id]: { dishName: e.target.value, description: p[game.id]?.description ?? '' },
                              }))
                            }
                            placeholder="Your secret dish name..."
                            className="w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3"
                          />
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={dishDrafts[game.id]?.description ?? ''}
                              onChange={(e) =>
                                setDishDrafts((p) => ({
                                  ...p,
                                  [game.id]: { dishName: p[game.id]?.dishName ?? '', description: e.target.value },
                                }))
                              }
                              placeholder="How would you plate it?"
                              className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-3"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                void makeMove(game.id, dishDrafts[game.id] ?? { dishName: '', description: '' })
                              }
                              className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold"
                            >
                              Plate
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] p-3 space-y-1">
                          {(['idriss', 'imane'] as const).map((chef) => {
                            const d = (
                              game.state.dishes as Record<string, { dishName: string; description: string } | null>
                            )?.[chef];
                            return (
                              <p key={chef}>
                                <strong className="capitalize">{chef}:</strong> {d?.dishName} — {d?.description}
                              </p>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Co-Op & Trivia Suite (36 Questions, Escape Room, Crossword, Geography, Monopoly, Millionaire, Feud, Mystery, Bingo, NHIE) */}
      {subTab === 'party' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'questions36', label: '36 Questions' },
                { id: 'escape', label: 'Escape Rooms' },
                { id: 'crossword', label: 'Mini Crossword' },
                { id: 'geography', label: 'Geography Quiz' },
                { id: 'monopoly', label: 'Couple Monopoly' },
                { id: 'millionaire', label: 'Millionaire Ladder' },
                { id: 'feud', label: 'Family Feud' },
                { id: 'mystery', label: 'Mystery Case' },
                { id: 'bingo', label: '5×5 Bingo' },
                { id: 'nhie', label: 'PG Never Have I Ever' },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPartyMode(m.id)}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold ${
                  partyMode === m.id
                    ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {partyMode === 'questions36' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">The 36 Questions That Bring Hearts Closer</h2>
                <div className="flex gap-1.5">
                  {([1, 2, 3] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQ36Set(s)}
                      className={`px-3 py-1 rounded-lg border text-xs font-semibold ${
                        q36Set === s ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                      }`}
                    >
                      Set {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {THE_36_QUESTIONS.filter((q) => q.set === q36Set).map((q) => (
                  <div key={q.number} className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-1 text-xs">
                    <span className="font-bold text-[#7A1C3D] dark:text-[#E67A9E]">#{q.number}</span>
                    <p className="font-medium text-sm">{pickText(lang, q.en, q.fr, q.darija)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {partyMode === 'escape' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ESCAPE_ROOMS.map((room) => (
                <div key={room.id} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
                  <h3 className="text-base font-semibold">{room.title}</h3>
                  {room.steps.map((st, idx) => {
                    const key = `${room.id}_${idx}`;
                    const solved = (escapeAnswers[key] ?? '').trim().toLowerCase() === st.answer.toLowerCase();
                    return (
                      <div key={key} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 space-y-1.5 text-xs">
                        <p>{st.prompt}</p>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={escapeAnswers[key] ?? ''}
                            onChange={(e) => setEscapeAnswers((p) => ({ ...p, [key]: e.target.value }))}
                            placeholder="Clue answer..."
                            className="flex-1 h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-2.5"
                          />
                          {solved && <span className="text-[#2D6A4F] font-semibold">Unlocked!</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          )}

          {partyMode === 'crossword' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              {CROSSWORD_PUZZLES.map((cw) => (
                <div key={cw.id} className="space-y-3">
                  <h3 className="text-lg font-semibold">{cw.title}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {cw.clues.map((c) => {
                      const ok = (crosswordAnswers[c.key] ?? '').trim().toUpperCase() === c.answer;
                      return (
                        <div key={c.key} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 text-xs space-y-1.5">
                          <p className="font-semibold">
                            {c.key}: {c.clue}
                          </p>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={crosswordAnswers[c.key] ?? ''}
                              onChange={(e) => setCrosswordAnswers((p) => ({ ...p, [c.key]: e.target.value }))}
                              placeholder="Type word..."
                              className="flex-1 h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-2.5 uppercase font-mono"
                            />
                            {ok && <span className="text-[#2D6A4F] font-bold">✓</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {partyMode === 'geography' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {GEOGRAPHY_PROMPTS.map((g, i) => (
                <div key={i} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3 text-xs">
                  <p className="font-semibold text-sm">{g.q}</p>
                  <div className="grid grid-cols-2 gap-2">
                    {g.choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setGeoAnswers((p) => ({ ...p, [i]: ch }))}
                        className={`min-h-[38px] rounded-xl border font-medium ${
                          geoAnswers[i] === ch
                            ? ch === g.answer
                              ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]'
                              : 'bg-red-500 text-white border-red-500'
                            : 'border-[#EAE0E5] dark:border-[#38293E]'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {partyMode === 'monopoly' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">I² Morocco &amp; Memories Board</h3>
                  <p className="text-xs text-[#6E5D68]">
                    Idriss is on "{MONOPOLY_SPACES[monopolyPos.idriss]}" · Imane is on "{MONOPOLY_SPACES[monopolyPos.imane]}"
                    {monopolyLastRoll ? ` · Rolled ${monopolyLastRoll}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const roll = 1 + Math.floor(Math.random() * 6);
                    setMonopolyLastRoll(roll);
                    setMonopolyPos((p) => ({
                      ...p,
                      [user.username]: (p[user.username] + roll) % MONOPOLY_SPACES.length,
                    }));
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                >
                  🎲 Roll Dice as {user.displayName}
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                {MONOPOLY_SPACES.map((space, idx) => (
                  <div key={space} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 space-y-1">
                    <p className="font-semibold">{space}</p>
                    <p className="text-[11px]">
                      {monopolyPos.idriss === idx ? '🎩 Idriss ' : ''}
                      {monopolyPos.imane === idx ? '👑 Imane' : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {partyMode === 'millionaire' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              {(() => {
                const current = MILLIONAIRE_QUESTIONS[millionaireStep % MILLIONAIRE_QUESTIONS.length];
                return (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#7A1C3D]">Prize Tier: {current.prize}</span>
                      <span>Question {(millionaireStep % MILLIONAIRE_QUESTIONS.length) + 1} / {MILLIONAIRE_QUESTIONS.length}</span>
                    </div>
                    <h3 className="text-base font-semibold">{current.q}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {current.choices.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            if (c === current.answer) {
                              setMillionaireFeedback(`Correct! Won ${current.prize}!`);
                              setMillionaireStep((s) => s + 1);
                            } else {
                              setMillionaireFeedback('Close! Try another lifeline choice.');
                            }
                          }}
                          className="min-h-[42px] px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium text-left hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                    {millionaireFeedback && <p className="text-xs font-semibold text-[#2D6A4F]">{millionaireFeedback}</p>}
                  </>
                );
              })()}
            </div>
          )}

          {partyMode === 'feud' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {FAMILY_FEUD_BOARDS.map((board, bi) => (
                <div key={bi} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
                  <h3 className="text-sm font-semibold">{board.prompt}</h3>
                  <div className="space-y-1.5">
                    {board.answers.map((ans, ai) => {
                      const key = `${bi}_${ai}`;
                      const open = Boolean(feudRevealed[key]);
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setFeudRevealed((p) => ({ ...p, [key]: !open }))}
                          className="w-full min-h-[38px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-between text-xs"
                        >
                          <span>{open ? ans.label : `Top Answer #${ai + 1} (Tap to flip)`}</span>
                          <strong className="tabular-nums">{open ? ans.pts : '?'}</strong>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {partyMode === 'mystery' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3 text-xs">
              {MYSTERY_CASES.map((m) => (
                <div key={m.title} className="space-y-3">
                  <h3 className="text-lg font-semibold">{m.title}</h3>
                  <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8]">{m.clueSummary}</p>
                  <p className="font-semibold">{m.question}</p>
                  <div className="flex flex-wrap gap-2">
                    {m.choices.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        onClick={() => setMysteryChoice(ch)}
                        className={`px-3 py-2 rounded-xl border ${
                          mysteryChoice === ch ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                        }`}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                  {mysteryChoice && (
                    <p className="font-semibold text-[#2D6A4F]">
                      {mysteryChoice === m.answer ? 'Case Solved Together!' : 'Keep checking the tea clues!'}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {partyMode === 'bingo' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
              <h3 className="text-lg font-semibold">Our 5×5 Couple Bingo Board</h3>
              <div className="grid grid-cols-5 gap-2">
                {BINGO_PROMPTS.map((cell, idx) => {
                  const marked = Boolean(bingoMarked[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setBingoMarked((p) => ({ ...p, [idx]: !marked }))}
                      className={`min-h-[66px] p-2 rounded-xl border text-[11px] font-medium leading-tight ${
                        marked
                          ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                          : 'border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B]'
                      }`}
                    >
                      {cell}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {partyMode === 'nhie' && (
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 text-center space-y-4">
              <p className="text-xs uppercase tracking-wider text-[#7A1C3D]">Playful PG-Safe Prompts</p>
              <p className="text-xl font-display font-semibold">
                {NEVER_HAVE_I_EVER_PG[nhieIdx % NEVER_HAVE_I_EVER_PG.length]}
              </p>
              <button
                type="button"
                onClick={() => setNhieIdx((i) => i + 1)}
                className="min-h-[42px] px-5 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
              >
                Next Card
              </button>
            </div>
          )}
        </div>
      )}

      {/* 5. Swipe-to-Match (Mutual-Only Reveal) */}
      {subTab === 'swipe' && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Swipe-to-Match Decks</h2>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                Zero awkwardness: your likes stay private until both swipe Like on the same card!
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'date_ideas', label: 'Dates' },
                  { id: 'movies', label: 'Movies' },
                  { id: 'food', label: 'Food' },
                  { id: 'travel', label: 'Travel' },
                  { id: 'gifts', label: 'Gifts' },
                ] as const
              ).map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSwipeDeckKey(d.id)}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                    swipeDeckKey === d.id
                      ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                      : 'border-[#EAE0E5] dark:border-[#38293E]'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {swipeItems.map((item) => {
              const myVote = swipeMyVotes[item.id];
              const isMutual = swipeMutualIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isMutual
                      ? 'border-[#2D6A4F] bg-[#EDF7F1] dark:bg-[#193024]'
                      : 'border-[#EAE0E5] dark:border-[#38293E]'
                  }`}
                >
                  <div className="text-3xl">{item.emoji}</div>
                  <div>
                    <h4 className="font-semibold text-sm">{item.title}</h4>
                    <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-0.5">{item.subtitle}</p>
                  </div>
                  {isMutual && (
                    <p className="text-xs font-semibold text-[#2D6A4F] dark:text-[#6EE7B7]">
                      ✨ Mutual Match! Both liked this.
                    </p>
                  )}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void submitSwipeVote(item.id, 'pass')}
                      className={`flex-1 min-h-[36px] rounded-xl border text-xs font-semibold ${
                        myVote === 'pass'
                          ? 'bg-[#EAE0E5] dark:bg-[#38293E]'
                          : 'border-[#EAE0E5] dark:border-[#38293E]'
                      }`}
                    >
                      Pass
                    </button>
                    <button
                      type="button"
                      onClick={() => void submitSwipeVote(item.id, 'like')}
                      className={`flex-1 min-h-[36px] rounded-xl text-xs font-semibold ${
                        myVote === 'like'
                          ? 'bg-[#7A1C3D] text-white'
                          : 'border border-[#7A1C3D] text-[#7A1C3D] dark:text-[#E67A9E]'
                      }`}
                    >
                      Like ❤️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. Virtual Home, Rooms, Garden & Dream Home */}
      {subTab === 'home_world' && <VirtualHomeAndGarden viewer={user.username} partnerName={partnerName} />}

      {/* 7. Relationship Court */}
      {subTab === 'court' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h2 className="text-lg font-semibold">File a Playful Case</h2>
            <input
              type="text"
              value={caseTitle}
              onChange={(e) => setCaseTitle(e.target.value)}
              placeholder="Case title (e.g., Stole all the blanket)"
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <textarea
              rows={3}
              value={caseCharge}
              onChange={(e) => setCaseCharge(e.target.value)}
              placeholder="What happened?"
              className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-3 text-xs"
            />
            <input
              type="text"
              value={caseEvidence}
              onChange={(e) => setCaseEvidence(e.target.value)}
              placeholder="Optional evidence note..."
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <button
              type="button"
              onClick={() => void fileCase()}
              className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Open Docket
            </button>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {courtCases.length === 0 ? (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center text-sm text-[#6E5D68]">
                Order in the court! No playful cases filed yet.
              </div>
            ) : (
              courtCases.map((c) => (
                <div key={c.id} className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-base">{c.title}</h3>
                    <span className="text-xs text-[#6E5D68]">Filed by {c.filedBy}</span>
                  </div>
                  <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{c.charge}</p>
                  {c.verdict ? (
                    <p className="text-xs font-semibold text-[#2D6A4F] dark:text-[#6EE7B7]">{c.verdict}</p>
                  ) : (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {(
                        [
                          { id: 'guilty_cute', label: 'Guilty (Cute!)' },
                          { id: 'innocent', label: 'Innocent' },
                          { id: 'settlement', label: 'Treat Settlement' },
                        ] as const
                      ).map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => void voteCase(c.id, v.id)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${
                            c.votes[user.username] === v.id
                              ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                              : 'border-[#EAE0E5] dark:border-[#38293E]'
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 8. Shared Virtual Pet */}
      {subTab === 'pet' && pet && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-5">
          {!pet.adopted ? (
            <div className="max-w-md mx-auto text-center space-y-4">
              <div className="text-6xl">{PET_EMOJI[adoptSpecies]}</div>
              <h2 className="text-2xl font-display font-semibold">Adopt Your Shared Companion</h2>
              <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                A gentle virtual pet raised together by Idriss &amp; Imane. No stress, no neglect penalties!
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {(['cat', 'dog', 'rabbit', 'penguin', 'panda', 'fennec'] as const).map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setAdoptSpecies(sp)}
                    className={`px-3 py-2 rounded-xl border text-xs font-medium capitalize ${
                      adoptSpecies === sp ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    {PET_EMOJI[sp]} {sp}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={adoptName}
                onChange={(e) => setAdoptName(e.target.value)}
                placeholder="Companion name"
                className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-sm text-center"
              />
              <button
                type="button"
                onClick={() => void runPetAction('adopt', { species: adoptSpecies, name: adoptName })}
                className="w-full min-h-[44px] rounded-xl bg-[#7A1C3D] text-white font-semibold text-sm"
              >
                Adopt {adoptName || 'Companion'} Together
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 text-center space-y-3 rounded-3xl bg-[#FAF4F6] dark:bg-[#261C2B] p-6">
                <div className="relative inline-block text-7xl">
                  <span>{PET_EMOJI[pet.species]}</span>
                  {pet.accessory !== 'none' && (
                    <span className="absolute -top-4 -right-3 text-3xl">{ACCESSORY_EMOJI[pet.accessory]}</span>
                  )}
                </div>
                <h2 className="text-2xl font-display font-semibold">
                  {pet.name} · <span className="text-sm font-normal">Lv.{pet.level}</span>
                </h2>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{pet.lastActionLabel}</p>

                <div className="space-y-2 text-left text-xs pt-2">
                  <div>
                    <div className="flex justify-between mb-1"><span>Happiness</span><span>{pet.happiness}%</span></div>
                    <div className="h-2 rounded-full bg-white dark:bg-[#16101B] overflow-hidden"><div className="h-full bg-[#7A1C3D]" style={{ width: `${pet.happiness}%` }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1"><span>Fullness</span><span>{pet.fullness}%</span></div>
                    <div className="h-2 rounded-full bg-white dark:bg-[#16101B] overflow-hidden"><div className="h-full bg-[#2D6A4F]" style={{ width: `${pet.fullness}%` }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between mb-1"><span>Energy</span><span>{pet.energy}%</span></div>
                    <div className="h-2 rounded-full bg-white dark:bg-[#16101B] overflow-hidden"><div className="h-full bg-[#A67C52]" style={{ width: `${pet.energy}%` }} /></div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => void runPetAction('feed')} className="min-h-[42px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold">
                    🍓 Feed Treat
                  </button>
                  <button type="button" onClick={() => void runPetAction('play')} className="min-h-[42px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold">
                    🧶 Play Together
                  </button>
                  <button type="button" onClick={() => void runPetAction('rest')} className="min-h-[42px] px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-semibold">
                    🌙 Cozy Nap
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6E5D68]">Accessories:</p>
                  <div className="flex flex-wrap gap-2">
                    {(['none', 'scarf', 'glasses', 'crown', 'flower'] as const).map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        onClick={() => void runPetAction('dress', { accessory: acc })}
                        className={`px-3 py-1.5 rounded-xl border text-xs capitalize ${
                          pet.accessory === acc ? 'border-[#7A1C3D] bg-[#FDF5F7] dark:bg-[#2B1726]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                        }`}
                      >
                        {ACCESSORY_EMOJI[acc]} {acc}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#6E5D68]">Recent Care Diary:</p>
                  <div className="space-y-1 max-h-36 overflow-y-auto text-xs">
                    {pet.diary.slice(0, 5).map((d) => (
                      <div key={d.id} className="rounded-xl border border-[#EAE0E5] dark:border-[#38293E] px-3 py-1.5">
                        {d.action}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
