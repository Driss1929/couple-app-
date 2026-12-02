import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  Camera,
  Check,
  Compass,
  Dice5,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { apiFetch, ApiError } from '../lib/api.ts';
import { pickText, UI_COPY } from '../lib/i18n.ts';
import { resizeImageToDataUrl } from '../lib/imageUpload.ts';
import type { DateIdea } from '../data/extras.ts';
import type { LanguageCode } from '../types/quiz.ts';
import type { AuthUser } from '../middleware/auth.ts';

interface MemoryItem {
  id: number;
  authorId: number;
  authorName: string;
  title: string;
  story: string;
  memoryDate: string;
  location: string;
  imageUrl: string;
  mood: string;
  createdAt: string;
}

interface BucketItem {
  id: number;
  creatorId: number;
  creatorName: string;
  title: string;
  description: string;
  category: string;
  targetDate: string;
  isCompleted: boolean;
  completedAt: string | null;
}

interface MemoriesAndBucketViewProps {
  mode: 'memories' | 'bucket';
  user: AuthUser;
  lang: LanguageCode;
  onDataUpdated: () => void;
}

const DEFAULT_MEMORY_COVER = '/src/assets/images/memory_placeholder_cover_1796246863404.jpg';

export function MemoriesAndBucketView({
  mode,
  user,
  lang,
  onDataUpdated,
}: MemoriesAndBucketViewProps) {
  const copy = UI_COPY[lang];

  // Memories state
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [memTitle, setMemTitle] = useState('');
  const [memStory, setMemStory] = useState('');
  const [memDate, setMemDate] = useState(new Date().toISOString().slice(0, 10));
  const [memLocation, setMemLocation] = useState('');
  const [memMood, setMemMood] = useState('romantic');
  const [memImageUrl, setMemImageUrl] = useState('');
  const [memSaving, setMemSaving] = useState(false);

  // Bucket List & Date Ideas state
  const [bucketItems, setBucketItems] = useState<BucketItem[]>([]);
  const [goalTitle, setGoalTitle] = useState('');
  const [goalDesc, setGoalDesc] = useState('');
  const [goalCategory, setGoalCategory] = useState('travel');
  const [goalFilter, setGoalFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [goalSaving, setGoalSaving] = useState(false);

  const [dateVibe, setDateVibe] = useState<'all' | 'romantic' | 'affordable' | 'creative' | 'funny'>('all');
  const [dateIdeas, setDateIdeas] = useState<DateIdea[]>([]);
  const [pickedIdeaIdx, setPickedIdeaIdx] = useState(0);

  const [error, setError] = useState<string | null>(null);

  const loadMemories = async () => {
    try {
      const res = await apiFetch<{ memories: MemoryItem[] }>('/api/memories');
      setMemories(res.memories);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load memory wall.');
    }
  };

  const loadBucketAndDates = async (vibe = dateVibe) => {
    try {
      const [bRes, dRes] = await Promise.all([
        apiFetch<{ items: BucketItem[] }>('/api/bucket-list'),
        apiFetch<{ ideas: DateIdea[] }>(`/api/date-ideas?vibe=${encodeURIComponent(vibe)}`),
      ]);
      setBucketItems(bRes.items);
      setDateIdeas(dRes.ideas);
      setPickedIdeaIdx(0);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load bucket list.');
    }
  };

  useEffect(() => {
    setError(null);
    if (mode === 'memories') {
      void loadMemories();
    } else {
      void loadBucketAndDates(dateVibe);
    }
  }, [mode]);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    try {
      const resized = await resizeImageToDataUrl(file, 1280, 0.86);
      setMemImageUrl(resized);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process the selected photo.');
    }
  };

  const handleAddMemory = async (e: FormEvent) => {
    e.preventDefault();
    if (!memTitle.trim() || !memStory.trim()) return;
    setMemSaving(true);
    setError(null);
    try {
      await apiFetch('/api/memories', {
        method: 'POST',
        body: JSON.stringify({
          title: memTitle.trim(),
          story: memStory.trim(),
          memoryDate: memDate,
          location: memLocation.trim(),
          mood: memMood,
          imageUrl: memImageUrl,
        }),
      });
      setMemTitle('');
      setMemStory('');
      setMemLocation('');
      setMemImageUrl('');
      await loadMemories();
      onDataUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save memory.');
    } finally {
      setMemSaving(false);
    }
  };

  const handleDeleteMemory = async (id: number) => {
    try {
      await apiFetch(`/api/memories/${id}`, { method: 'DELETE' });
      await loadMemories();
      onDataUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete memory.');
    }
  };

  const handleAddGoal = async (e: FormEvent) => {
    e.preventDefault();
    if (!goalTitle.trim()) return;
    setGoalSaving(true);
    setError(null);
    try {
      await apiFetch('/api/bucket-list', {
        method: 'POST',
        body: JSON.stringify({
          title: goalTitle.trim(),
          description: goalDesc.trim(),
          category: goalCategory,
        }),
      });
      setGoalTitle('');
      setGoalDesc('');
      await loadBucketAndDates(dateVibe);
      onDataUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add goal.');
    } finally {
      setGoalSaving(false);
    }
  };

  const handleToggleGoal = async (item: BucketItem) => {
    try {
      await apiFetch(`/api/bucket-list/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: !item.isCompleted }),
      });
      await loadBucketAndDates(dateVibe);
      onDataUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update goal.');
    }
  };

  const handleDeleteGoal = async (id: number) => {
    try {
      await apiFetch(`/api/bucket-list/${id}`, { method: 'DELETE' });
      await loadBucketAndDates(dateVibe);
      onDataUpdated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not remove goal.');
    }
  };

  const handleVibeChange = (vibe: typeof dateVibe) => {
    setDateVibe(vibe);
    void loadBucketAndDates(vibe);
  };

  const handleShuffleDate = () => {
    if (dateIdeas.length <= 1) return;
    setPickedIdeaIdx((prev) => (prev + 1) % dateIdeas.length);
  };

  const filteredGoals = bucketItems.filter((item) => {
    if (goalFilter === 'pending') return !item.isCompleted;
    if (goalFilter === 'done') return item.isCompleted;
    return true;
  });

  const activeIdea = dateIdeas[pickedIdeaIdx] ?? null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      {error && (
        <div role="alert" className="rounded-2xl border border-[#C1121F]/30 bg-[#FFF0F1] dark:bg-[#3A161D] px-4 py-3 text-sm text-[#9B1C26] dark:text-[#F8A8B0]">
          {error}
        </div>
      )}

      {mode === 'memories' ? (
        <>
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">
              {copy.memoryWallTitle}
            </h1>
            <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
              {pickText(
                lang,
                'A shared timeline of moments, laughs, trips, and quiet evenings.',
                'Votre album partagé de sourires, voyages et doux instants.',
                'Chariq dyal dikrayatkom, d-dahk w l-lahadat z-zwina.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Add Memory Form */}
            <form
              onSubmit={handleAddMemory}
              className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#7A1C3D] dark:text-[#E67A9E]">
                <Camera size={18} />
                <h2 className="text-lg font-semibold text-[#231820] dark:text-[#FAF5F7]">
                  {pickText(lang, 'Add a Memory', 'Ajouter un Souvenir', 'Zid Dikra')}
                </h2>
              </div>

              <div>
                <label htmlFor="mem-title" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Title', 'Titre', 'L-3onwan')}
                </label>
                <input
                  id="mem-title"
                  type="text"
                  required
                  value={memTitle}
                  onChange={(e) => setMemTitle(e.target.value)}
                  placeholder={pickText(
                    lang,
                    'Late night mint tea in Rabat...',
                    'Thé à la menthe tard le soir...',
                    'Atay b na3na3 f l-lil...'
                  )}
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="mem-date" className="block text-xs font-medium mb-1">
                    {pickText(lang, 'Date', 'Date', 'Tarikh')}
                  </label>
                  <input
                    id="mem-date"
                    type="date"
                    value={memDate}
                    onChange={(e) => setMemDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="mem-mood" className="block text-xs font-medium mb-1">
                    {pickText(lang, 'Mood', 'Ambiance', 'L-jaw')}
                  </label>
                  <select
                    id="mem-mood"
                    value={memMood}
                    onChange={(e) => setMemMood(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3 text-sm"
                  >
                    <option value="romantic">Romantic</option>
                    <option value="funny">Funny</option>
                    <option value="adventure">Adventure</option>
                    <option value="cozy">Cozy</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="mem-location" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Location (optional)', 'Lieu (optionnel)', 'L-blasa (ikhtiyari)')}
                </label>
                <input
                  id="mem-location"
                  type="text"
                  value={memLocation}
                  onChange={(e) => setMemLocation(e.target.value)}
                  placeholder="Casablanca / Marrakech / Cozy Café..."
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="mem-photo" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Photo (optional)', 'Photo (optionnelle)', 'Tswira (ikhtiyariya)')}
                </label>
                <input
                  id="mem-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => void handlePhotoUpload(e)}
                  className="w-full text-xs text-[#6E5D68] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#F5EFF3] file:text-[#7A1C3D] file:font-medium"
                />
                {memImageUrl && (
                  <div className="mt-2 relative rounded-xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E]">
                    <img
                      src={memImageUrl}
                      alt="Memory preview"
                      className="w-full h-32 object-cover"
                    />
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="mem-story" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Story', 'Histoire', 'L-qissa')}
                </label>
                <textarea
                  id="mem-story"
                  required
                  rows={4}
                  value={memStory}
                  onChange={(e) => setMemStory(e.target.value)}
                  placeholder={pickText(
                    lang,
                    'What made this moment special?',
                    'Qu’est-ce qui a rendu ce moment unique ?',
                    'Chno khalla had l-lahda zwina?'
                  )}
                  className="w-full rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-3.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={memSaving || !memTitle.trim() || !memStory.trim()}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm disabled:opacity-50"
              >
                <Plus size={16} />
                {memSaving
                  ? pickText(lang, 'Saving...', 'Enregistrement...', 'Kanhafdo...')
                  : pickText(lang, 'Pin to Memory Wall', 'Épingler le souvenir', 'Zid l Hayt D-Dikrayat')}
              </button>
            </form>

            {/* Timeline */}
            <div className="lg:col-span-7 space-y-4">
              {memories.length === 0 ? (
                <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] overflow-hidden">
                  <img
                    src={DEFAULT_MEMORY_COVER}
                    alt="Warm scrapbook cover"
                    referrerPolicy="no-referrer"
                    className="w-full h-52 object-cover"
                  />
                  <div className="p-6 text-center">
                    <h3 className="text-lg font-semibold mb-1">
                      {pickText(
                        lang,
                        'Your Memory Wall awaits its first chapter',
                        'Votre mur attend son premier souvenir',
                        'Hayt D-Dikrayat kaytsenna awel dikra'
                      )}
                    </h3>
                    <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
                      {pickText(
                        lang,
                        'Pin 3 memories together to unlock the Memory Masters badge.',
                        'Ajoutez 3 souvenirs ensemble pour débloquer le trophée Gardiens des Souvenirs.',
                        'Zido 3 dikrayat bach t-hall injaz Hafidin D-Dikrayat.'
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                memories.map((m) => (
                  <article
                    key={m.id}
                    className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] overflow-hidden"
                  >
                    {m.imageUrl && (
                      <img
                        src={m.imageUrl}
                        alt={m.title}
                        referrerPolicy="no-referrer"
                        className="w-full max-h-72 object-cover"
                      />
                    )}
                    <div className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-3 text-xs text-[#6E5D68] dark:text-[#B9A9B8] mb-1">
                            <span className="font-mono">{m.memoryDate}</span>
                            {m.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin size={12} /> {m.location}
                              </span>
                            )}
                            <span>· {m.authorName}</span>
                          </div>
                          <h3 className="text-xl font-semibold">{m.title}</h3>
                        </div>
                        {m.authorId === user.id && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteMemory(m.id)}
                            aria-label={`Delete memory ${m.title}`}
                            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6E5D68] hover:text-[#C1121F] hover:bg-[#FFF0F1] dark:hover:bg-[#3A161D] transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-[#3D2E38] dark:text-[#E5DAE3] whitespace-pre-wrap">
                        {m.story}
                      </p>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        </>
      ) : (
        /* BUCKET LIST & DATE IDEA GENERATOR */
        <div className="space-y-8">
          {/* Date Generator */}
          <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 sm:p-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-semibold flex items-center gap-2">
                  <Sparkles size={20} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
                  {copy.dateGeneratorTitle}
                </h1>
                <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                  {pickText(
                    lang,
                    'Pick a mood and shuffle a date idea you can try this week.',
                    'Choisis une ambiance et découvre une idée de rendez-vous.',
                    'Khtar l-jaw w qalleb 3la chi kharja zwina.'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleShuffleDate}
                className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm shrink-0"
              >
                <Dice5 size={17} />
                {pickText(lang, 'Shuffle Idea', 'Autre Idée', 'Fikra Okhra')}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {(['all', 'romantic', 'affordable', 'creative', 'funny'] as const).map((vibe) => (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => handleVibeChange(vibe)}
                  className={`min-h-[40px] px-4 py-1.5 rounded-xl text-xs font-medium capitalize transition-colors ${
                    dateVibe === vibe
                      ? 'bg-[#231820] text-white dark:bg-[#FAF5F7] dark:text-[#120D14]'
                      : 'bg-[#F5EFF3] dark:bg-[#261C2B] text-[#6E5D68] dark:text-[#B9A9B8]'
                  }`}
                >
                  {vibe}
                </button>
              ))}
            </div>

            {activeIdea && (
              <div className="rounded-2xl bg-[#FCF8F7] dark:bg-[#261C2B] border border-[#EAE0E5] dark:border-[#38293E] p-5">
                <h2 className="text-xl font-semibold">{activeIdea.title[lang]}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5E4E58] dark:text-[#CBBCC9]">
                  {activeIdea.description[lang]}
                </p>
                <p className="mt-3 text-xs font-medium text-[#7A1C3D] dark:text-[#E67A9E]">
                  {activeIdea.estimatedCost[lang]} · {activeIdea.duration}
                </p>
              </div>
            )}
          </section>

          {/* Bucket List */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleAddGoal}
              className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#7A1C3D] dark:text-[#E67A9E]">
                <Compass size={18} />
                <h2 className="text-lg font-semibold text-[#231820] dark:text-[#FAF5F7]">
                  {pickText(lang, 'Add Shared Goal', 'Ajouter un Rêve', 'Zid Hadaf Mochtarak')}
                </h2>
              </div>

              <div>
                <label htmlFor="goal-title" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Dream / Goal', 'Objectif / Rêve', 'L-hadaf')}
                </label>
                <input
                  id="goal-title"
                  type="text"
                  required
                  value={goalTitle}
                  onChange={(e) => setGoalTitle(e.target.value)}
                  placeholder={pickText(
                    lang,
                    'Watch sunrise in Chefchaouen...',
                    'Voir le lever du soleil à Chefchaouen...',
                    'Nchoufo ch-choroq f Chefchaouen...'
                  )}
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="goal-category" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Category', 'Catégorie', 'N-naw3')}
                </label>
                <select
                  id="goal-category"
                  value={goalCategory}
                  onChange={(e) => setGoalCategory(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] px-3 text-sm"
                >
                  <option value="travel">Travel</option>
                  <option value="food">Food & Cooking</option>
                  <option value="milestone">Milestone</option>
                  <option value="adventure">Adventure</option>
                </select>
              </div>

              <div>
                <label htmlFor="goal-desc" className="block text-xs font-medium mb-1">
                  {pickText(lang, 'Notes (optional)', 'Notes (optionnel)', 'Molahadat')}
                </label>
                <textarea
                  id="goal-desc"
                  rows={3}
                  value={goalDesc}
                  onChange={(e) => setGoalDesc(e.target.value)}
                  className="w-full rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-3 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={goalSaving || !goalTitle.trim()}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-medium text-sm disabled:opacity-50"
              >
                <Plus size={16} />
                {goalSaving
                  ? '...'
                  : pickText(lang, 'Add to Bucket List', 'Ajouter à la Bucket List', 'Zid l Bucket List')}
              </button>
            </form>

            <div className="lg:col-span-7 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">{copy.bucketListTitle}</h2>
                <div className="inline-flex rounded-xl p-1 bg-[#F5EFF3] dark:bg-[#261C2B]">
                  {(['all', 'pending', 'done'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setGoalFilter(f)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-medium capitalize ${
                        goalFilter === f
                          ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                          : 'text-[#6E5D68] dark:text-[#B9A9B8]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {filteredGoals.length === 0 ? (
                <p className="text-sm text-[#6E5D68] dark:text-[#B9A9B8] py-4">
                  {pickText(
                    lang,
                    'No bucket list dreams here yet—add your first dream together!',
                    'Aucun rêve dans cette liste pour le moment.',
                    'Mazal ma kaynch ahdaf hna.'
                  )}
                </p>
              ) : (
                <ul className="space-y-3">
                  {filteredGoals.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#261C2B] p-4 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleGoal(item)}
                          aria-label={
                            item.isCompleted
                              ? `Mark ${item.title} incomplete`
                              : `Mark ${item.title} completed`
                          }
                          className={`mt-0.5 min-w-[28px] min-h-[28px] rounded-lg border flex items-center justify-center transition-colors ${
                            item.isCompleted
                              ? 'bg-[#2D6A4F] border-[#2D6A4F] text-white'
                              : 'border-[#C9B7C2] dark:border-[#513C57]'
                          }`}
                        >
                          {item.isCompleted && <Check size={15} />}
                        </button>
                        <div>
                          <p
                            className={`text-sm font-medium ${
                              item.isCompleted ? 'line-through text-[#8D7B86]' : ''
                            }`}
                          >
                            {item.title}
                          </p>
                          {item.description && (
                            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] mt-1">
                              {item.description}
                            </p>
                          )}
                          <p className="text-[11px] text-[#8D7B86] mt-1">
                            {item.category} · {item.creatorName}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleDeleteGoal(item.id)}
                        aria-label={`Remove goal ${item.title}`}
                        className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#6E5D68] hover:text-[#C1121F]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
