import express from 'express';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { and, desc, eq, sql } from 'drizzle-orm';
import { db, isDatabaseConfigured, withUserRls } from './src/db/index.ts';
import { createMemoryApiRouter } from './src/db/memoryApiRouter.ts';
import { createI2ApiRouter } from './src/db/i2ApiRouter.ts';
import {
  achievements,
  bucketList,
  challengeSubmissions,
  chapterEvents,
  chapterProgress,
  chapters,
  coupleSettings,
  dailyAnswers,
  dailyQuestions,
  memories,
  predictions,
  questions,
  secretLetters,
  sessions,
  surpriseChallenges,
  userAnswers,
  users,
} from './src/db/schema.ts';
import { ensureDatabaseSeeded } from './src/db/seed.ts';
import {
  generateSessionToken,
  hashPassword,
  hashSessionToken,
  verifyPassword,
} from './src/lib/crypto.ts';
import {
  canAccessChapter,
  redactUnrevealedPartnerData,
  TOTAL_CHAPTERS,
  type PartnerUsername,
} from './src/lib/journeyLogic.ts';
import {
  computeFinalRelationshipReport,
  type ScoringQuestionInput,
} from './src/lib/scoring.ts';
import {
  requireAuth,
  resolveSessionUser,
  SESSION_COOKIE_NAME,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  buildChapterReportAsSystem,
  chapterEventBus,
  checkAndTransitionChapterCompletion,
  evaluateAndUnlockAchievements,
} from './src/services/chapterTransitionService.ts';
import { DAILY_QUESTIONS_POOL, DATE_IDEAS_POOL } from './src/data/extras.ts';
import type { AnswerPayload, DimensionKey, QuestionFormat, QuestionOptionsConfig } from './src/types/quiz.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(cookieParser());
app.use((req, _res, next) => {
  if (req.body !== undefined && !(req as { _body?: boolean })._body) {
    (req as { _body?: boolean })._body = true;
  }
  next();
});
app.use(express.json({ limit: '6mb' }));

// Prevent search engine indexing on all responses
app.use((_req, res, next) => {
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});

// When no external PostgreSQL DB is configured, run seamlessly on the in-memory store
const memoryApiRouter = createMemoryApiRouter();
app.use('/api', async (req, res, next) => {
  if (!isDatabaseConfigured()) {
    memoryApiRouter(req, res, next);
    return;
  }
  try {
    await ensureDatabaseSeeded();
    next();
  } catch (err) {
    console.error('Database seed/init failed:', err);
    res.status(503).json({ error: 'Database temporarily unavailable. Please try again.' });
  }
});
app.use('/api/i2', requireAuth, createI2ApiRouter());

function setSessionCookie(req: express.Request, res: express.Response, token: string) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    String(req.headers.origin || '').startsWith('https://');

  if (isHttps) {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      partitioned: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  } else {
    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
  }
}

// ==================== AUTHENTICATION ROUTES ====================
// Strictly no public registration endpoint. Only 'idriss' and 'imane'.

app.post('/api/auth/login', async (req, res) => {
  try {
    const rawUsername = String(req.body?.username ?? '').trim().toLowerCase();
    const password = String(req.body?.password ?? '');

    if (!rawUsername || !password) {
      res.status(400).json({ error: 'Username and password are required.' });
      return;
    }

    if (rawUsername !== 'idriss' && rawUsername !== 'imane') {
      res.status(401).json({ error: 'Access is restricted exclusively to Idriss & Imane.' });
      return;
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, rawUsername));

    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Incorrect username or password.' });
      return;
    }

    const token = generateSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await db.insert(sessions).values({
      tokenHash,
      userId: user.id,
      expiresAt,
    });

    setSessionCookie(req, res, token);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        preferredLang: user.preferredLang,
        theme: user.theme,
      },
    });
  } catch (err) {
    console.error('Login failed:', err);
    res.status(500).json({ error: 'Sign in failed. Please try again.' });
  }
});

app.post('/api/auth/logout', requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.sessionTokenHash) {
      await db.delete(sessions).where(eq(sessions.tokenHash, req.sessionTokenHash));
    }
    res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
    res.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed' });
  }
});

app.post('/api/auth/switch', async (req, res) => {
  try {
    const rawUsername = String(req.body?.username ?? '').trim().toLowerCase();
    if (rawUsername !== 'idriss' && rawUsername !== 'imane') {
      res.status(400).json({ error: 'Invalid partner profile.' });
      return;
    }

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.username, rawUsername));

    if (!user) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    const token = generateSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await db.insert(sessions).values({
      tokenHash,
      userId: user.id,
      expiresAt,
    });

    setSessionCookie(req, res, token);

    res.json({
      user: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
        bio: user.bio,
        preferredLang: user.preferredLang,
        theme: user.theme,
      },
    });
  } catch (err) {
    console.error('Profile switch failed:', err);
    res.status(500).json({ error: 'Could not switch profile.' });
  }
});

