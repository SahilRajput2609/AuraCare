import React, { useState } from 'react';
import { ArrowLeft, Send, ShieldCheck } from 'lucide-react';
import type { PeerMessage } from '../types/auracare';

interface PeerSupportScreenProps {
  messages: PeerMessage[];
  onBack: () => void;
  onSendMessage: (room: string, text: string) => void;
}

const ROOMS = ['Exam Stress Circle', 'Late Night Overthinking', 'Small Wins & Gratitude'];

export const PeerSupportScreen: React.FC<PeerSupportScreenProps> = ({
  messages,
  onBack,
  onSendMessage,
}) => {
  const [activeRoom, setActiveRoom] = useState(ROOMS[0]);
  const [draft, setDraft] = useState('');

  const roomMessages = messages.filter((m) => m.room === activeRoom);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(activeRoom, draft.trim());
    setDraft('');
  };

  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to Support"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Peer Support</h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span>Anonymous student circles · Kind &amp; moderated</span>
          </p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {ROOMS.map((room) => {
          const active = room === activeRoom;
          return (
            <button
              key={room}
              type="button"
              onClick={() => setActiveRoom(room)}
              className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
              }`}
            >
              {room}
            </button>
          );
        })}
      </div>

      <div className="rounded-3xl bg-white p-4 shadow-xs border border-[#EDE9FE] space-y-3 min-h-[320px] max-h-[440px] overflow-y-auto">
        {roomMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.isMe
                  ? 'bg-[#7C3AED] text-white rounded-br-xs'
                  : 'bg-[#F8F7FF] text-[#1E1B4B] border border-[#EDE9FE] rounded-bl-xs'
              }`}
            >
              <p className={`text-[11px] font-semibold mb-1 ${msg.isMe ? 'text-[#EDE9FE]' : 'text-[#7C3AED]'}`}>
                {msg.sender} · {msg.timeLabel}
              </p>
              <p>{msg.text}</p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex items-center gap-2.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Send encouragement in ${activeRoom}...`}
          className="flex-1 min-h-[48px] rounded-full border border-[#DDD6FE] bg-white px-5 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-sm hover:bg-[#6D28D9] disabled:opacity-45 transition-transform active:scale-95"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
