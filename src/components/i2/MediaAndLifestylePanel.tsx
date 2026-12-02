import { useCallback, useEffect, useState } from 'react';
import {
  ChefHat,
  CreditCard,
  Film,
  Music,
  Plane,
  Plus,
  Scale,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import type {
  DecisionPollItem,
  RadioTrackItem,
  RecipeItem,
  SubscriptionItem,
  TravelPlanItem,
  WatchMediaItem,
} from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface MediaAndLifestylePanelProps {
  viewer: PartnerUsername;
  partnerName: string;
  onSyncTasks?: () => Promise<void> | void;
}

export function MediaAndLifestylePanel({ viewer, partnerName, onSyncTasks }: MediaAndLifestylePanelProps) {
  const [sub, setSub] = useState<'watch' | 'radio' | 'recipes' | 'travel' | 'subs' | 'decisions'>('watch');
  const [watchList, setWatchList] = useState<WatchMediaItem[]>([]);
  const [radio, setRadio] = useState<RadioTrackItem[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [travel, setTravel] = useState<TravelPlanItem[]>([]);
  const [subs, setSubs] = useState<SubscriptionItem[]>([]);
  const [decisions, setDecisions] = useState<DecisionPollItem[]>([]);

  // Watch countdown
  const [countdownSec, setCountdownSec] = useState<number | null>(null);
  const [wTitle, setWTitle] = useState('');
  const [wKind, setWKind] = useState<'movie' | 'series'>('movie');

  // Radio
  const [rTitle, setRTitle] = useState('');
  const [rArtist, setRArtist] = useState('');
  const [rNote, setRNote] = useState('');

  // Recipe
  const [recTitle, setRecTitle] = useState('');
  const [recIngs, setRecIngs] = useState('');
  const [recInst, setRecInst] = useState('');
  const [groceryBanner, setGroceryBanner] = useState<string | null>(null);

  // Travel + currency helper (manual offline reference rates)
  const [trDest, setTrDest] = useState('');
  const [trStart, setTrStart] = useState('');
  const [trBudget, setTrBudget] = useState('2500');
  const [madPreview, setMadPreview] = useState(1000);

  // Subscriptions
  const [subName, setSubName] = useState('');
  const [subAmt, setSubAmt] = useState('');

  // Decisions
  const [decTitle, setDecTitle] = useState('');
  const [decPros, setDecPros] = useState('');
  const [decCons, setDecCons] = useState('');

  const loadLifestyle = useCallback(async () => {
    const res = await apiFetch<{
      watchList: WatchMediaItem[];
      radioPlaylist: RadioTrackItem[];
      recipes: RecipeItem[];
      travelPlans: TravelPlanItem[];
      subscriptions: SubscriptionItem[];
      decisions: DecisionPollItem[];
    }>('/api/i2/lifestyle');
    setWatchList(res.watchList);
    setRadio(res.radioPlaylist);
    setRecipes(res.recipes);
    setTravel(res.travelPlans);
    setSubs(res.subscriptions);
    setDecisions(res.decisions);
  }, []);

  useEffect(() => {
    void loadLifestyle();
  }, [loadLifestyle, viewer]);

  useEffect(() => {
    if (countdownSec === null || countdownSec <= 0) return;
    const t = window.setTimeout(() => setCountdownSec((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [countdownSec]);

  return (
    <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'watch' as const, label: 'Watch Together', icon: Film },
          { id: 'radio' as const, label: 'Our Radio', icon: Music },
          { id: 'recipes' as const, label: 'Recipes & Grocery', icon: ChefHat },
          { id: 'travel' as const, label: 'Travel & MAD Calc', icon: Plane },
          { id: 'subs' as const, label: 'Subscriptions', icon: CreditCard },
          { id: 'decisions' as const, label: 'Decision Center', icon: Scale },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                sub === t.id ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]' : 'border-[#EAE0E5] dark:border-[#38293E]'
              }`}
            >
              <Icon size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {sub === 'watch' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 text-xs">
            <span>
              <strong>Sync Press-Play Countdown:</strong>{' '}
              {countdownSec === null
                ? 'Tap to sync a 3-2-1 start together.'
                : countdownSec === 0
                  ? 'PRESS PLAY NOW!'
                  : `Starting in ${countdownSec}...`}
            </span>
            <button
              type="button"
              onClick={() => setCountdownSec(3)}
              className="px-3 py-1.5 rounded-xl bg-[#7A1C3D] text-white font-semibold"
            >
              3-2-1 Play Sync
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={wTitle}
              onChange={(e) => setWTitle(e.target.value)}
              placeholder="Movie or series title..."
              className="flex-1 min-w-[180px] min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <select
              value={wKind}
              onChange={(e) => setWKind(e.target.value as 'movie' | 'series')}
              className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value="movie">Movie</option>
              <option value="series">Series</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!wTitle.trim()) return;
                await apiFetch('/api/i2/lifestyle/watch', {
                  method: 'POST',
                  body: JSON.stringify({ title: wTitle, kind: wKind }),
                });
                setWTitle('');
                await loadLifestyle();
              }}
              className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              + Watchlist
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {watchList.map((w) => (
              <div key={w.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3.5 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{w.title}</p>
                  <p className="text-[#6E5D68]">{w.kind} · {w.status}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <select
                    value={w.status}
                    onChange={async (e) => {
                      await apiFetch(`/api/i2/lifestyle/watch/${w.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: e.target.value }),
                      });
                      await loadLifestyle();
                    }}
                    className="rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-1.5 py-1 text-[11px]"
                  >
                    <option value="watchlist">Watchlist</option>
                    <option value="watching">Watching</option>
                    <option value="watched">Watched</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/lifestyle/watch/${w.id}`, { method: 'DELETE' });
                      await loadLifestyle();
                    }}
                    className="text-red-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'radio' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" value={rTitle} onChange={(e) => setRTitle(e.target.value)} placeholder="Song title..." className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="text" value={rArtist} onChange={(e) => setRArtist(e.target.value)} placeholder="Artist..." className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <div className="flex gap-2">
              <input type="text" value={rNote} onChange={(e) => setRNote(e.target.value)} placeholder="Why this song reminds me of you..." className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
              <button
                type="button"
                onClick={async () => {
                  if (!rTitle.trim()) return;
                  await apiFetch('/api/i2/lifestyle/radio', {
                    method: 'POST',
                    body: JSON.stringify({ title: rTitle, artist: rArtist, dedicationNote: rNote }),
                  });
                  setRTitle('');
                  setRArtist('');
                  setRNote('');
                  await loadLifestyle();
                }}
                className="min-h-[38px] px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
          {radio.map((t) => (
            <div key={t.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 flex items-center justify-between">
              <div>
                <p className="font-semibold">🎵 {t.title}{t.artist ? ` — ${t.artist}` : ''}</p>
                {t.dedicationNote && <p className="text-[#6E5D68]">{t.dedicationNote} (by {t.addedBy})</p>}
              </div>
              <button
                type="button"
                onClick={async () => {
                  await apiFetch(`/api/i2/lifestyle/radio/${t.id}`, { method: 'DELETE' });
                  await loadLifestyle();
                }}
                className="text-red-500"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      {sub === 'recipes' && (
        <div className="space-y-3 text-xs">
          {groceryBanner && <p className="text-[#2D6A4F] dark:text-[#6EE7B7] font-semibold">{groceryBanner}</p>}
          <div className="space-y-2 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4">
            <input type="text" value={recTitle} onChange={(e) => setRecTitle(e.target.value)} placeholder="Recipe title (e.g., Sunday Tagine Kefta)" className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="text" value={recIngs} onChange={(e) => setRecIngs(e.target.value)} placeholder="Ingredients separated by commas (tomatoes, cumin, kefta, eggs)" className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <div className="flex gap-2">
              <input type="text" value={recInst} onChange={(e) => setRecInst(e.target.value)} placeholder="Quick cooking notes..." className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
              <button
                type="button"
                onClick={async () => {
                  if (!recTitle.trim() || !recIngs.trim()) return;
                  await apiFetch('/api/i2/lifestyle/recipes', {
                    method: 'POST',
                    body: JSON.stringify({ title: recTitle, ingredients: recIngs, instructions: recInst }),
                  });
                  setRecTitle('');
                  setRecIngs('');
                  setRecInst('');
                  await loadLifestyle();
                }}
                className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
              >
                Save Recipe
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {recipes.map((r) => (
              <div key={r.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2">
                <p className="font-semibold text-sm">{r.title}</p>
                <p className="text-[#6E5D68]">Ingredients: {r.ingredients.join(', ')}</p>
                <button
                  type="button"
                  onClick={async () => {
                    const out = await apiFetch<{ addedCount: number }>(`/api/i2/lifestyle/recipes/${r.id}/to-grocery`, {
                      method: 'POST',
                    });
                    setGroceryBanner(`Added ${out.addedCount} ingredients to Shared Grocery List!`);
                    if (onSyncTasks) await onSyncTasks();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#2D6A4F] text-white font-semibold inline-flex items-center gap-1"
                >
                  <ShoppingCart size={13} /> Push to Grocery List
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'travel' && (
        <div className="space-y-4 text-xs">
          <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 flex flex-wrap items-center justify-between gap-2">
            <span>
              <strong>Offline MAD Reference Converter</strong> (approx. 10.8 MAD/EUR · 10.0 MAD/USD):
            </span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={madPreview}
                onChange={(e) => setMadPreview(Number(e.target.value) || 0)}
                className="w-24 h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] px-2 bg-white dark:bg-[#16101B]"
              />
              <span className="font-mono">
                MAD ≈ {(madPreview / 10.8).toFixed(1)} EUR / {(madPreview / 10.0).toFixed(1)} USD
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input type="text" value={trDest} onChange={(e) => setTrDest(e.target.value)} placeholder="Destination (e.g., Chefchaouen)" className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="date" value={trStart} onChange={(e) => setTrStart(e.target.value)} className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="number" value={trBudget} onChange={(e) => setTrBudget(e.target.value)} placeholder="Budget MAD" className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <button
              type="button"
              onClick={async () => {
                if (!trDest.trim()) return;
                await apiFetch('/api/i2/lifestyle/travel', {
                  method: 'POST',
                  body: JSON.stringify({ destination: trDest, startDate: trStart, estimatedBudgetMad: Number(trBudget) }),
                });
                setTrDest('');
                await loadLifestyle();
              }}
              className="min-h-[38px] rounded-xl bg-[#7A1C3D] text-white font-semibold"
            >
              + Create Trip Kit
            </button>
          </div>

          {travel.map((pl) => (
            <div key={pl.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">✈️ {pl.destination} ({pl.startDate || 'Flexible'})</p>
                <span className="font-mono font-semibold">{pl.estimatedBudgetMad} MAD</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {pl.packingChecklist.map((ck) => (
                  <button
                    key={ck.id}
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/lifestyle/travel/${pl.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ togglePackId: ck.id }),
                      });
                      await loadLifestyle();
                    }}
                    className={`px-2.5 py-1 rounded-lg border ${
                      ck.packed ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    {ck.packed ? '✓ ' : ''}{ck.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'subs' && (
        <div className="space-y-3 text-xs">
          <div className="flex gap-2">
            <input type="text" value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Shared subscription (e.g., Music Duo)" className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="number" value={subAmt} onChange={(e) => setSubAmt(e.target.value)} placeholder="MAD/mo" className="w-28 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <button
              type="button"
              onClick={async () => {
                const amt = Number(subAmt);
                if (!subName.trim() || amt <= 0) return;
                await apiFetch('/api/i2/lifestyle/subscriptions', {
                  method: 'POST',
                  body: JSON.stringify({ name: subName, amount: amt }),
                });
                setSubName('');
                setSubAmt('');
                await loadLifestyle();
              }}
              className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
            >
              Add
            </button>
          </div>
          {subs.map((s) => (
            <div key={s.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] px-4 py-3 flex items-center justify-between">
              <span className="font-semibold">{s.name}</span>
              <div className="flex items-center gap-3">
                <span className="font-mono">{s.amount} {s.currency} / {s.cycle}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/i2/lifestyle/subscriptions/${s.id}`, { method: 'DELETE' });
                    await loadLifestyle();
                  }}
                  className="text-red-500"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {sub === 'decisions' && (
        <div className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input type="text" value={decTitle} onChange={(e) => setDecTitle(e.target.value)} placeholder="Joint decision topic..." className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <input type="text" value={decPros} onChange={(e) => setDecPros(e.target.value)} placeholder="Pros (comma separated)" className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
            <div className="flex gap-2">
              <input type="text" value={decCons} onChange={(e) => setDecCons(e.target.value)} placeholder="Cons..." className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3" />
              <button
                type="button"
                onClick={async () => {
                  if (!decTitle.trim()) return;
                  await apiFetch('/api/i2/lifestyle/decisions', {
                    method: 'POST',
                    body: JSON.stringify({
                      title: decTitle,
                      pros: decPros.split(',').map((s) => s.trim()).filter(Boolean),
                      cons: decCons.split(',').map((s) => s.trim()).filter(Boolean),
                    }),
                  });
                  setDecTitle('');
                  setDecPros('');
                  setDecCons('');
                  await loadLifestyle();
                }}
                className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
              >
                Open
              </button>
            </div>
          </div>
          {decisions.map((d) => (
            <div key={d.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2">
              <p className="font-semibold text-sm">{d.title}</p>
              <p className="text-[#2D6A4F]">Pros: {d.pros.join(' · ') || '—'}</p>
              <p className="text-[#A67C52]">Cons: {d.cons.join(' · ') || '—'}</p>
              <div className="flex items-center gap-2 pt-1">
                {(['yes', 'discuss', 'no'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/lifestyle/decisions/${d.id}/vote`, {
                        method: 'POST',
                        body: JSON.stringify({ vote: v }),
                      });
                      await loadLifestyle();
                    }}
                    className={`px-3 py-1 rounded-lg border capitalize ${
                      d.votes[viewer] === v ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    {v}
                  </button>
                ))}
                <span className="ml-auto text-[11px] text-[#6E5D68]">
                  {partnerName}: {d.votes[viewer === 'idriss' ? 'imane' : 'idriss'] ?? 'pending'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