app.get('/api/auth/session', async (req, res) => {
  try {
    const resolved = await resolveSessionUser(req);
    if (!resolved) {
      res.json({ authenticated: false, user: null });
      return;
    }
    res.json({ authenticated: true, user: resolved.user });
  } catch (err) {
    console.error('Session check error:', err);
    res.json({ authenticated: false, user: null });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res) => {
  res.json({ user: req.authUser });
});

app.post('/api/auth/change-password', requireAuth, async (req: AuthRequest, res) => {
  try {
    const currentPassword = String(req.body?.currentPassword ?? '');
    const newPassword = String(req.body?.newPassword ?? '');

    if (newPassword.length < 4 || newPassword.length > 100) {
      res.status(400).json({ error: 'New password must be between 4 and 100 characters.' });
      return;
    }

    const [userRow] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.authUser!.id));

    if (!userRow || !verifyPassword(currentPassword, userRow.passwordHash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }

    await db
      .update(users)
      .set({
        passwordHash: hashPassword(newPassword),
        passwordChangedAt: new Date(),
      })
      .where(eq(users.id, req.authUser!.id));

    res.json({ ok: true });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ error: 'Could not update password.' });
  }
});

app.patch('/api/profile', requireAuth, async (req: AuthRequest, res) => {
  try {
    const displayName =
      typeof req.body?.displayName === 'string' && req.body.displayName.trim()
        ? req.body.displayName.trim().slice(0, 40)
        : req.authUser!.displayName;
    const bio =
      typeof req.body?.bio === 'string'
        ? req.body.bio.trim().slice(0, 240)
        : req.authUser!.bio;
    const preferredLang = ['en', 'fr', 'ar', 'darija'].includes(req.body?.preferredLang)
      ? req.body.preferredLang
      : req.authUser!.preferredLang;
    const theme = ['light', 'dark'].includes(req.body?.theme)
      ? req.body.theme
      : req.authUser!.theme;

    let avatarUrl = req.authUser!.avatarUrl;
    if (typeof req.body?.avatarUrl === 'string' && req.body.avatarUrl.trim()) {
      const candidate = req.body.avatarUrl.trim();
      if (
        candidate.startsWith('/src/assets/images/') ||
        candidate.startsWith('data:image/jpeg;base64,') ||
        candidate.startsWith('data:image/png;base64,') ||
        candidate.startsWith('data:image/webp;base64,')
      ) {
        avatarUrl = candidate;
      }
    }

    const [updated] = await db
      .update(users)
      .set({ displayName, bio, preferredLang, theme, avatarUrl })
      .where(eq(users.id, req.authUser!.id))
      .returning();

    res.json({
      user: {
        id: updated.id,
        username: updated.username,
        displayName: updated.displayName,
        avatarUrl: updated.avatarUrl,
        bio: updated.bio,
        preferredLang: updated.preferredLang,
        theme: updated.theme,
      },
    });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Could not update profile.' });
  }
});

app.put('/api/couple-photo', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const candidate = typeof req.body?.imageUrl === 'string' ? req.body.imageUrl.trim() : '';

    if (candidate.length > 5_000_000) {
      res.status(400).json({ error: 'Image is too large even after resizing. Please choose another photo.' });
      return;
    }

    if (candidate !== '') {
      const isValidDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
        candidate
      );
      const isValidLocalAsset = candidate.startsWith('/src/assets/images/');
      if (!isValidDataImg && !isValidLocalAsset) {
        res.status(400).json({ error: 'Invalid image format. Please select a JPG, PNG, or WebP photo.' });
        return;
      }
    }

    const now = new Date();
    await db
      .insert(coupleSettings)
      .values({
        key: 'couple_photo_url',
        value: candidate,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: coupleSettings.key,
        set: {
          value: candidate,
          updatedAt: now,
        },
      });

    chapterEventBus.emit('couple_event', {
      type: 'couple_photo_updated',
      actorUsername: viewer.username,
      timestamp: now.toISOString(),
    });

    res.json({ couplePhotoUrl: candidate });
  } catch (err) {
    console.error('Couple photo update error:', err);
    res.status(500).json({ error: 'Could not update couple photo.' });
  }
});

