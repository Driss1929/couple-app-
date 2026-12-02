import { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  MessageCircle,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch, ApiError } from '../lib/api.ts';
import { TOTAL_CHAPTERS } from '../lib/journeyLogic.ts';
import { pickText, UI_COPY } from '../lib/i18n.ts';
import { CONTEXTUAL_MESSAGES, pickContextualMessage } from '../data/extras.ts';
import type { AnswerPayload, LanguageCode, LocalizedOption } from '../types/quiz.ts';
import type { AuthUser } from '../middleware/auth.ts';
import type { ChapterReport, QuestionComparisonItem } from '../lib/scoring.ts';
import { QuestionRenderer, type QuizQuestionItem } from './QuestionRenderer.tsx';

interface ChapterDataResponse {
  chapter: {
    id: number;
    chapterNumber: number;
    titleEn: string;
    titleFr: string;
    titleDarija: string;
    subtitleEn: string;
    subtitleFr: string;
    subtitleDarija: string;
    descriptionEn: string;
    descriptionFr: string;
    descriptionDarija: string;
  };
  progress: {
    isUnlocked: boolean;
    myDone: boolean;
    partnerDone: boolean;
    resultsUnlocked: boolean;
    state: 'in_progress' | 'waiting' | 'ready_for_results';
    myCelebrated: boolean;
  };
  questions: QuizQuestionItem[];
  myAnswers: Array<{
    questionId: number;
    answerJson: AnswerPayload;
    isSkipped: boolean;
  }>;
  myPredictions: Array<{
    questionId: number;
    predictedAnswerJson: AnswerPayload;
  }>;
}

interface ChapterViewProps {
  chapterNumber: number;
  user: AuthUser;
  partnerDisplayName: string;
  lang: LanguageCode;
  onBack: () => void;
  onChapterStateChanged: () => void;
  onOpenNextChapter: (nextChapterNum: number) => void;
}

