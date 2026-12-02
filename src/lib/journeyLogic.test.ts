import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, hashSessionToken, verifyPassword } from './crypto.ts';
import {
  canAccessChapter,
  evaluateChapterTransition,
  redactUnrevealedPartnerData,
} from './journeyLogic.ts';
import {
  computeChapterReport,
  computeFinalRelationshipReport,
  scoreQuestionSimilarity,
  type ScoringQuestionInput,
} from './scoring.ts';
import { ALL_QUESTIONS } from '../data/allQuestions.ts';
import { CHAPTERS_META } from '../data/chaptersMeta.ts';
import { DAILY_QUESTIONS_POOL, DATE_IDEAS_POOL, SURPRISE_CHALLENGES_SEED } from '../data/extras.ts';
import type { QuestionFormat } from '../types/quiz.ts';

test('scrypt password hashing and verification work securely', () => {
  const hashA = hashPassword('idriss');
  const hashB = hashPassword('idriss');
  assert.notEqual(hashA, hashB, 'unique salt per hash');
  assert.equal(verifyPassword('idriss', hashA), true);
  assert.equal(verifyPassword('imane', hashA), false);
  assert.equal(verifyPassword('idriss', 'malformed'), false);

  const tokenHash = hashSessionToken('sample-session-token');
  assert.equal(tokenHash.length, 64);
});

test('chapter state machine transitions: in_progress -> waiting -> results_ready + next_chapter_unlocked', () => {
  // 1. Idriss answers 10 of 25 -> still in_progress
  const step1 = evaluateChapterTransition({
    chapterNumber: 1,
    totalRequiredCount: 25,
    idrissAnsweredCount: 10,
    imaneAnsweredCount: 0,
    previousProgress: {
      chapterNumber: 1,
      isUnlocked: true,
      idrissCompleted: false,
      imaneCompleted: false,
      resultsUnlocked: false,
    },
    actorUsername: 'idriss',
  });
  assert.equal(step1.viewStateForActor, 'in_progress');
  assert.equal(step1.shouldShowWaitingScreenForActor, false);
  assert.equal(step1.nextProgress.resultsUnlocked, false);
  assert.equal(step1.shouldUnlockNextChapter, false);
  assert.equal(step1.emittedEvents.length, 0);

  // 2. Idriss finishes all 25 before Imane -> waiting screen + partner_waiting event
  const step2 = evaluateChapterTransition({
    chapterNumber: 1,
    totalRequiredCount: 25,
    idrissAnsweredCount: 25,
    imaneAnsweredCount: 4,
    previousProgress: step1.nextProgress,
    actorUsername: 'idriss',
  });
  assert.equal(step2.viewStateForActor, 'waiting');
  assert.equal(step2.viewStateForPartner, 'in_progress');
  assert.equal(step2.shouldShowWaitingScreenForActor, true);
  assert.equal(step2.nextProgress.idrissCompleted, true);
  assert.equal(step2.nextProgress.imaneCompleted, false);
  assert.equal(step2.nextProgress.resultsUnlocked, false);
  assert.equal(step2.shouldUnlockNextChapter, false);
  assert.deepEqual(
    step2.emittedEvents.map((e) => e.eventType),
    ['partner_waiting']
  );

  // 3. Imane finishes all 25 -> results_ready + next_chapter_unlocked (Chapter 2)
  const step3 = evaluateChapterTransition({
    chapterNumber: 1,
    totalRequiredCount: 25,
    idrissAnsweredCount: 25,
    imaneAnsweredCount: 25,
    previousProgress: step2.nextProgress,
    actorUsername: 'imane',
  });
  assert.equal(step3.viewStateForActor, 'ready_for_results');
  assert.equal(step3.viewStateForPartner, 'ready_for_results');
  assert.equal(step3.shouldShowWaitingScreenForActor, false);
  assert.equal(step3.nextProgress.resultsUnlocked, true);
  assert.equal(step3.shouldUnlockNextChapter, true);
  assert.equal(step3.nextChapterNumberToUnlock, 2);
  assert.deepEqual(
    step3.emittedEvents.map((e) => e.eventType),
    ['results_ready', 'next_chapter_unlocked']
  );

  // 4. Chapter 50 finishes -> results_ready, no Chapter 51
  const ch50 = evaluateChapterTransition({
    chapterNumber: 50,
    totalRequiredCount: 25,
    idrissAnsweredCount: 25,
    imaneAnsweredCount: 25,
    previousProgress: {
      chapterNumber: 50,
      isUnlocked: true,
      idrissCompleted: true,
      imaneCompleted: false,
      resultsUnlocked: false,
    },
    actorUsername: 'imane',
  });
  assert.equal(ch50.shouldUnlockNextChapter, false);
  assert.equal(ch50.nextChapterNumberToUnlock, null);
  assert.deepEqual(
    ch50.emittedEvents.map((e) => e.eventType),
    ['results_ready']
  );
});

