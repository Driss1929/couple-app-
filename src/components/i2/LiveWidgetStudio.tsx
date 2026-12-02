import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import {
  BellOff,
  BellRing,
  Camera,
  Eraser,
  History,
  Palette,
  Pencil,
  Play,
  Plus,
  Send,
  Sparkles,
  Sticker,
  Type,
  Undo2,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { pickText } from '../../lib/i18n.ts';
import { resizeImageToDataUrl } from '../../lib/imageUpload.ts';
import { computeCitySky } from '../../lib/sunCalc.ts';
import type { PartnerWidget, StrokePoint, WidgetElement, WidgetType } from '../../lib/i2Types.ts';
import type { LanguageCode } from '../../types/quiz.ts';

interface LiveWidgetStudioProps {
  lang: LanguageCode;
  partnerName: string;
  incomingWidget: PartnerWidget;
  outgoingWidget: PartnerWidget;
  onUpdated: () => Promise<void> | void;
}

const GRADIENT_PRESETS = [
  { id: 'burgundy', label: 'Burgundy', css: 'linear-gradient(135deg, #7A1C3D 0%, #B83B66 100%)' },
  { id: 'plum', label: 'Plum Dusk', css: 'linear-gradient(135deg, #4B2840 0%, #8C4A6E 100%)' },
  { id: 'midnight', label: 'Midnight', css: 'linear-gradient(135deg, #16182E 0%, #2C3158 100%)' },
  { id: 'oasis', label: 'Atlas Green', css: 'linear-gradient(135deg, #1E4638 0%, #3A7D65 100%)' },
  { id: 'sunset', label: 'Marrakech Sunset', css: 'linear-gradient(135deg, #8A3B24 0%, #D4845A 100%)' },
  { id: 'cream', label: 'Warm Velvet', css: 'linear-gradient(135deg, #5B423A 0%, #9E7B6E 100%)' },
];

const STICKER_OPTIONS = ['❤️', '🫖', '🌙', '✨', '🌹', '🫶', '🫂', '✈️', '💌', '🍓', '🎧', '🧿'];
const PEN_COLORS = ['#FFFFFF', '#F6D5A7', '#FF9EB5', '#93E4C1', '#9EC5FF', '#1F161D'];

function renderStrokesToCanvas(
  canvas: HTMLCanvasElement | null,
  strokes: StrokePoint[],
  limit?: number
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const count = limit !== undefined ? Math.min(limit, strokes.length) : strokes.length;
  for (let i = 0; i < count; i++) {
    const pt = strokes[i];
    const x = pt.x * w;
    const y = pt.y * h;
    if (pt.isNewStroke || i === 0) {
      ctx.beginPath();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = pt.size;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.01, y + 0.01);
      ctx.stroke();
    } else {
      const prev = strokes[i - 1];
      ctx.beginPath();
      ctx.strokeStyle = pt.color;
      ctx.lineWidth = pt.size;
      ctx.moveTo(prev.x * w, prev.y * h);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
}

export function LiveWidgetStudio({
  lang,
  partnerName,
  incomingWidget,
  outgoingWidget,
  onUpdated,
}: LiveWidgetStudioProps) {
  const incomingCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [studioOpen, setStudioOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replaying, setReplaying] = useState(false);
  const [saving, setSaving] = useState(false);

  // Studio draft state
  const [draftTitle, setDraftTitle] = useState(outgoingWidget.title);
  const [draftBg, setDraftBg] = useState(outgoingWidget.background);
  const [draftType, setDraftType] = useState<PartnerWidget['widgetType']>(outgoingWidget.widgetType);
  const [draftElements, setDraftElements] = useState<WidgetElement[]>(outgoingWidget.elements);
  const [draftStrokes, setDraftStrokes] = useState<StrokePoint[]>(outgoingWidget.strokes);
  const [draftSecretText, setDraftSecretText] = useState(outgoingWidget.secretHiddenText ?? '');
  const [draftScheduledAt, setDraftScheduledAt] = useState(outgoingWidget.scheduledAt ?? '');
  const [draftRotation, setDraftRotation] = useState(Boolean(outgoingWidget.rotationEnabled));
  const [scratchedRevealed, setScratchedRevealed] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');
  const [penColor, setPenColor] = useState('#FFFFFF');
  const [penSize, setPenSize] = useState(4);
  const [drawingMode, setDrawingMode] = useState(false);
  const isPointerDown = useRef(false);

  useEffect(() => {
    renderStrokesToCanvas(incomingCanvasRef.current, incomingWidget.strokes);
    setScratchedRevealed(false);
  }, [incomingWidget.strokes, incomingWidget.revision]);

  useEffect(() => {
    if (studioOpen) {
      setDraftTitle(outgoingWidget.title);
      setDraftBg(outgoingWidget.background);
      setDraftType(outgoingWidget.widgetType);
      setDraftElements(outgoingWidget.elements);
      setDraftStrokes(outgoingWidget.strokes);
      setDraftSecretText(outgoingWidget.secretHiddenText ?? '');
      setDraftScheduledAt(outgoingWidget.scheduledAt ?? '');
      setDraftRotation(Boolean(outgoingWidget.rotationEnabled));
    }
  }, [studioOpen, outgoingWidget]);

  useEffect(() => {
    if (studioOpen) {
      renderStrokesToCanvas(editorCanvasRef.current, draftStrokes);
    }
  }, [studioOpen, draftStrokes]);

  const handleReplayDrawing = () => {
    if (incomingWidget.strokes.length === 0 || replaying) return;
    setReplaying(true);
    let idx = 1;
    const total = incomingWidget.strokes.length;
    const step = Math.max(1, Math.ceil(total / 70));
    const tick = () => {
      renderStrokesToCanvas(incomingCanvasRef.current, incomingWidget.strokes, idx);
      if (idx < total) {
        idx += step;
        requestAnimationFrame(tick);
      } else {
        setReplaying(false);
      }
    };
    requestAnimationFrame(tick);
  };

  const handleReact = async (emoji: string) => {
    await apiFetch('/api/i2/widgets/react', {
      method: 'POST',
      body: JSON.stringify({ emoji }),
    });
    await onUpdated();
  };

  const handleReply = async () => {
    if (!replyText.trim()) return;
    await apiFetch('/api/i2/widgets/reply', {
      method: 'POST',
      body: JSON.stringify({ text: replyText.trim() }),
    });
    setReplyText('');
    await onUpdated();
  };

  const handleToggleMute = async () => {
    await apiFetch('/api/i2/widgets/recipient', {
      method: 'PATCH',
      body: JSON.stringify({ mutedByRecipient: !incomingWidget.mutedByRecipient }),
    });
    await onUpdated();
  };

  // Canvas pointer drawing handlers (coordinates normalized 0..1)
  const addStrokePoint = (e: PointerEvent<HTMLCanvasElement>, isNewStroke: boolean) => {
    const canvas = editorCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setDraftStrokes((prev) => [
      ...prev,
      { x, y, color: penColor, size: penSize, isNewStroke, t: Date.now() },
    ]);
  };

  const handleUndoStroke = () => {
    setDraftStrokes((prev) => {
      const lastStart = [...prev].reverse().findIndex((p) => p.isNewStroke);
      if (lastStart === -1) return [];
      const cutIndex = prev.length - 1 - lastStart;
      return prev.slice(0, cutIndex);
    });
  };

  const handleAddTextElement = () => {
    const txt = newNoteText.trim();
    if (!txt) return;
    setDraftElements((prev) => {
      const withoutPlaceholder = prev.filter((e) => !e.id.startsWith('el_idriss_1') && !e.id.startsWith('el_imane_1'));
      return [
        ...withoutPlaceholder,
        {
          id: `txt_${Date.now()}`,
          kind: 'text',
          content: txt.slice(0, 220),
          x: 50,
          y: 48,
          scale: 1,
          rotation: 0,
          color: '#FFFFFF',
          fontStyle: 'serif',
        },
      ];
    });
    setNewNoteText('');
  };

  const handleAddSticker = (emoji: string) => {
    setDraftElements((prev) => [
      ...prev,
      {
        id: `stk_${Date.now()}`,
        kind: 'sticker',
        content: emoji,
        x: 20 + ((prev.length * 19) % 65),
        y: 22 + ((prev.length * 13) % 55),
        scale: 1.25,
        rotation: ((prev.length % 3) - 1) * 8,
      },
    ]);
  };

  const handleAddPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await resizeImageToDataUrl(file, 720, 0.84);
    setDraftElements((prev) => [
      ...prev.filter((el) => el.kind !== 'photo'),
      {
        id: `pho_${Date.now()}`,
        kind: 'photo',
        content: dataUrl,
        x: 50,
        y: 50,
        scale: 1,
        rotation: 0,
      },
    ]);
    setDraftType('photo_note');
  };

  const handlePublishWidget = async () => {
    setSaving(true);
    try {
      await apiFetch('/api/i2/widgets', {
        method: 'PUT',
        body: JSON.stringify({
          title: draftTitle,
          widgetType: draftType,
          background: draftBg,
          elements: draftElements,
          strokes: draftStrokes,
          secretHiddenText: draftSecretText,
          scheduledAt: draftScheduledAt || null,
          rotationEnabled: draftRotation,
        }),
      });
      setStudioOpen(false);
      await onUpdated();
    } finally {
      setSaving(false);
    }
  };

  const handleRestoreRevision = async (revision: number) => {
    await apiFetch('/api/i2/widgets/restore', {
      method: 'POST',
      body: JSON.stringify({ revision }),
    });
    setStudioOpen(false);
    await onUpdated();
  };

  return (
    <section className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C3D] dark:text-[#E67A9E]">
            {pickText(lang, 'Live Partner Widget', 'Widget Partenaire en Direct', 'Widget L-Mochtarak', 'الويدجت المباشر')}
          </span>
          <h2 className="text-lg sm:text-xl font-semibold">
            {incomingWidget.title} · <span className="text-sm font-normal text-[#6E5D68] dark:text-[#B9A9B8]">v{incomingWidget.revision}</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {incomingWidget.strokes.length > 0 && (
            <button
              type="button"
              onClick={handleReplayDrawing}
              disabled={replaying}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
            >
              <Play size={13} />
              {pickText(lang, 'Replay Drawing', 'Rejouer le dessin', '3awed R-Rasma', 'إعادة الرسم')}
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleToggleMute()}
            title={incomingWidget.mutedByRecipient ? 'Unmute widget' : 'Mute widget'}
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-[#6E5D68] dark:text-[#B9A9B8]"
          >
            {incomingWidget.mutedByRecipient ? <BellOff size={15} /> : <BellRing size={15} />}
          </button>
          <button
            type="button"
            onClick={() => setStudioOpen(true)}
            className="min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold shadow-xs"
          >
            <Pencil size={14} />
            {pickText(lang, `Send Widget to ${partnerName}`, `Envoyer à ${partnerName}`, `Sifet l ${partnerName}`, `أرسل لـ ${partnerName}`)}
          </button>
        </div>
      </div>

      {/* Live Incoming Frame */}
      {incomingWidget.mutedByRecipient ? (
        <div className="rounded-2xl border border-dashed border-[#EAE0E5] dark:border-[#38293E] p-6 text-center text-sm text-[#6E5D68] dark:text-[#B9A9B8]">
          {pickText(lang, 'Incoming widget is paused/muted by you. Tap the bell icon to show it again.', 'Widget mis en sourdine. Touchez la cloche pour le réafficher.', 'Widget m-pawzi. Brk 3la l-jarass bach t-beyyno.', 'تم كتم الويدجت مؤقتا.')}
        </div>
      ) : (
        <div
          dir="ltr"
          className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden shadow-inner select-none"
          style={{ background: incomingWidget.background }}
        >
          {incomingWidget.elements.map((el) => {
            if (el.kind === 'photo' && el.content) {
              return (
                <img
                  key={el.id}
                  src={el.content}
                  alt="Partner widget photo"
                  className="absolute inset-0 w-full h-full object-cover opacity-85"
                />
              );
            }
            if (el.kind === 'sticker') {
              return (
                <span
                  key={el.id}
                  style={{
                    left: `${el.x}%`,
                    top: `${el.y}%`,
                    transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
                  }}
                  className="absolute text-3xl drop-shadow-sm pointer-events-none"
                >
                  {el.content}
                </span>
              );
            }
            return (
              <p
                key={el.id}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  color: el.color || '#FFFFFF',
                  transform: `translate(-50%, -50%) scale(${el.scale}) rotate(${el.rotation}deg)`,
                }}
                className={`absolute max-w-[82%] text-center px-3 py-1.5 rounded-xl bg-black/20 backdrop-blur-[2px] text-base sm:text-lg leading-snug drop-shadow ${
                  el.fontStyle === 'serif' ? 'font-display' : el.fontStyle === 'mono' ? 'font-mono text-sm' : ''
                }`}
              >
                {el.content}
              </p>
            );
          })}
          <canvas
            ref={incomingCanvasRef}
            width={680}
            height={280}
            className="absolute inset-0 w-full h-full pointer-events-none"
          />

          {/* Interactive Specialized Widget Overlays */}
          {incomingWidget.widgetType === 'secret_scratch' && (
            <button
              type="button"
              onClick={() => setScratchedRevealed(true)}
              className="absolute inset-x-6 bottom-4 py-3 px-4 rounded-2xl bg-black/55 backdrop-blur-md text-white text-sm font-medium border border-white/25 transition-all"
            >
              {scratchedRevealed
                ? `💌 Secret: ${incomingWidget.secretHiddenText || 'Thinking of you always ❤️'}`
                : '💋 Tap or scratch to reveal secret message'}
            </button>
          )}

          {incomingWidget.widgetType === 'shared_sky' && (() => {
            const sky = computeCitySky(33.5731, -7.5898, 1);
            return (
              <div className="absolute inset-x-6 bottom-4 py-2.5 px-4 rounded-2xl bg-black/40 text-white text-xs flex items-center justify-between">
                <span>{sky.moonEmoji} {sky.moonPhaseName} ({sky.moonIlluminationPct}%)</span>
                <span>☀️ {sky.sunriseLabel} · 🌇 {sky.sunsetLabel}</span>
              </div>
            );
          })()}

          {incomingWidget.widgetType === 'heart_jar' && (
            <button
              type="button"
              onClick={async () => {
                await apiFetch('/api/i2/widgets/heart-jar/tap', { method: 'POST', body: JSON.stringify({}) });
                await onUpdated();
              }}
              className="absolute inset-x-6 bottom-4 py-2.5 px-4 rounded-2xl bg-black/45 text-white text-xs font-semibold flex items-center justify-between border border-white/20"
            >
              <span>🫙 Today&apos;s Heart Jar: {incomingWidget.heartJarCount ?? 0} hearts</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#E06C93] text-[#1A0D13]">+ Drop Heart</span>
            </button>
          )}

          {incomingWidget.widgetType === 'interactive_plant' && (
            <button
              type="button"
              onClick={async () => {
                await apiFetch('/api/i2/widgets/plant/water', { method: 'POST' });
                await onUpdated();
              }}
              className="absolute inset-x-6 bottom-4 py-2.5 px-4 rounded-2xl bg-black/45 text-white text-xs font-semibold flex items-center justify-between border border-white/20"
            >
              <span>🌱 Shared Plant Growth: {incomingWidget.plantGrowth ?? 15}%</span>
              <span className="px-2.5 py-1 rounded-lg bg-[#6EE7B7] text-[#112A1F]">💧 Tap to Water</span>
            </button>
          )}

          {incomingWidget.widgetType === 'voice_widget' && incomingWidget.voiceAudioUrl && (
            <div className="absolute inset-x-6 bottom-4 py-2 px-3 rounded-2xl bg-black/55">
              <audio controls src={incomingWidget.voiceAudioUrl} className="w-full h-8" />
            </div>
          )}
        </div>
      )}

      {/* Quick Emoji Reactions + Reply */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {['❤️', '🥰', '🥹', '🔥', '🫖'].map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => void handleReact(emoji)}
              className="min-h-[36px] px-2.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] text-sm hover:scale-105 transition-transform"
            >
              {emoji}
            </button>
          ))}
          {incomingWidget.reactions.slice(0, 4).map((r, i) => (
            <span key={`${r.createdAt}_${i}`} className="text-xs text-[#6E5D68] dark:text-[#B9A9B8] pl-1">
              {r.emoji} {r.username}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-[220px] max-w-sm">
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void handleReply();
            }}
            placeholder={pickText(lang, 'Reply to widget...', 'Répondre au widget...', 'Jaweb 3la widget...', 'رد على الويدجت...')}
            className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
          />
          <button
            type="button"
            onClick={() => void handleReply()}
            aria-label="Send widget reply"
            className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]"
          >
            <Send size={14} />
          </button>
        </div>
      </div>

      {/* Interactive Creator Studio Modal */}
      {studioOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-5 sm:p-6 space-y-4 my-auto shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  {pickText(lang, `Widget Studio → ${partnerName}`, `Studio Widget → ${partnerName}`, `Studio Widget → ${partnerName}`, `استوديو الويدجت ← ${partnerName}`)}
                </h3>
                <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
                  {pickText(lang, 'Draw, place stickers, add a note or photo, and deliver live.', 'Dessinez, ajoutez autocollants, texte ou photo en direct.', 'Rsem, zid stickers aw tswira w sifet direct.', 'ارسم وأضف ملصقات أو صورة وأرسلها مباشرة.')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                className="min-h-[38px] min-w-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* Interactive Preview + Drawing Surface */}
            <div
              dir="ltr"
              className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-[#EAE0E5] dark:border-[#38293E]"
              style={{ background: draftBg }}
            >
              {draftElements.map((el) => {
                if (el.kind === 'photo' && el.content) {
                  return (
                    <img
                      key={el.id}
                      src={el.content}
                      alt="Draft photo"
                      className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
                    />
                  );
                }
                if (el.kind === 'sticker') {
                  return (
                    <span
                      key={el.id}
                      style={{ left: `${el.x}%`, top: `${el.y}%`, transform: `translate(-50%, -50%) scale(${el.scale})` }}
                      className="absolute text-3xl pointer-events-none"
                    >
                      {el.content}
                    </span>
                  );
                }
                return (
                  <p
                    key={el.id}
                    style={{ left: `${el.x}%`, top: `${el.y}%`, color: el.color || '#FFFFFF', transform: 'translate(-50%, -50%)' }}
                    className="absolute max-w-[82%] text-center px-3 py-1.5 rounded-xl bg-black/25 text-base font-display pointer-events-none"
                  >
                    {el.content}
                  </p>
                );
              })}

              <canvas
                ref={editorCanvasRef}
                width={680}
                height={280}
                onPointerDown={(e) => {
                  if (!drawingMode) return;
                  isPointerDown.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  addStrokePoint(e, true);
                }}
                onPointerMove={(e) => {
                  if (!drawingMode || !isPointerDown.current) return;
                  addStrokePoint(e, false);
                }}
                onPointerUp={() => {
                  isPointerDown.current = false;
                }}
                className={`absolute inset-0 w-full h-full ${drawingMode ? 'cursor-crosshair touch-none' : 'pointer-events-none'}`}
              />
            </div>

            {/* Drawing / Tools Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawingMode((v) => !v)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  drawingMode
                    ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                    : 'border-[#EAE0E5] dark:border-[#38293E]'
                }`}
              >
                <Palette size={14} />
                {drawingMode ? 'Drawing ON' : 'Draw Freehand'}
              </button>

              {drawingMode && (
                <>
                  <div className="flex items-center gap-1">
                    {PEN_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setPenColor(c)}
                        style={{ backgroundColor: c }}
                        className={`w-6 h-6 rounded-full border-2 ${penColor === c ? 'border-[#7A1C3D] scale-110' : 'border-white/50'}`}
                      />
                    ))}
                  </div>
                  <select
                    value={penSize}
                    onChange={(e) => setPenSize(Number(e.target.value))}
                    className="min-h-[34px] rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#16101B] px-2 text-xs"
                  >
                    <option value={2}>Fine</option>
                    <option value={4}>Medium</option>
                    <option value={8}>Bold</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleUndoStroke}
                    className="min-h-[34px] px-2.5 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] text-xs inline-flex items-center gap-1"
                  >
                    <Undo2 size={13} /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftStrokes([])}
                    className="min-h-[34px] px-2.5 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] text-xs inline-flex items-center gap-1"
                  >
                    <Eraser size={13} /> Clear
                  </button>
                </>
              )}

              <label className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium cursor-pointer">
                <Camera size={14} />
                <span>Photo</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleAddPhoto(e)} className="sr-only" />
              </label>

              <button
                type="button"
                onClick={() => {
                  setDraftElements([]);
                  setDraftStrokes([]);
                }}
                className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs"
              >
                Reset Canvas
              </button>
            </div>

            {/* Note + Stickers + Background Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="text-xs font-semibold flex items-center gap-1.5">
                  <Type size={13} /> Add Text Note
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    placeholder="Write something sweet..."
                    className="flex-1 min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddTextElement}
                    className="min-h-[38px] px-3 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold flex items-center gap-1.5">
                  <Sticker size={13} /> Stickers
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {STICKER_OPTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleAddSticker(s)}
                      className="w-8 h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B] text-base"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold flex items-center gap-1.5">
                <Sparkles size={13} /> Widget Type, Schedule &amp; Backdrop
              </label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['love_message', 'Love Message'],
                    ['secret_scratch', '💋 Secret Scratch'],
                    ['shared_sky', '🌙 Shared Sky'],
                    ['heart_jar', '🫙 Heart Jar'],
                    ['interactive_plant', '🌱 Shared Plant'],
                    ['sticky_note', '📝 Sticky Note'],
                    ['drawing', '🎨 Drawing'],
                  ] as Array<[WidgetType, string]>
                ).map(([wId, wLabel]) => (
                  <button
                    key={wId}
                    type="button"
                    onClick={() => setDraftType(wId)}
                    className={`px-2.5 py-1 rounded-xl border text-[11px] font-medium ${
                      draftType === wId
                        ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                        : 'border-[#EAE0E5] dark:border-[#38293E]'
                    }`}
                  >
                    {wLabel}
                  </button>
                ))}
              </div>
              {draftType === 'secret_scratch' && (
                <input
                  type="text"
                  value={draftSecretText}
                  onChange={(e) => setDraftSecretText(e.target.value)}
                  placeholder="Hidden secret text revealed on scratch..."
                  className="w-full min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
                />
              )}
              <div className="flex flex-wrap items-center gap-3 text-[11px]">
                <label className="inline-flex items-center gap-1.5">
                  <span>Schedule:</span>
                  <input
                    type="datetime-local"
                    value={draftScheduledAt}
                    onChange={(e) => setDraftScheduledAt(e.target.value)}
                    className="h-8 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-2"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftRotation}
                    onChange={(e) => setDraftRotation(e.target.checked)}
                  />
                  <span>Rotate through widget inbox</span>
                </label>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setDraftBg(g.css)}
                    style={{ background: g.css }}
                    className={`h-8 px-3 rounded-xl text-[11px] font-medium text-white border-2 ${
                      draftBg === g.css ? 'border-[#F6D5A7]' : 'border-transparent'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Revision History */}
            {outgoingWidget.revisions.length > 0 && (
              <div className="border-t border-[#EAE0E5] dark:border-[#38293E] pt-3">
                <p className="text-xs font-semibold flex items-center gap-1.5 mb-2 text-[#6E5D68] dark:text-[#B9A9B8]">
                  <History size={13} /> Recent Revisions Sent to {partnerName}
                </p>
                <div className="flex flex-wrap gap-2">
                  {outgoingWidget.revisions.slice(0, 5).map((rev) => (
                    <button
                      key={rev.revision}
                      type="button"
                      onClick={() => void handleRestoreRevision(rev.revision)}
                      className="px-2.5 py-1 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] text-[11px] hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
                    >
                      Restore v{rev.revision} ({rev.widgetType.replace('_', ' ')})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                className="min-h-[42px] px-4 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handlePublishWidget()}
                className="min-h-[42px] px-5 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] text-xs font-semibold"
              >
                {saving ? 'Sending...' : `Publish Live to ${partnerName}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
