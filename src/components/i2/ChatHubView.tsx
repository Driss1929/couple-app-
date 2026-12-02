import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  BarChart3,
  Bookmark,
  Camera,
  Check,
  CheckCheck,
  Clock,
  Download,
  Edit3,
  Mic,
  Pause,
  Phone,
  Pin,
  Play,
  Reply,
  Search,
  Send,
  Smile,
  Square,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import { formatTimeInZone, pickText } from '../../lib/i18n.ts';
import { resizeImageToDataUrl } from '../../lib/imageUpload.ts';
import { webSyncEngine } from '../../lib/offlineSync.ts';
import type { ChatMessage, ConnectionSignalsState } from '../../lib/i2Types.ts';
import type { AuthUser } from '../../middleware/auth.ts';
import type { LanguageCode } from '../../types/quiz.ts';

interface ChatHubViewProps {
  user: AuthUser;
  partnerName: string;
  lang: LanguageCode;
  timezone: string;
  liveEventCounter: number;
  onOpenCall?: (mode: 'audio' | 'video') => void;
}

interface OutboxItem {
  clientMessageId: string;
  kind: 'text' | 'voice' | 'image' | 'sticker' | 'poll';
  body: string;
  mediaUrl?: string;
  durationSec?: number;
  replyToId?: number | null;
  scheduledFor?: string | null;
}

const OUTBOX_STORAGE_KEY = 'i2_chat_offline_outbox_v1';

const DARIJA_STICKERS = [
  '🫖 Atay time?',
  '❤️ Twahachtek',
  '🌙 Tsabhi 3la khir',
  '✨ Bzzaf d l-hob',
  '🫂 3anqa kbira',
  '🌹 L-ward lik',
  '🍽️ Bsahtek',
  '🤲 Allah yhfdek',
];

