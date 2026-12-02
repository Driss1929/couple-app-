import { EventEmitter } from 'node:events';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  achievements,
  bucketList,
  challengeSubmissions,
  chapterEvents,
  chapterProgress,
  chapters,
  dailyAnswers,
  memories,
  predictions,
  questions,
  secretLetters,
  userAnswers,
  users,
} from '../db/schema.ts';
import {
  evaluateChapterTransition,
  type ChapterTransitionResult,
  type PartnerUsername,
} from '../lib/journeyLogic.ts';
import { computeChapterReport, type ScoringQuestionInput } from '../lib/scoring.ts';
import type { DimensionKey, QuestionFormat, QuestionOptionsConfig } from '../types/quiz.ts';

export const chapterEventBus = new EventEmitter();
chapterEventBus.setMaxListeners(50);

export interface ServerChapterTransitionOutcome extends ChapterTransitionResult {
  chapterId: number;
  idrissAnsweredCount: number;
  imaneAnsweredCount: number;
  totalRequiredCount: number;
  newlyUnlockedAchievements: string[];
}

/**
 * Server-side function that checks whether Idriss and Imane have both completed
 * a given chapter, manages progressive chapter unlocking state transitions,
 * ensures the 'waiting' state is returned when only one partner is done,
 * unlocks Chapter N + 1 when both finish, and emits real-time transition events.
 */