test('canAccessChapter blocks direct URL bypass to locked chapters', () => {
  const unlocked = new Set([1]);
  assert.equal(canAccessChapter(1, unlocked), true);
  assert.equal(canAccessChapter(2, unlocked), false);
  assert.equal(canAccessChapter(50, unlocked), false);
  assert.equal(canAccessChapter(0, unlocked), false);
  assert.equal(canAccessChapter(51, unlocked), false);
  assert.equal(canAccessChapter(NaN, unlocked), false);
});

test('redactUnrevealedPartnerData strips partner answers and predictions until both finish', () => {
  const answers = [
    { userId: 1, answerJson: { value: 'idriss' } },
    { userId: 2, answerJson: { value: 'imane' } },
  ];
  const preds = [
    { predictorId: 1, predictedAnswerJson: { value: 'coffee' } },
    { predictorId: 2, predictedAnswerJson: { value: 'tea' } },
  ];

  const hidden = redactUnrevealedPartnerData(1, false, answers, preds);
  assert.equal(hidden.ownAnswers.length, 1);
  assert.equal(hidden.partnerAnswers.length, 0);
  assert.equal(hidden.ownPredictions.length, 1);
  assert.equal(hidden.partnerPredictions.length, 0);

  const revealed = redactUnrevealedPartnerData(1, true, answers, preds);
  assert.equal(revealed.ownAnswers.length, 1);
  assert.equal(revealed.partnerAnswers.length, 1);
  assert.equal(revealed.partnerAnswers[0].userId, 2);
  assert.equal(revealed.partnerPredictions.length, 1);
});

test('deterministic similarity and prediction accuracy scoring produces exact reproducible results', () => {
  assert.equal(scoreQuestionSimilarity('this_or_that', { value: 'beach' }, { value: 'beach' }), 100);
  assert.equal(scoreQuestionSimilarity('this_or_that', { value: 'beach' }, { value: 'mountains' }), 0);
  assert.equal(scoreQuestionSimilarity('rating_scale', { value: 8 }, { value: 8 }), 100);
  assert.equal(scoreQuestionSimilarity('rating_scale', { value: 1 }, { value: 10 }), 0);
  assert.equal(scoreQuestionSimilarity('open_ended', { text: 'hello' }, { text: 'world' }), null);

  const qList: ScoringQuestionInput[] = [
    {
      id: 1,
      chapterNumber: 1,
      orderIndex: 1,
      format: 'whos_more_likely',
      promptEn: 'Who apologizes first?',
      promptFr: 'Qui s’excuse en premier ?',
      promptDarija: 'Chkon kay3tadar lwel?',
      optionsJson: null,
      dimension: 'communication',
    },
    {
      id: 2,
      chapterNumber: 2,
      orderIndex: 1,
      format: 'predict_partner',
      promptEn: 'Favorite drink?',
      promptFr: 'Boisson préférée ?',
      promptDarija: 'Machroub mofaddal?',
      optionsJson: null,
      dimension: 'lifestyle',
    },
  ];

  const report = computeChapterReport(
    1,
    qList,
    [
      { questionId: 1, userId: 1, username: 'idriss', answerJson: { value: 'both' }, isSkipped: false },
      { questionId: 1, userId: 2, username: 'imane', answerJson: { value: 'both' }, isSkipped: false },
      { questionId: 2, userId: 1, username: 'idriss', answerJson: { value: 'mint_tea' }, isSkipped: false },
      { questionId: 2, userId: 2, username: 'imane', answerJson: { value: 'coffee' }, isSkipped: false },
    ],
    [
      { questionId: 2, predictorUsername: 'idriss', predictedAnswerJson: { value: 'coffee' } },
      { questionId: 2, predictorUsername: 'imane', predictedAnswerJson: { value: 'espresso' } },
    ]
  );

  assert.equal(report.similarityPercentage, 50);
  assert.equal(report.idrissPredictionAccuracy, 100);
  assert.equal(report.imanePredictionAccuracy, 0);
  assert.equal(report.overallPredictionAccuracy, 50);

  const finalReport = computeFinalRelationshipReport(
    qList,
    [
      { questionId: 1, userId: 1, username: 'idriss', answerJson: { value: 'both' }, isSkipped: false },
      { questionId: 1, userId: 2, username: 'imane', answerJson: { value: 'both' }, isSkipped: false },
      { questionId: 2, userId: 1, username: 'idriss', answerJson: { value: 'mint_tea' }, isSkipped: false },
      { questionId: 2, userId: 2, username: 'imane', answerJson: { value: 'coffee' }, isSkipped: false },
    ],
    [
      { questionId: 2, predictorUsername: 'idriss', predictedAnswerJson: { value: 'coffee' } },
      { questionId: 2, predictorUsername: 'imane', predictedAnswerJson: { value: 'espresso' } },
    ]
  );
  assert.equal(finalReport.howWellIdrissKnowsImane, 100);
  assert.equal(finalReport.howWellImaneKnowsIdriss, 0);
});

