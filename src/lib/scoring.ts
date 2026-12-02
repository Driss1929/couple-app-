import type {
  AnswerPayload,
  DimensionKey,
  QuestionFormat,
  QuestionOptionsConfig,
} from '../types/quiz.ts';

export interface ScoringQuestionInput {
  id: number;
  chapterNumber: number;
  orderIndex: number;
  format: QuestionFormat;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  optionsJson: QuestionOptionsConfig | null;
  dimension: DimensionKey;
}

export interface StoredAnswerInput {
  questionId: number;
  userId: number;
  username: 'idriss' | 'imane';
  answerJson: AnswerPayload;
  isSkipped: boolean;
}

export interface StoredPredictionInput {
  questionId: number;
  predictorUsername: 'idriss' | 'imane';
  predictedAnswerJson: AnswerPayload;
}

export interface QuestionComparisonItem {
  questionId: number;
  orderIndex: number;
  format: QuestionFormat;
  dimension: DimensionKey;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  optionsJson: QuestionOptionsConfig | null;
  idrissAnswer: AnswerPayload | null;
  imaneAnswer: AnswerPayload | null;
  idrissSkipped: boolean;
  imaneSkipped: boolean;
  idrissPredictionForImane: AnswerPayload | null;
  imanePredictionForIdriss: AnswerPayload | null;
  idrissPredictionCorrect: boolean | null;
  imanePredictionCorrect: boolean | null;
  isGradable: boolean;
  similarityScore: number | null; // 0..100 for gradable items, null for open-ended/skipped
  isMatch: boolean | null;
}

export interface ChapterReport {
  chapterNumber: number;
  similarityPercentage: number;
  gradableCount: number;
  matchingCount: number;
  differentCount: number;
  openEndedCount: number;
  skippedCount: number;
  idrissPredictionAccuracy: number | null;
  imanePredictionAccuracy: number | null;
  overallPredictionAccuracy: number | null;
  matchingHighlights: QuestionComparisonItem[];
  differentHighlights: QuestionComparisonItem[];
  unexpectedDiscoveries: QuestionComparisonItem[];
  openEndedDiscussions: QuestionComparisonItem[];
  allItems: QuestionComparisonItem[];
  complementaryTraits: string[];
  suggestedTopics: string[];
}

const GRADABLE_FORMATS = new Set<QuestionFormat>([
  'whos_more_likely',
  'predict_partner',
  'this_or_that',
  'multiple_choice',
  'true_false',
  'multi_select',
  'ranking',
  'rating_scale',
  'scenario',
  'emoji_reaction',
]);

function normalizeString(val: unknown): string {
  return String(val ?? '').trim().toLowerCase();
}

/**
 * Computes deterministic similarity (0..100) between two submitted answers
 * based strictly on actual responses—never random numbers.
 */
export function scoreQuestionSimilarity(
  format: QuestionFormat,
  a: AnswerPayload | null,
  b: AnswerPayload | null
): number | null {
  if (!GRADABLE_FORMATS.has(format)) return null;
  if (!a || !b) return null;

  if (format === 'rating_scale') {
    const numA = Number(a.value);
    const numB = Number(b.value);
    if (!Number.isFinite(numA) || !Number.isFinite(numB)) return null;
    const diff = Math.abs(numA - numB); // max diff on 1..10 is 9
    return Math.round(Math.max(0, 1 - diff / 9) * 100);
  }

  if (format === 'multi_select') {
    const arrA = Array.isArray(a.value) ? a.value.map(normalizeString) : [];
    const arrB = Array.isArray(b.value) ? b.value.map(normalizeString) : [];
    if (arrA.length === 0 || arrB.length === 0) return null;
    const setA = new Set(arrA);
    const setB = new Set(arrB);
    let intersection = 0;
    for (const item of setA) {
      if (setB.has(item)) intersection++;
    }
    const union = new Set([...setA, ...setB]).size;
    return union === 0 ? 0 : Math.round((intersection / union) * 100);
  }

  if (format === 'ranking') {
    const arrA = Array.isArray(a.value) ? a.value.map(normalizeString) : [];
    const arrB = Array.isArray(b.value) ? b.value.map(normalizeString) : [];
    if (arrA.length === 0 || arrB.length === 0) return null;
    const len = Math.min(arrA.length, arrB.length);
    let exactMatches = 0;
    let closeMatches = 0;
    for (let i = 0; i < len; i++) {
      if (arrA[i] === arrB[i]) {
        exactMatches++;
      } else {
        const idxB = arrB.indexOf(arrA[i]);
        if (idxB !== -1 && Math.abs(idxB - i) === 1) closeMatches++;
      }
    }
    const score = (exactMatches + closeMatches * 0.5) / len;
    return Math.round(score * 100);
  }

  const valA = normalizeString(a.value);
  const valB = normalizeString(b.value);
  if (!valA || !valB) return null;
  return valA === valB ? 100 : 0;
}

