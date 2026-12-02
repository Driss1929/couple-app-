import { useEffect, useState, type FormEvent } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  Send,
  Sparkles,
  Sun,
} from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api.ts';
import { pickText, UI_COPY } from '../lib/i18n.ts';
import type { LanguageCode } from '../types/quiz.ts';
import type { AuthUser } from '../middleware/auth.ts';

interface DailyResponse {
  question: {
    id: number;
    dateKey: string;
    promptEn: string;
    promptFr: string;
    promptDarija: string;
    category: string;
  };
  myAnswer: { answerText: string; answeredAt: string } | null;
  partnerAnswer: { answerText: string; answeredAt: string } | null;
  partnerHasAnswered: boolean;
  bothAnswered: boolean;
}

interface ChallengeItem {
  id: number;
  challengeKey: string;
  titleEn: string;
  titleFr: string;
  titleDarija: string;
  promptEn: string;
  promptFr: string;
  promptDarija: string;
  category: string;
  mySubmission: { responseText: string; extraNote: string; completedAt: string } | null;
  partnerHasSubmitted: boolean;
  partnerSubmission: {
    responseText: string;
    extraNote: string;
    completedAt: string;
    username: string;
  } | null;
  bothCompleted: boolean;
}

interface LetterItem {
  id: number;
  senderId: number;
  recipientId: number;
  title: string;
  body: string;
  unlockDate: string | null;
  isRead: boolean;
  createdAt: string;
  isSealed?: boolean;
}

interface SealedMeta {
  id: number;
  senderId: number;
  unlockDate: string;
  createdAt: string;
  isSealed: true;
}

interface LettersResponse {
  sent: LetterItem[];
  received: LetterItem[];
  sealedIncoming: SealedMeta[];
}

interface DailyAndLettersViewProps {
  user: AuthUser;
  partnerDisplayName: string;
  lang: LanguageCode;
  onActivityCompleted: () => void;
}

