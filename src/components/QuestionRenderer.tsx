import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import { pickText } from '../lib/i18n.ts';
import type {
  AnswerPayload,
  LanguageCode,
  LocalizedOption,
  QuestionFormat,
  QuestionOptionsConfig,
} from '../types/quiz.ts';

export interface QuizQuestionItem {
  id: number;
  orderIndex: number;
  format: QuestionFormat;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  optionsJson: QuestionOptionsConfig | null;
  dimension: string;
  isRequired: boolean;
  allowSkip: boolean;
}

interface QuestionRendererProps {
  question: QuizQuestionItem;
  lang: LanguageCode;
  partnerDisplayName: string;
  value: AnswerPayload;
  predictionValue: AnswerPayload;
  onChange: (next: AnswerPayload) => void;
  onChangePrediction: (next: AnswerPayload) => void;
}

const FORMAT_LABELS: Record<QuestionFormat, { en: string; fr: string; darija: string }> = {
  whos_more_likely: {
    en: "Who's More Likely",
    fr: 'Qui est le plus susceptible',
    darija: 'Chkon ktar',
  },
  predict_partner: {
    en: 'Answer & Predict Partner',
    fr: 'Réponds & Devine ton partenaire',
    darija: 'Jaweb & Tawaqa3',
  },
  this_or_that: {
    en: 'This or That',
    fr: 'Ceci ou Cela',
    darija: 'Hadi wla Hadi',
  },
  multiple_choice: {
    en: 'Multiple Choice',
    fr: 'Choix multiple',
    darija: 'Ikhtiyar',
  },
  true_false: {
    en: 'True or False',
    fr: 'Vrai ou Faux',
    darija: 'Sah wla Ghalat',
  },
  multi_select: {
    en: 'Select All That Apply',
    fr: 'Sélection multiple',
    darija: 'Khtar li bghiti',
  },
  ranking: {
    en: 'Rank in Order',
    fr: 'Classement par priorité',
    darija: 'Ratteb b tartib',
  },
  rating_scale: {
    en: 'Scale 1 to 10',
    fr: 'Échelle de 1 à 10',
    darija: 'Mn 1 l 10',
  },
  open_ended: {
    en: 'Open Reflection',
    fr: 'Réponse libre',
    darija: 'Jawab horr',
  },
  scenario: {
    en: 'Real-Life Scenario',
    fr: 'Mise en situation',
    darija: 'Mawqif waqi3i',
  },
  emoji_reaction: {
    en: 'Mood Reaction',
    fr: 'Réaction humeur',
    darija: 'Ihsas w Emoji',
  },
  anonymous_guess: {
    en: 'Secret Reveal Prompt',
    fr: 'Confidence à révéler',
    darija: 'Ser ghadi yban',
  },
  fill_blank: {
    en: 'Complete the Sentence',
    fr: 'Complète la phrase',
    darija: 'Kammel l-jomla',
  },
};