export function ChapterView({
  chapterNumber,
  user,
  partnerDisplayName,
  lang,
  onBack,
  onChapterStateChanged,
  onOpenNextChapter,
}: ChapterViewProps) {
  const copy = UI_COPY[lang];
  const [data, setData] = useState<ChapterDataResponse | null>(null);
  const [report, setReport] = useState<ChapterReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [saving, setSaving] = useState(false);
  const [draftAnswers, setDraftAnswers] = useState<Record<number, AnswerPayload>>({});
  const [draftPredictions, setDraftPredictions] = useState<Record<number, AnswerPayload>>({});
  const [skippedSet, setSkippedSet] = useState<Set<number>>(new Set());
  const [showCelebration, setShowCelebration] = useState(false);

  const loadChapter = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<ChapterDataResponse>(`/api/chapters/${chapterNumber}`);
      setData(res);

      const ansMap: Record<number, AnswerPayload> = {};
      const skip = new Set<number>();
      for (const a of res.myAnswers) {
        if (a.isSkipped) {
          skip.add(a.questionId);
        } else {
          ansMap[a.questionId] = a.answerJson;
        }
      }
      const predMap: Record<number, AnswerPayload> = {};
      for (const p of res.myPredictions) {
        predMap[p.questionId] = p.predictedAnswerJson;
      }

      setDraftAnswers(ansMap);
      setDraftPredictions(predMap);
      setSkippedSet(skip);

      // Jump to first unanswered required question if in progress
      if (res.progress.state === 'in_progress') {
        const firstUnanswered = res.questions.findIndex(
          (qItem) => !ansMap[qItem.id] && !skip.has(qItem.id)
        );
        if (firstUnanswered >= 0) setCurrentIdx(firstUnanswered);
      }

      if (res.progress.resultsUnlocked) {
        const repRes = await apiFetch<{ report: ChapterReport }>(
          `/api/chapters/${chapterNumber}/report`
        );
        setReport(repRes.report);
        if (!res.progress.myCelebrated) {
          setShowCelebration(true);
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
          await apiFetch(`/api/chapters/${chapterNumber}/celebrate`, {
            method: 'POST',
          }).catch(() => undefined);
        }
      } else {
        setReport(null);
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not load this chapter.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChapter();
  }, [chapterNumber]);

  const currentQuestion = data?.questions[currentIdx];

  const answeredOrSkippedCount = useMemo(() => {
    if (!data) return 0;
    return data.questions.filter(
      (qItem) => Boolean(draftAnswers[qItem.id]) || skippedSet.has(qItem.id)
    ).length;
  }, [data, draftAnswers, skippedSet]);

  const submitCurrentQuestion = async (skip = false) => {
    if (!currentQuestion || !data) return;
    setSaving(true);
    setError(null);
    try {
      let answerPayload: AnswerPayload = draftAnswers[currentQuestion.id] ?? {};

      // For ranking questions, if user didn't reorder yet, save default order on continue
      if (
        !skip &&
        currentQuestion.format === 'ranking' &&
        (!Array.isArray(answerPayload.value) || answerPayload.value.length === 0)
      ) {
        answerPayload = {
          value: (currentQuestion.optionsJson?.choices ?? []).map((c) => c.value),
        };
        setDraftAnswers((prev) => ({
          ...prev,
          [currentQuestion.id]: answerPayload,
        }));
      }

      const predPayload = draftPredictions[currentQuestion.id];

      if (!skip && currentQuestion.format === 'predict_partner') {
        if (!answerPayload.value || !predPayload?.value) {
          setError(
            lang === 'fr'
              ? 'Choisis ta réponse et ta prédiction (ou passe la question).'
              : lang === 'darija'
                ? 'Khtar l-jawab dyalk w t-tawaqo3 dyalk (wla fawt s-so2al).'
                : 'Please pick both your own answer and your prediction for your partner (or skip).'
          );
          setSaving(false);
          return;
        }
      }

      const res = await apiFetch<{
        saved: boolean;
        transition: {
          viewStateForActor: 'in_progress' | 'waiting' | 'ready_for_results';
          shouldUnlockNextChapter: boolean;
        };
      }>(`/api/chapters/${chapterNumber}/answers`, {
        method: 'PUT',
        body: JSON.stringify({
          questionId: currentQuestion.id,
          isSkipped: skip,
          answerJson: skip ? { value: '__skipped__' } : answerPayload,
          predictedAnswerJson: skip ? undefined : predPayload,
        }),
      });

      if (skip) {
        setSkippedSet((prev) => new Set(prev).add(currentQuestion.id));
      } else {
        setSkippedSet((prev) => {
          const next = new Set(prev);
          next.delete(currentQuestion.id);
          return next;
        });
      }

      onChapterStateChanged();

      if (currentIdx < data.questions.length - 1) {
        setCurrentIdx((i) => i + 1);
      } else if (res.transition.viewStateForActor !== 'in_progress') {
        await loadChapter();
      } else {
        await apiFetch(`/api/chapters/${chapterNumber}/complete`, { method: 'POST' });
        await loadChapter();
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Could not save answer. Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 space-y-4">
        <div className="h-8 w-48 rounded-xl bg-[#EAE0E5] dark:bg-[#2B2033] animate-pulse" />
        <div className="h-64 w-full rounded-3xl bg-[#F3EBEF] dark:bg-[#1E1624] animate-pulse" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <div className="p-8 rounded-3xl bg-white dark:bg-[#1C1420] border border-[#EAE0E5] dark:border-[#38293E]">
          <h2 className="font-display text-2xl font-semibold text-[#231820] dark:text-[#FAF5F7] mb-2">
            Chapter Locked
          </h2>
          <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mb-6">{error}</p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-sm font-semibold"
          >
            {copy.backToJourney}
          </button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const chapter = data.chapter;
  const chapterTitle = pickText(lang, chapter.titleEn, chapter.titleFr, chapter.titleDarija);

  // WAITING SCREEN: Partner has not finished yet
  if (data.progress.state === 'waiting') {
    const waitingPool =
      user.username === 'idriss'
        ? CONTEXTUAL_MESSAGES.waitingForPartner.idrissWaitingForImane[lang]
        : CONTEXTUAL_MESSAGES.waitingForPartner.imaneWaitingForIdriss[lang];
    const waitingQuote = pickContextualMessage(waitingPool, chapter.chapterNumber);

    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5D68] dark:text-[#B9A9B8] hover:text-[#7A1C3D] dark:hover:text-[#E67A9E] min-h-[44px]"
        >
          <ArrowLeft size={16} />
          <span>{copy.backToJourney}</span>
        </button>

        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 sm:p-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#FBF2F5] dark:bg-[#2F1A27] flex items-center justify-center text-[#7A1C3D] dark:text-[#E67A9E]">
            <Clock size={28} />
          </div>
          <p className="text-xs font-medium text-[#6E5D68] dark:text-[#B9A9B8]">
            Chapter {String(chapter.chapterNumber).padStart(2, '0')} · {chapterTitle}
          </p>
          <h2 className="font-display text-3xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
            {copy.waitingHeading}
          </h2>
          <p className="text-base font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
            “{waitingQuote}”
          </p>
          <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] max-w-md mx-auto leading-relaxed">
            {copy.waitingDesc}
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadChapter}
              className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#DFD3D9] dark:border-[#42324A] text-sm font-semibold text-[#231820] dark:text-[#FAF5F7] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B]"
            >
              {lang === 'fr' ? 'Vérifier maintenant' : lang === 'darija' ? 'Chouf wach wjad' : 'Check Partner Status'}
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-sm font-semibold"
            >
              {copy.backToJourney}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // COMPARISON REPORT SCREEN: Both partners completed!
  if (data.progress.state === 'ready_for_results' && report) {
    const highlightMsg =
      report.similarityPercentage >= 70
        ? pickContextualMessage(
            CONTEXTUAL_MESSAGES.reportHighlights.highMatch[lang],
            chapterNumber
          )
        : pickContextualMessage(
            CONTEXTUAL_MESSAGES.reportHighlights.playfulMismatch[lang],
            chapterNumber
          );

    const chartData = [
      {
        name: copy.matchingAnswers,
        count: report.matchingCount,
      },
      {
        name: copy.differentAnswers,
        count: report.differentCount,
      },
      {
        name: copy.openEndedTitle,
        count: report.openEndedCount,
      },
    ];

    const formatReadableAnswer = (
      item: QuestionComparisonItem,
      payload: AnswerPayload | null
    ): string => {
      if (!payload) return '—';
      if (payload.text) return payload.text;
      if (Array.isArray(payload.value)) {
        return payload.value
          .map((v) => {
            const optMatch = item.optionsJson?.choices?.find(
              (c: LocalizedOption) => c.value === v
            );
            return optMatch ? pickText(lang, optMatch.en, optMatch.fr, optMatch.darija) : v;
          })
          .join(', ');
      }
      if (payload.value !== undefined) {
        const strVal = String(payload.value);
        const optMatch = item.optionsJson?.choices?.find(
          (c: LocalizedOption) => c.value === strVal
        );
        return optMatch
          ? `${optMatch.emoji ? `${optMatch.emoji} ` : ''}${pickText(lang, optMatch.en, optMatch.fr, optMatch.darija)}`
          : strVal;
      }
      return '—';
    };

    return (
      <div className="max-w-5xl mx-auto py-6 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5D68] dark:text-[#B9A9B8] hover:text-[#7A1C3D] min-h-[44px]"
          >
            <ArrowLeft size={16} />
            <span>{copy.backToJourney}</span>
          </button>

          {chapterNumber < TOTAL_CHAPTERS && (
            <button
              type="button"
              onClick={() => onOpenNextChapter(chapterNumber + 1)}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-sm font-semibold"
            >
              <span>
                {lang === 'fr'
                  ? `Ouvrir Chapitre ${chapterNumber + 1}`
                  : lang === 'darija'
                    ? `Ftah l-Fassl ${chapterNumber + 1}`
                    : `Unlock Chapter ${chapterNumber + 1}`}
              </span>
              <ArrowRight size={16} />
            </button>
          )}
        </div>

        {showCelebration && (
          <div className="rounded-3xl p-6 bg-gradient-to-r from-[#7A1C3D] to-[#6D4C9E] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Sparkles size={28} className="shrink-0" />
              <div>
                <h3 className="font-display text-xl font-semibold">
                  {CONTEXTUAL_MESSAGES.reportHighlights.unlockedNext[lang]}
                </h3>
                <p className="text-sm text-white/85">{highlightMsg}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCelebration(false)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Header & Top Metrics */}
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 sm:p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#6E5D68] dark:text-[#B9A9B8] mb-1">
              Chapter {String(chapterNumber).padStart(2, '0')} Comparison Report
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
              {chapterTitle}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
              {highlightMsg}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-[#FCF8F7] dark:bg-[#251B2A] border border-[#EAE0E5] dark:border-[#38293E]">
              <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{copy.similarityScore}</div>
              <div className="mt-1 text-3xl font-mono font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
                {report.similarityPercentage}%
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FCF8F7] dark:bg-[#251B2A] border border-[#EAE0E5] dark:border-[#38293E]">
              <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{copy.matchingAnswers}</div>
              <div className="mt-1 text-3xl font-mono font-semibold tabular-nums text-[#231820] dark:text-[#FAF5F7]">
                {report.matchingCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FCF8F7] dark:bg-[#251B2A] border border-[#EAE0E5] dark:border-[#38293E]">
              <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{copy.differentAnswers}</div>
              <div className="mt-1 text-3xl font-mono font-semibold tabular-nums text-[#6D4C9E] dark:text-[#B59CE6]">
                {report.differentCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-[#FCF8F7] dark:bg-[#251B2A] border border-[#EAE0E5] dark:border-[#38293E]">
              <div className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{copy.predictionAccuracy}</div>
              <div className="mt-1 text-3xl font-mono font-semibold tabular-nums text-[#231820] dark:text-[#FAF5F7]">
                {report.overallPredictionAccuracy !== null
                  ? `${report.overallPredictionAccuracy}%`
                  : 'N/A'}
              </div>
            </div>
          </div>

          {/* Chart & Complementary Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center pt-2">
            <div className="lg:col-span-6 h-56">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#7A1C3D" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="lg:col-span-6 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-[#231820] dark:text-[#FAF5F7] mb-2">
                  Complementary Insights
                </h3>
                <ul className="space-y-1.5 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                  {report.complementaryTraits.map((trait, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <Heart size={14} className="mt-1 shrink-0 text-[#7A1C3D] dark:text-[#E67A9E]" />
                      <span>{trait}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {report.suggestedTopics.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-[#231820] dark:text-[#FAF5F7] mb-2">
                    {copy.conversationTopics}
                  </h3>
                  <ul className="space-y-1.5 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                    {report.suggestedTopics.map((topic, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <MessageCircle size={14} className="mt-1 shrink-0 text-[#6D4C9E] dark:text-[#B59CE6]" />
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] pt-3 border-t border-[#EAE0E5] dark:border-[#38293E]">
            Note: Similarity percentages reflect how your answers aligned in this chapter—not a measure of love. Differences are discoveries to laugh about and explore together.
          </p>
        </div>

        {/* Full Side-by-Side Comparison List */}
        <div className="space-y-3">
          <h3 className="font-display text-2xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
            Side-by-Side Reveal
          </h3>
          <div className="space-y-3">
            {report.allItems.map((item) => (
              <div
                key={item.questionId}
                className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                  <span>
                    Q{item.orderIndex} · {item.dimension}
                  </span>
                  {item.similarityScore !== null ? (
                    <span
                      className={`font-semibold ${
                        item.similarityScore >= 65
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-[#6D4C9E] dark:text-[#B59CE6]'
                      }`}
                    >
                      {item.similarityScore >= 65 ? 'Matched' : 'Different Angle'} ·{' '}
                      <span className="tabular-nums">{item.similarityScore}%</span>
                    </span>
                  ) : (
                    <span>For Open Discussion</span>
                  )}
                </div>
                <p className="font-medium text-[#231820] dark:text-[#FAF5F7]">
                  {pickText(lang, item.promptEn, item.promptFr, item.promptDarija)}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="p-3.5 rounded-xl bg-[#FBF2F5] dark:bg-[#2A1924]">
                    <div className="text-xs font-semibold text-[#7A1C3D] dark:text-[#E67A9E] mb-1">
                      Idriss
                    </div>
                    <div className="text-sm text-[#231820] dark:text-[#FAF5F7]">
                      {item.idrissSkipped
                        ? 'Skipped'
                        : formatReadableAnswer(item, item.idrissAnswer)}
                    </div>
                    {item.idrissPredictionForImane && (
                      <div className="mt-2 pt-2 border-t border-[#EAE0E5] dark:border-[#3D2634] text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                        Predicted Imane:{' '}
                        <span className="font-medium">
                          {formatReadableAnswer(item, item.idrissPredictionForImane)}
                        </span>{' '}
                        {item.idrissPredictionCorrect !== null &&
                          (item.idrissPredictionCorrect ? '✓' : '✗')}
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[#F6F2FC] dark:bg-[#231B31]">
                    <div className="text-xs font-semibold text-[#6D4C9E] dark:text-[#B59CE6] mb-1">
                      Imane
                    </div>
                    <div className="text-sm text-[#231820] dark:text-[#FAF5F7]">
                      {item.imaneSkipped
                        ? 'Skipped'
                        : formatReadableAnswer(item, item.imaneAnswer)}
                    </div>
                    {item.imanePredictionForIdriss && (
                      <div className="mt-2 pt-2 border-t border-[#EAE0E5] dark:border-[#352949] text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                        Predicted Idriss:{' '}
                        <span className="font-medium">
                          {formatReadableAnswer(item, item.imanePredictionForIdriss)}
                        </span>{' '}
                        {item.imanePredictionCorrect !== null &&
                          (item.imanePredictionCorrect ? '✓' : '✗')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // QUIZ PLAYER SCREEN
  const pct =
    data.questions.length > 0
      ? Math.round((answeredOrSkippedCount / data.questions.length) * 100)
      : 0;

  return (
    <div className="max-w-3xl mx-auto py-4 sm:py-6 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#6E5D68] dark:text-[#B9A9B8] hover:text-[#7A1C3D] min-h-[44px]"
        >
          <ArrowLeft size={16} />
          <span>{copy.backToJourney}</span>
        </button>

        <div className="text-xs font-mono tabular-nums text-[#6E5D68] dark:text-[#B9A9B8]">
          {answeredOrSkippedCount}/{data.questions.length} · {pct}%
        </div>
      </div>

      {/* Chapter Banner + Progress Bar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
              Chapter {String(chapter.chapterNumber).padStart(2, '0')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
              {chapterTitle}
            </h2>
          </div>
          {data.progress.partnerDone && !data.progress.myDone && (
            <p className="text-xs font-semibold text-[#6D4C9E] dark:text-[#B59CE6]">
              {pickContextualMessage(
                user.username === 'idriss'
                  ? CONTEXTUAL_MESSAGES.partnerFinishedFirst.toIdriss[lang]
                  : CONTEXTUAL_MESSAGES.partnerFinishedFirst.toImane[lang],
                chapterNumber
              )}
            </p>
          )}
        </div>

        <div className="h-2.5 w-full rounded-full bg-[#EFE4E9] dark:bg-[#2A1F31] overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#7A1C3D] to-[#6D4C9E] dark:from-[#E06C93] dark:to-[#B59CE6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Question Step Dots */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {data.questions.map((qItem, idx) => {
            const done = Boolean(draftAnswers[qItem.id]) || skippedSet.has(qItem.id);
            const active = idx === currentIdx;
            return (
              <button
                key={qItem.id}
                type="button"
                aria-label={`Jump to question ${idx + 1}`}
                onClick={() => {
                  setError(null);
                  setCurrentIdx(idx);
                }}
                className={`h-7 min-w-[28px] px-1.5 rounded-lg text-[11px] font-mono tabular-nums transition-colors ${
                  active
                    ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-semibold'
                    : done
                      ? 'bg-[#EAE0E5] dark:bg-[#35273E] text-[#231820] dark:text-[#FAF5F7]'
                      : 'bg-white dark:bg-[#1C1420] border border-[#EAE0E5] dark:border-[#38293E] text-[#6E5D68] dark:text-[#B9A9B8]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Question Card */}
      {currentQuestion && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 sm:p-8 space-y-6">
          <QuestionRenderer
            question={currentQuestion}
            lang={lang}
            partnerDisplayName={partnerDisplayName}
            value={draftAnswers[currentQuestion.id] ?? {}}
            predictionValue={draftPredictions[currentQuestion.id] ?? {}}
            onChange={(nextVal) =>
              setDraftAnswers((prev) => ({ ...prev, [currentQuestion.id]: nextVal }))
            }
            onChangePrediction={(nextPred) =>
              setDraftPredictions((prev) => ({
                ...prev,
                [currentQuestion.id]: nextPred,
              }))
            }
          />

          {error && (
            <div
              role="alert"
              className="rounded-xl px-4 py-3 text-sm bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200"
            >
              {error}
            </div>
          )}

          <div className="pt-4 border-t border-[#EAE0E5] dark:border-[#38293E] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0 || saving}
                onClick={() => {
                  setError(null);
                  setCurrentIdx((i) => Math.max(0, i - 1));
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DFD3D9] dark:border-[#42324A] text-sm font-medium text-[#231820] dark:text-[#FAF5F7] disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                <ArrowLeft size={15} />
                <span>{copy.previous}</span>
              </button>

              {currentQuestion.allowSkip && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submitCurrentQuestion(true)}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-medium text-[#6E5D68] dark:text-[#B9A9B8] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B] inline-flex items-center gap-1.5"
                >
                  <SkipForward size={15} />
                  <span>{copy.skipQuestion}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => submitCurrentQuestion(false)}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#7A1C3D] hover:bg-[#631430] text-white dark:bg-[#E06C93] dark:hover:bg-[#EC84A7] dark:text-[#1A0D13] text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
            >
              {currentIdx === data.questions.length - 1 ? (
                <>
                  <CheckCircle2 size={16} />
                  <span>{saving ? 'Saving...' : copy.finishChapter}</span>
                </>
              ) : (
                <>
                  <span>{saving ? 'Saving...' : copy.saveAnswer}</span>
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
