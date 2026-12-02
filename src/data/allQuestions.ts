import { CHAPTERS_1_TO_5 } from './chapters1to5.ts';
import { CHAPTERS_6_TO_10 } from './chapters6to10.ts';
import { CHAPTERS_11_TO_15 } from './chapters11to15.ts';
import { CHAPTERS_16_TO_20 } from './chapters16to20.ts';
import { CHAPTERS_21_TO_35 } from './chapters21to35.ts';
import { CHAPTERS_36_TO_50 } from './chapters36to50.ts';
import type { QuestionSeed } from '../types/quiz.ts';

export const ALL_QUESTIONS: QuestionSeed[] = [
  ...CHAPTERS_1_TO_5,
  ...CHAPTERS_6_TO_10,
  ...CHAPTERS_11_TO_15,
  ...CHAPTERS_16_TO_20,
  ...CHAPTERS_21_TO_35,
  ...CHAPTERS_36_TO_50,
];