// ==================== REAL-TIME SSE STREAM ====================

app.get('/api/events/stream', requireAuth, (req: AuthRequest, res) => {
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

  req.on('close', () => {
    clearInterval(keepAlive);
    chapterEventBus.off('couple_event', onEvent);
  });
});

// ==================== DASHBOARD & CHAPTER JOURNEY ====================

app.get('/api/dashboard', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const allUsers = await db.select().from(users);
    const partnerRow = allUsers.find((u) => u.id !== viewer.id);

    const allChapters = await db.select().from(chapters).orderBy(chapters.chapterNumber);
    const progressRows = await db.select().from(chapterProgress);
    const progressByChapterId = new Map(progressRows.map((p) => [p.chapterId, p]));

    // Only query current user's own answers under RLS
    const myAnswers = await withUserRls(viewer.id, async (tx) => {
      return tx
        .select({
          chapterId: userAnswers.chapterId,
          questionId: userAnswers.questionId,
        })
        .from(userAnswers)
        .where(eq(userAnswers.userId, viewer.id));
    });

    const myAnsweredByChapter = new Map<number, number>();
    for (const ans of myAnswers) {
      myAnsweredByChapter.set(
        ans.chapterId,
        (myAnsweredByChapter.get(ans.chapterId) ?? 0) + 1
      );
    }

    const questionCounts = await db
      .select({
        chapterId: questions.chapterId,
        id: questions.id,
        isRequired: questions.isRequired,
      })
      .from(questions);

    const totalQuestionsByChapter = new Map<number, number>();
    const requiredQuestionsByChapter = new Map<number, number>();
    for (const item of questionCounts) {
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

    // Surprise protection: future locked chapters remain hidden!
    const unlockedChapters = [];
    let hiddenLockedCount = 0;
    let completedChaptersCount = 0;

    for (const ch of allChapters) {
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

    const totalQuestionsInJourney = questionCounts.length;
    const totalChaptersCount = allChapters.length || TOTAL_CHAPTERS;
    const overallJourneyPercentage = Math.round((completedChaptersCount / totalChaptersCount) * 100);

    // Couple Statistics
    const allMemories = await db.select({ id: memories.id }).from(memories);
    const allChallenges = await db
      .select({ id: challengeSubmissions.id })
      .from(challengeSubmissions);
    const allBucket = await db.select().from(bucketList);
    const achRows = await db.select().from(achievements).orderBy(achievements.id);
    const recentEvents = await db
      .select()
      .from(chapterEvents)
      .orderBy(desc(chapterEvents.createdAt))
      .limit(8);

    // Clean parameterized SQL for total count across couple (no answer values exposed)
    const totalCountQuery = await withUserRls(viewer.id, async (tx) => {
      return tx.execute<{ total: string | number }>(
        sql`
          SELECT COALESCE(SUM(c.answered_count), 0)::bigint AS total
          FROM chapters ch, LATERAL get_chapter_answered_counts(ch.id) c
        `
      );
    });
    const coupleAnswersCount = Number(totalCountQuery.rows[0]?.total ?? myAnswers.length);

    const [couplePhotoRow] = await db
      .select()
      .from(coupleSettings)
      .where(eq(coupleSettings.key, 'couple_photo_url'));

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
      couplePhotoUrl: couplePhotoRow?.value ?? '',
      unlockedChapters,
      hiddenLockedCount,
      totalChapters: totalChaptersCount,
      completedChaptersCount,
      finalReportUnlocked: completedChaptersCount >= totalChaptersCount,
      overallJourneyPercentage,
      stats: {
        totalQuestionsAnswered: coupleAnswersCount,
        totalQuestionsAvailable: totalQuestionsInJourney,
        myAnswersCount: myAnswers.length,
        memoriesCount: allMemories.length,
        completedChallengesCount: allChallenges.length,
        bucketListTotal: allBucket.length,
        bucketListCompleted: allBucket.filter((b) => b.isCompleted).length,
      },
      achievements: achRows,
      recentEvents: recentEvents.map((e) => ({
        id: e.id,
        eventType: e.eventType,
        payload: e.payloadJson,
        createdAt: e.createdAt,
      })),
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard.' });
  }
});

// ==================== SINGLE CHAPTER QUIZ & ANSWER SUBMISSION ====================

