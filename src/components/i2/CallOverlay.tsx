import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Phone, PhoneOff, Video, VideoOff, X } from 'lucide-react';
import { apiFetch } from '../../lib/api.ts';
import type { CallLogEntry, CallSignalEvent } from '../../lib/i2Types.ts';
import type { PartnerUsername } from '../../lib/journeyLogic.ts';

interface CallOverlayProps {
  open: boolean;
  initialMode: 'audio' | 'video';
  viewer: PartnerUsername;
  partnerName: string;
  incomingSignal: CallSignalEvent | null;
  onClose: () => void;
}

const RTC_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export function CallOverlay({
  open,
  initialMode,
  viewer,
  partnerName,
  incomingSignal,
  onClose,
}: CallOverlayProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const [mode, setMode] = useState<'audio' | 'video'>(initialMode);
  const [statusText, setStatusText] = useState('Ready to call via WebRTC');
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [callLogs, setCallLogs] = useState<CallLogEntry[]>([]);

  const loadHistory = useCallback(async () => {
    const res = await apiFetch<{ callLogs: CallLogEntry[] }>('/api/i2/calls/history');
    setCallLogs(res.callLogs);
  }, []);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      void loadHistory();
    }
  }, [open, initialMode, loadHistory]);

  const stopStreams = useCallback(() => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    pcRef.current?.close();
    pcRef.current = null;
  }, []);

  const ensurePeer = useCallback(
    async (callMode: 'audio' | 'video') => {
      if (pcRef.current) return pcRef.current;
      const pc = new RTCPeerConnection(RTC_CONFIG);
      pcRef.current = pc;

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          void apiFetch('/api/i2/calls/signal', {
            method: 'POST',
            body: JSON.stringify({ type: 'ice', mode: callMode, payload: ev.candidate }),
          });
        }
      };

      pc.ontrack = (ev) => {
        if (remoteVideoRef.current && ev.streams[0]) {
          remoteVideoRef.current.srcObject = ev.streams[0];
        }
        setStatusText(`Connected with ${partnerName}`);
      };

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: callMode === 'video',
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      return pc;
    },
    [partnerName]
  );

  // Handle incoming remote WebRTC signaling events via SSE
  useEffect(() => {
    if (!open || !incomingSignal || incomingSignal.from === viewer) return;
    const handleSignal = async () => {
      try {
        if (incomingSignal.type === 'ring') {
          setStatusText(`${partnerName} is ringing (${incomingSignal.mode})...`);
        } else if (incomingSignal.type === 'offer' && incomingSignal.payload) {
          const pc = await ensurePeer(incomingSignal.mode);
          await pc.setRemoteDescription(new RTCSessionDescription(incomingSignal.payload as RTCSessionDescriptionInit));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await apiFetch('/api/i2/calls/signal', {
            method: 'POST',
            body: JSON.stringify({ type: 'answer', mode: incomingSignal.mode, payload: answer }),
          });
          setStatusText(`Connected with ${partnerName}`);
        } else if (incomingSignal.type === 'answer' && incomingSignal.payload && pcRef.current) {
          await pcRef.current.setRemoteDescription(
            new RTCSessionDescription(incomingSignal.payload as RTCSessionDescriptionInit)
          );
          setStatusText(`Connected with ${partnerName}`);
        } else if (incomingSignal.type === 'ice' && incomingSignal.payload && pcRef.current) {
          await pcRef.current.addIceCandidate(new RTCIceCandidate(incomingSignal.payload as RTCIceCandidateInit));
        } else if (incomingSignal.type === 'end') {
          stopStreams();
          setStatusText('Call ended.');
          void loadHistory();
        }
      } catch (err) {
        setStatusText(err instanceof Error ? err.message : 'Call signaling notice');
      }
    };
    void handleSignal();
  }, [open, incomingSignal, viewer, partnerName, ensurePeer, stopStreams, loadHistory]);

  const startOutgoingCall = async (callMode: 'audio' | 'video') => {
    setMode(callMode);
    try {
      setStatusText(`Ringing ${partnerName}...`);
      const pc = await ensurePeer(callMode);
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);
      await apiFetch('/api/i2/calls/signal', {
        method: 'POST',
        body: JSON.stringify({ type: 'offer', mode: callMode, payload: offer }),
      });
      await loadHistory();
    } catch (err) {
      setStatusText(
        err instanceof Error
          ? `${err.message}. Verify camera/mic permission.`
          : 'Microphone or camera unavailable.'
      );
    }
  };

  const endCall = async () => {
    stopStreams();
    await apiFetch('/api/i2/calls/signal', {
      method: 'POST',
      body: JSON.stringify({ type: 'end', mode }),
    });
    setStatusText('Call ended.');
    await loadHistory();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg rounded-3xl border border-[#EAE0E5] dark:border-[#38293E] bg-white dark:bg-[#1C1420] p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-xl font-semibold">Private Call with {partnerName}</h3>
            <p className="text-xs text-[#6E5D68] dark:text-[#B9A9B8]">{statusText}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopStreams();
              onClose();
            }}
            className="min-h-[38px] min-w-[38px] rounded-xl border border-[#EAE0E5] dark:border-[#38293E] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#16101B] text-white h-40 overflow-hidden relative flex items-center justify-center">
            <video ref={localVideoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
            <span className="absolute bottom-2 left-2 text-[10px] px-2 py-0.5 rounded bg-black/60">You</span>
          </div>
          <div className="rounded-2xl bg-[#16101B] text-white h-40 overflow-hidden relative flex items-center justify-center">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <span className="absolute bottom-2 left-2 text-[10px] px-2 py-0.5 rounded bg-black/60">{partnerName}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => void startOutgoingCall('audio')}
            className="min-h-[42px] px-4 rounded-xl bg-[#2D6A4F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Phone size={14} /> Voice Call
          </button>
          <button
            type="button"
            onClick={() => void startOutgoingCall('video')}
            className="min-h-[42px] px-4 rounded-xl bg-[#7A1C3D] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Video size={14} /> Video Call
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              localStreamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !next));
            }}
            className="min-h-[42px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs inline-flex items-center gap-1"
          >
            {muted ? <MicOff size={14} /> : <Mic size={14} />}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !camOff;
              setCamOff(next);
              localStreamRef.current?.getVideoTracks().forEach((t) => (t.enabled = !next));
            }}
            className="min-h-[42px] px-3 rounded-xl border border-[#EAE0E5] dark:border-[#38293E] text-xs inline-flex items-center gap-1"
          >
            {camOff ? <VideoOff size={14} /> : <Video size={14} />}
          </button>
          <button
            type="button"
            onClick={() => void endCall()}
            className="min-h-[42px] px-4 rounded-xl bg-red-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <PhoneOff size={14} /> Hang Up
          </button>
        </div>

        <p className="text-[11px] text-[#6E5D68] dark:text-[#B9A9B8]">
          Peer-to-peer WebRTC via SSE signaling + free STUN (`stun.l.google.com:19302`). Symmetrical carrier NATs on cellular networks may require a TURN server in production deployment.
        </p>

        {callLogs.length > 0 && (
          <div className="border-t border-[#EAE0E5] dark:border-[#38293E] pt-3 space-y-1 max-h-28 overflow-y-auto text-xs">
            <p className="font-semibold text-[#6E5D68]">Recent Call Log</p>
            {callLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="flex justify-between text-[11px]">
                <span>{log.caller} → {log.callee} ({log.mode})</span>
                <span className="capitalize text-[#6E5D68]">{log.status}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
