import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, Lock, PhoneCall, Send, Trash2 } from 'lucide-react';
import type { VentEntry } from '../types/auracare';

interface VentingScreenProps {
  vents: VentEntry[];
  onBack: () => void;
  onSubmitVent: (payload: { topic: string; content: string; shareToCommunity: boolean }) => void;
  onDeleteVent: (id: string) => void;
}

const TOPICS = ['Exam Stress', 'Overthinking', 'Sleep', 'Loneliness', 'Relationships', 'Just Venting'];
const CRISIS_TERMS = ['suicide', 'kill myself', 'end my life', 'self harm', 'hurt myself'];

export const VentingScreen: React.FC<VentingScreenProps> = ({
  vents,
  onBack,
  onSubmitVent,
  onDeleteVent,
}) => {
  const [viewMode, setViewMode] = useState<'write' | 'saved'>('write');
  const [topic, setTopic] = useState('Just Venting');
  const [content, setContent] = useState('');
  const [shareToCommunity, setShareToCommunity] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const needsUrgentCare = CRISIS_TERMS.some((term) =>
    content.toLowerCase().includes(term)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    onSubmitVent({
      topic,
      content: content.trim(),
      shareToCommunity,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="space-y-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7C3AED]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </button>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-3xl bg-white p-8 text-center shadow-xs border border-[#EDE9FE]"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE9FE] text-[#7C3AED]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-bold text-[#1E1B4B]">
            Saved &amp; released safely
          </h2>
          <p className="mt-2 text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
            {shareToCommunity
              ? 'Your anonymous thought has been saved and shared gently in the moderated Community space.'
              : 'Your vent was saved privately without your name. Take one slow breath.'}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                setContent('');
                setSubmitted(false);
                setViewMode('saved');
              }}
              className="min-h-[48px] rounded-full border border-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-[#7C3AED] hover:bg-[#F8F7FF]"
            >
              View Saved Vents
            </button>
            <button
              type="button"
              onClick={onBack}
              className="min-h-[48px] rounded-full bg-[#7C3AED] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#6D28D9]"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE] transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Venting Box</h2>
            <p className="text-xs text-gray-500">Anonymous · No name · Saved securely</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 rounded-2xl bg-[#EDE9FE]/70 p-1">
        <button
          type="button"
          onClick={() => setViewMode('write')}
          className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all ${
            viewMode === 'write'
              ? 'bg-[#7C3AED] text-white shadow-xs'
              : 'text-[#1E1B4B]'
          }`}
        >
          Write Vent
        </button>
        <button
          type="button"
          onClick={() => setViewMode('saved')}
          className={`min-h-[42px] rounded-xl text-xs font-semibold transition-all tabular-nums ${
            viewMode === 'saved'
              ? 'bg-[#7C3AED] text-white shadow-xs'
              : 'text-[#1E1B4B]'
          }`}
        >
          Saved Vents ({vents.length})
        </button>
      </div>

      {viewMode === 'saved' ? (
        <div className="space-y-3">
          {vents.length === 0 ? (
            <div className="rounded-3xl bg-white p-8 text-center border border-[#EDE9FE]">
              <p className="text-sm font-semibold text-[#1E1B4B]">No saved vents yet</p>
              <p className="mt-1 text-xs text-gray-500">
                Anything you share in Write Vent is saved here and synced to your database.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('write')}
                className="mt-4 min-h-[44px] rounded-full bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white"
              >
                Write your first vent
              </button>
            </div>
          ) : (
            vents.map((v) => (
              <article
                key={v.id}
                className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                  <span className="font-semibold text-[#7C3AED]">
                    {v.topic} · {new Date(v.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteVent(v.id)}
                    aria-label="Delete vent"
                    className="flex h-9 w-9 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-sm leading-relaxed text-[#1E1B4B]">{v.content}</p>
              </article>
            ))
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <span className="block text-xs font-semibold text-[#1E1B4B] mb-2">Topic</span>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((item) => {
                const active = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                      active
                        ? 'bg-[#7C3AED] text-white'
                        : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {needsUrgentCare && (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-900">
              <p className="font-semibold">You do not have to carry this alone.</p>
              <p className="mt-1 text-xs text-red-700">
                Free 24/7 confidential helplines are ready right now.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href="tel:14416"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-red-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  <PhoneCall className="h-3.5 w-3.5" />
                  <span>Call Tele-MANAS 14416</span>
                </a>
                <a
                  href="tel:18005990019"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white border border-red-300 px-4 py-2 text-xs font-semibold text-red-700"
                >
                  <span>KIRAN 1800-599-0019</span>
                </a>
              </div>
            </div>
          )}

          <div className="rounded-3xl bg-white p-4 shadow-xs border border-[#EDE9FE]">
            <textarea
              rows={7}
              maxLength={1000}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write here... no judgement, just share."
              className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#1E1B4B] placeholder:text-gray-400 focus:outline-none"
            />
            <div className="mt-2 flex items-center justify-between border-t border-[#F3F0FF] pt-3 text-xs text-gray-400">
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Identity stripped</span>
              </span>
              <span className="tabular-nums">{content.length} / 1000</span>
            </div>
          </div>

          <label className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 border border-[#EDE9FE] cursor-pointer">
            <div>
              <span className="block text-sm font-semibold text-[#1E1B4B]">
                Also post anonymously to Community
              </span>
              <span className="block text-xs text-gray-500">
                Let supportive peers reply with encouragement
              </span>
            </div>
            <input
              type="checkbox"
              checked={shareToCommunity}
              onChange={(e) => setShareToCommunity(e.target.checked)}
              className="h-5 w-5 accent-[#7C3AED] rounded"
            />
          </label>

          <button
            type="submit"
            disabled={!content.trim()}
            className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98] disabled:opacity-45"
          >
            <Send className="h-4 w-4" />
            <span>Share Anonymously</span>
          </button>
        </form>
      )}
    </div>
  );
};