app.get('/api/chapters/:chapterNumber', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const chapterNumber = Number(req.params.chapterNumber);

    const allChapters = await db.select().from(chapters);
    const progressRows = await db.select().from(chapterProgress);

    const unlockedSet = new Set<number>();
    for (const ch of allChapters) {
      const p = progressRows.find((row) => row.chapterId === ch.id);
      if (p?.isUnlocked) unlockedSet.add(ch.chapterNumber);
    }

    // Strict backend guard against direct URL bypass
    if (!canAccessChapter(chapterNumber, unlockedSet)) {
      res.status(403).json({
        error: 'This chapter is still locked! Complete earlier chapters together first.',
        code: 'CHAPTER_LOCKED',
      });
      return;
    }

    const chapter = allChapters.find((c) => c.chapterNumber === chapterNumber);
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    const prog = progressRows.find((p) => p.chapterId === chapter.id)!;
    const chapterQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.chapterId, chapter.id))
      .orderBy(questions.orderIndex);

    // Fetch under PostgreSQL RLS + apply explicit privacy redaction
    const { myAnswers, myPredictions } = await withUserRls(viewer.id, async (tx) => {
      const rawAnswers = await tx
        .select()
        .from(userAnswers)
        .where(eq(userAnswers.chapterId, chapter.id));

      const rawPredictions = await tx
        .select()
        .from(predictions)
        .where(eq(predictions.chapterId, chapter.id));

      const redacted = redactUnrevealedPartnerData(
        viewer.id,
        prog.resultsUnlocked,
        rawAnswers,
        rawPredictions
      );

      return {
        myAnswers: redacted.ownAnswers,
        myPredictions: redacted.ownPredictions,
      };
    });

    const myDone =
      viewer.username === 'idriss' ? prog.idrissCompleted : prog.imaneCompleted;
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
      myAnswers,
      myPredictions,
    });
  } catch (err) {
    console.error('Get chapter error:', err);
    res.status(500).json({ error: 'Failed to load chapter.' });
  }
});

app.put('/api/chapters/:chapterNumber/answers', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const chapterNumber = Number(req.params.chapterNumber);
    const questionId = Number(req.body?.questionId);
    const isSkipped = Boolean(req.body?.isSkipped);
    const answerJson = (req.body?.answerJson ?? {}) as AnswerPayload;
    const predictedAnswerJson = req.body?.predictedAnswerJson as AnswerPayload | undefined;

    if (!Number.isInteger(questionId) || questionId <= 0) {
      res.status(400).json({ error: 'Valid questionId is required.' });
      return;
    }

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.chapterNumber, chapterNumber));

    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found.' });
      return;
    }

    const [prog] = await db
      .select()
      .from(chapterProgress)
      .where(eq(chapterProgress.chapterId, chapter.id));

    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked.', code: 'CHAPTER_LOCKED' });
      return;
    }

    const [questionRow] = await db
      .select()
      .from(questions)
      .where(and(eq(questions.id, questionId), eq(questions.chapterId, chapter.id)));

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

    const allUsers = await db.select().from(users);
    const partner = allUsers.find((u) => u.id !== viewer.id);
    if (!partner) {
      res.status(500).json({ error: 'Partner account missing.' });
      return;
    }

    // Save answer & optional prediction inside RLS user context
    await withUserRls(viewer.id, async (tx) => {
      const now = new Date();
      await tx
        .insert(userAnswers)
        .values({
          userId: viewer.id,
          questionId,
          chapterId: chapter.id,
          answerJson: isSkipped ? { value: '__skipped__' } : answerJson,
          isSkipped,
          answeredAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [userAnswers.userId, userAnswers.questionId],
          set: {
            answerJson: isSkipped ? { value: '__skipped__' } : answerJson,
            isSkipped,
            updatedAt: now,
          },
        });

      if (!isSkipped && predictedAnswerJson && (predictedAnswerJson.value || predictedAnswerJson.text)) {
        await tx
          .insert(predictions)
          .values({
            predictorId: viewer.id,
            targetUserId: partner.id,
            questionId,
            chapterId: chapter.id,
            predictedAnswerJson,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoUpdate({
            target: [predictions.predictorId, predictions.questionId],
            set: {
              predictedAnswerJson,
              updatedAt: now,
            },
          });
      }
    });

    // Run chapter completion & state transition check
    const transition = await checkAndTransitionChapterCompletion(chapter.id, viewer.id);

    res.json({
      saved: true,
      transition,
    });
  } catch (err) {
    console.error('Submit answer error:', err);
    res.status(500).json({ error: 'Could not save answer.' });
  }
});

