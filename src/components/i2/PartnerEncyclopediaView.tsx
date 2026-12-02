import { useCallback, useEffect, useState } from 'react';
import { BookMarked, HelpCircle, Plus, Sparkles, Trash2 } from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import type { EncyclopediaEntry } from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface PartnerEncyclopediaViewProps {
  viewer: PartnerUsername;
  partnerName: string;
}

const SECTIONS: Array<{ id: EncyclopediaEntry['section']; label: string }> = [
  { id: 'facts', label: 'Partner Facts' },
  { id: 'learned_about_you', label: 'Things I Learned About You' },
  { id: 'want_you_to_know', label: 'Things I Want You to Know' },
  { id: 'remember_this', label: 'Remember This About Me' },
  { id: 'happy_list', label: 'What Makes Them Happy' },
  { id: 'comfort_guide', label: 'Comfort Guide (Stressed/Sad)' },
  { id: 'current_interests', label: 'Current Interests & Hobbies' },
  { id: 'sizes_card', label: 'Ring, Clothing & Coffee Sizes' },
  { id: 'relationship_faq', label: 'Relationship FAQ' },
];

export function PartnerEncyclopediaView({ viewer, partnerName }: PartnerEncyclopediaViewProps) {
  const [entries, setEntries] = useState<EncyclopediaEntry[]>([]);
  const [section, setSection] = useState<EncyclopediaEntry['section']>('facts');
  const [ownerUsername, setOwnerUsername] = useState<PartnerUsername>(viewer === 'idriss' ? 'imane' : 'idriss');
  const [keyLabel, setKeyLabel] = useState('');
  const [valText, setValText] = useState('');

  // Flashcard Quiz State built strictly from saved facts
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizRevealed, setQuizRevealed] = useState(false);

  const loadEntries = useCallback(async () => {
    const res = await apiFetch<{ entries: EncyclopediaEntry[] }>('/api/i2/encyclopedia');
    setEntries(res.entries);
  }, []);

  useEffect(() => {
    void loadEntries();
  }, [loadEntries, viewer]);

  const filtered = entries.filter((e) => e.section === section);
  const activeCard = entries.length > 0 ? entries[quizIndex % entries.length] : null;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <BookMarked size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              Partner Encyclopedia &amp; Comfort Guide
            </h2>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              9 living sections for knowing each other deeply—sizes, coffee order, stress relief &amp; gentle truths.
            </p>
          </div>
          {activeCard && (
            <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] px-3.5 py-2 text-xs flex items-center gap-2">
              <HelpCircle size={14} className="text-[#7A1C3D]" />
              <span>
                Quiz Flashcard: <strong>{activeCard.key}</strong> ({activeCard.ownerUsername})
              </span>
              {quizRevealed ? (
                <span className="font-semibold text-[#2D6A4F] dark:text-[#6EE7B7]">→ {activeCard.value}</span>
              ) : (
                <button type="button" onClick={() => setQuizRevealed(true)} className="underline font-semibold">
                  Reveal
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setQuizIndex((i) => i + 1);
                  setQuizRevealed(false);
                }}
                className="px-2 py-0.5 rounded bg-[#7A1C3D] text-white text-[10px]"
              >
                Next
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSection(s.id)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium ${
                section === s.id
                  ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                  : 'border-[#EAE0E5] dark:border-[#38293E]'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-2.5">
            <p className="text-xs font-semibold">Add Entry to {SECTIONS.find((s) => s.id === section)?.label}</p>
            <select
              value={ownerUsername}
              onChange={(e) => setOwnerUsername(e.target.value as PartnerUsername)}
              className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            >
              <option value={viewer === 'idriss' ? 'imane' : 'idriss'}>About {partnerName}</option>
              <option value={viewer}>About Me</option>
            </select>
            <input
              type="text"
              value={keyLabel}
              onChange={(e) => setKeyLabel(e.target.value)}
              placeholder="Topic / Label (e.g., Tea Order, Ring Size, Comfort)"
              className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
            />
            <textarea
              rows={3}
              value={valText}
              onChange={(e) => setValText(e.target.value)}
              placeholder="Write the exact detail you want to remember..."
              className="w-full rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] p-2.5 text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                if (!keyLabel.trim() || !valText.trim()) return;
                await apiFetch('/api/i2/encyclopedia', {
                  method: 'POST',
                  body: JSON.stringify({
                    section,
                    ownerUsername,
                    key: keyLabel.trim(),
                    value: valText.trim(),
                  }),
                });
                setKeyLabel('');
                setValText('');
                await loadEntries();
              }}
              className="w-full min-h-[38px] rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus size={14} /> Save to Encyclopedia
            </button>
          </div>

          <div className="lg:col-span-7 space-y-2">
            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#EAE0E5] dark:border-[#38293E] p-8 text-center text-xs text-[#6E5D68]">
                <Sparkles size={16} className="mx-auto mb-1.5 text-[#7A1C3D]" />
                No saved notes in this section yet. Add the first real fact on the left!
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#7A1C3D] dark:text-[#E67A9E]">
                      {item.key} · <span className="capitalize text-[#6E5D68]">about {item.ownerUsername}</span>
                    </p>
                    <p className="text-sm mt-1 whitespace-pre-wrap">{item.value}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await apiFetch(`/api/i2/encyclopedia/${item.id}`, { method: 'DELETE' });
                      await loadEntries();
                    }}
                    className="text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
