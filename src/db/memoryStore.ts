import { CHAPTERS_META } from '../data/chaptersMeta.ts';
import { ALL_QUESTIONS } from '../data/allQuestions.ts';
import {
  ACHIEVEMENTS_SEED,
  DAILY_QUESTIONS_POOL,
  SURPRISE_CHALLENGES_SEED,
} from '../data/extras.ts';
import type { PartnerUsername } from '../lib/journeyLogic.ts';
import {
  computeChapterReport,
  type ScoringQuestionInput,
} from '../lib/scoring.ts';
import type {
  AnswerPayload,
  DimensionKey,
  QuestionFormat,
  QuestionOptionsConfig,
} from '../types/quiz.ts';

export interface MemUser {
  id: number;
  username: PartnerUsername;
  displayName: string;
  avatarUrl: string;
  bio: string;
  preferredLang: 'en' | 'fr' | 'ar' | 'darija';
  theme: 'light' | 'dark';
}

export interface MemChapter {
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
}

export interface MemQuestion {
  id: number;
  chapterId: number;
  chapterNumber: number;
  orderIndex: number;
  format: QuestionFormat;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  optionsJson: QuestionOptionsConfig | null;
  dimension: DimensionKey;
  isRequired: boolean;
  allowSkip: boolean;
}

export interface MemUserAnswer {
  id: number;
  userId: number;
  questionId: number;
  chapterId: number;
  answerJson: AnswerPayload;
  isSkipped: boolean;
  answeredAt: string;
  updatedAt: string;
}

export interface MemPrediction {
  id: number;
  predictorId: number;
  targetUserId: number;
  questionId: number;
  chapterId: number;
  predictedAnswerJson: AnswerPayload;
  createdAt: string;
  updatedAt: string;
}

export interface MemChapterProgress {
  id: number;
  chapterId: number;
  isUnlocked: boolean;
  idrissCompleted: boolean;
  idrissCompletedAt: string | null;
  imaneCompleted: boolean;
  imaneCompletedAt: string | null;
  resultsUnlocked: boolean;
  bothCompletedAt: string | null;
  idrissCelebrated: boolean;
  imaneCelebrated: boolean;
}

export interface MemChapterEvent {
  id: number;
  chapterId: number;
  eventType: string;
  actorUserId: number | null;
  payloadJson: Record<string, unknown>;
  createdAt: string;
}

export interface MemMemory {
  id: number;
  authorId: number;
  title: string;
  story: string;
  memoryDate: string;
  location: string;
  imageUrl: string;
  mood: string;
  createdAt: string;
}

export interface MemSecretLetter {
  id: number;
  senderId: number;
  recipientId: number;
  title: string;
  body: string;
  unlockDate: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface MemDailyQuestion {
  id: number;
  dateKey: string;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
}

export interface MemDailyAnswer {
  id: number;
  dailyQuestionId: number;
  userId: number;
  answerText: string;
  answeredAt: string;
}

export interface MemBucketItem {
  id: number;
  creatorId: number;
  title: string;
  description: string;
  category: string;
  targetDate: string;
  isCompleted: boolean;
  completedAt: string | null;
  createdAt: string;
}

export interface MemChallenge {
  id: number;
  challengeKey: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
}

export interface MemChallengeSubmission {
  id: number;
  challengeId: number;
  userId: number;
  responseText: string;
  extraNote: string;
  completedAt: string;
}

export interface MemAchievement {
  id: number;
  key: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  descriptionEn: string;
  descriptionFr: string;
  descriptionDarija: string;
  iconName: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
}

class MemoryCoupleStore {
  users: MemUser[] = [
    {
      id: 1,
      username: 'idriss',
      displayName: 'Idriss',
      avatarUrl: '/src/assets/images/avatar_idriss_1796246863588.jpg',
      bio: 'Partner in adventure, overthinking, and late-night mint tea.',
      preferredLang: 'en',
      theme: 'light',
    },
    {
      id: 2,
      username: 'imane',
      displayName: 'Imane',
      avatarUrl: '/src/assets/images/avatar_imane_1796246863063.jpg',
      bio: 'Keeper of memories, warm laughter, and secret playlists.',
      preferredLang: 'en',
      theme: 'light',
    },
  ];

  chapters: MemChapter[] = CHAPTERS_META.map((ch, idx) => ({
    id: idx + 1,
    ...ch,
  }));

  questions: MemQuestion[] = (() => {
    const chapterIdByNum = new Map(this.chapters.map((c) => [c.chapterNumber, c.id]));
    return ALL_QUESTIONS.map((q, idx) => ({
      id: idx + 1,
      chapterId: chapterIdByNum.get(q.chapterNumber) ?? 1,
      chapterNumber: q.chapterNumber,
      orderIndex: q.orderIndex,
      format: q.format,
      promptEn: q.promptEn,
      promptFr: q.promptFr,
      promptDarija: q.promptDarija,
      optionsJson: q.optionsJson,
      dimension: q.dimension,
      isRequired: q.isRequired,
      allowSkip: q.allowSkip,
    }));
  })();

  chapterProgress: MemChapterProgress[] = this.chapters.map((ch) => ({
    id: ch.id,
    chapterId: ch.id,
    isUnlocked: ch.chapterNumber === 1,
    idrissCompleted: false,
    idrissCompletedAt: null,
    imaneCompleted: false,
    imaneCompletedAt: null,
    resultsUnlocked: false,
    bothCompletedAt: null,
    idrissCelebrated: false,
    imaneCelebrated: false,
  }));

