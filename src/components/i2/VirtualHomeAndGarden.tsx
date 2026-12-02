import { useCallback, useEffect, useState } from 'react';
import { Coins, Droplets, Home, Sparkles } from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import type { VirtualHomeState } from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface VirtualHomeAndGardenProps {
  viewer: PartnerUsername;
  partnerName: string;
}

const ROOMS: Array<{ id: VirtualHomeState['activeRoom']; label: string; emoji: string }> = [
  { id: 'living_room', label: 'Living Room', emoji: '🛋️' },
  { id: 'bedroom', label: 'Cozy Suite', emoji: '🛏️' },
  { id: 'kitchen', label: 'Atay Kitchen', emoji: '🫖' },
  { id: 'garden', label: 'Olive Garden', emoji: '🌿' },
  { id: 'game_room', label: 'Game Room', emoji: '🎲' },
  { id: 'pet_room', label: 'Pet Corner', emoji: '🐾' },
  { id: 'memory_room', label: 'Memory Gallery', emoji: '🖼️' },
  { id: 'music_room', label: 'Radio Lounge', emoji: '🎵' },
];

const SHOP_ITEMS = [
  { item: 'Zellij Coffee Table', emoji: '🪑', cost: 25 },
  { item: 'Warm String Lights', emoji: '✨', cost: 20 },
  { item: 'Moroccan Mint Pot', emoji: '🫖', cost: 15 },
  { item: 'Acoustic Guitar', emoji: '🎸', cost: 35 },
  { item: 'Cozy Bookshelf', emoji: '📚', cost: 30 },
  { item: 'Potted Jasmine', emoji: '🌼', cost: 20 },
];

