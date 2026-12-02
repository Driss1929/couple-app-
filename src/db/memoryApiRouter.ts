import express from 'express';
import { memoryStore, type MemUser } from './memoryStore.ts';
import {
  canAccessChapter,
  evaluateChapterTransition,
  redactUnrevealedPartnerData,
  TOTAL_CHAPTERS,
  type PartnerUsername,
} from '../lib/journeyLogic.ts';
import {
  computeFinalRelationshipReport,
  type ScoringQuestionInput,
} from '../lib/scoring.ts';
import { DATE_IDEAS_POOL } from '../data/extras.ts';
import { chapterEventBus } from '../services/chapterTransitionService.ts';
import { createI2ApiRouter } from './i2ApiRouter.ts';
import type { AnswerPayload } from '../types/quiz.ts';

const VIEWER_COOKIE_NAME = 'idriss_imane_viewer';

function resolveMemoryViewer(req: express.Request): MemUser {
  const headerViewer = String(req.headers['x-viewer-username'] ?? '')
    .trim()
    .toLowerCase();
  if (headerViewer === 'idriss' || headerViewer === 'imane') {
    return memoryStore.getUserByUsername(headerViewer)!;
  }

  const cookieViewer = String(req.cookies?.[VIEWER_COOKIE_NAME] ?? '')
    .trim()
    .toLowerCase();
  if (cookieViewer === 'idriss' || cookieViewer === 'imane') {
    return memoryStore.getUserByUsername(cookieViewer)!;
  }

  return memoryStore.getUserByUsername('idriss')!;
}