app.post('/api/chapters/:chapterNumber/complete', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const chapterNumber = Number(req.params.chapterNumber);

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.chapterNumber, chapterNumber));

    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    const [prog] = await db
      .select()
      .from(chapterProgress)
      .where(eq(chapterProgress.chapterId, chapter.id));

    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked' });
      return;
    }

    const transition = await checkAndTransitionChapterCompletion(chapter.id, viewer.id);
    res.json({ transition });
  } catch (err) {
    console.error('Complete chapter error:', err);
    res.status(500).json({ error: 'Could not evaluate completion.' });
  }
});

app.post('/api/chapters/:chapterNumber/celebrate', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const chapterNumber = Number(req.params.chapterNumber);

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.chapterNumber, chapterNumber));
    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    if (viewer.username === 'idriss') {
      await db
        .update(chapterProgress)
        .set({ idrissCelebrated: true })
        .where(eq(chapterProgress.chapterId, chapter.id));
    } else {
      await db
        .update(chapterProgress)
        .set({ imaneCelebrated: true })
        .where(eq(chapterProgress.chapterId, chapter.id));
    }

    res.json({ ok: true });
  } catch (err) {
    console.error('Celebrate error:', err);
    res.status(500).json({ error: 'Failed to mark celebration.' });
  }
});

// ==================== COMPARISON REPORT (STRICTLY LOCKED UNTIL BOTH FINISH) ====================

app.get('/api/chapters/:chapterNumber/report', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const chapterNumber = Number(req.params.chapterNumber);

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.chapterNumber, chapterNumber));

    if (!chapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    const [prog] = await db
      .select()
      .from(chapterProgress)
      .where(eq(chapterProgress.chapterId, chapter.id));

    if (!prog || !prog.isUnlocked) {
      res.status(403).json({ error: 'Chapter is locked', code: 'CHAPTER_LOCKED' });
      return;
    }

    // Never expose partner answers before both finish!
    if (!prog.resultsUnlocked) {
      res.status(403).json({
        error: 'Answers stay hidden until both Idriss and Imane complete this chapter.',
        code: 'WAITING_FOR_PARTNER',
        idrissCompleted: prog.idrissCompleted,
        imaneCompleted: prog.imaneCompleted,
      });
      return;
    }

    const report = await buildChapterReportAsSystem(chapter.id, chapter.chapterNumber);
    res.json({
      chapter,
      progress: prog,
      myCelebrated:
        viewer.username === 'idriss' ? prog.idrissCelebrated : prog.imaneCelebrated,
      report,
    });
  } catch (err) {
    console.error('Chapter report error:', err);
    res.status(500).json({ error: 'Failed to generate chapter report.' });
  }
});