export function DailyAndLettersView({
  user,
  partnerDisplayName,
  lang,
  onActivityCompleted,
}: DailyAndLettersViewProps) {
  const copy = UI_COPY[lang];
  const [activeSection, setActiveSection] = useState<'daily' | 'challenges' | 'letters'>('daily');

  // Daily question state
  const [daily, setDaily] = useState<DailyResponse | null>(null);
  const [dailyInput, setDailyInput] = useState('');
  const [dailySaving, setDailySaving] = useState(false);

  // Challenges state
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [challengeDrafts, setChallengeDrafts] = useState<Record<number, string>>({});
  const [challengeSavingId, setChallengeSavingId] = useState<number | null>(null);

  // Letters state
  const [letters, setLetters] = useState<LettersResponse>({
    sent: [],
    received: [],
    sealedIncoming: [],
  });
  const [letterTitle, setLetterTitle] = useState('');
  const [letterBody, setLetterBody] = useState('');
  const [letterUnlockDate, setLetterUnlockDate] = useState('');
  const [letterSending, setLetterSending] = useState(false);

  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const [dailyRes, chalRes, letRes] = await Promise.all([
        apiFetch<DailyResponse>('/api/daily'),
        apiFetch<{ challenges: ChallengeItem[] }>('/api/challenges'),
        apiFetch<LettersResponse>('/api/letters'),
      ]);
      setDaily(dailyRes);
      if (dailyRes.myAnswer) setDailyInput(dailyRes.myAnswer.answerText);
      setChallenges(chalRes.challenges);
      const drafts: Record<number, string> = {};
      for (const ch of chalRes.challenges) {
        if (ch.mySubmission) drafts[ch.id] = ch.mySubmission.responseText;
      }
      setChallengeDrafts(drafts);
      setLetters(letRes);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load daily experiences.');
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const handleDailySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!daily || !dailyInput.trim()) return;
    setDailySaving(true);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch('/api/daily', {
        method: 'POST',
        body: JSON.stringify({
          dailyQuestionId: daily.question.id,
          answerText: dailyInput.trim(),
        }),
      });
      await loadAll();
      onActivityCompleted();
      setFeedback(
        pickText(
          lang,
          'Your daily reflection is saved!',
          'Ta réponse du jour est enregistrée !',
          'Jawabek dyal l-youm t-hfed!'
        )
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save daily answer.');
    } finally {
      setDailySaving(false);
    }
  };

  const handleChallengeSubmit = async (challengeId: number) => {
    const text = (challengeDrafts[challengeId] ?? '').trim();
    if (!text) return;
    setChallengeSavingId(challengeId);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch(`/api/challenges/${challengeId}`, {
        method: 'POST',
        body: JSON.stringify({ responseText: text }),
      });
      await loadAll();
      onActivityCompleted();
      setFeedback(
        pickText(lang, 'Challenge response sealed!', 'Réponse au défi enregistrée !', 'Tahaddi t-hfed!')
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit challenge.');
    } finally {
      setChallengeSavingId(null);
    }
  };

  const handleSendLetter = async (e: FormEvent) => {
    e.preventDefault();
    if (!letterTitle.trim() || !letterBody.trim()) return;
    setLetterSending(true);
    setError(null);
    setFeedback(null);
    try {
      await apiFetch('/api/letters', {
        method: 'POST',
        body: JSON.stringify({
          title: letterTitle.trim(),
          body: letterBody.trim(),
          unlockDate: letterUnlockDate || null,
        }),
      });
      setLetterTitle('');
      setLetterBody('');
      setLetterUnlockDate('');
      await loadAll();
      onActivityCompleted();
      setFeedback(
        pickText(
          lang,
          `Your secret letter to ${partnerDisplayName} is safely delivered.`,
          `Ta lettre secrète pour ${partnerDisplayName} est bien envoyée.`,
          `Briytek s-sirriya l ${partnerDisplayName} waslat b aman.`
        )
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send secret letter.');
    } finally {
      setLetterSending(false);
    }
  };

  const handleMarkLetterRead = async (id: number) => {
    try {
      await apiFetch(`/api/letters/${id}/read`, { method: 'POST' });
      await loadAll();
    } catch {
      // silent non-blocking read update
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
            {pickText(
              lang,
              'Daily Rituals & Secret Letters',
              'Rituels du Jour & Lettres Secrètes',
              'Rituel l-Youm & Briyat Sirriya'
            )}
          </h1>
          <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
            {pickText(
              lang,
              'Little moments between chapters—sealed until you both share.',
              'De doux moments entre deux chapitres, gardés secrets jusqu’à vos deux réponses.',
              'Lahadat zwinin bin l-fosol—mkhabyin hta tjawo bjouj.'
            )}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Daily & Letters Sections"
          className="inline-flex rounded-2xl p-1 bg-[#F5EFF3] dark:bg-[#261C2B] border border-[#EAE0E5] dark:border-[#38293E]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'daily'}
            onClick={() => setActiveSection('daily')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'daily'
                ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                : 'text-[#6E5D68] dark:text-[#B9A9B8]'
            }`}
          >
            {copy.dailyQuestionTitle}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'challenges'}
            onClick={() => setActiveSection('challenges')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'challenges'
                ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                : 'text-[#6E5D68] dark:text-[#B9A9B8]'
            }`}
          >
            {copy.challengesTitle}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSection === 'letters'}
            onClick={() => setActiveSection('letters')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
              activeSection === 'letters'
                ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                : 'text-[#6E5D68] dark:text-[#B9A9B8]'
            }`}
          >
            {copy.secretLettersTitle}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-2xl border border-[#C1121F]/30 bg-[#FFF0F1] dark:bg-[#3A161D] px-4 py-3 text-sm text-[#9B1C26] dark:text-[#F8A8B0]">
          {error}
        </div>
      )}
      {feedback && (
        <div className="rounded-2xl border border-[#2D6A4F]/30 bg-[#F0FAF4] dark:bg-[#142D22] px-4 py-3 text-sm text-[#1F513B] dark:text-[#A7F3D0]">
          {feedback}
        </div>
      )}

      {/* DAILY COUPLE QUESTION */}
      {activeSection === 'daily' && daily && (
        <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-[#7A1C3D] dark:text-[#E67A9E]">
              <Sun size={20} />
              <span className="text-xs font-semibold uppercase tracking-wider">
                {daily.question.dateKey}
              </span>
            </div>
            <span className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              {daily.bothAnswered
                ? pickText(lang, 'Both answered — unlocked', 'Complété à deux', 'Kammalto bjouj')
                : daily.partnerHasAnswered
                  ? pickText(lang, `${partnerDisplayName} already answered`, `${partnerDisplayName} a déjà répondu`, `${partnerDisplayName} jaweb(at)`)
                  : pickText(lang, `Waiting for ${partnerDisplayName}`, `En attente de ${partnerDisplayName}`, `Kantsennaw ${partnerDisplayName}`)}
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-semibold leading-snug">
            {pickText(
              lang,
              daily.question.promptEn,
              daily.question.promptFr,
              daily.question.promptDarija
            )}
          </h2>

          <form onSubmit={handleDailySubmit} className="space-y-4">
            <div>
              <label htmlFor="daily-answer-box" className="block text-sm font-medium mb-2">
                {pickText(
                  lang,
                  `Your answer (${user.displayName})`,
                  `Ta réponse (${user.displayName})`,
                  `Jawabek (${user.displayName})`
                )}
              </label>
              <textarea
                id="daily-answer-box"
                rows={4}
                value={dailyInput}
                onChange={(e) => setDailyInput(e.target.value)}
                placeholder={pickText(
                  lang,
                  'Write from the heart...',
                  'Écris avec le cœur...',
                  'Kteb b kol sadaqa...'
                )}
                className="w-full rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
              />
            </div>
            <button
              type="submit"
              disabled={dailySaving || !dailyInput.trim()}
              className="min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm disabled:opacity-50"
            >
              <Send size={16} />
              {dailySaving
                ? pickText(lang, 'Saving...', 'Enregistrement...', 'Kanhafdo...')
                : daily.myAnswer
                  ? pickText(lang, 'Update Answer', 'Modifier', 'Baddal l-Jawab')
                  : pickText(lang, 'Lock In Today’s Answer', 'Valider ma réponse', 'Hfed Jawab l-Youm')}
            </button>
          </form>

          <div className="pt-4 border-t border-[#EAE0E5] dark:border-[#38293E]">
            {daily.bothAnswered && daily.partnerAnswer ? (
              <div className="rounded-2xl bg-[#F5EFF3] dark:bg-[#261C2B] p-5">
                <p className="text-xs font-semibold text-[#7A1C3D] dark:text-[#E67A9E] mb-2">
                  {partnerDisplayName}
                </p>
                <p className="text-sm leading-relaxed text-[#231820] dark:text-[#FAF5F7]">
                  {daily.partnerAnswer.answerText}
                </p>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FBF6F8] dark:bg-[#261C2B]/60 p-4 flex items-center gap-3 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                <Lock size={16} className="shrink-0 text-[#7A1C3D] dark:text-[#E67A9E]" />
                <span>
                  {daily.myAnswer
                    ? pickText(
                        lang,
                        `${partnerDisplayName}'s answer stays sealed until they respond today too.`,
                        `La réponse de ${partnerDisplayName} reste secrète jusqu’à sa participation.`,
                        `Jawab ${partnerDisplayName} baqi mkhazzi hta yjaweb hta howa l-youm.`
                      )
                    : pickText(
                        lang,
                        `Submit your answer first to unlock ${partnerDisplayName}'s reflection once ready.`,
                        `Réponds d’abord pour découvrir la réponse de ${partnerDisplayName}.`,
                        `Jaweb lwel bach tchouf jawab ${partnerDisplayName}.`
                      )}
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SURPRISE CHALLENGES */}
      {activeSection === 'challenges' && (
        <section className="space-y-4">
          {challenges.map((ch) => (
            <div
              key={ch.id}
              className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#7A1C3D] dark:text-[#E67A9E] mb-1">
                    <Sparkles size={14} />
                    <span>{ch.category}</span>
                  </div>
                  <h3 className="text-xl font-semibold">
                    {pickText(lang, ch.titleEn, ch.titleFr, ch.titleDarija)}
                  </h3>
                  <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                    {pickText(lang, ch.promptEn, ch.promptFr, ch.promptDarija)}
                  </p>
                </div>
                {ch.bothCompleted && (
                  <CheckCircle2 className="text-[#2D6A4F] dark:text-[#6EE7B7] shrink-0" size={22} />
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <textarea
                  rows={2}
                  aria-label={pickText(lang, ch.titleEn, ch.titleFr, ch.titleDarija)}
                  value={challengeDrafts[ch.id] ?? ''}
                  onChange={(e) =>
                    setChallengeDrafts((prev) => ({ ...prev, [ch.id]: e.target.value }))
                  }
                  placeholder={pickText(
                    lang,
                    'Write your response here...',
                    'Écris ta réponse ici...',
                    'Kteb jawabek hna...'
                  )}
                  className="flex-1 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
                />
                <button
                  type="button"
                  disabled={challengeSavingId === ch.id || !(challengeDrafts[ch.id] ?? '').trim()}
                  onClick={() => void handleChallengeSubmit(ch.id)}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm shrink-0 self-start disabled:opacity-50"
                >
                  {challengeSavingId === ch.id
                    ? '...'
                    : ch.mySubmission
                      ? pickText(lang, 'Update', 'Modifier', 'Baddal')
                      : pickText(lang, 'Submit', 'Envoyer', 'Sifet')}
                </button>
              </div>

              {ch.bothCompleted && ch.partnerSubmission ? (
                <div className="rounded-2xl bg-[#F5EFF3] dark:bg-[#261C2B] p-4">
                  <p className="text-xs font-semibold text-[#7A1C3D] dark:text-[#E67A9E] mb-1">
                    {partnerDisplayName}
                  </p>
                  <p className="text-sm text-[#231820] dark:text-[#FAF5F7]">
                    {ch.partnerSubmission.responseText}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] flex items-center gap-1.5">
                  <Lock size={13} />
                  {ch.partnerHasSubmitted
                    ? pickText(
                        lang,
                        `${partnerDisplayName} completed this challenge—submit yours to reveal!`,
                        `${partnerDisplayName} a relevé ce défi—envoie ta réponse pour révéler !`,
                        `${partnerDisplayName} dar had t-tahaddi—sifet dyalk bach yban!`
                      )
                    : pickText(
                        lang,
                        `Reveals automatically once both Idriss and Imane respond.`,
                        `Dévoilé dès que vous aurez tous les deux répondu.`,
                        `Ghadi yban mlli tjawbo bjouj.`
                      )}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {/* SECRET LETTERS */}
      {activeSection === 'letters' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Compose Letter */}
          <form
            onSubmit={handleSendLetter}
            className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 text-[#7A1C3D] dark:text-[#E67A9E]">
              <Mail size={20} />
              <h2 className="text-xl font-semibold text-[#231820] dark:text-[#FAF5F7]">
                {pickText(
                  lang,
                  `Write to ${partnerDisplayName}`,
                  `Écrire à ${partnerDisplayName}`,
                  `Kteb briya l ${partnerDisplayName}`
                )}
              </h2>
            </div>

            <div>
              <label htmlFor="letter-title" className="block text-xs font-medium mb-1.5">
                {pickText(lang, 'Letter Title', 'Titre de la lettre', '3onwan l-briya')}
              </label>
              <input
                id="letter-title"
                type="text"
                required
                maxLength={120}
                value={letterTitle}
                onChange={(e) => setLetterTitle(e.target.value)}
                placeholder={pickText(
                  lang,
                  'Open when you miss me...',
                  'Ouvre quand je te manque...',
                  'Hallha mlli twahachtini...'
                )}
                className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
              />
            </div>

            <div>
              <label htmlFor="letter-unlock-date" className="block text-xs font-medium mb-1.5">
                {pickText(
                  lang,
                  'Optional Unlock Date (Time-Capsule)',
                  'Date d’ouverture optionnelle (Capsule)',
                  'Tarikh l-fath (ikhtiyari)'
                )}
              </label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3.5 top-3.5 text-[#6E5D68]" />
                <input
                  id="letter-unlock-date"
                  type="date"
                  value={letterUnlockDate}
                  onChange={(e) => setLetterUnlockDate(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] pl-10 pr-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
                />
              </div>
              <p className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                {pickText(
                  lang,
                  'Leave empty to deliver immediately, or pick a future date to keep it sealed.',
                  'Laisse vide pour livrer tout de suite, ou choisis une date future.',
                  'Khalliha khawiya bach tawsal daba, wla khtar tarikh f l-mostaqbal.'
                )}
              </p>
            </div>

            <div>
              <label htmlFor="letter-body" className="block text-xs font-medium mb-1.5">
                {pickText(lang, 'Your Message', 'Ton message', 'Risala dyalk')}
              </label>
              <textarea
                id="letter-body"
                required
                rows={5}
                maxLength={4000}
                value={letterBody}
                onChange={(e) => setLetterBody(e.target.value)}
                placeholder={pickText(
                  lang,
                  'Write something unforgettable...',
                  'Écris quelque chose d’inoubliable...',
                  'Kteb chi klam ma ytensach...'
                )}
                className="w-full rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
              />
            </div>

            <button
              type="submit"
              disabled={letterSending || !letterTitle.trim() || !letterBody.trim()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm disabled:opacity-50"
            >
              <Send size={16} />
              {letterSending
                ? pickText(lang, 'Sealing...', 'Envoi...', 'Kansifto...')
                : pickText(lang, 'Seal & Send Letter', 'Sceller & Envoyer', 'Sifet l-Briya')}
            </button>
          </form>

          {/* Inbox & Sent */}
          <div className="lg:col-span-7 space-y-6">
            {/* Sealed future letters */}
            {letters.sealedIncoming.length > 0 && (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3">
                <h3 className="text-base font-semibold flex items-center gap-2">
                  <Clock size={16} className="text-[#A67C52]" />
                  {pickText(
                    lang,
                    'Time-Sealed Letters Waiting for You',
                    'Lettres Scellées en Attente',
                    'Briyat Mkhazzin hta l Waqthom'
                  )}
                </h3>
                {letters.sealedIncoming.map((sl) => (
                  <div
                    key={sl.id}
                    className="rounded-2xl bg-[#FBF6F8] dark:bg-[#261C2B] p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <Lock size={16} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                      <span className="text-sm font-medium">
                        {pickText(
                          lang,
                          `A secret letter from ${partnerDisplayName}`,
                          `Une lettre secrète de ${partnerDisplayName}`,
                          `Briya sirriya mn ${partnerDisplayName}`
                        )}
                      </span>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#A67C52]">
                      {sl.unlockDate}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Received Letters */}
            <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              <h3 className="text-lg font-semibold">
                {pickText(
                  lang,
                  `Letters From ${partnerDisplayName}`,
                  `Lettres de ${partnerDisplayName}`,
                  `Briyat mn ${partnerDisplayName}`
                )}
              </h3>
              {letters.received.length === 0 ? (
                <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                  {pickText(
                    lang,
                    'No unlocked letters yet—send the first surprise note!',
                    'Aucune lettre reçue pour le moment.',
                    'Mazal ma waslat hta briya.'
                  )}
                </p>
              ) : (
                <div className="space-y-3">
                  {letters.received.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-5"
                    >
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <h4 className="font-semibold text-base">{item.title}</h4>
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => void handleMarkLetterRead(item.id)}
                            className="text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E] underline shrink-0"
                          >
                            {pickText(lang, 'Mark read', 'Marquer lu', 'Qrit-ha')}
                          </button>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap text-[#3D2E38] dark:text-[#E5DAE3]">
                        {item.body}
                      </p>
                      <p className="mt-3 text-[11px] text-[#6E5D68] dark:text-[#B9A9B8]">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Letters */}
            {letters.sent.length > 0 && (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-3">
                <h3 className="text-base font-semibold">
                  {pickText(lang, 'Sent by You', 'Envoyées par toi', 'Li Sifatti')}
                </h3>
                {letters.sent.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-[#F5EFF3] dark:bg-[#261C2B] p-4 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                        {item.unlockDate
                          ? `${pickText(lang, 'Unlocks', 'Ouverture', 'Kat-hall')} ${item.unlockDate}`
                          : pickText(lang, 'Delivered immediately', 'Livrée immédiatement', 'Waslat nichan')}
                      </p>
                    </div>
                    <CheckCircle2 size={16} className="text-[#2D6A4F] dark:text-[#6EE7B7] shrink-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