function setViewerCookie(req: express.Request, res: express.Response, username: PartnerUsername) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    String(req.headers.origin || '').startsWith('https://');

  if (isHttps) {
    res.cookie(VIEWER_COOKIE_NAME, username, {
      httpOnly: false,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  } else {
    res.cookie(VIEWER_COOKIE_NAME, username, {
      httpOnly: false,
      secure: false,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
}

function checkMemoryChapterCompletion(chapterId: number, actorUserId: number) {
  const chapterRow = memoryStore.chapters.find((c) => c.id === chapterId);
  if (!chapterRow) throw new Error('Chapter not found');

  const idrissUser = memoryStore.getUserByUsername('idriss')!;
  const imaneUser = memoryStore.getUserByUsername('imane')!;
  const actorUser = memoryStore.users.find((u) => u.id === actorUserId);
  if (!actorUser) throw new Error('Partner account not initialized');

  const chapterQuestions = memoryStore.questions.filter((q) => q.chapterId === chapterId);
  const requiredQuestions = chapterQuestions.filter((q) => q.isRequired);
  const totalRequiredCount = requiredQuestions.length;
  const requiredIds = new Set(requiredQuestions.map((q) => q.id));

  const idrissAnsweredCount = memoryStore.userAnswers.filter(
    (a) =>
      a.chapterId === chapterId &&
      a.userId === idrissUser.id &&
      (requiredIds.size === 0 || requiredIds.has(a.questionId))
  ).length;

  const imaneAnsweredCount = memoryStore.userAnswers.filter(
    (a) =>
      a.chapterId === chapterId &&
      a.userId === imaneUser.id &&
      (requiredIds.size === 0 || requiredIds.has(a.questionId))
  ).length;

  const existingProgress = memoryStore.chapterProgress.find((p) => p.chapterId === chapterId);
  if (!existingProgress) throw new Error('Chapter progress row missing');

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
    actorUsername: actorUser.username,
  });

  const nowIso = new Date().toISOString();
  existingProgress.idrissCompleted = transition.nextProgress.idrissCompleted;
  if (transition.nextProgress.idrissCompleted && !existingProgress.idrissCompletedAt) {
    existingProgress.idrissCompletedAt = nowIso;
  }
  existingProgress.imaneCompleted = transition.nextProgress.imaneCompleted;
  if (transition.nextProgress.imaneCompleted && !existingProgress.imaneCompletedAt) {
    existingProgress.imaneCompletedAt = nowIso;
  }
  existingProgress.resultsUnlocked = transition.nextProgress.resultsUnlocked;
  if (transition.nextProgress.resultsUnlocked && !existingProgress.bothCompletedAt) {
    existingProgress.bothCompletedAt = nowIso;
  }

  if (transition.shouldUnlockNextChapter && transition.nextChapterNumberToUnlock) {
    const nextChapter = memoryStore.chapters.find(
      (c) => c.chapterNumber === transition.nextChapterNumberToUnlock
    );
    if (nextChapter) {
      const nextProg = memoryStore.chapterProgress.find((p) => p.chapterId === nextChapter.id);
      if (nextProg) nextProg.isUnlocked = true;
    }
  }

  for (const evt of transition.emittedEvents) {
    memoryStore.chapterEvents.push({
      id: memoryStore.getNextId(),
      chapterId,
      eventType: evt.eventType,
      actorUserId,
      payloadJson: {
        chapterNumber: evt.chapterNumber,
        actorUsername: evt.actorUsername,
        message: evt.message,
      },
      createdAt: nowIso,
    });

    chapterEventBus.emit('couple_event', {
      type: evt.eventType,
      chapterNumber: evt.chapterNumber,
      actorUsername: evt.actorUsername,
      message: evt.message,
      timestamp: nowIso,
    });
  }

  const newlyUnlockedAchievements = memoryStore.evaluateAndUnlockAchievements();

  return {
    ...transition,
    chapterId,
    idrissAnsweredCount: Math.min(idrissAnsweredCount, totalRequiredCount),
    imaneAnsweredCount: Math.min(imaneAnsweredCount, totalRequiredCount),
    totalRequiredCount,
    newlyUnlockedAchievements,
  };
}

export function createMemoryApiRouter(): express.Router {
  const router = express.Router();
  router.use('/i2', createI2ApiRouter());

  // ==================== PASSWORDLESS SESSION & PROFILE SWITCHING ====================

  router.get('/auth/session', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    res.json({ authenticated: true, user: viewer });
  });

  router.get('/auth/me', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    res.json({ user: viewer });
  });

  router.post('/auth/switch', (req, res) => {
    const rawUsername = String(req.body?.username ?? '').trim().toLowerCase();
    if (rawUsername !== 'idriss' && rawUsername !== 'imane') {
      res.status(400).json({ error: 'Invalid partner profile.' });
      return;
    }
    const targetUser = memoryStore.getUserByUsername(rawUsername)!;
    setViewerCookie(req, res, rawUsername);
    res.json({ user: targetUser });
  });

  router.post('/auth/login', (req, res) => {
    const rawUsername = String(req.body?.username ?? 'idriss').trim().toLowerCase();
    const target = rawUsername === 'imane' ? 'imane' : 'idriss';
    const user = memoryStore.getUserByUsername(target)!;
    setViewerCookie(req, res, target);
    res.json({ user });
  });

  router.post('/auth/logout', (_req, res) => {
    res.clearCookie(VIEWER_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  });

  router.post('/auth/change-password', (_req, res) => {
    res.json({ ok: true });
  });

  router.patch('/profile', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    if (typeof req.body?.displayName === 'string' && req.body.displayName.trim()) {
      viewer.displayName = req.body.displayName.trim().slice(0, 40);
    }
    if (typeof req.body?.bio === 'string') {
      viewer.bio = req.body.bio.trim().slice(0, 240);
    }
    if (['en', 'fr', 'ar', 'darija'].includes(req.body?.preferredLang)) {
      viewer.preferredLang = req.body.preferredLang;
    }
    if (['light', 'dark'].includes(req.body?.theme)) {
      viewer.theme = req.body.theme;
    }
    if (typeof req.body?.avatarUrl === 'string' && req.body.avatarUrl.trim()) {
      const candidate = req.body.avatarUrl.trim();
      if (
        candidate.startsWith('/src/assets/images/') ||
        candidate.startsWith('data:image/jpeg;base64,') ||
        candidate.startsWith('data:image/png;base64,') ||
        candidate.startsWith('data:image/webp;base64,')
      ) {
        viewer.avatarUrl = candidate;
      }
    }
    res.json({ user: viewer });
  });

  router.put('/couple-photo', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const candidate = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (candidate.length > 5_000_000) {
      res
        .status(400)
        .json({ error: 'Image is too large even after resizing. Please choose another photo.' });
      return;
    }

    if (candidate !== '') {
      const isValidDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
        candidate
      );
      const isValidLocalAsset = candidate.startsWith('/src/assets/images/');
      if (!isValidDataImg && !isValidLocalAsset) {
        res
          .status(400)
          .json({ error: 'Invalid image format. Please select a JPG, PNG, or WebP photo.' });
        return;
      }
    }

    memoryStore.coupleSettings.set('couple_photo_url', candidate);
    chapterEventBus.emit('couple_event', {
      type: 'couple_photo_updated',
      actorUsername: viewer.username,
      timestamp: new Date().toISOString(),
    });
    res.json({ couplePhotoUrl: candidate });
  });

  // ==================== REAL-TIME SSE STREAM ====================

  router.get('/events/stream', (_req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const onEvent = (payload: unknown) => {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    chapterEventBus.on('couple_event', onEvent);
    const keepAlive = setInterval(() => {
      res.write(': heartbeat\n\n');
    }, 25000);

    res.on('close', () => {
      clearInterval(keepAlive);
      chapterEventBus.off('couple_event', onEvent);
    });
  });

  // ==================== DASHBOARD & CHAPTER JOURNEY ====================

  router.get('/dashboard', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const partnerRow = memoryStore.users.find((u) => u.id !== viewer.id) ?? null;

    const progressByChapterId = new Map(
      memoryStore.chapterProgress.map((p) => [p.chapterId, p])
    );

    const myAnswers = memoryStore.userAnswers.filter((a) => a.userId === viewer.id);
    const myAnsweredByChapter = new Map<number, number>();
    for (const ans of myAnswers) {
      myAnsweredByChapter.set(
        ans.chapterId,
        (myAnsweredByChapter.get(ans.chapterId) ?? 0) + 1
      );
    }

    const totalQuestionsByChapter = new Map<number, number>();
    const requiredQuestionsByChapter = new Map<number, number>();
    for (const item of memoryStore.questions) {
      totalQuestionsByChapter.set(
        item.chapterId,
        (totalQuestionsByChapter.get(item.chapterId) ?? 0) + 1
      );
      if (item.isRequired) {
        requiredQuestionsByChapter.set(
          item.chapterId,
          (requiredQuestionsByChapter.get(item.chapterId) ?? 0) + 1
        );
      }
    }

    const unlockedChapters = [];
    let hiddenLockedCount = 0;
    let completedChaptersCount = 0;

    for (const ch of memoryStore.chapters) {
      const prog = progressByChapterId.get(ch.id);
      const isUnlocked = Boolean(prog?.isUnlocked);

      if (!isUnlocked) {
        hiddenLockedCount++;
        continue;
      }

      if (prog?.resultsUnlocked) {
        completedChaptersCount++;
      }

      const myCount = myAnsweredByChapter.get(ch.id) ?? 0;
      const totalCount = totalQuestionsByChapter.get(ch.id) ?? 26;
      const requiredCount = requiredQuestionsByChapter.get(ch.id) ?? totalCount;
      const myPercentage =
        totalCount > 0 ? Math.min(100, Math.round((myCount / totalCount) * 100)) : 0;

      const myDone =
        viewer.username === 'idriss'
          ? Boolean(prog?.idrissCompleted)
          : Boolean(prog?.imaneCompleted);
      const partnerDone =
        viewer.username === 'idriss'
          ? Boolean(prog?.imaneCompleted)
          : Boolean(prog?.idrissCompleted);

      const state = prog?.resultsUnlocked
        ? 'ready_for_results'
        : myDone
          ? 'waiting'
          : 'in_progress';

      const myCelebrated =
        viewer.username === 'idriss'
          ? Boolean(prog?.idrissCelebrated)
          : Boolean(prog?.imaneCelebrated);

      unlockedChapters.push({
        id: ch.id,
        chapterNumber: ch.chapterNumber,
        slug: ch.slug,
        titleEn: ch.titleEn,
        titleFr: ch.titleFr,
        titleDarija: ch.titleDarija,
        subtitleEn: ch.subtitleEn,
        subtitleFr: ch.subtitleFr,
        subtitleDarija: ch.subtitleDarija,
        descriptionEn: ch.descriptionEn,
        descriptionFr: ch.descriptionFr,
        descriptionDarija: ch.descriptionDarija,
        themeAccent: ch.themeAccent,
        iconName: ch.iconName,
        totalQuestions: totalCount,
        requiredQuestions: requiredCount,
        myAnsweredCount: myCount,
        myCompletionPercentage: myPercentage,
        myDone,
        partnerDone,
        resultsUnlocked: Boolean(prog?.resultsUnlocked),
        state,
        needsCelebration: Boolean(prog?.resultsUnlocked && !myCelebrated),
      });
    }

    const totalQuestionsInJourney = memoryStore.questions.length;
    const totalChapters = memoryStore.chapters.length || TOTAL_CHAPTERS;
    const overallJourneyPercentage = Math.round((completedChaptersCount / totalChapters) * 100);
    const recentEvents = [...memoryStore.chapterEvents]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 8);

    res.json({
      viewer,
      partner: partnerRow
        ? {
            username: partnerRow.username,
            displayName: partnerRow.displayName,
            avatarUrl: partnerRow.avatarUrl,
            bio: partnerRow.bio,
          }
        : null,
      couplePhotoUrl: memoryStore.coupleSettings.get('couple_photo_url') ?? '',
      unlockedChapters,
      hiddenLockedCount,
      totalChapters,
      completedChaptersCount,
      finalReportUnlocked: completedChaptersCount >= totalChapters,
      overallJourneyPercentage,
      stats: {
        totalQuestionsAnswered: memoryStore.userAnswers.length,
        totalQuestionsAvailable: totalQuestionsInJourney,
        myAnswersCount: myAnswers.length,
        memoriesCount: memoryStore.memories.length,
        completedChallengesCount: memoryStore.challengeSubmissions.length,
        bucketListTotal: memoryStore.bucketList.length,
        bucketListCompleted: memoryStore.bucketList.filter((b) => b.isCompleted).length,
      },
      achievements: memoryStore.achievements,
      recentEvents: recentEvents.map((e) => ({
        id: e.id,
        eventType: e.eventType,
        payload: e.payloadJson,
        createdAt: e.createdAt,
      })),
    });
  });

  // ==================== SINGLE CHAPTER QUIZ & ANSWER SUBMISSION ====================

  router.get('/chapters/:chapterNumber', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const chapterNumber = Number(req.params.chapterNumber);

    const unlockedSet = new Set<number>();
    for (const ch of memoryStore.chapters) {
      const p = memoryStore.chapterProgress.find((row) => row.chapterId === ch.id);
      if (p?.isUnlocked) unlockedSet.add(ch.chapterNumber);
    }

    if (!canAccessChapter(chapterNumber, unlockedSet)) {
      res.status(403).json({
        error: 'This chapter is still locked! Complete earlier chapters together first.',
        code: 'CHAPTER_LOCKED',
      });
      return;
    }

    const chapter = memoryStore.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    const prog = memoryStore.chapterProgress.find((p) => p.chapterId === chapter.id)!;
    const chapterQuestions = memoryStore.questions
      .filter((q) => q.chapterId === chapter.id)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    const rawAnswers = memoryStore.userAnswers.filter((a) => a.chapterId === chapter.id);
    const rawPredictions = memoryStore.predictions.filter((p) => p.chapterId === chapter.id);

    const redacted = redactUnrevealedPartnerData(
      viewer.id,
      prog.resultsUnlocked,
      rawAnswers,
      rawPredictions
    );

    const myDone = viewer.username === 'idriss' ? prog.idrissCompleted : prog.imaneCompleted;
    const partnerDone =
      viewer.username === 'idriss' ? prog.imaneCompleted : prog.idrissCompleted;
    const state = prog.resultsUnlocked
      ? 'ready_for_results'
      : myDone
        ? 'waiting'
        : 'in_progress';

    res.json({
      chapter,
      progress: {
        isUnlocked: prog.isUnlocked,
        myDone,
        partnerDone,
        resultsUnlocked: prog.resultsUnlocked,
        state,
        myCelebrated:
          viewer.username === 'idriss' ? prog.idrissCelebrated : prog.imaneCelebrated,
      },
      questions: chapterQuestions,
      myAnswers: redacted.ownAnswers,
      myPredictions: redacted.ownPredictions,
    });
  });

  router.put('/chapters/:chapterNumber/answers', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const chapterNumber = Number(req.params.chapterNumber);
    const questionId = Number(req.body?.questionId);
    const isSkipped = Boolean(req.body?.isSkipped);
    const answerJson = (req.body?.answerJson ?? {}) as AnswerPayload;
    const predictedAnswerJson = req.body?.predictedAnswerJson as AnswerPayload | undefined;

    if (!Number.isInteger(questionId) || questionId <= 0) {
      res.status(400).json({ error: 'Valid questionId is required.' });
      return;
    }

    const chapter = memoryStore.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found.' });
      return;
    }

    const prog = memoryStore.chapterProgress.find((p) => p.chapterId === chapter.id);
    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked.', code: 'CHAPTER_LOCKED' });
      return;
    }

    const questionRow = memoryStore.questions.find(
      (q) => q.id === questionId && q.chapterId === chapter.id
    );
    if (!questionRow) {
      res.status(404).json({ error: 'Question not found in this chapter.' });
      return;
    }

    if (isSkipped && !questionRow.allowSkip) {
      res.status(400).json({ error: 'This question cannot be skipped.' });
      return;
    }

    if (!isSkipped) {
      const hasVal =
        answerJson.value !== undefined &&
        answerJson.value !== '' &&
        (!Array.isArray(answerJson.value) || answerJson.value.length > 0);
      const hasText = typeof answerJson.text === 'string' && answerJson.text.trim().length > 0;
      if (!hasVal && !hasText) {
        res.status(400).json({ error: 'Please provide an answer or choose skip.' });
        return;
      }
    }

    const partner = memoryStore.users.find((u) => u.id !== viewer.id)!;
    const nowIso = new Date().toISOString();

    const existingAns = memoryStore.userAnswers.find(
      (a) => a.userId === viewer.id && a.questionId === questionId
    );
    const storedPayload = isSkipped ? { value: '__skipped__' } : answerJson;
    if (existingAns) {
      existingAns.answerJson = storedPayload;
      existingAns.isSkipped = isSkipped;
      existingAns.updatedAt = nowIso;
    } else {
      memoryStore.userAnswers.push({
        id: memoryStore.getNextId(),
        userId: viewer.id,
        questionId,
        chapterId: chapter.id,
        answerJson: storedPayload,
        isSkipped,
        answeredAt: nowIso,
        updatedAt: nowIso,
      });
    }

    if (
      !isSkipped &&
      predictedAnswerJson &&
      (predictedAnswerJson.value || predictedAnswerJson.text)
    ) {
      const existingPred = memoryStore.predictions.find(
        (p) => p.predictorId === viewer.id && p.questionId === questionId
      );
      if (existingPred) {
        existingPred.predictedAnswerJson = predictedAnswerJson;
        existingPred.updatedAt = nowIso;
      } else {
        memoryStore.predictions.push({
          id: memoryStore.getNextId(),
          predictorId: viewer.id,
          targetUserId: partner.id,
          questionId,
          chapterId: chapter.id,
          predictedAnswerJson,
          createdAt: nowIso,
          updatedAt: nowIso,
        });
      }
    }

    const transition = checkMemoryChapterCompletion(chapter.id, viewer.id);
    res.json({ saved: true, transition });
  });

  router.post('/chapters/:chapterNumber/complete', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const chapterNumber = Number(req.params.chapterNumber);
    const chapter = memoryStore.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    const prog = memoryStore.chapterProgress.find((p) => p.chapterId === chapter.id);
    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked' });
      return;
    }
    const transition = checkMemoryChapterCompletion(chapter.id, viewer.id);
    res.json({ transition });
  });

  router.post('/chapters/:chapterNumber/celebrate', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const chapterNumber = Number(req.params.chapterNumber);
    const chapter = memoryStore.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    const prog = memoryStore.chapterProgress.find((p) => p.chapterId === chapter.id);
    if (prog) {
      if (viewer.username === 'idriss') prog.idrissCelebrated = true;
      else prog.imaneCelebrated = true;
    }
    res.json({ ok: true });
  });

  // ==================== COMPARISON REPORT ====================

  router.get('/chapters/:chapterNumber/report', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const chapterNumber = Number(req.params.chapterNumber);
    const chapter = memoryStore.chapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    const prog = memoryStore.chapterProgress.find((p) => p.chapterId === chapter.id);
    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked', code: 'CHAPTER_LOCKED' });
      return;
    }
    if (!prog.resultsUnlocked) {
      res.status(403).json({
        error: 'Answers stay hidden until both Idriss and Imane complete this chapter.',
        code: 'WAITING_FOR_PARTNER',
        idrissCompleted: prog.idrissCompleted,
        imaneCompleted: prog.imaneCompleted,
      });
      return;
    }

    const report = memoryStore.buildChapterReport(chapter.id, chapter.chapterNumber);
    res.json({
      chapter,
      progress: prog,
      myCelebrated:
        viewer.username === 'idriss' ? prog.idrissCelebrated : prog.imaneCelebrated,
      report,
    });
  });

  router.get('/final-report', (_req, res) => {
    const unlockedResultsCount = memoryStore.chapterProgress.filter(
      (p) => p.resultsUnlocked
    ).length;

    const totalChapters = memoryStore.chapters.length || TOTAL_CHAPTERS;
    if (unlockedResultsCount < totalChapters) {
      res.status(403).json({
        error: `Complete all ${totalChapters} chapters together to unlock the Grand Relationship Report (${unlockedResultsCount}/${totalChapters} completed).`,
        code: 'FINAL_REPORT_LOCKED',
        completedChaptersCount: unlockedResultsCount,
      });
      return;
    }

    const usernameById = new Map(memoryStore.users.map((u) => [u.id, u.username]));
    const scoringQuestions: ScoringQuestionInput[] = memoryStore.questions.map((row) => ({
      id: row.id,
      chapterNumber: row.chapterNumber,
      orderIndex: row.orderIndex,
      format: row.format,
      promptEn: row.promptEn,
      promptFr: row.promptFr,
      promptDarija: row.promptDarija,
      optionsJson: row.optionsJson,
      dimension: row.dimension,
    }));

    const storedAnswers = memoryStore.userAnswers.map((a) => ({
      questionId: a.questionId,
      userId: a.userId,
      username: usernameById.get(a.userId) ?? 'idriss',
      answerJson: a.answerJson,
      isSkipped: a.isSkipped,
    }));

    const storedPredictions = memoryStore.predictions.map((p) => ({
      questionId: p.questionId,
      predictorUsername: usernameById.get(p.predictorId) ?? 'idriss',
      predictedAnswerJson: p.predictedAnswerJson,
    }));

    const report = computeFinalRelationshipReport(
      scoringQuestions,
      storedAnswers,
      storedPredictions
    );

    res.json({
      report,
      dateIdeas: DATE_IDEAS_POOL.slice(0, 4),
    });
  });

  // ==================== DAILY COUPLE QUESTION ====================

  router.get('/daily', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const todayQ = memoryStore.getOrCreateTodayDailyQuestion();
    const partner = memoryStore.users.find((u) => u.id !== viewer.id);

    const answersForToday = memoryStore.dailyAnswers.filter(
      (a) => a.dailyQuestionId === todayQ.id
    );
    const myAns = answersForToday.find((a) => a.userId === viewer.id) ?? null;
    const partnerAns = partner
      ? answersForToday.find((a) => a.userId === partner.id) ?? null
      : null;

    const partnerHasAnswered = Boolean(partnerAns);
    const bothAnswered = Boolean(myAns) && partnerHasAnswered;

    res.json({
      question: todayQ,
      myAnswer: myAns,
      partnerAnswer: bothAnswered ? partnerAns : null,
      partnerHasAnswered,
      bothAnswered,
    });
  });

  router.post('/daily', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const answerText = String(req.body?.answerText ?? '').trim();
    const dailyQuestionId = Number(req.body?.dailyQuestionId);

    if (!answerText || !Number.isInteger(dailyQuestionId)) {
      res.status(400).json({ error: 'Please write your answer first.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const existing = memoryStore.dailyAnswers.find(
      (a) => a.dailyQuestionId === dailyQuestionId && a.userId === viewer.id
    );
    if (existing) {
      existing.answerText = answerText.slice(0, 1000);
      existing.answeredAt = nowIso;
    } else {
      memoryStore.dailyAnswers.push({
        id: memoryStore.getNextId(),
        dailyQuestionId,
        userId: viewer.id,
        answerText: answerText.slice(0, 1000),
        answeredAt: nowIso,
      });
    }

    memoryStore.evaluateAndUnlockAchievements();
    chapterEventBus.emit('couple_event', {
      type: 'daily_answered',
      actorUsername: viewer.username,
      timestamp: nowIso,
    });
    res.json({ ok: true });
  });

  // ==================== SECRET LETTERS ====================

  router.get('/letters', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const todayStr = new Date().toISOString().slice(0, 10);

    const sent = memoryStore.secretLetters
      .filter((l) => l.senderId === viewer.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const incoming = memoryStore.secretLetters
      .filter((l) => l.recipientId === viewer.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const received = incoming
      .filter((l) => !l.unlockDate || l.unlockDate <= todayStr)
      .map((l) => ({ ...l, isSealed: false }));

    const sealedIncoming = incoming
      .filter((l) => Boolean(l.unlockDate && l.unlockDate > todayStr))
      .map((l) => ({
        id: l.id,
        senderId: l.senderId,
        unlockDate: l.unlockDate!,
        createdAt: l.createdAt,
        isSealed: true as const,
      }));

    res.json({ sent, received, sealedIncoming });
  });

  router.post('/letters', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    const body = String(req.body?.body ?? '').trim().slice(0, 4000);
    const unlockDate = req.body?.unlockDate ? String(req.body.unlockDate).trim() : null;

    if (!title || !body) {
      res.status(400).json({ error: 'Letter title and message are required.' });
      return;
    }
    if (unlockDate && !/^\d{4}-\d{2}-\d{2}$/.test(unlockDate)) {
      res.status(400).json({ error: 'Invalid unlock date format.' });
      return;
    }

    const partner = memoryStore.users.find((u) => u.id !== viewer.id)!;
    const created = {
      id: memoryStore.getNextId(),
      senderId: viewer.id,
      recipientId: partner.id,
      title,
      body,
      unlockDate: unlockDate || null,
      isRead: false,
      readAt: null,
      createdAt: new Date().toISOString(),
    };
    memoryStore.secretLetters.push(created);
    memoryStore.evaluateAndUnlockAchievements();
    res.status(201).json({ letter: created });
  });

  router.post('/letters/:id/read', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const letterId = Number(req.params.id);
    const letter = memoryStore.secretLetters.find(
      (l) => l.id === letterId && l.recipientId === viewer.id
    );
    if (letter) {
      letter.isRead = true;
      letter.readAt = new Date().toISOString();
    }
    res.json({ ok: true });
  });

  // ==================== MEMORY WALL ====================

  router.get('/memories', (_req, res) => {
    const nameById = new Map(memoryStore.users.map((u) => [u.id, u.displayName]));
    const rows = [...memoryStore.memories].sort((a, b) =>
      b.memoryDate.localeCompare(a.memoryDate) || b.createdAt.localeCompare(a.createdAt)
    );
    res.json({
      memories: rows.map((m) => ({
        ...m,
        authorName: nameById.get(m.authorId) ?? 'Partner',
      })),
    });
  });

  router.post('/memories', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    const story = String(req.body?.story ?? '').trim().slice(0, 3000);
    const memoryDate = String(
      req.body?.memoryDate ?? new Date().toISOString().slice(0, 10)
    ).trim();
    const location = String(req.body?.location ?? '').trim().slice(0, 100);
    const mood = String(req.body?.mood ?? 'romantic').trim().slice(0, 30);
    let imageUrl = String(req.body?.imageUrl ?? '').trim();

    if (!title || !story) {
      res.status(400).json({ error: 'Memory title and story are required.' });
      return;
    }

    if (imageUrl) {
      const isValidDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
        imageUrl
      );
      const isValidLocalAsset = imageUrl.startsWith('/src/assets/images/');
      if (!isValidDataImg && !isValidLocalAsset) {
        imageUrl = '';
      }
    }

    const created = {
      id: memoryStore.getNextId(),
      authorId: viewer.id,
      title,
      story,
      memoryDate,
      location,
      imageUrl,
      mood,
      createdAt: new Date().toISOString(),
    };
    memoryStore.memories.push(created);
    memoryStore.evaluateAndUnlockAchievements();
    res.status(201).json({
      memory: {
        ...created,
        authorName: viewer.displayName,
      },
    });
  });

  router.delete('/memories/:id', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const memoryId = Number(req.params.id);
    memoryStore.memories = memoryStore.memories.filter(
      (m) => !(m.id === memoryId && m.authorId === viewer.id)
    );
    res.json({ ok: true });
  });

  // ==================== COUPLE BUCKET LIST ====================

  router.get('/bucket-list', (_req, res) => {
    const nameById = new Map(memoryStore.users.map((u) => [u.id, u.displayName]));
    const rows = [...memoryStore.bucketList].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    res.json({
      items: rows.map((item) => ({
        ...item,
        creatorName: nameById.get(item.creatorId) ?? 'Partner',
      })),
    });
  });

  router.post('/bucket-list', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    const description = String(req.body?.description ?? '').trim().slice(0, 500);
    const category = String(req.body?.category ?? 'travel').trim().slice(0, 40);
    const targetDate = String(req.body?.targetDate ?? '').trim().slice(0, 40);

    if (!title) {
      res.status(400).json({ error: 'Goal title is required.' });
      return;
    }

    const created = {
      id: memoryStore.getNextId(),
      creatorId: viewer.id,
      title,
      description,
      category,
      targetDate,
      isCompleted: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };
    memoryStore.bucketList.push(created);
    memoryStore.evaluateAndUnlockAchievements();
    res.status(201).json({
      item: {
        ...created,
        creatorName: viewer.displayName,
      },
    });
  });

  router.patch('/bucket-list/:id', (req, res) => {
    const id = Number(req.params.id);
    const isCompleted = Boolean(req.body?.isCompleted);
    const item = memoryStore.bucketList.find((b) => b.id === id);
    if (item) {
      item.isCompleted = isCompleted;
      item.completedAt = isCompleted ? new Date().toISOString() : null;
    }
    res.json({ item });
  });

  router.delete('/bucket-list/:id', (req, res) => {
    const id = Number(req.params.id);
    memoryStore.bucketList = memoryStore.bucketList.filter((b) => b.id !== id);
    res.json({ ok: true });
  });

  // ==================== SURPRISE CHALLENGES & DATE IDEAS ====================

  router.get('/challenges', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const usernameById = new Map(memoryStore.users.map((u) => [u.id, u.username]));

    const items = memoryStore.surpriseChallenges.map((ch) => {
      const subs = memoryStore.challengeSubmissions.filter((s) => s.challengeId === ch.id);
      const mySub = subs.find((s) => s.userId === viewer.id) ?? null;
      const partnerSub = subs.find((s) => s.userId !== viewer.id) ?? null;
      const bothCompleted = Boolean(mySub && partnerSub);

      return {
        ...ch,
        mySubmission: mySub,
        partnerHasSubmitted: Boolean(partnerSub),
        partnerSubmission:
          bothCompleted && partnerSub
            ? {
                ...partnerSub,
                username: usernameById.get(partnerSub.userId),
              }
            : null,
        bothCompleted,
      };
    });

    res.json({ challenges: items });
  });

  router.post('/challenges/:id', (req, res) => {
    const viewer = resolveMemoryViewer(req);
    const challengeId = Number(req.params.id);
    const responseText = String(req.body?.responseText ?? '').trim().slice(0, 1500);
    const extraNote = String(req.body?.extraNote ?? '').trim().slice(0, 200);

    if (!Number.isInteger(challengeId) || !responseText) {
      res.status(400).json({ error: 'Please write your challenge response.' });
      return;
    }

    const nowIso = new Date().toISOString();
    const existing = memoryStore.challengeSubmissions.find(
      (s) => s.challengeId === challengeId && s.userId === viewer.id
    );
    if (existing) {
      existing.responseText = responseText;
      existing.extraNote = extraNote;
      existing.completedAt = nowIso;
    } else {
      memoryStore.challengeSubmissions.push({
        id: memoryStore.getNextId(),
        challengeId,
        userId: viewer.id,
        responseText,
        extraNote,
        completedAt: nowIso,
      });
    }

    memoryStore.evaluateAndUnlockAchievements();
    res.json({ ok: true });
  });

  router.get('/date-ideas', (req, res) => {
    const vibe = String(req.query.vibe ?? 'all');
    const filtered =
      vibe === 'all'
        ? DATE_IDEAS_POOL
        : DATE_IDEAS_POOL.filter((d) => d.vibe === vibe);
    res.json({ ideas: filtered });
  });

  return router;
}
