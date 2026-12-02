import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  CheckSquare,
  Compass,
  Film,
  Gift,
  MapPin,
  Plus,
  StickyNote,
  Trash2,
  Wallet,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { formatCurrencyAmount, formatDualCalendarDate, pickText } from '../../lib/i18n.ts';
import type {
  CalendarEventItem,
  ConnectionSignalsState,
  ExpenseItem,
  SharedNoteItem,
  SharedTaskItem,
  WishlistGiftItem,
} from '../../lib/i2Types.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';
import { MemoriesAndBucketView } from '../MemoriesAndBucketView.tsx';
import { MediaAndLifestylePanel } from './MediaAndLifestylePanel.tsx';

interface PlannerHubViewProps {
  user: AuthUser;
  partnerName: string;
  lang: LanguageCode;
  onDataUpdated: () => Promise<void> | void;
}

export function PlannerHubView({
  user,
  partnerName,
  lang,
  onDataUpdated,
}: PlannerHubViewProps) {
  const [subTab, setSubTab] = useState<
    'calendar' | 'tasks' | 'notes' | 'finances' | 'wishlist' | 'bucket' | 'lifestyle' | 'spots'
  >('calendar');
  const [calendar, setCalendar] = useState<CalendarEventItem[]>([]);
  const [tasks, setTasks] = useState<SharedTaskItem[]>([]);
  const [notes, setNotes] = useState<SharedNoteItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [wishlist, setWishlist] = useState<WishlistGiftItem[]>([]);
  const [connState, setConnState] = useState<ConnectionSignalsState | null>(null);

  // Forms
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evTime, setEvTime] = useState('19:30');
  const [evPrivacy, setEvPrivacy] = useState<'shared' | 'busy_only' | 'private'>('shared');

  const [taskTitle, setTaskTitle] = useState('');
  const [taskListType, setTaskListType] = useState<'task' | 'grocery' | 'packing'>('task');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCurrency, setExpCurrency] = useState<'MAD' | 'EUR' | 'USD'>('MAD');

  const [wishTitle, setWishTitle] = useState('');
  const [wishTarget, setWishTarget] = useState<'idriss' | 'imane'>(user.username);
  const [wishSecret, setWishSecret] = useState(false);

  // Spots, Contacts & Reminders forms
  const [restName, setRestName] = useState('');
  const [restCity, setRestCity] = useState('');
  const [restDish, setRestDish] = useState('');
  const [cName, setCName] = useState('');
  const [cRole, setCRole] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [remText, setRemText] = useState('');
  const [remDue, setRemDue] = useState('');

  const loadPlanner = useCallback(async () => {
    const [res, connRes] = await Promise.all([
      apiFetch<{
        calendar: CalendarEventItem[];
        tasks: SharedTaskItem[];
        notes: SharedNoteItem[];
        expenses: ExpenseItem[];
        wishlist: WishlistGiftItem[];
      }>('/api/i2/planner'),
      apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection'),
    ]);
    setCalendar(res.calendar);
    setTasks(res.tasks);
    setNotes(res.notes);
    setExpenses(res.expenses);
    setWishlist(res.wishlist);
    setConnState(connRes.connection);
  }, []);

  useEffect(() => {
    void loadPlanner();
  }, [loadPlanner, user.username]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'calendar' as const, label: pickText(lang, 'Calendar (Dual)', 'Calendrier', 'Calendrier', 'التقويم'), icon: Calendar },
          { id: 'tasks' as const, label: pickText(lang, 'Tasks & Lists', 'Tâches', 'Chghalat', 'المهام'), icon: CheckSquare },
          { id: 'notes' as const, label: pickText(lang, 'Shared Notes', 'Notes', 'Molahadat', 'ملاحظات'), icon: StickyNote },
          { id: 'finances' as const, label: pickText(lang, 'Finances (MAD)', 'Dépenses', 'Masarif', 'المصاريف'), icon: Wallet },
          { id: 'wishlist' as const, label: pickText(lang, 'Wishlist & Gifts', 'Cadeaux', 'Kadoat', 'الهدايا'), icon: Gift },
          { id: 'bucket' as const, label: pickText(lang, 'Bucket & Dates', 'Rêves & Dates', 'Ahdaf & Khrijat', 'أحلامنا'), icon: Compass },
          { id: 'lifestyle' as const, label: pickText(lang, 'Media & Trips', 'Média & Voyages', 'Aflam & Safar', 'الأفلام والسفر'), icon: Film },
          { id: 'spots' as const, label: pickText(lang, 'Spots & Contacts', 'Lieux & Contacts', 'Blayes & Contacts', 'أماكننا وجهات الاتصال'), icon: MapPin },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                active
                  ? 'bg-[#7A1C3D] text-white border-[#7A1C3D] dark:bg-[#E06C93] dark:text-[#1A0D13]'
                  : 'border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420]'
              }`}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Dual Gregorian + Hijri Calendar */}
      {subTab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h2 className="text-lg font-semibold">Add Calendar Event</h2>
            <input
              type="text"
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="Dinner date, call, trip..."
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
              />
              <input
                type="time"
                value={evTime}
                onChange={(e) => setEvTime(e.target.value)}
                className="min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
              />
            </div>
            <select
              value={evPrivacy}
              onChange={(e) => setEvPrivacy(e.target.value as 'shared' | 'busy_only' | 'private')}
              className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-2.5 text-xs"
            >
              <option value="shared">Shared (Full details visible)</option>
              <option value="busy_only">Busy Only ({partnerName} sees "Busy")</option>
              <option value="private">Private (Only me)</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!evTitle.trim()) return;
                await apiFetch('/api/i2/planner/calendar', {
                  method: 'POST',
                  body: JSON.stringify({ title: evTitle, dateKey: evDate, timeStr: evTime, privacy: evPrivacy }),
                });
                setEvTitle('');
                await loadPlanner();
              }}
              className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
            >
              <Plus size={14} /> Add Event
            </button>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {calendar.length === 0 ? (
              <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-8 text-center text-sm text-[#6E5D68]">
                No upcoming calendar events yet.
              </div>
            ) : (
              calendar.map((ev) => {
                const dual = formatDualCalendarDate(`${ev.dateKey}T12:00:00Z`, lang);
                return (
                  <div key={ev.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold text-[#7A1C3D] dark:text-[#E67A9E]">
                        {dual.gregorian}{dual.hijri ? ` · ${dual.hijri}` : ''} · {ev.timeStr}
                      </p>
                      <h4 className="font-semibold text-sm mt-0.5">{ev.title}</h4>
                      <p className="text-[11px] text-[#6E5D68]">{ev.privacy.replace('_', ' ')}</p>
                    </div>
                    {ev.ownerUsername === user.username && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/i2/planner/calendar/${ev.id}`, { method: 'DELETE' });
                          await loadPlanner();
                        }}
                        className="text-red-500"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Tasks & Lists */}
      {subTab === 'tasks' && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Add shared task, grocery or packing item..."
              className="flex-1 min-w-[200px] min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <select
              value={taskListType}
              onChange={(e) => setTaskListType(e.target.value as 'task' | 'grocery' | 'packing')}
              className="min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value="task">Shared Task</option>
              <option value="grocery">Grocery</option>
              <option value="packing">Trip Packing</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                if (!taskTitle.trim()) return;
                await apiFetch('/api/i2/planner/tasks', {
                  method: 'POST',
                  body: JSON.stringify({ title: taskTitle, listType: taskListType }),
                });
                setTaskTitle('');
                await loadPlanner();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Add Item
            </button>
          </div>
          <div className="space-y-2">
            {tasks.map((t) => (
              <div key={t.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] px-4 py-3 flex items-center justify-between">
                <label className="flex items-center gap-3 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={async () => {
                      await apiFetch(`/api/i2/planner/tasks/${t.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ completed: !t.completed }),
                      });
                      await loadPlanner();
                    }}
                  />
                  <span className={t.completed ? 'line-through opacity-55' : ''}>
                    {t.title} <span className="text-[11px] text-[#6E5D68]">({t.listType})</span>
                  </span>
                </label>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/i2/planner/tasks/${t.id}`, { method: 'DELETE' });
                    await loadPlanner();
                  }}
                  className="text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shared Notes */}
      {subTab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h2 className="text-lg font-semibold">New Shared Note</h2>
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Note title..."
              className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <textarea
              rows={4}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Movies to watch, café spots, trip itinerary..."
              className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-3 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!noteTitle.trim() || !noteBody.trim()) return;
                await apiFetch('/api/i2/planner/notes', {
                  method: 'POST',
                  body: JSON.stringify({ title: noteTitle, content: noteBody }),
                });
                setNoteTitle('');
                setNoteBody('');
                await loadPlanner();
              }}
              className="w-full min-h-[42px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Save Shared Note
            </button>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {notes.map((n) => (
              <div key={n.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold text-sm">{n.title}</h4>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/planner/notes/${n.id}`, { method: 'DELETE' });
                      await loadPlanner();
                    }}
                    className="text-red-500"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] whitespace-pre-wrap">{n.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Shared Finances */}
      {subTab === 'finances' && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
              placeholder="Expense description (e.g., Café, train tickets)"
              className="flex-1 min-w-[180px] min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <input
              type="number"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              placeholder="Amount"
              className="w-28 min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <select
              value={expCurrency}
              onChange={(e) => setExpCurrency(e.target.value as 'MAD' | 'EUR' | 'USD')}
              className="min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value="MAD">MAD</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
            </select>
            <button
              type="button"
              onClick={async () => {
                const amt = Number(expAmount);
                if (!expTitle.trim() || !Number.isFinite(amt) || amt <= 0) return;
                await apiFetch('/api/i2/planner/expenses', {
                  method: 'POST',
                  body: JSON.stringify({ title: expTitle, amount: amt, currency: expCurrency }),
                });
                setExpTitle('');
                setExpAmount('');
                await loadPlanner();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Log Expense
            </button>
          </div>

          <div className="space-y-2">
            {expenses.map((ex) => (
              <div key={ex.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] px-4 py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-sm">{ex.title}</span>
                  <p className="text-[#6E5D68]">Paid by {ex.paidBy} · {ex.dateKey}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold text-sm tabular-nums">
                    {formatCurrencyAmount(ex.amount, ex.currency)}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/planner/expenses/${ex.id}`, { method: 'DELETE' });
                      await loadPlanner();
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

      {/* Wishlist & Secret Surprises */}
      {subTab === 'wishlist' && (
        <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={wishTitle}
              onChange={(e) => setWishTitle(e.target.value)}
              placeholder="Gift wish or surprise idea..."
              className="flex-1 min-w-[200px] min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <select
              value={wishTarget}
              onChange={(e) => setWishTarget(e.target.value as 'idriss' | 'imane')}
              className="min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value={user.username}>My Wishlist</option>
              <option value={user.username === 'idriss' ? 'imane' : 'idriss'}>Surprise Idea for {partnerName}</option>
            </select>
            {wishTarget !== user.username && (
              <label className="inline-flex items-center gap-1.5 text-xs px-2">
                <input
                  type="checkbox"
                  checked={wishSecret}
                  onChange={(e) => setWishSecret(e.target.checked)}
                />
                <span>Hide from {partnerName}</span>
              </label>
            )}
            <button
              type="button"
              onClick={async () => {
                if (!wishTitle.trim()) return;
                await apiFetch('/api/i2/planner/wishlist', {
                  method: 'POST',
                  body: JSON.stringify({
                    title: wishTitle,
                    targetFor: wishTarget,
                    isSecretSurprise: wishTarget !== user.username ? wishSecret : false,
                  }),
                });
                setWishTitle('');
                await loadPlanner();
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Add Gift
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {wishlist.map((w) => (
              <div key={w.id} className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-sm">{w.title}</span>
                  <p className="text-[#6E5D68]">
                    For {w.targetFor} {w.isSecretSurprise ? '· 🤫 Hidden surprise' : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/planner/wishlist/${w.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ purchased: !w.purchased }),
                      });
                      await loadPlanner();
                    }}
                    className={`px-2.5 py-1 rounded-lg border ${
                      w.purchased ? 'bg-[#2D6A4F] text-white border-[#2D6A4F]' : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    {w.purchased ? 'Got it' : 'Mark bought'}
                  </button>
                  {w.ownerUsername === user.username && (
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/i2/planner/wishlist/${w.id}`, { method: 'DELETE' });
                        await loadPlanner();
                      }}
                      className="text-red-500"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'bucket' && (
        <MemoriesAndBucketView
          key={user.username}
          mode="bucket"
          user={user}
          lang={lang}
          onDataUpdated={onDataUpdated}
        />
      )}

      {subTab === 'lifestyle' && (
        <MediaAndLifestylePanel viewer={user.username} partnerName={partnerName} onSyncTasks={loadPlanner} />
      )}

      {subTab === 'spots' && connState && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Restaurant & Café Passport */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold">Restaurant &amp; Café Passport</h3>
            <input type="text" value={restName} onChange={(e) => setRestName(e.target.value)} placeholder="Place name..." className="w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={restCity} onChange={(e) => setRestCity(e.target.value)} placeholder="City" className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
              <input type="text" value={restDish} onChange={(e) => setRestDish(e.target.value)} placeholder="Favorite dish" className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!restName.trim()) return;
                await apiFetch('/api/i2/connection/restaurants', {
                  method: 'POST',
                  body: JSON.stringify({ name: restName, city: restCity, favoriteDish: restDish }),
                });
                setRestName('');
                setRestCity('');
                setRestDish('');
                await loadPlanner();
              }}
              className="w-full h-9 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Stamp Spot
            </button>
            <div className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
              {connState.restaurantPassport.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] p-2.5">
                  <p className="font-semibold">{r.name} {r.city ? `· ${r.city}` : ''}</p>
                  {r.favoriteDish && <p className="text-[#6E5D68]">Loved: {r.favoriteDish}</p>}
                </div>
              ))}
            </div>
          </div>

          {/* Shared Trusted Contacts */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold">Shared Trusted Contacts</h3>
            <input type="text" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name..." className="w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={cRole} onChange={(e) => setCRole(e.target.value)} placeholder="Role (Family/Doctor)" className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
              <input type="tel" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="Phone" className="h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
            </div>
            <button
              type="button"
              onClick={async () => {
                if (!cName.trim() || !cPhone.trim()) return;
                await apiFetch('/api/i2/connection/contacts', {
                  method: 'POST',
                  body: JSON.stringify({ name: cName, role: cRole, phone: cPhone }),
                });
                setCName('');
                setCRole('');
                setCPhone('');
                await loadPlanner();
              }}
              className="w-full h-9 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
            >
              Save Trusted Contact
            </button>
            <div className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
              {connState.sharedContacts.map((c) => (
                <div key={c.id} className="rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] p-2.5 flex justify-between">
                  <div>
                    <p className="font-semibold">{c.name}</p>
                    <p className="text-[#6E5D68]">{c.role}</p>
                  </div>
                  <span className="font-mono">{c.phone}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Partner Reminders */}
          <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 space-y-3">
            <h3 className="font-semibold">Care Reminders</h3>
            <input type="text" value={remText} onChange={(e) => setRemText(e.target.value)} placeholder="Gentle reminder..." className="w-full h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
            <div className="flex gap-2">
              <input type="date" value={remDue} onChange={(e) => setRemDue(e.target.value)} className="flex-1 h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs" />
              <button
                type="button"
                onClick={async () => {
                  if (!remText.trim()) return;
                  await apiFetch('/api/i2/connection/reminders', {
                    method: 'POST',
                    body: JSON.stringify({ text: remText, dueDate: remDue }),
                  });
                  setRemText('');
                  await loadPlanner();
                }}
                className="h-9 px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto text-xs">
              {connState.partnerReminders.map((rm) => (
                <label key={rm.id} className="rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] p-2.5 flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rm.done}
                    onChange={async () => {
                      await apiFetch(`/api/i2/connection/reminders/${rm.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ done: !rm.done }),
                      });
                      await loadPlanner();
                    }}
                  />
                  <span className={rm.done ? 'line-through opacity-55' : ''}>
                    {rm.text} {rm.dueDate ? `(${rm.dueDate})` : ''}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
