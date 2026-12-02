export type LanguageCode = 'en' | 'fr' | 'ar' | 'darija';

export type QuestionFormat =
  | 'whos_more_likely'
  | 'predict_partner'
  | 'this_or_that'
  | 'multiple_choice'
  | 'true_false'
  | 'multi_select'
  | 'ranking'
  | 'rating_scale'
  | 'open_ended'
  | 'scenario'
  | 'emoji_reaction'
  | 'anonymous_guess'
  | 'fill_blank';

export type DimensionKey =
  | 'personality'
  | 'communication'
  | 'emotional'
  | 'lifestyle'
  | 'financial'
  | 'future'
  | 'values'
  | 'humor';

export interface LocalizedOption {
  value: string;
  en: string;
  fr: string;
  darija: string;
  emoji?: string;
}

export interface QuestionOptionsConfig {
  choices?: LocalizedOption[];
  minLabel?: { en: string; fr: string; darija: string };
  maxLabel?: { en: string; fr: string; darija: string };
  blankPrefix?: { en: string; fr: string; darija: string };
  blankSuffix?: { en: string; fr: string; darija: string };
  hasPrediction?: boolean;
  [key: string]: unknown;
}

export interface ChapterMeta {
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

export interface QuestionSeed {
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

export interface AnswerPayload {
  value?: string | number | string[];
  text?: string;
  [key: string]: unknown;
}

export interface UserAnswerRecord {
  questionId: number;
  userId: number;
  username: 'idriss' | 'imane';
  answerJson: AnswerPayload;
  isSkipped: boolean;
}

export interface PredictionRecord {
  questionId: number;
  predictorId: number;
  predictorUsername: 'idriss' | 'imane';
  predictedAnswerJson: AnswerPayload;
}
