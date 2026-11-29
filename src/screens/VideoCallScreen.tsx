import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  Send,
  ShieldCheck,
  User,
  Video,
  VideoOff,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';

interface VideoCallScreenProps {
  counsellorName: string;
  specialty: string;
  onEndCall: (durationLabel: string) => void;
}

interface CallChatMessage {
  id: string;
  sender: 'counsellor' | 'student';
  text: string;
  time: string;
}

export const VideoCallScreen: React.FC<VideoCallScreenProps> = ({
  counsellorName,
  specialty,
  onEndCall,
}) => {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [hasCameraStream, setHasCameraStream] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [chatOpen, setChatOpen] = useState(false);
  const [showCalmPrompt, setShowCalmPrompt] = useState(false);
  const [chatDraft, setChatDraft] = useState('');
  const [messages, setMessages] = useState<CallChatMessage[]>([
    {
      id: 'c1',
      sender: 'counsellor',
      text: `Hi! Welcome to our private session. Take a comfortable breath — whenever you are ready, we can begin.`,
      time: 'Now',
    },
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;

    async function initMedia() {
      if (!navigator.mediaDevices?.getUserMedia) return;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        setHasCameraStream(stream.getVideoTracks().length > 0);
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch {
        setHasCameraStream(false);
      }
    }

    initMedia();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const toggleMic = () => {
    const next = !micOn;
    setMicOn(next);
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const toggleCam = () => {
    const next = !camOn;
    setCamOn(next);
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach((t) => {
        t.enabled = next;
      });
    }
  };

  const formatTimer = (totalSec: number) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleEnd = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    onEndCall(formatTimer(seconds));
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatDraft.trim()) return;
    const text = chatDraft.trim();
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { id: `s_${Date.now()}`, sender: 'student', text, time },
    ]);
    setChatDraft('');

    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `c_${Date.now()}`,
          sender: 'counsellor',
          text: 'Thank you for sharing that here. Let us unpack that gently together.',
          time,
        },
      ]);
    }, 850);
  };

  const initials = counsellorName
    .split(' ')
    .filter((p) => !p.endsWith('.'))
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 bg-[#1E1B4B] text-white flex flex-col">
      {/* Top Session Bar */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-4 bg-black/20 backdrop-blur-md">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#DDD6FE]">
            <ShieldCheck className="h-4 w-4 text-[#C4B5FD] shrink-0" />
            <span>Private &amp; Encrypted Session</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums font-semibold text-white">
              {formatTimer(seconds)}
            </span>
          </div>
          <h2 className="mt-0.5 font-display text-base sm:text-lg font-bold truncate">
            {counsellorName}
          </h2>
          <p className="text-xs text-[#C4B5FD] truncate">{specialty}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowCalmPrompt((v) => !v)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap shrink-0"
        >
          <Wind className="h-4 w-4 text-[#DDD6FE]" />
          <span>Grounding Cue</span>
        </button>
      </header>

      {/* Main Video Stage */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
        {/* Remote Counsellor Studio View */}
        <div className="relative w-full max-w-3xl h-full max-h-[560px] rounded-3xl bg-gradient-to-b from-[#312E81] to-[#1E1B4B] border border-white/10 flex flex-col items-center justify-center p-6 shadow-2xl overflow-hidden">
          <motion.div
            animate={{ scale: [1, 1.07, 1] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full bg-[#7C3AED] font-display text-3xl font-bold text-white shadow-xl shadow-[#7C3AED]/40 ring-8 ring-[#7C3AED]/25"
          >
            {initials || 'AC'}
          </motion.div>

          <h3 className="mt-5 font-display text-xl font-bold text-white">
            {counsellorName}
          </h3>
          <p className="mt-1 text-sm text-[#DDD6FE]">
            {speakerOn ? 'Connected · Audio active' : 'Speaker muted'}
          </p>

          {/* Animated gentle audio waveform */}
          <div className="mt-5 flex items-center gap-1.5 h-6" aria-hidden="true">
            {[0.4, 0.9, 0.6, 1, 0.5, 0.8].map((peak, i) => (
              <motion.span
                key={i}
                animate={
                  speakerOn
                    ? { scaleY: [0.3, peak, 0.35] }
                    : { scaleY: 0.2 }
                }
                transition={{
                  duration: 0.9 + i * 0.12,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-1.5 h-6 rounded-full bg-[#C4B5FD] origin-center"
              />
            ))}
          </div>

          <AnimatePresence>
            {showCalmPrompt && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mt-6 max-w-sm rounded-2xl bg-black/35 backdrop-blur-md px-4 py-3 text-center border border-white/15"
              >
                <p className="text-xs font-semibold text-[#DDD6FE]">Gentle Pace Reminder</p>
                <p className="mt-1 text-xs text-white/90">
                  Drop your shoulders, unclench your jaw, and take one 4-second breath in before answering.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Local Self-View PiP */}
        <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 w-28 h-40 sm:w-36 sm:h-48 rounded-2xl bg-[#0F0D2E] border-2 border-[#7C3AED] shadow-xl overflow-hidden flex items-center justify-center">
          {hasCameraStream && camOn ? (
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="h-full w-full object-cover -scale-x-100"
            />
          ) : (
            <div className="flex flex-col items-center gap-1.5 text-center px-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7C3AED]/30 text-[#DDD6FE]">
                <User className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-medium text-[#DDD6FE]">
                {camOn ? 'You' : 'Camera Off'}
              </span>
            </div>
          )}
          {!micOn && (
            <div className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white">
              <MicOff className="h-3.5 w-3.5" />
            </div>
          )}
        </div>

        {/* In-Call Chat Drawer */}
        <AnimatePresence>
          {chatOpen && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-[#F8F7FF] text-[#1E1B4B] shadow-2xl flex flex-col"
            >
              <div className="flex items-center justify-between px-5 py-4 bg-[#7C3AED] text-white">
                <div>
                  <h3 className="font-display text-base font-bold">Session Chat</h3>
                  <p className="text-xs text-[#EDE9FE]">Private notes with {counsellorName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close session chat"
                  className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-white/15"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${
                      m.sender === 'student' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                        m.sender === 'student'
                          ? 'bg-[#7C3AED] text-white'
                          : 'bg-white border border-[#EDE9FE] text-[#1E1B4B]'
                      }`}
                    >
                      <p>{m.text}</p>
                      <span
                        className={`mt-1 block text-[10px] ${
                          m.sender === 'student' ? 'text-[#EDE9FE]' : 'text-gray-400'
                        }`}
                      >
                        {m.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleSendChat}
                className="p-3 bg-white border-t border-[#EDE9FE] flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatDraft}
                  onChange={(e) => setChatDraft(e.target.value)}
                  placeholder="Type silently if you prefer..."
                  className="flex-1 min-h-[44px] rounded-full border border-[#DDD6FE] bg-[#F8F7FF] px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!chatDraft.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-white disabled:opacity-45"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Call Controls */}
      <footer className="px-4 py-5 bg-black/25 backdrop-blur-md">
        <div className="mx-auto flex max-w-md items-center justify-around gap-2">
          <button
            type="button"
            onClick={toggleMic}
            aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
            className={`flex h-13 w-13 items-center justify-center rounded-full transition-all active:scale-95 ${
              micOn ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-white text-[#1E1B4B]'
            }`}
          >
            {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={toggleCam}
            aria-label={camOn ? 'Turn camera off' : 'Turn camera on'}
            className={`flex h-13 w-13 items-center justify-center rounded-full transition-all active:scale-95 ${
              camOn ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-white text-[#1E1B4B]'
            }`}
          >
            {camOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => setSpeakerOn((s) => !s)}
            aria-label={speakerOn ? 'Mute speaker' : 'Unmute speaker'}
            className={`flex h-13 w-13 items-center justify-center rounded-full transition-all active:scale-95 ${
              speakerOn ? 'bg-white/15 text-white hover:bg-white/25' : 'bg-white text-[#1E1B4B]'
            }`}
          >
            {speakerOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Open session chat"
            className="flex h-13 w-13 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-all active:scale-95"
          >
            <MessageSquare className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleEnd}
            aria-label="End call"
            className="flex h-13 w-16 items-center justify-center rounded-full bg-red-600 text-white shadow-lg hover:bg-red-700 transition-all active:scale-95"
          >
            <PhoneOff className="h-5 w-5" />
          </button>
        </div>
      </footer>
    </div>
  );
};