app.get('/api/final-report', requireAuth, async (_req: AuthRequest, res) => {
  try {
    const progressRows = await db.select().from(chapterProgress);
    const unlockedResultsCount = progressRows.filter((p) => p.resultsUnlocked).length;

    const allChapters = await db.select().from(chapters);
    const totalChaptersCount = allChapters.length || TOTAL_CHAPTERS;
    if (unlockedResultsCount < totalChaptersCount) {
      res.status(403).json({
        error: `Complete all ${totalChaptersCount} chapters together to unlock the Grand Relationship Report (${unlockedResultsCount}/${totalChaptersCount} completed).`,
        code: 'FINAL_REPORT_LOCKED',
        completedChaptersCount: unlockedResultsCount,
      });
      return;
    }

    const allUsers = await db.select().from(users);
    const usernameById = new Map(allUsers.map((u) => [u.id, u.username as PartnerUsername]));
    const chNumById = new Map(allChapters.map((c) => [c.id, c.chapterNumber]));

    const allQuestions = await db.select().from(questions);
    const allAnswers = await db.select().from(userAnswers);
    const allPreds = await db.select().from(predictions);

    const scoringQuestions: ScoringQuestionInput[] = allQuestions.map((row) => ({
      id: row.id,
      chapterNumber: chNumById.get(row.chapterId) ?? 1,
      orderIndex: row.orderIndex,
      format: row.format as QuestionFormat,
      promptEn: row.promptEn,
      promptFr: row.promptFr,
      promptDarija: row.promptDarija,
      optionsJson: row.optionsJson as QuestionOptionsConfig | null,
      dimension: row.dimension as DimensionKey,
    }));

    const storedAnswers = allAnswers.map((a) => ({
      questionId: a.questionId,
      userId: a.userId,
      username: usernameById.get(a.userId) ?? 'idriss',
      answerJson: a.answerJson,
      isSkipped: a.isSkipped,
    }));

    const storedPredictions = allPreds.map((p) => ({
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
  } catch (err) {
    console.error('Final report error:', err);
    res.status(500).json({ error: 'Failed to generate final report.' });
  }
});

// ==================== DAILY COUPLE QUESTION ====================

app.get('/api/daily', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const todayKey = new Date().toISOString().slice(0, 10);

    let [todayQ] = await db
      .select()
      .from(dailyQuestions)
      .where(eq(dailyQuestions.dateKey, todayKey));

    if (!todayQ) {
      const idx = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_QUESTIONS_POOL.length;
      const picked = DAILY_QUESTIONS_POOL[idx];
      const [inserted] = await db
        .insert(dailyQuestions)
        .values({
          dateKey: todayKey,
          promptEn: picked.promptEn,
          promptFr: picked.promptFr,
          promptDarija: picked.promptDarija,
          category: picked.category,
        })
        .onConflictDoNothing()
        .returning();
      todayQ = inserted;
      if (!todayQ) {
        [todayQ] = await db
          .select()
          .from(dailyQuestions)
          .where(eq(dailyQuestions.dateKey, todayKey));
      }
    }

    const allUsers = await db.select().from(users);
    const partner = allUsers.find((u) => u.id !== viewer.id);

    const visibleAnswers = await withUserRls(viewer.id, async (tx) => {
      return tx
        .select()
        .from(dailyAnswers)
        .where(eq(dailyAnswers.dailyQuestionId, todayQ.id));
    });

    const myAns = visibleAnswers.find((a) => a.userId === viewer.id) ?? null;
    const partnerAns = partner
      ? visibleAnswers.find((a) => a.userId === partner.id) ?? null
      : null;

    // Check if partner answered (without leaking text!) via SECURITY DEFINER helper
    const partnerCheckRes = await db.execute<{ answered: boolean }>(
      sql`SELECT has_partner_answered_daily(${todayQ.id}, ${viewer.id}) AS answered`
    );
    const partnerHasAnswered = Boolean(partnerCheckRes.rows[0]?.answered);
    const bothAnswered = Boolean(myAns) && partnerHasAnswered;

    res.json({
      question: todayQ,
      myAnswer: myAns,
      partnerAnswer: bothAnswered ? partnerAns : null,
      partnerHasAnswered,
      bothAnswered,
    });
  } catch (err) {
    console.error('Daily question GET error:', err);
    res.status(500).json({ error: 'Failed to load daily question.' });
  }
});

app.post('/api/daily', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const answerText = String(req.body?.answerText ?? '').trim();
    const dailyQuestionId = Number(req.body?.dailyQuestionId);

    if (!answerText || !Number.isInteger(dailyQuestionId)) {
      res.status(400).json({ error: 'Please write your answer first.' });
      return;
    }

    await withUserRls(viewer.id, async (tx) => {
      await tx
        .insert(dailyAnswers)
        .values({
          dailyQuestionId,
          userId: viewer.id,
          answerText: answerText.slice(0, 1000),
          answeredAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [dailyAnswers.dailyQuestionId, dailyAnswers.userId],
          set: {
            answerText: answerText.slice(0, 1000),
            answeredAt: new Date(),
          },
        });
    });

    await evaluateAndUnlockAchievements();
    chapterEventBus.emit('couple_event', {
      type: 'daily_answered',
      actorUsername: viewer.username,
      timestamp: new Date().toISOString(),
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Daily question POST error:', err);
    res.status(500).json({ error: 'Could not submit daily answer.' });
  }
});

// ==================== SECRET LETTERS ====================

app.get('/api/letters', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;

    // Fetch letters visible under RLS (sent by viewer, OR unlocked for recipient)
    const visibleLetters = await withUserRls(viewer.id, async (tx) => {
      return tx
        .select()
        .from(secretLetters)
        .orderBy(desc(secretLetters.createdAt));
    });

    // Fetch metadata of time-sealed incoming letters (date & sender only, NO title/body!) via SECURITY DEFINER
    const sealedMetaRes = await db.execute<{
      id: number;
      sender_id: number;
      unlock_date: string;
      created_at: Date | string;
    }>(sql`SELECT id, sender_id, unlock_date, created_at FROM get_sealed_letters_meta(${viewer.id})`);

    const sealedLetters = sealedMetaRes.rows.map((l) => ({
      id: Number(l.id),
      senderId: Number(l.sender_id),
      unlockDate: l.unlock_date,
      createdAt: l.created_at,
      isSealed: true,
    }));

    res.json({
      sent: visibleLetters.filter((l) => l.senderId === viewer.id),
      received: visibleLetters
        .filter((l) => l.recipientId === viewer.id)
        .map((l) => ({ ...l, isSealed: false })),
      sealedIncoming: sealedLetters,
    });
  } catch (err) {
    console.error('Letters GET error:', err);
    res.status(500).json({ error: 'Failed to load secret letters.' });
  }
});

