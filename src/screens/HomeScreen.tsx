import React from 'react';
import { motion } from 'motion/react';
import {
  CalendarCheck,
  ChevronRight,
  CloudRain,
  Compass,
  Flame,
  HeartHandshake,
  MessageCircleHeart,
  Smile,
  Sparkles,
  Sun,
  Video,
  Wind,
  Zap,
} from 'lucide-react';
import type { Booking, MoodType, UserProfile } from '../types/auracare';

interface HomeScreenProps {
  user: UserProfile;
  selectedMood: MoodType;
  streakDays: number;
  upcomingBooking?: Booking;
  ventingEnabled?: boolean;
  counsellorsEnabled?: boolean;
  videoCallEnabled?: boolean;
  subscriptionsEnabled?: boolean;
  onSelectMood: (mood: MoodType) => void;
  onOpenVenting: () => void;
  onOpenCounsellors: () => void;
  onOpenBreathing: () => void;
  onOpenInsights: () => void;
  onJoinVideoCall?: (booking: Booking) => void;
  onOpenSubscription?: () => void;
}

const MOODS: { label: MoodType; icon: React.ComponentType<{ className?: string }> }[] = [
  { label: 'Happy', icon: Sun },
  { label: 'Calm', icon: Sparkles },
  { label: 'Neutral', icon: Smile },
  { label: 'Stressed', icon: Zap },
  { label: 'Sad', icon: CloudRain },
  { label: 'Overwhelmed', icon: Compass },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  selectedMood,
  streakDays,
  upcomingBooking,
  ventingEnabled = true,
  counsellorsEnabled = true,
  videoCallEnabled = true,
  subscriptionsEnabled = true,
  onSelectMood,
  onOpenVenting,
  onOpenCounsellors,
  onOpenBreathing,
  onOpenInsights,
  onJoinVideoCall,
  onOpenSubscription,
}) => {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = user.name.split(' ')[0] || 'Friend';

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#7C3AED]">
            {greeting}, {firstName}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1B4B]">
            How are you feeling today?
          </h2>
        </div>

        <button
          type="button"
          onClick={onOpenInsights}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1E1B4B] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]/50 transition-colors shrink-0"
        >
          <Flame className="h-4 w-4 text-[#7C3AED]" />
          <span className="tabular-nums">{streakDays}-day streak</span>
        </button>
      </div>

      <section aria-label="Mood check-in" className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE]">
        <div className="flex items-center justify-between mb-3.5">
          <span className="text-sm font-semibold text-[#1E1B4B]">Daily Mood Check-In</span>
          <span className="text-xs text-gray-500">Tap to log privately</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {MOODS.map(({ label, icon: Icon }) => {
            const active = selectedMood === label;
            return (
              <motion.button
                key={label}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectMood(label)}
                className={`min-h-[48px] flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-[#7C3AED] text-white shadow-sm shadow-[#7C3AED]/25'
                    : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-[#7C3AED]'}`} />
                <span className="truncate">{label}</span>
              </motion.button>
            );
          })}
        </div>
      </section>

      {(ventingEnabled || counsellorsEnabled) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {ventingEnabled && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onOpenVenting}
              className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-center gap-4 min-h-[76px]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <MessageCircleHeart className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold text-[#1E1B4B]">Venting Box</h3>
                <p className="mt-0.5 text-sm text-gray-500 truncate">
                  Share anonymously, no judgement
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
            </motion.button>
          )}

          {counsellorsEnabled && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={onOpenCounsellors}
              className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-center gap-4 min-h-[76px]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <HeartHandshake className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                  Book a Counsellor
                </h3>
                <p className="mt-0.5 text-sm text-gray-500 truncate">
                  Licensed professional, private &amp; safe
                </p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
            </motion.button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-[#EDE9FE]/70 p-5 border border-[#DDD6FE] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#7C3AED] text-white shadow-sm">
              <Wind className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                2-Minute Calm Reset
              </h3>
              <p className="mt-0.5 text-sm text-gray-600">
                Guided 4-4-6 breathing to steady your heart rate
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenBreathing}
            className="min-h-[44px] rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#6D28D9] transition-all active:scale-95 whitespace-nowrap shrink-0"
          >
            Start
          </button>
        </div>

        {upcomingBooking ? (
          <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#7C3AED]">Upcoming Session</p>
                <h3 className="font-display text-base font-semibold text-[#1E1B4B] truncate">
                  {upcomingBooking.counsellorName}
                </h3>
                <p className="text-xs text-gray-500 tabular-nums truncate">
                  {upcomingBooking.dateLabel} · {upcomingBooking.slot} · {upcomingBooking.format}
                </p>
              </div>
            </div>
            {onJoinVideoCall && videoCallEnabled && (
              <button
                type="button"
                onClick={() => onJoinVideoCall(upcomingBooking)}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#6D28D9] transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                <Video className="h-3.5 w-3.5" />
                <span>Join Call</span>
              </button>
            )}
          </div>
        ) : (
          <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#7C3AED]">Campus Wellness Pro</p>
              <h3 className="mt-0.5 font-display text-base font-semibold text-[#1E1B4B]">
                Private check-ins stay yours
              </h3>
              <p className="mt-0.5 text-sm text-gray-500">
                Only you can see your mood logs, journal, and vents.
              </p>
            </div>
            {onOpenSubscription && subscriptionsEnabled && (
              <button
                type="button"
                onClick={onOpenSubscription}
                className="min-h-[44px] rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-semibold text-[#7C3AED] hover:bg-[#DDD6FE] transition-all active:scale-95 whitespace-nowrap shrink-0"
              >
                View Plans
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
