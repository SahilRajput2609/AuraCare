import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, ShieldCheck, Star } from 'lucide-react';
import { COUNSELLORS } from '../services/auraStore';
import type { Counsellor } from '../types/auracare';

interface CounsellorListScreenProps {
  counsellors?: Counsellor[];
  onBack: () => void;
  onSelectCounsellor: (counsellor: Counsellor) => void;
}

const CATEGORIES = ['All', 'Anxiety', 'Exams', 'Relationships', 'Sleep'] as const;

export const CounsellorListScreen: React.FC<CounsellorListScreenProps> = ({
  counsellors = COUNSELLORS,
  onBack,
  onSelectCounsellor,
}) => {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');

  const filtered =
    filter === 'All'
      ? counsellors
      : counsellors.filter((c) => c.category === filter);

  return (
    <div className="space-y-5">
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
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Counsellors</h2>
          <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
            <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span>Licensed professionals · Private &amp; safe</span>
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((counsellor) => (
          <motion.button
            key={counsellor.id}
            type="button"
            whileTap={{ scale: 0.985 }}
            onClick={() => onSelectCounsellor(counsellor)}
            className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-start gap-4"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] font-display text-sm font-bold text-[#7C3AED]">
              {counsellor.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-semibold text-[#1E1B4B] truncate">
                  {counsellor.name}
                </h3>
                <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
              </div>
              <p className="mt-0.5 text-xs font-medium text-[#7C3AED]">
                {counsellor.specialty}
              </p>
              <p className="mt-1.5 text-xs text-gray-500 line-clamp-2">{counsellor.bio}</p>
              <div className="mt-2.5 flex items-center gap-2 text-xs text-gray-500 tabular-nums">
                <span className="inline-flex items-center gap-1 font-semibold text-[#1E1B4B]">
                  <Star className="h-3.5 w-3.5 fill-[#7C3AED] text-[#7C3AED]" />
                  {counsellor.rating.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{counsellor.sessionsCount} sessions</span>
                <span aria-hidden="true">·</span>
                <span className="text-[#7C3AED] font-medium">{counsellor.nextAvailable}</span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