export function QuestionRenderer({
  question,
  lang,
  partnerDisplayName,
  value,
  predictionValue,
  onChange,
  onChangePrediction,
}: QuestionRendererProps) {
  const options = question.optionsJson?.choices ?? [];
  const format = question.format;
  const formatLabel = FORMAT_LABELS[format];

  const getOptionLabel = (o: LocalizedOption) =>
    pickText(lang, o.en, o.fr, o.darija);

  // Ranking order state initialized from choices if empty
  const currentRanking: string[] =
    format === 'ranking'
      ? Array.isArray(value.value) && value.value.length === options.length
        ? value.value.map(String)
        : options.map((o) => o.value)
      : [];

  const moveRankItem = (idx: number, direction: -1 | 1) => {
    const nextIdx = idx + direction;
    if (nextIdx < 0 || nextIdx >= currentRanking.length) return;
    const copy = [...currentRanking];
    const tmp = copy[idx];
    copy[idx] = copy[nextIdx];
    copy[nextIdx] = tmp;
    onChange({ value: copy });
  };

  const toggleMultiSelect = (optionVal: string) => {
    const existing = Array.isArray(value.value) ? value.value.map(String) : [];
    const next = existing.includes(optionVal)
      ? existing.filter((v) => v !== optionVal)
      : [...existing, optionVal];
    onChange({ value: next });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-[#6E5D68] dark:text-[#B9A9B8] mb-2">
          <span className="tabular-nums">Q{question.orderIndex}</span>
          <span aria-hidden="true"> · </span>
          <span>{pickText(lang, formatLabel.en, formatLabel.fr, formatLabel.darija)}</span>
          {!question.isRequired && (
            <>
              <span aria-hidden="true"> · </span>
              <span>{lang === 'fr' ? 'Bonus' : lang === 'darija' ? 'Idafi' : 'Optional'}</span>
            </>
          )}
        </p>
        <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#231820] dark:text-[#FAF5F7] leading-snug">
          {pickText(lang, question.promptEn, question.promptFr, question.promptDarija)}
        </h3>
      </div>

      {/* 1. Single Choice Formats: whos_more_likely, multiple_choice, scenario, true_false */}
      {(format === 'whos_more_likely' ||
        format === 'multiple_choice' ||
        format === 'scenario' ||
        format === 'true_false') && (
        <div
          className={`grid gap-3 ${
            format === 'true_false' || format === 'whos_more_likely'
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1'
          }`}
        >
          {options.map((option) => {
            const selected = value.value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ value: option.value })}
                className={`min-h-[52px] w-full flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl border text-left transition-all ${
                  selected
                    ? 'border-[#7A1C3D] bg-[#FBF2F5] text-[#231820] dark:border-[#E06C93] dark:bg-[#2F1A27] dark:text-[#FAF5F7]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-[#231820] dark:text-[#FAF5F7] hover:border-[#C5A4B4] dark:hover:border-[#63486B]'
                }`}
              >
                <span className="text-sm sm:text-base font-medium leading-snug">
                  {getOptionLabel(option)}
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                    selected
                      ? 'bg-[#7A1C3D] border-[#7A1C3D] text-white dark:bg-[#E06C93] dark:border-[#E06C93] dark:text-[#1A0D13]'
                      : 'border-[#CBB9C3] dark:border-[#533D5A]'
                  }`}
                >
                  {selected && <Check size={12} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. This or That & Emoji Reaction */}
      {(format === 'this_or_that' || format === 'emoji_reaction') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {options.map((option) => {
            const selected = value.value === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => onChange({ value: option.value })}
                className={`min-h-[88px] p-5 rounded-2xl border text-left flex flex-col justify-between gap-2 transition-all ${
                  selected
                    ? 'border-[#7A1C3D] bg-[#FBF2F5] dark:border-[#E06C93] dark:bg-[#2F1A27]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] hover:border-[#C5A4B4] dark:hover:border-[#63486B]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl" aria-hidden="true">
                    {option.emoji ?? '✨'}
                  </span>
                  {selected && (
                    <span className="w-6 h-6 rounded-full bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] flex items-center justify-center">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  )}
                </div>
                <span className="text-sm sm:text-base font-semibold text-[#231820] dark:text-[#FAF5F7]">
                  {getOptionLabel(option)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 3. Predict Partner (Two-step: Own answer + Partner Prediction) */}
      {format === 'predict_partner' && (
        <div className="space-y-6">
          <div className="space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
              {lang === 'fr'
                ? '1. Ta propre réponse'
                : lang === 'darija'
                  ? '1. L-jawab dyalk nta/nti'
                  : '1. Your honest answer'}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((option) => {
                const selected = value.value === option.value;
                return (
                  <button
                    key={`own-${option.value}`}
                    type="button"
                    onClick={() => onChange({ value: option.value })}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                      selected
                        ? 'border-[#7A1C3D] bg-[#FBF2F5] text-[#231820] dark:border-[#E06C93] dark:bg-[#2F1A27] dark:text-[#FAF5F7]'
                        : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-[#231820] dark:text-[#FAF5F7]'
                    }`}
                  >
                    <span>{getOptionLabel(option)}</span>
                    {selected && <Check size={15} className="shrink-0 text-[#7A1C3D] dark:text-[#E67A9E]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-[#EAE0E5] dark:border-[#38293E] space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6D4C9E] dark:text-[#B59CE6]">
              {lang === 'fr'
                ? `2. Selon toi, que va choisir ${partnerDisplayName} ?`
                : lang === 'darija'
                  ? `2. Chno ghadi ykhtar ${partnerDisplayName}?`
                  : `2. Predict what ${partnerDisplayName} will pick`}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((option) => {
                const selected = predictionValue.value === option.value;
                return (
                  <button
                    key={`pred-${option.value}`}
                    type="button"
                    onClick={() => onChangePrediction({ value: option.value })}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-medium flex items-center justify-between gap-2 transition-all ${
                      selected
                        ? 'border-[#6D4C9E] bg-[#F5F0FC] text-[#231820] dark:border-[#B59CE6] dark:bg-[#261E36] dark:text-[#FAF5F7]'
                        : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-[#231820] dark:text-[#FAF5F7]'
                    }`}
                  >
                    <span>{getOptionLabel(option)}</span>
                    {selected && <Check size={15} className="shrink-0 text-[#6D4C9E] dark:text-[#B59CE6]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4. Multi-select */}
      {format === 'multi_select' && (
        <div className="grid grid-cols-1 gap-2.5">
          {options.map((option) => {
            const arr = Array.isArray(value.value) ? value.value.map(String) : [];
            const selected = arr.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleMultiSelect(option.value)}
                className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-3 transition-all ${
                  selected
                    ? 'border-[#7A1C3D] bg-[#FBF2F5] dark:border-[#E06C93] dark:bg-[#2F1A27]'
                    : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]'
                }`}
              >
                <span className="text-sm sm:text-base font-medium text-[#231820] dark:text-[#FAF5F7]">
                  {getOptionLabel(option)}
                </span>
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                    selected
                      ? 'bg-[#7A1C3D] border-[#7A1C3D] text-white dark:bg-[#E06C93] dark:border-[#E06C93] dark:text-[#1A0D13]'
                      : 'border-[#CBB9C3] dark:border-[#533D5A]'
                  }`}
                >
                  {selected && <Check size={13} strokeWidth={3} />}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 5. Ranking */}
      {format === 'ranking' && (
        <div className="space-y-2.5">
          <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
            {lang === 'fr'
              ? 'Utilise les flèches pour classer du #1 (préféré) au dernier.'
              : lang === 'darija'
                ? 'Sta3mel l-ashem bach tratteb mn #1 (l-mofaddal) l-akher.'
                : 'Use the arrows to order from #1 (strongest) to last.'}
          </p>
          {currentRanking.map((val, index) => {
            const optObj = options.find((o) => o.value === val);
            if (!optObj) return null;
            return (
              <div
                key={val}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[#F5EFF3] dark:bg-[#2B2033] text-xs font-mono font-semibold text-[#7A1C3D] dark:text-[#E67A9E] flex items-center justify-center shrink-0 tabular-nums">
                    {index + 1}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-[#231820] dark:text-[#FAF5F7]">
                    {getOptionLabel(optObj)}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveRankItem(index, -1)}
                    aria-label={`Move ${optObj.en} up`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#EAE0E5] dark:border-[#38293E] text-[#6E5D68] dark:text-[#B9A9B8] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B] disabled:opacity-30"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={index === currentRanking.length - 1}
                    onClick={() => moveRankItem(index, 1)}
                    aria-label={`Move ${optObj.en} down`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#EAE0E5] dark:border-[#38293E] text-[#6E5D68] dark:text-[#B9A9B8] hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B] disabled:opacity-30"
                  >
                    <ArrowDown size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Rating Scale 1 to 10 */}
      {format === 'rating_scale' && (
        <div className="space-y-3">
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
              const selected = Number(value.value) === num;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => onChange({ value: num })}
                  className={`min-h-[46px] rounded-xl font-mono text-sm font-semibold tabular-nums border transition-all ${
                    selected
                      ? 'bg-[#7A1C3D] border-[#7A1C3D] text-white dark:bg-[#E06C93] dark:border-[#E06C93] dark:text-[#1A0D13]'
                      : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-[#231820] dark:text-[#FAF5F7] hover:border-[#C5A4B4]'
                  }`}
                >
                  {num}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
            <span>
              1 ·{' '}
              {question.optionsJson?.minLabel
                ? pickText(
                    lang,
                    question.optionsJson.minLabel.en,
                    question.optionsJson.minLabel.fr,
                    question.optionsJson.minLabel.darija
                  )
                : 'Low'}
            </span>
            <span>
              10 ·{' '}
              {question.optionsJson?.maxLabel
                ? pickText(
                    lang,
                    question.optionsJson.maxLabel.en,
                    question.optionsJson.maxLabel.fr,
                    question.optionsJson.maxLabel.darija
                  )
                : 'High'}
            </span>
          </div>
        </div>
      )}

      {/* 7. Fill in the Blank */}
      {format === 'fill_blank' && (
        <div className="p-5 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF6F7] dark:bg-[#231928] space-y-3">
          <p className="text-base leading-relaxed text-[#231820] dark:text-[#FAF5F7]">
            {question.optionsJson?.blankPrefix
              ? pickText(
                  lang,
                  question.optionsJson.blankPrefix.en,
                  question.optionsJson.blankPrefix.fr,
                  question.optionsJson.blankPrefix.darija
                )
              : ''}{' '}
            <span className="font-semibold text-[#7A1C3D] dark:text-[#E67A9E] underline decoration-dashed underline-offset-4">
              {value.text?.trim() || '________'}
            </span>
            {question.optionsJson?.blankSuffix
              ? pickText(
                  lang,
                  question.optionsJson.blankSuffix.en,
                  question.optionsJson.blankSuffix.fr,
                  question.optionsJson.blankSuffix.darija
                )
              : ''}
          </p>
          <input
            type="text"
            aria-label="Fill in the blank answer"
            value={value.text ?? ''}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder={
              lang === 'fr'
                ? 'Écris ta suite ici...'
                : lang === 'darija'
                  ? 'Kammel hna...'
                  : 'Finish the sentence...'
            }
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DFD3D9] dark:border-[#42324A] bg-white dark:bg-[#140E18] text-sm text-[#231820] dark:text-[#FAF5F7] focus:outline-none focus:ring-2 focus:ring-[#7A1C3D] dark:focus:ring-[#E06C93]"
          />
        </div>
      )}

      {/* 8. Open-Ended & Anonymous Guess */}
      {(format === 'open_ended' || format === 'anonymous_guess') && (
        <div className="space-y-2">
          {format === 'anonymous_guess' && (
            <p className="text-xs text-[#6D4C9E] dark:text-[#B59CE6]">
              {lang === 'fr'
                ? 'Gardé secret jusqu’à ce que vous ayez tous les deux fini — puis affiché pour deviner !'
                : lang === 'darija'
                  ? 'Ghadi ybqa serri hta tkamlo bjouj!'
                  : 'Kept sealed until both finish—then revealed side-by-side to guess!'}
            </p>
          )}
          <textarea
            rows={4}
            aria-label="Your written reflection"
            value={value.text ?? ''}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder={
              lang === 'fr'
                ? 'Écris avec ton cœur...'
                : lang === 'darija'
                  ? 'Kteb mn qalbek...'
                  : 'Write honestly from the heart...'
            }
            className="w-full px-4 py-3 rounded-2xl border border-[#DFD3D9] dark:border-[#42324A] bg-white dark:bg-[#140E18] text-sm sm:text-base text-[#231820] dark:text-[#FAF5F7] focus:outline-none focus:ring-2 focus:ring-[#7A1C3D] dark:focus:ring-[#E06C93]"
          />
        </div>
      )}
    </div>
  );
}
