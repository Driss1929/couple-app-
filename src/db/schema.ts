import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// 1. Users (Strictly two private accounts: idriss & imane)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: text('username').notNull().unique(), // 'idriss' | 'imane'
  displayName: text('display_name').notNull(),
  passwordHash: text('password_hash').notNull(),
  avatarUrl: text('avatar_url').notNull(),
  bio: text('bio').notNull().default(''),
  preferredLang: text('preferred_lang').notNull().default('en'), // 'en' | 'fr' | 'darija'
  theme: text('theme').notNull().default('light'), // 'light' | 'dark'
  passwordChangedAt: timestamp('password_changed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 2. Persistent Server-Side Sessions
export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  tokenHash: text('token_hash').notNull().unique(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 3. Chapters (20 progressive relationship chapters)
export const chapters = pgTable('chapters', {
  id: serial('id').primaryKey(),
  chapterNumber: integer('chapter_number').notNull().unique(),
  slug: text('slug').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleFr: text('title_fr').notNull(),
  titleDarija: text('title_darija').notNull(),
  subtitleEn: text('subtitle_en').notNull(),
  subtitleFr: text('subtitle_fr').notNull(),
  subtitleDarija: text('subtitle_darija').notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionFr: text('description_fr').notNull(),
  descriptionDarija: text('description_darija').notNull(),
  themeAccent: text('theme_accent').notNull().default('burgundy'),
  iconName: text('icon_name').notNull().default('Heart'),
});

// 4. Questions (500+ unique questions across 20 chapters & 13 formats)
export const questions = pgTable(
  'questions',
  {
    id: serial('id').primaryKey(),
    chapterId: integer('chapter_id')
      .references(() => chapters.id, { onDelete: 'cascade' })
      .notNull(),
    orderIndex: integer('order_index').notNull(),
    format: text('format').notNull(),
    promptEn: text('prompt_en').notNull(),
    promptFr: text('prompt_fr').notNull(),
    promptDarija: text('prompt_darija').notNull(),
    optionsJson: jsonb('options_json').$type<Record<string, unknown> | null>(),
    dimension: text('dimension').notNull(), // personality, communication, emotional, lifestyle, financial, future, values, humor
    isRequired: boolean('is_required').notNull().default(true),
    allowSkip: boolean('allow_skip').notNull().default(true),
  },
  (table) => [
    uniqueIndex('questions_chapter_order_idx').on(table.chapterId, table.orderIndex),
  ]
);

// 5. UserAnswers (Protected by RLS + server-side privacy redaction until both partners finish)
export const userAnswers = pgTable(
  'user_answers',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    chapterId: integer('chapter_id')
      .references(() => chapters.id, { onDelete: 'cascade' })
      .notNull(),
    answerJson: jsonb('answer_json').$type<Record<string, unknown>>().notNull(),
    isSkipped: boolean('is_skipped').notNull().default(false),
    answeredAt: timestamp('answered_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('user_answers_user_question_idx').on(table.userId, table.questionId),
  ]
);

// 6. Predictions (How well each partner predicts the other's response; protected by RLS)
export const predictions = pgTable(
  'predictions',
  {
    id: serial('id').primaryKey(),
    predictorId: integer('predictor_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    targetUserId: integer('target_user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    questionId: integer('question_id')
      .references(() => questions.id, { onDelete: 'cascade' })
      .notNull(),
    chapterId: integer('chapter_id')
      .references(() => chapters.id, { onDelete: 'cascade' })
      .notNull(),
    predictedAnswerJson: jsonb('predicted_answer_json')
      .$type<Record<string, unknown>>()
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('predictions_predictor_question_idx').on(
      table.predictorId,
      table.questionId
    ),
  ]
);

// 7. Chapter Progress & Unlocking State Machine
export const chapterProgress = pgTable('chapter_progress', {
  id: serial('id').primaryKey(),
  chapterId: integer('chapter_id')
    .references(() => chapters.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  isUnlocked: boolean('is_unlocked').notNull().default(false),
  idrissCompleted: boolean('idriss_completed').notNull().default(false),
  idrissCompletedAt: timestamp('idriss_completed_at'),
  imaneCompleted: boolean('imane_completed').notNull().default(false),
  imaneCompletedAt: timestamp('imane_completed_at'),
  resultsUnlocked: boolean('results_unlocked').notNull().default(false),
  bothCompletedAt: timestamp('both_completed_at'),
  idrissCelebrated: boolean('idriss_celebrated').notNull().default(false),
  imaneCelebrated: boolean('imane_celebrated').notNull().default(false),
});

// 8. Chapter Transition Events (Triggered when waiting -> ready or next chapter unlocks)
export const chapterEvents = pgTable('chapter_events', {
  id: serial('id').primaryKey(),
  chapterId: integer('chapter_id')
    .references(() => chapters.id, { onDelete: 'cascade' })
    .notNull(),
  eventType: text('event_type').notNull(), // 'partner_waiting' | 'results_ready' | 'next_chapter_unlocked'
  actorUserId: integer('actor_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  payloadJson: jsonb('payload_json').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 9. Shared Memory Wall
export const memories = pgTable('memories', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  story: text('story').notNull(),
  memoryDate: text('memory_date').notNull(), // YYYY-MM-DD
  location: text('location').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  mood: text('mood').notNull().default('romantic'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 10. Secret Letters (Immediate or Scheduled Future Unlock)
export const secretLetters = pgTable('secret_letters', {
  id: serial('id').primaryKey(),
  senderId: integer('sender_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  recipientId: integer('recipient_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  unlockDate: text('unlock_date'), // nullable YYYY-MM-DD; null means immediate
  isRead: boolean('is_read').notNull().default(false),
  readAt: timestamp('read_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 11. Daily Couple Questions & Answers
export const dailyQuestions = pgTable('daily_questions', {
  id: serial('id').primaryKey(),
  dateKey: text('date_key').notNull().unique(), // YYYY-MM-DD
  promptEn: text('prompt_en').notNull(),
  promptFr: text('prompt_fr').notNull(),
  promptDarija: text('prompt_darija').notNull(),
  category: text('category').notNull().default('connection'),
});

export const dailyAnswers = pgTable(
  'daily_answers',
  {
    id: serial('id').primaryKey(),
    dailyQuestionId: integer('daily_question_id')
      .references(() => dailyQuestions.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    answerText: text('answer_text').notNull(),
    answeredAt: timestamp('answered_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_answers_question_user_idx').on(
      table.dailyQuestionId,
      table.userId
    ),
  ]
);

// 12. Couple Bucket List / Shared Goals
export const bucketList = pgTable('bucket_list', {
  id: serial('id').primaryKey(),
  creatorId: integer('creator_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  description: text('description').notNull().default(''),
  category: text('category').notNull().default('travel'),
  targetDate: text('target_date').notNull().default(''),
  isCompleted: boolean('is_completed').notNull().default(false),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 13. Surprise Challenges & Submissions
export const surpriseChallenges = pgTable('surprise_challenges', {
  id: serial('id').primaryKey(),
  challengeKey: text('challenge_key').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleFr: text('title_fr').notNull(),
  titleDarija: text('title_darija').notNull(),
  promptEn: text('prompt_en').notNull(),
  promptFr: text('prompt_fr').notNull(),
  promptDarija: text('prompt_darija').notNull(),
  category: text('category').notNull(),
});

export const challengeSubmissions = pgTable(
  'challenge_submissions',
  {
    id: serial('id').primaryKey(),
    challengeId: integer('challenge_id')
      .references(() => surpriseChallenges.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    responseText: text('response_text').notNull(),
    extraNote: text('extra_note').notNull().default(''),
    completedAt: timestamp('completed_at').defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('challenge_submissions_challenge_user_idx').on(
      table.challengeId,
      table.userId
    ),
  ]
);

// 14. Collectible Couple Achievements
export const achievements = pgTable('achievements', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  titleEn: text('title_en').notNull(),
  titleFr: text('title_fr').notNull(),
  titleDarija: text('title_darija').notNull(),
  descriptionEn: text('description_en').notNull(),
  descriptionFr: text('description_fr').notNull(),
  descriptionDarija: text('description_darija').notNull(),
  iconName: text('icon_name').notNull(),
  isUnlocked: boolean('is_unlocked').notNull().default(false),
  unlockedAt: timestamp('unlocked_at'),
});

// 15. Private Shared Couple Settings (e.g. Shared Couple Hero Photo)
export const coupleSettings = pgTable('couple_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  value: text('value').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  answers: many(userAnswers),
  memories: many(memories),
  bucketItems: many(bucketList),
}));

export const chaptersRelations = relations(chapters, ({ many, one }) => ({
  questions: many(questions),
  progress: one(chapterProgress, {
    fields: [chapters.id],
    references: [chapterProgress.chapterId],
  }),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [questions.chapterId],
    references: [chapters.id],
  }),
  answers: many(userAnswers),
  predictions: many(predictions),
}));
