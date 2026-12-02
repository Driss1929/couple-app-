import { eq } from 'drizzle-orm';
import { ensureSchemaBootstrapped } from './bootstrap.ts';
import { db } from './index.ts';
import {
  achievements,
  chapterProgress,
  chapters,
  dailyQuestions,
  questions,
  surpriseChallenges,
  users,
} from './schema.ts';
import { CHAPTERS_META } from '../data/chaptersMeta.ts';
import { ALL_QUESTIONS } from '../data/allQuestions.ts';
import {
  ACHIEVEMENTS_SEED,
  DAILY_QUESTIONS_POOL,
  SURPRISE_CHALLENGES_SEED,
} from '../data/extras.ts';
import { hashPassword } from '../lib/crypto.ts';

let seededOnce = false;
let seedingPromise: Promise<void> | null = null;

export const DEFAULT_AVATARS = {
  idriss: '/src/assets/images/avatar_idriss_1796246863588.jpg',
  imane: '/src/assets/images/avatar_imane_1796246863063.jpg',
};

export async function ensureDatabaseSeeded(): Promise<void> {
  if (seededOnce) return;
  if (seedingPromise) return seedingPromise;

  seedingPromise = (async () => {
    try {
      await ensureSchemaBootstrapped();
      // 1. Seed strictly the two accounts: idriss & imane (no public registration)
      const existingUsers = await db.select().from(users);
      const existingUsernames = new Set(existingUsers.map((u) => u.username));

      if (!existingUsernames.has('idriss')) {
        await db
          .insert(users)
          .values({
            username: 'idriss',
            displayName: 'Idriss',
            passwordHash: hashPassword('idriss'),
            avatarUrl: DEFAULT_AVATARS.idriss,
            bio: 'Partner in adventure, overthinking, and late-night mint tea.',
            preferredLang: 'en',
            theme: 'light',
          })
          .onConflictDoNothing();
      }

      if (!existingUsernames.has('imane')) {
        await db
          .insert(users)
          .values({
            username: 'imane',
            displayName: 'Imane',
            passwordHash: hashPassword('imane'),
            avatarUrl: DEFAULT_AVATARS.imane,
            bio: 'Keeper of memories, warm laughter, and secret playlists.',
            preferredLang: 'en',
            theme: 'light',
          })
          .onConflictDoNothing();
      }

      // 2. Seed all 50 chapters & initial chapter_progress (only Chapter 1 unlocked)
      const existingChapters = await db.select().from(chapters);
      if (existingChapters.length < CHAPTERS_META.length) {
        for (const ch of CHAPTERS_META) {
          await db.insert(chapters).values(ch).onConflictDoNothing();
        }
      }

      const allChapterRows = await db.select().from(chapters);
      const chapterIdByNumber = new Map<number, number>(
        allChapterRows.map((c) => [c.chapterNumber, c.id])
      );

      for (const ch of allChapterRows) {
        await db
          .insert(chapterProgress)
          .values({
            chapterId: ch.id,
            isUnlocked: ch.chapterNumber === 1,
            idrissCompleted: false,
            imaneCompleted: false,
            resultsUnlocked: false,
            idrissCelebrated: false,
            imaneCelebrated: false,
          })
          .onConflictDoNothing();
      }

      // 3. Seed 1,500+ questions if missing
      const existingQuestionsCount = await db
        .select({ id: questions.id })
        .from(questions)
        .limit(ALL_QUESTIONS.length);

      if (existingQuestionsCount.length < ALL_QUESTIONS.length) {
        const rowsToInsert = ALL_QUESTIONS.flatMap((item) => {
          const chId = chapterIdByNumber.get(item.chapterNumber);
          if (!chId) return [];
          return [
            {
              chapterId: chId,
              orderIndex: item.orderIndex,
              format: item.format,
              promptEn: item.promptEn,
              promptFr: item.promptFr,
              promptDarija: item.promptDarija,
              optionsJson: item.optionsJson,
              dimension: item.dimension,
              isRequired: item.isRequired,
              allowSkip: item.allowSkip,
            },
          ];
        });

        // Batch insert in chunks of 100
        for (let i = 0; i < rowsToInsert.length; i += 100) {
          const batch = rowsToInsert.slice(i, i + 100);
          await db.insert(questions).values(batch).onConflictDoNothing();
        }
      }

      // 4. Seed Daily Question for today if missing
      const todayKey = new Date().toISOString().slice(0, 10);
      const existingToday = await db
        .select()
        .from(dailyQuestions)
        .where(eq(dailyQuestions.dateKey, todayKey));

      if (existingToday.length === 0) {
        const dayIndex =
          Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_QUESTIONS_POOL.length;
        const picked = DAILY_QUESTIONS_POOL[dayIndex];
        await db
          .insert(dailyQuestions)
          .values({
            dateKey: todayKey,
            promptEn: picked.promptEn,
            promptFr: picked.promptFr,
            promptDarija: picked.promptDarija,
            category: picked.category,
          })
          .onConflictDoNothing();
      }

      // 5. Seed Surprise Challenges
      for (const ch of SURPRISE_CHALLENGES_SEED) {
        await db.insert(surpriseChallenges).values(ch).onConflictDoNothing();
      }

      // 6. Seed 8 Collectible Achievements
      for (const ach of ACHIEVEMENTS_SEED) {
        await db.insert(achievements).values(ach).onConflictDoNothing();
      }

      seededOnce = true;
    } finally {
      seedingPromise = null;
    }
  })();

  return seedingPromise;
}