  userAnswers: MemUserAnswer[] = [];
  predictions: MemPrediction[] = [];
  chapterEvents: MemChapterEvent[] = [];
  memories: MemMemory[] = [];
  secretLetters: MemSecretLetter[] = [];
  dailyQuestions: MemDailyQuestion[] = [];
  dailyAnswers: MemDailyAnswer[] = [];
  bucketList: MemBucketItem[] = [];

  surpriseChallenges: MemChallenge[] = SURPRISE_CHALLENGES_SEED.map((c, idx) => ({
    id: idx + 1,
    ...c,
  }));

  challengeSubmissions: MemChallengeSubmission[] = [];

  achievements: MemAchievement[] = ACHIEVEMENTS_SEED.map((a, idx) => ({
    id: idx + 1,
    ...a,
    isUnlocked: false,
    unlockedAt: null,
  }));

  coupleSettings = new Map<string, string>();
  private nextId = 1000;

  getNextId(): number {
    this.nextId += 1;
    return this.nextId;
  }

  getUserByUsername(username: string): MemUser | undefined {
    return this.users.find((u) => u.username === username.toLowerCase());
  }

  getOrCreateTodayDailyQuestion(): MemDailyQuestion {
    const todayKey = new Date().toISOString().slice(0, 10);
    let existing = this.dailyQuestions.find((q) => q.dateKey === todayKey);
    if (!existing) {
      const idx =
        Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_QUESTIONS_POOL.length;
      const picked = DAILY_QUESTIONS_POOL[idx];
      existing = {
        id: this.getNextId(),
        dateKey: todayKey,
        promptEn: picked.promptEn,
        promptFr: picked.promptFr,
        promptDarija: picked.promptDarija,
        category: picked.category,
      };
      this.dailyQuestions.push(existing);
    }
    return existing;
  }

  buildChapterReport(chapterId: number, chapterNumber: number) {
    const usernameById = new Map(this.users.map((u) => [u.id, u.username]));
    const qRows = this.questions.filter((q) => q.chapterId === chapterId);
    const ansRows = this.userAnswers.filter((a) => a.chapterId === chapterId);
    const predRows = this.predictions.filter((p) => p.chapterId === chapterId);

    const scoringQuestions: ScoringQuestionInput[] = qRows.map((row) => ({
      id: row.id,
      chapterNumber,
      orderIndex: row.orderIndex,
      format: row.format,
      promptEn: row.promptEn,
      promptFr: row.promptFr,
      promptDarija: row.promptDarija,
      optionsJson: row.optionsJson,
      dimension: row.dimension,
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

  evaluateAndUnlockAchievements(): string[] {
    const progressByChapterNum = new Map<number, MemChapterProgress>();
    for (const ch of this.chapters) {
      const prog = this.chapterProgress.find((p) => p.chapterId === ch.id);
      if (prog) progressByChapterNum.set(ch.chapterNumber, prog);
    }

    const completedNums = new Set(
      Array.from(progressByChapterNum.entries())
        .filter(([, prog]) => prog.resultsUnlocked)
        .map(([num]) => num)
    );

    const unlockedMap = new Map(this.achievements.map((a) => [a.key, a.isUnlocked]));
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
    checkUnlock('memory_masters', this.memories.length >= 3);
    checkUnlock(
      'future_architects',
      completedNums.has(8) && completedNums.has(19) && this.bucketList.length >= 3
    );

    const dailyGroups = new Map<number, Set<number>>();
    for (const da of this.dailyAnswers) {
      if (!dailyGroups.has(da.dailyQuestionId)) {
        dailyGroups.set(da.dailyQuestionId, new Set());
      }
      dailyGroups.get(da.dailyQuestionId)!.add(da.userId);
    }
    const completedDailyCount = Array.from(dailyGroups.values()).filter(
      (s) => s.size >= 2
    ).length;

    checkUnlock(
      'best_friends_and_lovers',
      this.secretLetters.length >= 1 &&
        completedDailyCount >= 1 &&
        this.challengeSubmissions.length >= 1
    );

    if (!unlockedMap.get('mind_readers') && (completedNums.has(2) || completedNums.has(12))) {
      for (const chNum of [2, 12]) {
        if (!completedNums.has(chNum)) continue;
        const ch = this.chapters.find((c) => c.chapterNumber === chNum);
        if (!ch) continue;
        const report = this.buildChapterReport(ch.id, chNum);
        if ((report.overallPredictionAccuracy ?? 0) >= 60) {
          checkUnlock('mind_readers', true);
          break;
        }
      }
    }

    if (!unlockedMap.get('dream_team') && completedNums.size >= 5) {
      for (const chNum of completedNums) {
        const ch = this.chapters.find((c) => c.chapterNumber === chNum);
        if (!ch) continue;
        const report = this.buildChapterReport(ch.id, chNum);
        if (report.similarityPercentage >= 70) {
          checkUnlock('dream_team', true);
          break;
        }
      }
    }

    if (toUnlock.length > 0) {
      const now = new Date().toISOString();
      for (const ach of this.achievements) {
        if (toUnlock.includes(ach.key) && !ach.isUnlocked) {
          ach.isUnlocked = true;
          ach.unlockedAt = now;
        }
      }
    }

    return toUnlock;
  }
}

declare global {
  var _memoryCoupleStore: MemoryCoupleStore | undefined;
}

export const memoryStore = global._memoryCoupleStore ?? new MemoryCoupleStore();
global._memoryCoupleStore = memoryStore;