function VoiceNoteBubble({
  url,
  durationSec,
}: {
  url: string;
  durationSec?: number;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.playbackRate = speed;
      void el.play();
      setPlaying(true);
    }
  };

  const cycleSpeed = () => {
    const next = speed === 1 ? 1.5 : speed === 1.5 ? 2 : 1;
    setSpeed(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  return (
    <div className="flex items-center gap-2.5 min-w-[210px]">
      <audio ref={audioRef} src={url} onEnded={() => setPlaying(false)} className="hidden" />
      <button
        type="button"
        onClick={togglePlay}
        className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0"
        aria-label={playing ? 'Pause voice note' : 'Play voice note'}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <div className="flex-1 flex items-center gap-0.5 h-5" aria-hidden="true">
        {[40, 75, 55, 90, 65, 85, 50, 70, 95, 60, 45, 80].map((pct, i) => (
          <span
            key={i}
            style={{ height: `${pct}%` }}
            className="w-1 rounded-full bg-current opacity-65"
          />
        ))}
      </div>
      <span className="text-[10px] font-mono tabular-nums opacity-85">
        {durationSec ? `${durationSec}s` : 'Audio'}
      </span>
      <button
        type="button"
        onClick={cycleSpeed}
        className="px-1.5 py-0.5 rounded bg-black/15 text-[10px] font-mono"
      >
        {speed}x
      </button>
      <a href={url} download={`voice-note-${Date.now()}.webm`} className="opacity-75 hover:opacity-100" title="Download">
        <Download size={12} />
      </a>
    </div>
  );
}

export function ChatHubView({
  user,
  partnerName,
  lang,
  timezone,
  liveEventCounter,
  onOpenCall,
}: ChatHubViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'pinned' | 'bookmarked' | 'links'>('all');
  const [sharedLinks, setSharedLinks] = useState<ConnectionSignalsState['sharedLinks']>([]);
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [textDraft, setTextDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [showStickers, setShowStickers] = useState(false);
  const [showPollForm, setShowPollForm] = useState(false);
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['Yes', 'Later']);
  const [scheduledFor, setScheduledFor] = useState('');
  const [outbox, setOutbox] = useState<OutboxItem[]>(() => {
    try {
      const raw = localStorage.getItem(OUTBOX_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OutboxItem[]) : [];
    } catch {
      return [];
    }
  });

  // Voice Recorder state
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordPaused, setRecordPaused] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordError, setRecordError] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  const loadMessages = useCallback(async () => {
    const qs = searchQuery.trim() ? `?q=${encodeURIComponent(searchQuery.trim())}` : '';
    const [res, connRes] = await Promise.all([
      apiFetch<{ messages: ChatMessage[]; partnerTyping: boolean }>(`/api/i2/chat${qs}`),
      apiFetch<{ connection: ConnectionSignalsState }>('/api/i2/connection'),
    ]);
    setMessages(res.messages);
    setPartnerTyping(res.partnerTyping);
    setSharedLinks(connRes.connection.sharedLinks);
    if (res.messages.some((m) => m.senderUsername !== user.username && !m.readByRecipientAt)) {
      void apiFetch('/api/i2/chat/read', { method: 'POST' });
    }
  }, [searchQuery, user.username]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages, liveEventCounter]);

  // Flush offline outbox whenever online
  const flushOutbox = useCallback(async () => {
    if (!navigator.onLine || outbox.length === 0) return;
    const remaining: OutboxItem[] = [];
    for (const item of outbox) {
      try {
        await apiFetch('/api/i2/chat', {
          method: 'POST',
          body: JSON.stringify(item),
        });
      } catch {
        remaining.push(item);
      }
    }
    setOutbox(remaining);
    localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(remaining));
    await loadMessages();
  }, [outbox, loadMessages]);

  useEffect(() => {
    void flushOutbox();
    const onOnline = () => void flushOutbox();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flushOutbox]);

  const sendPayload = async (payload: Omit<OutboxItem, 'clientMessageId'> & { poll?: { question: string; options: Array<{ label: string }> } }) => {
    const clientMessageId = `msg_${user.username}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    if (!navigator.onLine && !payload.poll) {
      const next = [...outbox, { ...payload, clientMessageId } as OutboxItem];
      setOutbox(next);
      localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(next));
      await webSyncEngine.enqueue({
        entityType: 'chat_message',
        entityId: clientMessageId,
        operation: 'create',
        payload,
        version: 1,
        actor: user.username,
      });
      return;
    }

    try {
      await apiFetch('/api/i2/chat', {
        method: 'POST',
        body: JSON.stringify({ ...payload, clientMessageId }),
      });
      await loadMessages();
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    } catch {
      if (!payload.poll) {
        const next = [...outbox, { ...payload, clientMessageId } as OutboxItem];
        setOutbox(next);
        localStorage.setItem(OUTBOX_STORAGE_KEY, JSON.stringify(next));
      }
    }
  };

  const handleSendText = async () => {
    const trimmed = textDraft.trim();
    if (!trimmed) return;
    if (editingMsg) {
      await apiFetch(`/api/i2/chat/${editingMsg.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ action: 'edit', body: trimmed }),
      });
      setEditingMsg(null);
      setTextDraft('');
      await loadMessages();
      return;
    }
    setTextDraft('');
    const replyToId = replyTo?.id ?? null;
    setReplyTo(null);
    const sched = scheduledFor ? new Date(scheduledFor).toISOString() : null;
    setScheduledFor('');
    await sendPayload({
      kind: 'text',
      body: trimmed,
      replyToId,
      scheduledFor: sched,
    });
  };

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const dataUrl = await resizeImageToDataUrl(file, 1024, 0.85);
    await sendPayload({ kind: 'image', body: 'Shared photo', mediaUrl: dataUrl });
  };

  const handleCreatePoll = async () => {
    const cleanOpts = pollOptions.map((o) => o.trim()).filter(Boolean);
    if (!pollQuestion.trim() || cleanOpts.length < 2) return;
    await sendPayload({
      kind: 'poll',
      body: pollQuestion.trim(),
      poll: {
        question: pollQuestion.trim(),
        options: cleanOpts.map((label) => ({ label })),
      },
    });
    setPollQuestion('');
    setPollOptions(['Yes', 'Later']);
    setShowPollForm(false);
  };

  const startVoiceRecording = async () => {
    setRecordError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setRecordError('Microphone recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recordTimerRef.current) clearInterval(recordTimerRef.current);
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size === 0) return;
        const reader = new FileReader();
        reader.onloadend = async () => {
          const dataUri = String(reader.result ?? '');
          if (dataUri) {
            await sendPayload({
              kind: 'voice',
              body: `Voice note (${recordSeconds || 1}s)`,
              mediaUrl: dataUri,
              durationSec: Math.max(1, recordSeconds),
            });
          }
          setRecordSeconds(0);
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
      setRecordPaused(false);
      setRecordSeconds(0);
      recordTimerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setRecordError('Microphone permission denied or unavailable.');
    }
  };

  const stopVoiceRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
    setRecordPaused(false);
  };

  const cancelVoiceRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.onstop = () => {
        mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current.stop();
    }
    if (recordTimerRef.current) clearInterval(recordTimerRef.current);
    setRecording(false);
    setRecordPaused(false);
    setRecordSeconds(0);
  };

  const togglePauseVoiceRecording = () => {
    const mr = mediaRecorderRef.current;
    if (!mr) return;
    if (recordPaused) {
      mr.resume();
      setRecordPaused(false);
    } else {
      mr.pause();
      setRecordPaused(true);
    }
  };

  const mutateMessage = async (id: number, action: string, extra: Record<string, unknown> = {}) => {
    await apiFetch(`/api/i2/chat/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ action, ...extra }),
    });
    await loadMessages();
  };

  const displayedMessages = messages.filter((m) => {
    if (filterMode === 'pinned') return m.pinned;
    if (filterMode === 'bookmarked') return m.bookmarkedBy.includes(user.username);
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-8 space-y-4">
      {/* Header & Darija/Multilingual Search */}
      <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold">
              {pickText(lang, `Private Chat with ${partnerName}`, `Messages avec ${partnerName}`, `Chatt m3a ${partnerName}`, `محادثة خاصة مع ${partnerName}`)}
            </h1>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">
              {partnerTyping
                ? `${partnerName} is typing...`
                : pickText(lang, 'Voice notes, Darija search, stickers & polls', 'Notes vocales, recherche Darija, stickers et sondages', 'Vocalat, bahat b Darija, stickers w sondages', 'رسائل صوتية وبحث متعدد اللغات')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {onOpenCall && (
              <>
                <button
                  type="button"
                  onClick={() => onOpenCall('audio')}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#2D6A4F] text-white inline-flex items-center gap-1"
                >
                  <Phone size={13} /> Call
                </button>
                <button
                  type="button"
                  onClick={() => onOpenCall('video')}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#7A1C3D] text-white inline-flex items-center gap-1"
                >
                  <Video size={13} /> Video
                </button>
              </>
            )}
            {(['all', 'pinned', 'bookmarked', 'links'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilterMode(tab)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border capitalize ${
                  filterMode === tab
                    ? 'bg-[#7A1C3D] text-white border-[#7A1C3D]'
                    : 'border-[#EAE0E5] dark:border-[#38293E]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filterMode === 'links' && (
          <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] p-3.5 space-y-2.5 text-xs">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={linkTitle}
                onChange={(e) => setLinkTitle(e.target.value)}
                placeholder="Link title (article, recipe, trip)..."
                className="flex-1 min-w-[140px] h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3"
              />
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://..."
                className="flex-1 min-w-[160px] h-9 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3"
              />
              <button
                type="button"
                onClick={async () => {
                  if (!linkTitle.trim() || !/^https?:\/\//i.test(linkUrl.trim())) return;
                  await apiFetch('/api/i2/connection/links', {
                    method: 'POST',
                    body: JSON.stringify({ title: linkTitle.trim(), url: linkUrl.trim() }),
                  });
                  setLinkTitle('');
                  setLinkUrl('');
                  await loadMessages();
                }}
                className="h-9 px-3 rounded-xl bg-[#7A1C3D] text-white font-semibold"
              >
                Save Link
              </button>
            </div>
            {sharedLinks.map((lnk) => (
              <div key={lnk.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#FAF4F6] dark:bg-[#261C2B] px-3 py-2">
                <a href={lnk.url} target="_blank" rel="noreferrer" className="underline font-medium truncate">
                  {lnk.title}
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/api/i2/connection/links/${lnk.id}`, { method: 'DELETE' });
                    await loadMessages();
                  }}
                  className="text-red-500"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6E5D68]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pickText(lang, 'Search messages (supports Arabizi 3/7/5/9, Arabic, FR, EN)...', 'Rechercher (FR, EN, Darija, Arabe)...', 'Qalleb f l-messages (ta Arabizi بحال 3afak, bzzaf)...', 'ابحث في الرسائل...')}
            className="w-full min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] pl-9 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
          />
        </div>

        {outbox.length > 0 && (
          <div className="text-xs text-[#A67C52] dark:text-[#F6D5A7]">
            {outbox.length} queued message(s) waiting for connection...
          </div>
        )}
      </div>

      {/* Messages Stream */}
      <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-4 sm:p-5 space-y-3 min-h-[360px] max-h-[520px] overflow-y-auto">
        {displayedMessages.length === 0 ? (
          <p className="text-center text-sm text-[#6E5D68] dark:text-[#B9A9B8] py-12">
            No messages match this view yet. Send the first note below!
          </p>
        ) : (
          displayedMessages.map((msg) => {
            const isMine = msg.senderUsername === user.username;
            const replied = msg.replyToId ? messages.find((m) => m.id === msg.replyToId) : null;

            return (
              <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <div
                  className={`group relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm space-y-1.5 ${
                    isMine
                      ? 'bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13]'
                      : 'bg-[#FAF4F6] text-[#231820] dark:bg-[#261C2B] dark:text-[#FAF5F7] border border-[#EAE0E5] dark:border-[#38293E]'
                  }`}
                >
                  {replied && (
                    <div className="text-[11px] opacity-80 border-l-2 border-current pl-2 mb-1 truncate">
                      Replying to: {replied.body}
                    </div>
                  )}

                  {msg.deletedForEveryone ? (
                    <p className="italic opacity-75 text-xs">{msg.body}</p>
                  ) : msg.kind === 'voice' && msg.mediaUrl ? (
                    <VoiceNoteBubble url={msg.mediaUrl} durationSec={msg.durationSec} />
                  ) : msg.kind === 'image' && msg.mediaUrl ? (
                    <div className="space-y-1">
                      <img src={msg.mediaUrl} alt="Shared chat attachment" className="rounded-xl max-h-64 object-cover" />
                      {msg.body && <p className="text-xs opacity-90">{msg.body}</p>}
                    </div>
                  ) : msg.kind === 'poll' && msg.poll ? (
                    <div className="space-y-2 min-w-[210px]">
                      <p className="font-semibold text-xs">{msg.poll.question}</p>
                      <div className="space-y-1">
                        {msg.poll.options.map((opt) => {
                          const voted = opt.votes.includes(user.username);
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => void mutateMessage(msg.id, 'vote', { optionId: opt.id })}
                              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs border flex items-center justify-between ${
                                voted ? 'bg-white/25 border-white/50 font-semibold' : 'bg-black/10 border-white/15'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span className="tabular-nums">{opt.votes.length}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <p className={`whitespace-pre-wrap leading-relaxed ${msg.kind === 'sticker' ? 'text-lg font-medium' : ''}`}>
                      {msg.body}
                    </p>
                  )}

                  {/* Footer Meta & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] opacity-75 pt-0.5">
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      {formatTimeInZone(msg.createdAt, timezone, lang)}
                      {msg.editedAt && ' · edited'}
                      {msg.pinned && ' · pinned'}
                      {isMine && (msg.readByRecipientAt ? <CheckCheck size={12} /> : <Check size={12} />)}
                    </span>

                    {!msg.deletedForEveryone && (
                      <div className="inline-flex items-center gap-1.5">
                        <button type="button" onClick={() => void mutateMessage(msg.id, 'react', { emoji: '❤️' })} title="Heart">
                          ❤️
                        </button>
                        <button type="button" onClick={() => setReplyTo(msg)} title="Reply">
                          <Reply size={11} />
                        </button>
                        <button type="button" onClick={() => void mutateMessage(msg.id, 'pin')} title="Pin">
                          <Pin size={11} />
                        </button>
                        <button type="button" onClick={() => void mutateMessage(msg.id, 'bookmark')} title="Bookmark">
                          <Bookmark size={11} />
                        </button>
                        {isMine && msg.kind === 'text' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMsg(msg);
                              setTextDraft(msg.body);
                            }}
                            title="Edit"
                          >
                            <Edit3 size={11} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void mutateMessage(msg.id, isMine ? 'delete_everyone' : 'delete_me')}
                          title={isMine ? 'Unsend' : 'Hide for me'}
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {msg.reactions.length > 0 && (
                  <div className="flex items-center gap-1 px-2 mt-0.5 text-xs">
                    {msg.reactions.map((r, i) => (
                      <span key={`${r.username}_${i}`}>{r.emoji}</span>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Stickers / Poll Composer Drawers */}
      {showStickers && (
        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-3 flex flex-wrap gap-2">
          {DARIJA_STICKERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                void sendPayload({ kind: 'sticker', body: s });
                setShowStickers(false);
              }}
              className="px-3 py-1.5 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs font-medium hover:bg-[#FAF4F6] dark:hover:bg-[#261C2B]"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      {showPollForm && (
        <div className="rounded-2xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Create Couple Poll</span>
            <button type="button" onClick={() => setShowPollForm(false)}><X size={14} /></button>
          </div>
          <input
            type="text"
            value={pollQuestion}
            onChange={(e) => setPollQuestion(e.target.value)}
            placeholder="Where should we eat tonight?"
            className="w-full min-h-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
          />
          <div className="grid grid-cols-2 gap-2">
            {pollOptions.map((opt, idx) => (
              <input
                key={idx}
                type="text"
                value={opt}
                onChange={(e) =>
                  setPollOptions((prev) => prev.map((o, i) => (i === idx ? e.target.value : o)))
                }
                className="min-h-[36px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3 text-xs"
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => void handleCreatePoll()}
            className="min-h-[36px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold"
          >
            Post Poll
          </button>
        </div>
      )}

      {/* Composer Bar */}
      <div className="rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-3 space-y-2">
        {(replyTo || editingMsg || recordError) && (
          <div className="flex items-center justify-between text-xs px-2 text-[#7A1C3D] dark:text-[#E67A9E]">
            <span>
              {recordError ||
                (editingMsg
                  ? `Editing message...`
                  : `Replying to ${replyTo?.senderUsername}: ${replyTo?.body.slice(0, 50)}`)}
            </span>
            <button
              type="button"
              onClick={() => {
                setReplyTo(null);
                setEditingMsg(null);
                setRecordError(null);
              }}
            >
              <X size={14} />
            </button>
          </div>
        )}

        {recording ? (
          <div className="flex items-center justify-between gap-3 px-2 py-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#C1121F] dark:text-[#FF8FA3]">
              <span className="w-2.5 h-2.5 rounded-full bg-current animate-pulse" />
              <span>{recordPaused ? 'Paused' : 'Recording'} · {recordSeconds}s</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePauseVoiceRecording}
                className="min-h-[38px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs"
              >
                {recordPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={cancelVoiceRecording}
                className="min-h-[38px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={stopVoiceRecording}
                className="min-h-[38px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Square size={12} /> Send Voice
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowStickers((v) => !v)}
              aria-label="Stickers"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center"
            >
              <Smile size={17} />
            </button>

            <label className="min-h-[40px] min-w-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center cursor-pointer">
              <Camera size={17} />
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void handleUploadImage(e)} className="sr-only" />
            </label>

            <button
              type="button"
              onClick={() => setShowPollForm((v) => !v)}
              aria-label="Create poll"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center"
            >
              <BarChart3 size={17} />
            </button>

            <button
              type="button"
              onClick={() => void startVoiceRecording()}
              aria-label="Record voice note"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center text-[#7A1C3D] dark:text-[#E67A9E]"
            >
              <Mic size={17} />
            </button>

            <input
              type="text"
              value={textDraft}
              onChange={(e) => {
                setTextDraft(e.target.value);
                void apiFetch('/api/i2/chat/typing', {
                  method: 'POST',
                  body: JSON.stringify({ isTyping: Boolean(e.target.value) }),
                });
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSendText();
                }
              }}
              placeholder={pickText(lang, 'Write a private message...', 'Écrire un message privé...', 'Kteb message khass...', 'اكتب رسالة خاصة...')}
              className="flex-1 min-w-[160px] min-h-[40px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] bg-[#FCF8F7] dark:bg-[#16101B] px-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3D]"
            />

            <label className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#6E5D68]" title="Optional schedule time">
              <Clock size={13} />
              <input
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
                className="h-9 rounded-lg border border-[#EAE0E5] dark:border-[#38293E] bg-transparent px-1.5 text-[11px]"
              />
            </label>

            <button
              type="button"
              onClick={() => void handleSendText()}
              className="min-h-[40px] px-4 rounded-xl bg-[#7A1C3D] text-white dark:bg-[#E06C93] dark:text-[#1A0D13] font-semibold text-xs inline-flex items-center gap-1.5"
            >
              <Send size={14} />
              <span>{editingMsg ? 'Save' : 'Send'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