test('question bank satisfies 50 chapters, >=1500 unique PG-safe questions, 365+ daily/challenges, 500+ dates, and all 13 formats', () => {
  assert.equal(CHAPTERS_META.length, 50);
  assert.ok(ALL_QUESTIONS.length >= 1500, `Expected >=1500 questions, found ${ALL_QUESTIONS.length}`);
  assert.ok(DAILY_QUESTIONS_POOL.length >= 365, `Expected >=365 daily questions, found ${DAILY_QUESTIONS_POOL.length}`);
  assert.ok(SURPRISE_CHALLENGES_SEED.length >= 365, `Expected >=365 surprise challenges, found ${SURPRISE_CHALLENGES_SEED.length}`);
  assert.ok(DATE_IDEAS_POOL.length >= 500, `Expected >=500 date ideas, found ${DATE_IDEAS_POOL.length}`);

  const perChapter = new Map<number, number>();
  const formatsSeen = new Set<QuestionFormat>();
  const promptsSeen = new Set<string>();
  const forbiddenPattern = /\b(nsfw|explicit|sex|sexual|erotic|nude|naked|porn|kink|fetish|lingerie)\b/i;

  for (const q of ALL_QUESTIONS) {
    perChapter.set(q.chapterNumber, (perChapter.get(q.chapterNumber) ?? 0) + 1);
    formatsSeen.add(q.format);
    assert.ok(q.promptEn.trim().length > 4);
    assert.ok(q.promptFr.trim().length > 4);
    assert.ok(q.promptDarija.trim().length > 4);

    assert.equal(forbiddenPattern.test(q.promptEn), false, `PG check failed on: ${q.promptEn}`);
    assert.equal(forbiddenPattern.test(q.promptFr), false, `PG check failed on: ${q.promptFr}`);

    const key = `${q.chapterNumber}:${q.promptEn.toLowerCase().trim()}`;
    assert.equal(promptsSeen.has(key), false, `Duplicate prompt found: ${key}`);
    promptsSeen.add(key);
  }

  for (let ch = 1; ch <= 50; ch++) {
    const count = perChapter.get(ch) ?? 0;
    assert.ok(count >= 25, `Chapter ${ch} has only ${count} questions (need >= 25)`);
  }

  const expectedFormats: QuestionFormat[] = [
    'whos_more_likely',
    'predict_partner',
    'this_or_that',
    'multiple_choice',
    'true_false',
    'multi_select',
    'ranking',
    'rating_scale',
    'open_ended',
    'fill_blank',
    'scenario',
    'emoji_reaction',
    'anonymous_guess',
  ];
  for (const fmt of expectedFormats) {
    assert.ok(formatsSeen.has(fmt), `Missing question format: ${fmt}`);
  }
});