export function VirtualHomeAndGarden({ viewer, partnerName }: VirtualHomeAndGardenProps) {
  const partner: PartnerUsername = viewer === 'idriss' ? 'imane' : 'idriss';
  const [home, setHome] = useState<(VirtualHomeState & { dreamHomeRevealed?: boolean }) | null>(null);
  const [coins, setCoins] = useState(0);
  const [xp, setXp] = useState(0);
  const [shopMsg, setShopMsg] = useState<string | null>(null);

  const [dhLoc, setDhLoc] = useState('');
  const [dhStyle, setDhStyle] = useState('');
  const [dhMust, setDhMust] = useState('');

  const loadWorld = useCallback(async () => {
    const res = await apiFetch<{
      virtualHome: VirtualHomeState & { dreamHomeRevealed?: boolean };
      coins: number;
      xp: number;
    }>('/api/i2/world');
    setHome(res.virtualHome);
    setCoins(res.coins);
    setXp(res.xp);
  }, []);

  useEffect(() => {
    void loadWorld();
  }, [loadWorld, viewer]);

  if (!home) return null;

  const currentRoomMeta = ROOMS.find((r) => r.id === home.activeRoom) ?? ROOMS[0];
  const roomItems = home.placedItems.filter((p) => p.room === home.activeRoom);
  const partnerProposal = home.dreamHomeProposals[partner] as
    | { location?: string; style?: string; mustHave?: string; hidden?: boolean }
    | undefined;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Home size={18} className="text-[#7A1C3D] dark:text-[#E67A9E]" />
              Our 8-Room Virtual Sanctuary &amp; Garden
            </h2>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              Decorate shared rooms with earned couple coins, water your olive sapling &amp; plan your dream home.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] text-xs font-semibold tabular-nums">
            <Coins size={14} className="text-[#A67C52]" /> {coins} Coins · {xp} XP
          </div>
        </div>

        {/* Room Tabs */}
        <div className="flex flex-wrap gap-2">
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={async () => {
                await apiFetch('/api/i2/world', {
                  method: 'POST',
                  body: JSON.stringify({ activeRoom: room.id }),
                });
                await loadWorld();
              }}
              className={`px-3 py-2 rounded-xl border text-xs font-medium ${
                home.activeRoom === room.id
                  ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                  : 'border-[#EAE0E5] dark:border-[#38293E]'
              }`}
            >
              {room.emoji} {room.label}
            </button>
          ))}
        </div>

        {/* Active Room Canvas + Lighting */}
        <div
          className={`rounded-3xl p-6 border border-[#EAE0E5] dark:border-[#38293E] space-y-4 ${
            home.lightingMood === 'starlight'
              ? 'bg-[#19162B] text-white'
              : home.lightingMood === 'warm_lantern'
                ? 'bg-gradient-to-br from-[#FFF4E6] to-[#F6E2DC] dark:from-[#2B1B24] dark:to-[#1E1420]'
                : 'bg-[#FAF8F7] dark:bg-[#1B1722]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs uppercase tracking-wider opacity-75">{home.wallTheme}</p>
              <h3 className="text-xl font-display font-semibold">
                {currentRoomMeta.emoji} {currentRoomMeta.label}
              </h3>
            </div>
            <div className="flex gap-1.5">
              {(['warm_lantern', 'daylight', 'starlight'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={async () => {
                    await apiFetch('/api/i2/world', {
                      method: 'POST',
                      body: JSON.stringify({ lightingMood: m }),
                    });
                    await loadWorld();
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] border ${
                    home.lightingMood === m ? 'border-[#7A1C3D] bg-[#7A1C3D] text-white' : 'border-current/25'
                  }`}
                >
                  {m.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-[96px] rounded-2xl border border-dashed border-current/25 p-4 flex flex-wrap gap-3 items-center">
            {roomItems.length === 0 ? (
              <p className="text-xs opacity-70">This room is open &amp; airy — place furniture from the shop below!</p>
            ) : (
              roomItems.map((it) => (
                <div
                  key={it.id}
                  className="px-3 py-2 rounded-xl bg-white/80 dark:bg-black/30 text-[#231820] dark:text-white text-xs font-medium inline-flex items-center gap-1.5 shadow-xs"
                >
                  <span className="text-lg">{it.emoji}</span>
                  <span>{it.item}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Furniture Shop + Shared Garden */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-2.5">
            <p className="text-xs font-semibold">Furniture Shop &amp; Room Placement</p>
            {shopMsg && <p className="text-xs text-[#7A1C3D] dark:text-[#E67A9E]">{shopMsg}</p>}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SHOP_ITEMS.map((item) => {
                const owned = home.unlockedFurniture.includes(item.item);
                return (
                  <button
                    key={item.item}
                    type="button"
                    onClick={async () => {
                      setShopMsg(null);
                      try {
                        await apiFetch('/api/i2/world/furniture', {
                          method: 'POST',
                          body: JSON.stringify({ ...item, room: home.activeRoom }),
                        });
                        await loadWorld();
                      } catch (e) {
                        setShopMsg(e instanceof Error ? e.message : 'Not enough coins');
                      }
                    }}
                    className="text-left rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3 text-xs hover:border-[#7A1C3D]"
                  >
                    <p className="text-xl">{item.emoji}</p>
                    <p className="font-semibold mt-1">{item.item}</p>
                    <p className="text-[11px] text-[#6E5D68]">
                      {owned ? 'Owned · Tap to place' : `${item.cost} Coins`}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-3 rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FAF4F6] dark:bg-[#261C2B] p-4">
            <p className="text-xs font-semibold flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#2D6A4F]" /> Shared Garden Plant
            </p>
            {home.gardenPlants.map((pl) => (
              <div key={pl.id} className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <strong>{pl.name}</strong>
                  <span className="tabular-nums font-semibold">{pl.growthPct}% grown</span>
                </div>
                <div className="h-2.5 rounded-full bg-white dark:bg-[#16101B] overflow-hidden">
                  <div className="h-full bg-[#2D6A4F]" style={{ width: `${pl.growthPct}%` }} />
                </div>
                <p className="text-[11px] text-[#6E5D68]">Last watered by {pl.wateredBy}</p>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch('/api/i2/world/garden/water', {
                      method: 'POST',
                      body: JSON.stringify({ plantId: pl.id }),
                    });
                    await loadWorld();
                  }}
                  className="w-full min-h-[38px] rounded-xl bg-[#2D6A4F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                >
                  <Droplets size={14} /> Water Together (+5 XP)
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Dream Home Co-Designer (Mutual Blind Reveal) */}
        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-4 space-y-3">
          <h3 className="text-sm font-semibold">Dream Future Home (Blind Mutual Reveal)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <input
                type="text"
                value={dhLoc}
                onChange={(e) => setDhLoc(e.target.value)}
                placeholder="Dream city / neighborhood..."
                className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3"
              />
              <input
                type="text"
                value={dhStyle}
                onChange={(e) => setDhStyle(e.target.value)}
                placeholder="Architecture style (e.g., Riad + sunlit terrace)"
                className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3"
              />
              <input
                type="text"
                value={dhMust}
                onChange={(e) => setDhMust(e.target.value)}
                placeholder="One must-have feature..."
                className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!dhLoc.trim() || !dhStyle.trim()) return;
                  await apiFetch('/api/i2/world/dream-home', {
                    method: 'POST',
                    body: JSON.stringify({ location: dhLoc, style: dhStyle, mustHave: dhMust }),
                  });
                  await loadWorld();
                }}
                className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white font-semibold"
              >
                Save My Dream Home Vision
              </button>
            </div>
            <div className="rounded-2xl bg-[#FAF4F6] dark:bg-[#261C2B] p-4 space-y-1.5">
              <p className="font-semibold text-[#7A1C3D] dark:text-[#E67A9E]">{partnerName}&apos;s Vision</p>
              {home.dreamHomeRevealed && partnerProposal ? (
                <>
                  <p>Location: <strong>{partnerProposal.location}</strong></p>
                  <p>Style: <strong>{partnerProposal.style}</strong></p>
                  {partnerProposal.mustHave && <p>Must-Have: {partnerProposal.mustHave}</p>}
                </>
              ) : partnerProposal?.hidden ? (
                <p className="text-[#6E5D68]">{partnerName} already saved their vision! Submit yours to unlock side-by-side.</p>
              ) : (
                <p className="text-[#6E5D68]">Waiting for {partnerName} to draft their dream home.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
