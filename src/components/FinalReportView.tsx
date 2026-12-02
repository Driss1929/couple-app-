import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Heart,
  Info,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { apiFetch, ApiError } from '../lib/api.ts';
import { pickText, UI_COPY } from '../lib/i18n.ts';
import type { FinalRelationshipReport } from '../lib/scoring.ts';
import type { DateIdea } from '../data/extras.ts';
import type { LanguageCode } from '../types/quiz.ts';

interface FinalReportResponse {
  report: FinalRelationshipReport;
  dateIdeas: DateIdea[];
}

interface FinalReportViewProps {
  lang: LanguageCode;
  onBack: () => void;
}

export function FinalReportView({ lang, onBack }: FinalReportViewProps) {
  const copy = UI_COPY[lang];
  const [data, setData] = useState<FinalReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<FinalReportResponse>('/api/final-report');
        if (active) setData(res);
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : 'Unable to load Grand Relationship Report.');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <div className="inline-block w-10 h-10 rounded-full border-2 border-[#7A1C3D] border-t-transparent animate-spin" />
        <p className="mt-4 text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
          {pickText(lang, 'Compiling your 50-chapter story...', 'Préparation de votre grand bilan en 50 chapitres...', 'Kanwajdo t-taqrir l-kabir dyal 50 fassl...')}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center">
          <Heart className="mx-auto text-[#7A1C3D] dark:text-[#E67A9E] mb-4" size={32} />
          <h2 className="text-2xl font-semibold mb-2">{copy.finalReportTitle}</h2>
          <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mb-6">{error}</p>
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm"
          >
            {copy.backToJourney}
          </button>
        </div>
      </div>
    );
  }

  const { report, dateIdeas } = data;
  const radarData = report.dimensions.map((d) => ({
    dimension: d.label,
    score: d.score,
    fullMark: 100,
  }));

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-8">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] text-sm font-medium hover:bg-[#F5EFF3] dark:hover:bg-[#261C2B] transition-colors"
        >
          <ArrowLeft size={16} />
          {copy.backToJourney}
        </button>
      </div>

      {/* Hero Summary */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-gradient-to-br from-[#7A1C3D] to-[#4A1026] text-white p-6 sm:p-10 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-widest text-[#F7D7E2] mb-2">
              {pickText(lang, '50 Chapters Completed Together', '50 Chapitres Complétés Ensemble', '50 Fassl Kamlin Bjouj')}
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              {copy.finalReportTitle}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed">
              {pickText(
                lang,
                'Every choice, prediction, and heartfelt reflection from Idriss & Imane across 1,540 moments, unified into one keepsake dossier.',
                'Chaque choix, prédiction et confidence d’Idriss et Imane à travers 1 540 moments, réunis dans votre dossier souvenir.',
                'Kol ikhtiyar w tawaqo3 w hadra mn l-qalb dyal Idriss w Imane f 1,540 so2al, majmou3in hna.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center">
              <div className="text-2xl sm:text-3xl font-semibold tabular-nums">
                {report.overallSimilarityScore}%
              </div>
              <div className="mt-1 text-xs text-white/80">
                {pickText(lang, 'Overall Sync', 'Harmonie', 'Tachaboh')}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center">
              <div className="text-2xl sm:text-3xl font-semibold tabular-nums">
                {report.howWellIdrissKnowsImane}%
              </div>
              <div className="mt-1 text-xs text-white/80">
                {pickText(lang, 'Idriss → Imane', 'Idriss → Imane', 'Idriss → Imane')}
              </div>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4 text-center">
              <div className="text-2xl sm:text-3xl font-semibold tabular-nums">
                {report.howWellImaneKnowsIdriss}%
              </div>
              <div className="mt-1 text-xs text-white/80">
                {pickText(lang, 'Imane → Idriss', 'Imane → Idriss', 'Imane → Idriss')}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Radar Chart & Dimension Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6">
          <h2 className="text-xl font-semibold mb-1">
            {pickText(lang, '8 Relationship Dimensions', '8 Dimensions du Couple', '8 Ab3ad dyal l-3alaqa')}
          </h2>
          <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mb-4">
            {pickText(
              lang,
              'Computed directly from your aligned and contrasting answers across all chapters.',
              'Calculé directement à partir de vos réponses à travers tous les chapitres.',
              'Mahsoub mn ajwibatkom l-haqiqiya f jami3 l-fosol.'
            )}
          </p>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#D8C7D0" />
                <PolarAngleAxis
                  dataKey="dimension"
                  tick={{ fill: '#6E5D68', fontSize: 12 }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Compatibility"
                  dataKey="score"
                  stroke="#7A1C3D"
                  fill="#9D2951"
                  fillOpacity={0.35}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-4">
              {pickText(lang, 'Dimension Scores', 'Scores par Dimension', 'Nata2ij kol Bo3d')}
            </h2>
            <div className="space-y-3">
              {report.dimensions.map((dim) => (
                <div key={dim.dimension}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-[#231820] dark:text-[#FAF5F7]">
                      {dim.label}
                    </span>
                    <span className="font-semibold tabular-nums text-[#7A1C3D] dark:text-[#E67A9E]">
                      {dim.score}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5EFF3] dark:bg-[#261C2B] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#7A1C3D] dark:bg-[#E06C93]"
                      style={{ width: `${dim.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-[#F5EFF3] dark:bg-[#261C2B] p-4 flex items-start gap-3">
            <Info size={18} className="text-[#7A1C3D] dark:text-[#E67A9E] shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-[#5E4E58] dark:text-[#CBBCC9]">
              {report.disclaimer}
            </p>
          </div>
        </div>
      </section>

      {/* Top 10 Commonalities & Top 10 Differences */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <CheckCircle2 className="text-[#2D6A4F] dark:text-[#6EE7B7]" size={20} />
            <h2 className="text-xl font-semibold">
              {pickText(lang, 'Top Shared Wavelengths', 'Vos Plus Grands Points Communs', 'Ahsen Hajat Mtafqin Fihom')}
            </h2>
          </div>
          {report.topCommonalities.length === 0 ? (
            <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
              {pickText(lang, 'No matching highlights recorded yet.', 'Aucun point commun enregistré pour le moment.', 'Mazal ma kaynch hta tafawq msajjal.')}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {report.topCommonalities.map((item, idx) => (
                <li
                  key={`${item.chapterNumber}-${idx}`}
                  className="rounded-2xl bg-[#FBF6F8] dark:bg-[#261C2B] p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
                      Ch. {item.chapterNumber}
                    </span>
                    <p className="text-sm text-[#231820] dark:text-[#FAF5F7] mt-0.5">
                      {pickText(lang, item.promptEn, item.promptFr, item.promptDarija)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums text-[#2D6A4F] dark:text-[#6EE7B7] shrink-0">
                    {item.score}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <Volume2 className="text-[#A67C52] dark:text-[#E7C093]" size={20} />
            <h2 className="text-xl font-semibold">
              {pickText(lang, 'Top Contrasting Angles', 'Vos Plus Belles Différences', 'Ikhtilafat li Katkammalkom')}
            </h2>
          </div>
          {report.topDifferences.length === 0 ? (
            <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
              {pickText(lang, 'You agreed on almost every gradable question!', 'Vous êtes d’accord sur presque tout !', 'Ttafaqto 3la kolchi taqriban!')}
            </p>
          ) : (
            <ul className="space-y-2.5">
              {report.topDifferences.map((item, idx) => (
                <li
                  key={`${item.chapterNumber}-${idx}`}
                  className="rounded-2xl bg-[#FBF6F8] dark:bg-[#261C2B] p-3.5"
                >
                  <span className="text-[11px] font-medium text-[#A67C52] dark:text-[#E7C093]">
                    Ch. {item.chapterNumber}
                  </span>
                  <p className="text-sm text-[#231820] dark:text-[#FAF5F7] mt-0.5">
                    {pickText(lang, item.promptEn, item.promptFr, item.promptDarija)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Personalized Date Ideas */}
      <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6">
        <div className="flex items-center gap-2.5 mb-4">
          <Sparkles className="text-[#7A1C3D] dark:text-[#E67A9E]" size={20} />
          <h2 className="text-xl font-semibold">
            {pickText(lang, 'Date Nights Tailored for Your Next Chapter', 'Rendez-vous Recommandés Pour la Suite', 'Khrijat Moqtaraha Lkom')}
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dateIdeas.map((idea) => (
            <div
              key={idea.id}
              className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="font-semibold text-base text-[#231820] dark:text-[#FAF5F7]">
                  {idea.title[lang]}
                </h3>
                <Award size={16} className="text-[#A67C52] shrink-0" />
              </div>
              <p className="text-sm text-[#5E4E58] dark:text-[#CBBCC9] leading-relaxed">
                {idea.description[lang]}
              </p>
              <p className="mt-2.5 text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
                {idea.estimatedCost[lang]} · {idea.duration}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
