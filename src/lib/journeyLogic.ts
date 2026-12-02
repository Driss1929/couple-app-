export type PartnerUsername = 'idriss' | 'imane';

export type ChapterViewState =
  | 'locked'
  | 'in_progress'
  | 'waiting'
  | 'ready_for_results';

export type ChapterTransitionEventType =
  | 'partner_waiting'
  | 'results_ready'
  | 'next_chapter_unlocked';

export interface ChapterProgressSnapshot {
  chapterNumber: number;
  isUnlocked: boolean;
  idrissCompleted: boolean;
  imaneCompleted: boolean;
  resultsUnlocked: boolean;
}

export interface ChapterEvaluationInput {
  chapterNumber: number;
  totalRequiredCount: number;
  idrissAnsweredCount: number;
  imaneAnsweredCount: number;
  previousProgress: ChapterProgressSnapshot;
  actorUsername: PartnerUsername;
}

export interface ChapterTransitionResult {
  nextProgress: ChapterProgressSnapshot;
  viewStateForActor: ChapterViewState;
  viewStateForPartner: ChapterViewState;
  shouldShowWaitingScreenForActor: boolean;
  shouldUnlockNextChapter: boolean;
  nextChapterNumberToUnlock: number | null;
  emittedEvents: Array<{
    eventType: ChapterTransitionEventType;
    chapterNumber: number;
    actorUsername: PartnerUsername;
    message: string;
  }>;
}

/**
 * Pure state-transition evaluator for Idriss & Imane's progressive chapter unlocking.
 * - A partner completes a chapter once they have submitted (or explicitly skipped) all required questions.
 * - If only one partner has finished, `resultsUnlocked` stays false and that partner enters the `'waiting'` screen.
 * - Only when BOTH Idriss and Imane have finished does `resultsUnlocked` flip to true, triggering
 *   `results_ready` and unlocking Chapter N + 1 (`next_chapter_unlocked`).
 */
export function evaluateChapterTransition(
  input: ChapterEvaluationInput
): ChapterTransitionResult {
  const {
    chapterNumber,
    totalRequiredCount,
    idrissAnsweredCount,
    imaneAnsweredCount,
    previousProgress,
    actorUsername,
  } = input;

  const idrissDone =
    previousProgress.idrissCompleted ||
    (totalRequiredCount > 0 && idrissAnsweredCount >= totalRequiredCount);
  const imaneDone =
    previousProgress.imaneCompleted ||
    (totalRequiredCount > 0 && imaneAnsweredCount >= totalRequiredCount);

  const bothDone = idrissDone && imaneDone;
  const becameBothDone = bothDone && !previousProgress.resultsUnlocked;

  const actorJustFinished =
    (actorUsername === 'idriss' && idrissDone && !previousProgress.idrissCompleted) ||
    (actorUsername === 'imane' && imaneDone && !previousProgress.imaneCompleted);

  const nextProgress: ChapterProgressSnapshot = {
    chapterNumber,
    isUnlocked: previousProgress.isUnlocked,
    idrissCompleted: idrissDone,
    imaneCompleted: imaneDone,
    resultsUnlocked: previousProgress.resultsUnlocked || bothDone,
  };

  const viewStateFor = (username: PartnerUsername): ChapterViewState => {
    if (!nextProgress.isUnlocked) return 'locked';
    if (nextProgress.resultsUnlocked) return 'ready_for_results';
    const userDone = username === 'idriss' ? idrissDone : imaneDone;
    return userDone ? 'waiting' : 'in_progress';
  };

  const partnerUsername: PartnerUsername = actorUsername === 'idriss' ? 'imane' : 'idriss';
  const viewStateForActor = viewStateFor(actorUsername);
  const viewStateForPartner = viewStateFor(partnerUsername);

  const emittedEvents: ChapterTransitionResult['emittedEvents'] = [];

  if (actorJustFinished && !bothDone) {
    emittedEvents.push({
      eventType: 'partner_waiting',
      chapterNumber,
      actorUsername,
      message: `${actorUsername === 'idriss' ? 'Idriss' : 'Imane'} completed Chapter ${chapterNumber} and is waiting for ${partnerUsername === 'idriss' ? 'Idriss' : 'Imane'}.`,
    });
  }

  let shouldUnlockNextChapter = false;
  let nextChapterNumberToUnlock: number | null = null;

  if (becameBothDone) {
    emittedEvents.push({
      eventType: 'results_ready',
      chapterNumber,
      actorUsername,
      message: `Both Idriss and Imane completed Chapter ${chapterNumber}! Results are ready to reveal.`,
    });

    if (chapterNumber < 20) {
      shouldUnlockNextChapter = true;
      nextChapterNumberToUnlock = chapterNumber + 1;
      emittedEvents.push({
        eventType: 'next_chapter_unlocked',
        chapterNumber: chapterNumber + 1,
        actorUsername,
        message: `Chapter ${chapterNumber + 1} is now unlocked!`,
      });
    }
  }

  return {
    nextProgress,
    viewStateForActor,
    viewStateForPartner,
    shouldShowWaitingScreenForActor: viewStateForActor === 'waiting',
    shouldUnlockNextChapter,
    nextChapterNumberToUnlock,
    emittedEvents,
  };
}

/**
 * Prevents direct URL bypassing: a user can only access Chapter N if it is unlocked in progress.
 */
export function canAccessChapter(
  chapterNumber: number,
  unlockedChapterNumbers: Set<number>
): boolean {
  if (!Number.isInteger(chapterNumber) || chapterNumber < 1 || chapterNumber > 20) {
    return false;
  }
  return unlockedChapterNumbers.has(chapterNumber);
}

/**
 * Defense-in-depth answer privacy guard: strips all partner answers and partner predictions
 * unless `resultsUnlocked === true`.
 */
export function redactUnrevealedPartnerData<
  T extends { userId: number; answerJson: unknown },
  P extends { predictorId: number; predictedAnswerJson: unknown },
>(
  viewerUserId: number,
  resultsUnlocked: boolean,
  answers: T[],
  predictions: P[]
): {
  ownAnswers: T[];
  partnerAnswers: T[];
  ownPredictions: P[];
  partnerPredictions: P[];
} {
  const ownAnswers = answers.filter((a) => a.userId === viewerUserId);
  const ownPredictions = predictions.filter((p) => p.predictorId === viewerUserId);

  if (!resultsUnlocked) {
    return {
      ownAnswers,
      partnerAnswers: [],
      ownPredictions,
      partnerPredictions: [],
    };
  }

  return {
    ownAnswers,
    partnerAnswers: answers.filter((a) => a.userId !== viewerUserId),
    ownPredictions,
    partnerPredictions: predictions.filter((p) => p.predictorId !== viewerUserId),
  };
}