app.post('/api/letters', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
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

    const allUsers = await db.select().from(users);
    const partner = allUsers.find((u) => u.id !== viewer.id);
    if (!partner) {
      res.status(500).json({ error: 'Partner account not found.' });
      return;
    }

    const created = await withUserRls(viewer.id, async (tx) => {
      const [row] = await tx
        .insert(secretLetters)
        .values({
          senderId: viewer.id,
          recipientId: partner.id,
          title,
          body,
          unlockDate: unlockDate || null,
        })
        .returning();
      return row;
    });

    await evaluateAndUnlockAchievements();
    res.status(201).json({ letter: created });
  } catch (err) {
    console.error('Letters POST error:', err);
    res.status(500).json({ error: 'Failed to send secret letter.' });
  }
});

app.post('/api/letters/:id/read', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const letterId = Number(req.params.id);
    if (!Number.isInteger(letterId)) {
      res.status(400).json({ error: 'Invalid letter id' });
      return;
    }

    await withUserRls(viewer.id, async (tx) => {
      await tx
        .update(secretLetters)
        .set({ isRead: true, readAt: new Date() })
        .where(and(eq(secretLetters.id, letterId), eq(secretLetters.recipientId, viewer.id)));
    });

    res.json({ ok: true });
  } catch (err) {
    console.error('Letter read error:', err);
    res.status(500).json({ error: 'Could not mark letter read.' });
  }
});

// ==================== MEMORY WALL ====================

app.get('/api/memories', requireAuth, async (_req: AuthRequest, res) => {
  try {
    const allUsers = await db.select().from(users);
    const nameById = new Map(allUsers.map((u) => [u.id, u.displayName]));
    const rows = await db
      .select()
      .from(memories)
      .orderBy(desc(memories.memoryDate), desc(memories.createdAt));

    res.json({
      memories: rows.map((m) => ({
        ...m,
        authorName: nameById.get(m.authorId) ?? 'Partner',
      })),
    });
  } catch (err) {
    console.error('Memories GET error:', err);
    res.status(500).json({ error: 'Failed to load memories.' });
  }
});

app.post('/api/memories', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const title = String(req.body?.title ?? '').trim().slice(0, 120);
    const story = String(req.body?.story ?? '').trim().slice(0, 3000);
    const memoryDate = String(req.body?.memoryDate ?? new Date().toISOString().slice(0, 10)).trim();
    const location = String(req.body?.location ?? '').trim().slice(0, 100);
    const mood = String(req.body?.mood ?? 'romantic').trim().slice(0, 30);
    let imageUrl = String(req.body?.imageUrl ?? '').trim();

    if (!title || !story) {
      res.status(400).json({ error: 'Memory title and story are required.' });
      return;
    }

    // Validate safe image URL or uploaded base64 data URI
    if (imageUrl) {
      const isValidDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(
        imageUrl
      );
      const isValidLocalAsset = imageUrl.startsWith('/src/assets/images/');
      if (!isValidDataImg && !isValidLocalAsset) {
        imageUrl = '';
      }
    }

    const [created] = await db
      .insert(memories)
      .values({
        authorId: viewer.id,
        title,
        story,
        memoryDate,
        location,
        imageUrl,
        mood,
      })
      .returning();

    await evaluateAndUnlockAchievements();
    res.status(201).json({
      memory: {
        ...created,
        authorName: viewer.displayName,
      },
    });
  } catch (err) {
    console.error('Memories POST error:', err);
    res.status(500).json({ error: 'Failed to save memory.' });
  }
});

app.delete('/api/memories/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const memoryId = Number(req.params.id);
    if (!Number.isInteger(memoryId)) {
      res.status(400).json({ error: 'Invalid memory id' });
      return;
    }

    await db
      .delete(memories)
      .where(and(eq(memories.id, memoryId), eq(memories.authorId, viewer.id)));

    res.json({ ok: true });
  } catch (err) {
    console.error('Memory delete error:', err);
    res.status(500).json({ error: 'Could not delete memory.' });
  }
});

// ==================== COUPLE BUCKET LIST ====================

app.get('/api/bucket-list', requireAuth, async (_req: AuthRequest, res) => {
  try {
    const allUsers = await db.select().from(users);
    const nameById = new Map(allUsers.map((u) => [u.id, u.displayName]));
    const rows = await db.select().from(bucketList).orderBy(desc(bucketList.createdAt));

    res.json({
      items: rows.map((item) => ({
        ...item,
        creatorName: nameById.get(item.creatorId) ?? 'Partner',
      })),
    });
  } catch (err) {
    console.error('Bucket list GET error:', err);
    res.status(500).json({ error: 'Failed to load bucket list.' });
  }
});