export function isPredictionAccurate(
  predicted: AnswerPayload | null,
  actual: AnswerPayload | null
): boolean | null {
  if (!predicted || !actual) return null;
  const p = normalizeString(predicted.value ?? predicted.text);
  const a = normalizeString(actual.value ?? actual.text);
  if (!p || !a) return null;
  return p === a;
}

export function computeChapterReport(
  chapterNumber: number,
  questionsList: ScoringQuestionInput[],
  answersList: StoredAnswerInput[],
  predictionsList: StoredPredictionInput[]
): ChapterReport {
  const answerMap = new Map<string, StoredAnswerInput>();
  for (const ans of answersList) {
    answerMap.set(`${ans.questionId}:${ans.username}`, ans);
  }

  const predMap = new Map<string, StoredPredictionInput>();
  for (const pred of predictionsList) {
    predMap.set(`${pred.questionId}:${pred.predictorUsername}`, pred);
  }

  const allItems: QuestionComparisonItem[] = [];
  let similaritySum = 0;
  let gradableCount = 0;
  let matchingCount = 0;
  let differentCount = 0;
  let openEndedCount = 0;
  let skippedCount = 0;

  let idrissPredTotal = 0;
  let idrissPredRight = 0;
  let imanePredTotal = 0;
  let imanePredRight = 0;

  const sortedQuestions = [...questionsList].sort((a, b) => a.orderIndex - b.orderIndex);

  for (const question of sortedQuestions) {
    const idrissAns = answerMap.get(`${question.id}:idriss`);
    const imaneAns = answerMap.get(`${question.id}:imane`);

    const idrissSkipped = Boolean(idrissAns?.isSkipped);
    const imaneSkipped = Boolean(imaneAns?.isSkipped);
    if (idrissSkipped || imaneSkipped) skippedCount++;

    const idrissPred = predMap.get(`${question.id}:idriss`)?.predictedAnswerJson ?? null;
    const imanePred = predMap.get(`${question.id}:imane`)?.predictedAnswerJson ?? null;

    const idrissPredictionCorrect = !imaneSkipped
      ? isPredictionAccurate(idrissPred, imaneAns?.answerJson ?? null)
      : null;
    const imanePredictionCorrect = !idrissSkipped
      ? isPredictionAccurate(imanePred, idrissAns?.answerJson ?? null)
      : null;

    if (idrissPredictionCorrect !== null) {
      idrissPredTotal++;
      if (idrissPredictionCorrect) idrissPredRight++;
    }
    if (imanePredictionCorrect !== null) {
      imanePredTotal++;
      if (imanePredictionCorrect) imanePredRight++;
    }

    const isGradable =
      GRADABLE_FORMATS.has(question.format) && !idrissSkipped && !imaneSkipped;
    const similarityScore = isGradable
      ? scoreQuestionSimilarity(
          question.format,
          idrissAns?.answerJson ?? null,
          imaneAns?.answerJson ?? null
        )
      : null;

    const isMatch = similarityScore !== null ? similarityScore >= 65 : null;

    if (!GRADABLE_FORMATS.has(question.format) && !idrissSkipped && !imaneSkipped) {
      openEndedCount++;
    }

    if (similarityScore !== null) {
      gradableCount++;
      similaritySum += similarityScore;
      if (similarityScore >= 65) matchingCount++;
      else differentCount++;
    }

    allItems.push({
      questionId: question.id,
      orderIndex: question.orderIndex,
      format: question.format,
      dimension: question.dimension,
      promptEn: question.promptEn,
      promptFr: question.promptFr,
      promptDarija: question.promptDarija,
      optionsJson: question.optionsJson,
      idrissAnswer: idrissSkipped ? null : (idrissAns?.answerJson ?? null),
      imaneAnswer: imaneSkipped ? null : (imaneAns?.answerJson ?? null),
      idrissSkipped,
      imaneSkipped,
      idrissPredictionForImane: idrissPred,
      imanePredictionForIdriss: imanePred,
      idrissPredictionCorrect,
      imanePredictionCorrect,
      isGradable,
      similarityScore,
      isMatch,
    });
  }

  const similarityPercentage =
    gradableCount > 0 ? Math.round(similaritySum / gradableCount) : 100;

  const idrissPredictionAccuracy =
    idrissPredTotal > 0 ? Math.round((idrissPredRight / idrissPredTotal) * 100) : null;
  const imanePredictionAccuracy =
    imanePredTotal > 0 ? Math.round((imanePredRight / imanePredTotal) * 100) : null;

  const totalPreds = idrissPredTotal + imanePredTotal;
  const totalPredRight = idrissPredRight + imanePredRight;
  const overallPredictionAccuracy =
    totalPreds > 0 ? Math.round((totalPredRight / totalPreds) * 100) : null;

  const matchingHighlights = allItems
    .filter((i) => i.similarityScore !== null && i.similarityScore >= 65)
    .slice(0, 6);

  const differentHighlights = allItems
    .filter((i) => i.similarityScore !== null && i.similarityScore < 65)
    .slice(0, 6);

  const unexpectedDiscoveries = allItems
    .filter(
      (i) =>
        i.idrissPredictionCorrect === false ||
        i.imanePredictionCorrect === false ||
        i.similarityScore === 0
    )
    .slice(0, 5);

  const openEndedDiscussions = allItems.filter(
    (i) => !i.isGradable && (i.idrissAnswer || i.imaneAnswer)
  );

  const complementaryTraits: string[] = [];
  if (differentCount > 0) {
    complementaryTraits.push(
      `You brought ${differentCount} contrasting perspectives that balance each other's instincts.`
    );
  }
  if (matchingCount > 0) {
    complementaryTraits.push(
      `You naturally aligned on ${matchingCount} core responses without needing to coordinate.`
    );
  }
  if (overallPredictionAccuracy !== null) {
    complementaryTraits.push(
      overallPredictionAccuracy >= 65
        ? `Strong intuition: you predicted each other accurately ${overallPredictionAccuracy}% of the time.`
        : `Fun surprises ahead: ${100 - overallPredictionAccuracy}% of your guesses revealed new details to talk about!`
    );
  }

  const suggestedTopics = differentHighlights
    .slice(0, 3)
    .map((item) => item.promptEn);

  if (suggestedTopics.length === 0 && openEndedDiscussions.length > 0) {
    suggestedTopics.push(openEndedDiscussions[0].promptEn);
  }

  return {
    chapterNumber,
    similarityPercentage,
    gradableCount,
    matchingCount,
    differentCount,
    openEndedCount,
    skippedCount,
    idrissPredictionAccuracy,
    imanePredictionAccuracy,
    overallPredictionAccuracy,
    matchingHighlights,
    differentHighlights,
    unexpectedDiscoveries,
    openEndedDiscussions,
    allItems,
    complementaryTraits,
    suggestedTopics,
  };
}