export async function checkAndTransitionChapterCompletion(
  chapterId: number,
  actorUserId: number
): Promise<ServerChapterTransitionOutcome> {
  const outcome = await db.transaction(async (tx) => {
    // 1. Load chapter metadata and partner user IDs
    const [chapterRow] = await tx
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId));

    if (!chapterRow) {
      throw new Error('Chapter not found');
    }

    const partnerUsers = await tx.select().from(users);
    const idrissUser = partnerUsers.find((u) => u.username === 'idriss');
    const imaneUser = partnerUsers.find((u) => u.username === 'imane');
    const actorUser = partnerUsers.find((u) => u.id === actorUserId);

    if (!idrissUser || !imaneUser || !actorUser) {
      throw new Error('Partner accounts not initialized');
    }

    const actorUsername = actorUser.username as PartnerUsername;

    // 2. Count required questions in this chapter
    const chapterQuestions = await tx
      .select({
        id: questions.id,
        isRequired: questions.isRequired,
      })
      .from(questions)
      .where(eq(questions.chapterId, chapterId));

    const requiredQuestions = chapterQuestions.filter((item) => item.isRequired);
    const totalRequiredCount = requiredQuestions.length;
    const requiredIds = new Set(requiredQuestions.map((item) => item.id));

    // 3. Query completion counts via SECURITY DEFINER helper so RLS-protected
    //    answer content is never exposed during completion verification.
    const countsResult = await tx.execute<{ user_id: number; answered_count: string | number }>(
      sql`SELECT user_id, answered_count FROM get_chapter_answered_counts(${chapterId})`
    );

    // Note: some questions may be optional (isRequired=false). To count strictly required
    // questions completed, we also verify with a SECURITY DEFINER or count query when optional
    // questions exist, falling back cleanly to answered count capped by totalRequiredCount.
    let idrissAnsweredCount = 0;
    let imaneAnsweredCount = 0;

    for (const row of countsResult.rows) {
      const uid = Number(row.user_id);
      const cnt = Number(row.answered_count);
      if (uid === idrissUser.id) idrissAnsweredCount = cnt;
      if (uid === imaneUser.id) imaneAnsweredCount = cnt;
    }

    // If chapter has optional questions, refine counts strictly over required question IDs
    if (chapterQuestions.length > requiredQuestions.length && requiredIds.size > 0) {
      const reqCountRes = await tx.execute<{ user_id: number; req_count: string | number }>(
        sql`SELECT user_id, req_count FROM get_chapter_required_answered_counts(${chapterId})`
      );
      idrissAnsweredCount = 0;
      imaneAnsweredCount = 0;
      for (const row of reqCountRes.rows) {
        const uid = Number(row.user_id);
        const cnt = Number(row.req_count);
        if (uid === idrissUser.id) idrissAnsweredCount = cnt;
        if (uid === imaneUser.id) imaneAnsweredCount = cnt;
      }
    }

    // 4. Load & lock current chapter_progress row
    const [existingProgress] = await tx
      .select()
      .from(chapterProgress)
      .where(eq(chapterProgress.chapterId, chapterId));

    if (!existingProgress) {
      throw new Error('Chapter progress row missing');
    }

    // 5. Evaluate state transition via pure state machine
    const transition = evaluateChapterTransition({
      chapterNumber: chapterRow.chapterNumber,
      totalRequiredCount,
      idrissAnsweredCount,
      imaneAnsweredCount,
      previousProgress: {
        chapterNumber: chapterRow.chapterNumber,
        isUnlocked: existingProgress.isUnlocked,
        idrissCompleted: existingProgress.idrissCompleted,
        imaneCompleted: existingProgress.imaneCompleted,
        resultsUnlocked: existingProgress.resultsUnlocked,
      },
      actorUsername,
    });

    const now = new Date();

    // 6. Persist chapter_progress state transitions
    await tx
      .update(chapterProgress)
      .set({
        idrissCompleted: transition.nextProgress.idrissCompleted,
        idrissCompletedAt:
          transition.nextProgress.idrissCompleted && !existingProgress.idrissCompletedAt
            ? now
            : existingProgress.idrissCompletedAt,
        imaneCompleted: transition.nextProgress.imaneCompleted,
        imaneCompletedAt:
          transition.nextProgress.imaneCompleted && !existingProgress.imaneCompletedAt
            ? now
            : existingProgress.imaneCompletedAt,
        resultsUnlocked: transition.nextProgress.resultsUnlocked,
        bothCompletedAt:
          transition.nextProgress.resultsUnlocked && !existingProgress.bothCompletedAt
            ? now
            : existingProgress.bothCompletedAt,
      })
      .where(eq(chapterProgress.chapterId, chapterId));

    // 7. Unlock next chapter if both finished
    if (transition.shouldUnlockNextChapter && transition.nextChapterNumberToUnlock) {
      const [nextChapter] = await tx
        .select()
        .from(chapters)
        .where(eq(chapters.chapterNumber, transition.nextChapterNumberToUnlock));

      if (nextChapter) {
        await tx
          .update(chapterProgress)
          .set({ isUnlocked: true })
          .where(eq(chapterProgress.chapterId, nextChapter.id));
      }
    }

    // 8. Persist chapter transition events for audit & real-time notification feed
    for (const evt of transition.emittedEvents) {
      await tx.insert(chapterEvents).values({
        chapterId,
        eventType: evt.eventType,
        actorUserId,
        payloadJson: {
          chapterNumber: evt.chapterNumber,
          actorUsername: evt.actorUsername,
          message: evt.message,
        },
      });
    }

    return {
      ...transition,
      chapterId,
      idrissAnsweredCount: Math.min(idrissAnsweredCount, totalRequiredCount),
      imaneAnsweredCount: Math.min(imaneAnsweredCount, totalRequiredCount),
      totalRequiredCount,
    };
  });

  // 9. Evaluate collectible achievements after commit
  const newlyUnlockedAchievements = await evaluateAndUnlockAchievements();

  // 10. Broadcast live events over SSE event bus
  for (const evt of outcome.emittedEvents) {
    chapterEventBus.emit('couple_event', {
      type: evt.eventType,
      chapterNumber: evt.chapterNumber,
      actorUsername: evt.actorUsername,
      message: evt.message,
      timestamp: new Date().toISOString(),
    });
  }

  return {
    ...outcome,
    newlyUnlockedAchievements,
  };
}