app.post('/api/bucket-list', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const title = String(req.body?.title ?? '').trim().slice(0, 140);
    const description = String(req.body?.description ?? '').trim().slice(0, 500);
    const category = String(req.body?.category ?? 'travel').trim().slice(0, 40);
    const targetDate = String(req.body?.targetDate ?? '').trim().slice(0, 40);

    if (!title) {
      res.status(400).json({ error: 'Goal title is required.' });
      return;
    }

    const [created] = await db
      .insert(bucketList)
      .values({
        creatorId: viewer.id,
        title,
        description,
        category,
        targetDate,
      })
      .returning();

    await evaluateAndUnlockAchievements();
    res.status(201).json({
      item: {
        ...created,
        creatorName: viewer.displayName,
      },
    });
  } catch (err) {
    console.error('Bucket list POST error:', err);
    res.status(500).json({ error: 'Failed to add bucket list goal.' });
  }
});

app.patch('/api/bucket-list/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid item id' });
      return;
    }
    const isCompleted = Boolean(req.body?.isCompleted);
    const [updated] = await db
      .update(bucketList)
      .set({
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      })
      .where(eq(bucketList.id, id))
      .returning();

    res.json({ item: updated });
  } catch (err) {
    console.error('Bucket list PATCH error:', err);
    res.status(500).json({ error: 'Could not update goal.' });
  }
});

app.delete('/api/bucket-list/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: 'Invalid item id' });
      return;
    }
    await db.delete(bucketList).where(eq(bucketList.id, id));
    res.json({ ok: true });
  } catch (err) {
    console.error('Bucket list DELETE error:', err);
    res.status(500).json({ error: 'Could not remove goal.' });
  }
});

// ==================== SURPRISE CHALLENGES & DATE IDEAS ====================

app.get('/api/challenges', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const allChallenges = await db.select().from(surpriseChallenges);
    const allSubs = await db.select().from(challengeSubmissions);
    const allUsers = await db.select().from(users);
    const usernameById = new Map(allUsers.map((u) => [u.id, u.username]));

    const items = allChallenges.map((ch) => {
      const subs = allSubs.filter((s) => s.challengeId === ch.id);
      const mySub = subs.find((s) => s.userId === viewer.id) ?? null;
      const partnerSub = subs.find((s) => s.userId !== viewer.id) ?? null;
      const bothCompleted = Boolean(mySub && partnerSub);

      return {
        ...ch,
        mySubmission: mySub,
        partnerHasSubmitted: Boolean(partnerSub),
        partnerSubmission: bothCompleted && partnerSub
          ? {
              ...partnerSub,
              username: usernameById.get(partnerSub.userId),
            }
          : null,
        bothCompleted,
      };
    });

    res.json({ challenges: items });
  } catch (err) {
    console.error('Challenges GET error:', err);
    res.status(500).json({ error: 'Failed to load surprise challenges.' });
  }
});

app.post('/api/challenges/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const viewer = req.authUser!;
    const challengeId = Number(req.params.id);
    const responseText = String(req.body?.responseText ?? '').trim().slice(0, 1500);
    const extraNote = String(req.body?.extraNote ?? '').trim().slice(0, 200);

    if (!Number.isInteger(challengeId) || !responseText) {
      res.status(400).json({ error: 'Please write your challenge response.' });
      return;
    }

    await db
      .insert(challengeSubmissions)
      .values({
        challengeId,
        userId: viewer.id,
        responseText,
        extraNote,
        completedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [challengeSubmissions.challengeId, challengeSubmissions.userId],
        set: {
          responseText,
          extraNote,
          completedAt: new Date(),
        },
      });

    await evaluateAndUnlockAchievements();
    res.json({ ok: true });
  } catch (err) {
    console.error('Challenge submit error:', err);
    res.status(500).json({ error: 'Could not submit challenge.' });
  }
});

app.get('/api/date-ideas', requireAuth, (req, res) => {
  const vibe = String(req.query.vibe ?? 'all');
  const filtered =
    vibe === 'all'
      ? DATE_IDEAS_POOL
      : DATE_IDEAS_POOL.filter((d) => d.vibe === vibe);
  res.json({ ideas: filtered });
});

// ==================== VITE / STATIC SPA SERVING ====================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  startServer();
}

export { app };
export default app;