export interface FinalRelationshipReport {
  overallSimilarityScore: number;
  dimensions: Array<{
    dimension: DimensionKey;
    label: string;
    score: number;
    answeredCount: number;
  }>;
  howWellIdrissKnowsImane: number;
  howWellImaneKnowsIdriss: number;
  topCommonalities: Array<{
    chapterNumber: number;
    promptEn: string;
    promptFr: string;
    promptDarija: string;
    score: number;
  }>;
  topDifferences: Array<{
    chapterNumber: number;
    promptEn: string;
    promptFr: string;
    promptDarija: string;
  }>;
  disclaimer: string;
}

const DIMENSION_LABELS: Record<DimensionKey, string> = {
  personality: 'Personality',
  communication: 'Communication',
  emotional: 'Emotional Bond',
  lifestyle: 'Lifestyle',
  financial: 'Financial Habits',
  future: 'Future Vision',
  values: 'Shared Values',
  humor: 'Shared Humor',
};

export function computeFinalRelationshipReport(
  questionsList: ScoringQuestionInput[],
  answersList: StoredAnswerInput[],
  predictionsList: StoredPredictionInput[]
): FinalRelationshipReport {
  const answerMap = new Map<string, StoredAnswerInput>();
  for (const ans of answersList) {
    answerMap.set(`${ans.questionId}:${ans.username}`, ans);
  }
  const predMap = new Map<string, StoredPredictionInput>();
  for (const pred of predictionsList) {
    predMap.set(`${pred.questionId}:${pred.predictorUsername}`, pred);
  }

  const dimBuckets: Record<DimensionKey, { sum: number; count: number }> = {
    personality: { sum: 0, count: 0 },
    communication: { sum: 0, count: 0 },
    emotional: { sum: 0, count: 0 },
    lifestyle: { sum: 0, count: 0 },
    financial: { sum: 0, count: 0 },
    future: { sum: 0, count: 0 },
    values: { sum: 0, count: 0 },
    humor: { sum: 0, count: 0 },
  };

  let idrissPredRight = 0;
  let idrissPredTotal = 0;
  let imanePredRight = 0;
  let imanePredTotal = 0;

  const commonalities: FinalRelationshipReport['topCommonalities'] = [];
  const differences: FinalRelationshipReport['topDifferences'] = [];

  for (const question of questionsList) {
    const idrissAns = answerMap.get(`${question.id}:idriss`);
    const imaneAns = answerMap.get(`${question.id}:imane`);
    if (!idrissAns || !imaneAns || idrissAns.isSkipped || imaneAns.isSkipped) continue;

    const score = scoreQuestionSimilarity(
      question.format,
      idrissAns.answerJson,
      imaneAns.answerJson
    );
    if (score !== null) {
      dimBuckets[question.dimension].sum += score;
      dimBuckets[question.dimension].count += 1;

      if (score >= 80) {
        commonalities.push({
          chapterNumber: question.chapterNumber,
          promptEn: question.promptEn,
          promptFr: question.promptFr,
          promptDarija: question.promptDarija,
          score,
        });
      } else if (score <= 25) {
        differences.push({
          chapterNumber: question.chapterNumber,
          promptEn: question.promptEn,
          promptFr: question.promptFr,
          promptDarija: question.promptDarija,
        });
      }
    }

    const idrissPred = predMap.get(`${question.id}:idriss`)?.predictedAnswerJson ?? null;
    const imanePred = predMap.get(`${question.id}:imane`)?.predictedAnswerJson ?? null;

    const iCheck = isPredictionAccurate(idrissPred, imaneAns.answerJson);
    if (iCheck !== null) {
      idrissPredTotal++;
      if (iCheck) idrissPredRight++;
    }

    const mCheck = isPredictionAccurate(imanePred, idrissAns.answerJson);
    if (mCheck !== null) {
      imanePredTotal++;
      if (mCheck) imanePredRight++;
    }
  }

  const dimensions = (Object.keys(dimBuckets) as DimensionKey[]).map((key) => {
    const bucket = dimBuckets[key];
    return {
      dimension: key,
      label: DIMENSION_LABELS[key],
      score: bucket.count > 0 ? Math.round(bucket.sum / bucket.count) : 0,
      answeredCount: bucket.count,
    };
  });

  const activeDims = dimensions.filter((d) => d.answeredCount > 0);
  const overallSimilarityScore =
    activeDims.length > 0
      ? Math.round(activeDims.reduce((acc, d) => acc + d.score, 0) / activeDims.length)
      : 0;

  return {
    overallSimilarityScore,
    dimensions,
    howWellIdrissKnowsImane:
      idrissPredTotal > 0 ? Math.round((idrissPredRight / idrissPredTotal) * 100) : 0,
    howWellImaneKnowsIdriss:
      imanePredTotal > 0 ? Math.round((imanePredRight / imanePredTotal) * 100) : 0,
    topCommonalities: commonalities.slice(0, 10),
    topDifferences: differences.slice(0, 10),
    disclaimer:
      'Compatibility percentages reflect how your quiz responses compare—they are never a scientific measure of love or success. Your differences are invitations to stay curious about one another.',
  };
}