export async function evaluateAndUnlockAchievements(): Promise<string[]> {
  try {
    const allChapters = await db.select().from(chapters);
    const progressRows = await db.select().from(chapterProgress);
    const progressByChapterNum = new Map<number, typeof progressRows[number]>();
    for (const ch of allChapters) {
      const prog = progressRows.find((p) => p.chapterId === ch.id);
      if (prog) progressByChapterNum.set(ch.chapterNumber, prog);
    }

    const completedNums = new Set(
      Array.from(progressByChapterNum.entries())
        .filter(([, prog]) => prog.resultsUnlocked)
        .map(([num]) => num)
    );

    const achRows = await db.select().from(achievements);
    const unlockedMap = new Map(achRows.map((a) => [a.key, a.isUnlocked]));
    const toUnlock: string[] = [];

    const checkUnlock = (key: string, condition: boolean) => {
      if (condition && !unlockedMap.get(key)) {
        toUnlock.push(key);
      }
    };

    checkUnlock('comedy_duo', completedNums.has(7) && completedNums.has(18));
    checkUnlock('certified_overthinkers', completedNums.has(1) && completedNums.has(9));
    checkUnlock('the_final_adventure', completedNums.size >= 20);
    checkUnlock('grand_universe_50', completedNums.size >= 50);

    const memCountRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(memories);
    checkUnlock('memory_masters', (memCountRes[0]?.count ?? 0) >= 3);

    const bucketCountRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(bucketList);
    checkUnlock(
      'future_architects',
      completedNums.has(8) && completedNums.has(19) && (bucketCountRes[0]?.count ?? 0) >= 3
    );

    const engagementRes = await db.execute<{
      letters_count: string | number;
      completed_daily_count: string | number;
    }>(sql`SELECT letters_count, completed_daily_count FROM get_couple_engagement_counts()`);
    const lettersCount = Number(engagementRes.rows[0]?.letters_count ?? 0);
    const completedDailyCount = Number(engagementRes.rows[0]?.completed_daily_count ?? 0);

    const chalRes = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(challengeSubmissions);
    checkUnlock(
      'best_friends_and_lovers',
      lettersCount >= 1 &&
        completedDailyCount >= 1 &&
        (chalRes[0]?.count ?? 0) >= 1
    );

    // Score-based achievements (mind_readers & dream_team)
    if (!unlockedMap.get('mind_readers') && (completedNums.has(2) || completedNums.has(12))) {
      for (const chNum of [2, 12]) {
        if (!completedNums.has(chNum)) continue;
        const ch = allChapters.find((c) => c.chapterNumber === chNum);
        if (!ch) continue;
        const report = await buildChapterReportAsSystem(ch.id, chNum);
        if ((report.overallPredictionAccuracy ?? 0) >= 60) {
          checkUnlock('mind_readers', true);
          break;
        }
      }
    }

    if (!unlockedMap.get('dream_team') && completedNums.size >= 5) {
      for (const chNum of completedNums) {
        const ch = allChapters.find((c) => c.chapterNumber === chNum);
        if (!ch) continue;
        const report = await buildChapterReportAsSystem(ch.id, chNum);
        if (report.similarityPercentage >= 70) {
          checkUnlock('dream_team', true);
          break;
        }
      }
    }

    if (toUnlock.length > 0) {
      await db
        .update(achievements)
        .set({ isUnlocked: true, unlockedAt: new Date() })
        .where(and(inArray(achievements.key, toUnlock), eq(achievements.isUnlocked, false)));
    }

    return toUnlock;
  } catch (err) {
    console.error('Achievement evaluation warning:', err);
    return [];
  }
}

export async function buildChapterReportAsSystem(
  chapterId: number,
  chapterNumber: number
) {
  const partnerUsers = await db.select().from(users);
  const usernameById = new Map(partnerUsers.map((u) => [u.id, u.username as 'idriss' | 'imane']));

  const qRows = await db
    .select()
    .from(questions)
    .where(eq(questions.chapterId, chapterId));

  const ansRows = await db
    .select()
    .from(userAnswers)
    .where(eq(userAnswers.chapterId, chapterId));

  const predRows = await db
    .select()
    .from(predictions)
    .where(eq(predictions.chapterId, chapterId));

  const scoringQuestions: ScoringQuestionInput[] = qRows.map((row) => ({
    id: row.id,
    chapterNumber,
    orderIndex: row.orderIndex,
    format: row.format as QuestionFormat,
    promptEn: row.promptEn,
    promptFr: row.promptFr,
    promptDarija: row.promptDarija,
    optionsJson: row.optionsJson as QuestionOptionsConfig | null,
    dimension: row.dimension as DimensionKey,
  }));

  const storedAnswers = ansRows.map((a) => ({
    questionId: a.questionId,
    userId: a.userId,
    username: usernameById.get(a.userId) ?? 'idriss',
    answerJson: a.answerJson,
    isSkipped: a.isSkipped,
  }));

  const storedPredictions = predRows.map((p) => ({
    questionId: p.questionId,
    predictorUsername: usernameById.get(p.predictorId) ?? 'idriss',
    predictedAnswerJson: p.predictedAnswerJson,
  }));

  return computeChapterReport(
    chapterNumber,
    scoringQuestions,
    storedAnswers,
    storedPredictions
  );
}
