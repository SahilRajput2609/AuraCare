import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MessageSquare, Phone, Video } from 'lucide-react';
import type { Booking, Counsellor } from '../types/auracare';

interface BookingScreenProps {
  counsellor: Counsellor;
  onBack: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onJoinVideoCall?: (booking: Booking) => void;
}

const SLOTS = ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM', '06:00 PM'];
const FORMATS: { label: Booking['format']; icon: React.ComponentType<{ className?: string }> }[] = [
  { label: 'Video Call', icon: Video },
  { label: 'Audio Only', icon: Phone },
  { label: 'Private Chat', icon: MessageSquare },
];

export const BookingScreen: React.FC<BookingScreenProps> = ({
  counsellor,
  onBack,
  onConfirmBooking,
  onJoinVideoCall,
}) => {
  const days = useMemo(() => {
    const out: { label: string; dayNum: string; full: string }[] = [];
    for (let i = 0; i < 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const label = i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
      out.push({ label, dayNum, full: i === 0 ? 'Today' : `${label}, ${dayNum}` });
    }
    return out;
  }, []);

  const [selectedDay, setSelectedDay] = useState(days[0].full);
  const [selectedSlot, setSelectedSlot] = useState('10:00 AM');
  const [format, setFormat] = useState<Booking['format']>('Video Call');
  const [note, setNote] = useState('');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const handleConfirm = () => {
    const booking: Booking = {
      id: `bk_${Date.now()}`,
      counsellorId: counsellor.id,
      counsellorName: counsellor.name,
      specialty: counsellor.specialty,
      dateLabel: selectedDay,
      slot: selectedSlot,
      format,
      note: note.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onConfirmBooking(booking);
    setConfirmed(booking);
  };

  if (confirmed) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl bg-white p-8 text-center shadow-xs border border-[#EDE9FE]"
      >
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE9FE] text-[#7C3AED]">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold text-[#1E1B4B]">
          Session Confirmed
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          {confirmed.counsellorName} · 45 min {confirmed.format}
        </p>
        <p className="mt-1 text-sm font-semibold text-[#7C3AED] tabular-nums">
          {confirmed.dateLabel} at {confirmed.slot}
        </p>
        <p className="mt-3 text-xs text-gray-500">
          Private session link will be ready inside your Profile &amp; Home tabs.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          {onJoinVideoCall && (
            <button
              type="button"
              onClick={() => onJoinVideoCall(confirmed)}
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-7 py-3 text-sm font-semibold text-white hover:bg-[#6D28D9] transition-all whitespace-nowrap"
            >
              <Video className="h-4 w-4" />
              <span>Join Video Call</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="w-full sm:w-auto min-h-[48px] rounded-full border border-[#DDD6FE] bg-[#F8F7FF] px-7 py-3 text-sm font-semibold text-[#7C3AED] hover:bg-[#EDE9FE] transition-all whitespace-nowrap"
          >
            Back to AuraCare
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to counsellors"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE] transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Book a Session</h2>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] flex items-center gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] font-display text-sm font-bold text-[#7C3AED]">
          {counsellor.initials}
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
            {counsellor.name}
          </h3>
          <p className="text-xs text-gray-500">
            {counsellor.specialty} · 45 min session · Free with Campus Wellness Pro
          </p>
        </div>
      </div>

      <section className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
          <Calendar className="h-4 w-4 text-[#7C3AED]" />
          <span>Choose a day</span>
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {days.map((d) => {
            const active = selectedDay === d.full;
            return (
              <button
                key={d.full}
                type="button"
                onClick={() => setSelectedDay(d.full)}
                className={`min-h-[54px] min-w-[78px] rounded-2xl px-3 py-2 text-center transition-all shrink-0 ${
                  active
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                }`}
              >
                <span className="block text-xs font-semibold">{d.label}</span>
                <span className={`block text-[11px] tabular-nums ${active ? 'text-[#EDE9FE]' : 'text-gray-600'}`}>
                  {d.dayNum}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pt-2 text-sm font-semibold text-[#1E1B4B]">
          <Clock className="h-4 w-4 text-[#7C3AED]" />
          <span>Pick a time slot</span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {SLOTS.map((slot) => {
            const active = selectedSlot === slot;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setSelectedSlot(slot)}
                className={`min-h-[44px] rounded-2xl px-3 py-2.5 text-xs font-semibold tabular-nums transition-all ${
                  active
                    ? 'bg-[#7C3AED] text-white shadow-xs'
                    : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <span className="block text-sm font-semibold text-[#1E1B4B] mb-2.5">
            Session format
          </span>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map(({ label, icon: Icon }) => {
              const active = format === label;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => setFormat(label)}
                  className={`min-h-[44px] flex items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#7C3AED] text-white'
                      : 'bg-[#F8F7FF] text-[#1E1B4B] border border-[#EDE9FE]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-1">
          <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
            Optional note for {counsellor.name.split(' ').slice(-1)[0]}
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Anything you'd like them to know ahead of time..."
            className="w-full min-h-[44px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      <button
        type="button"
        onClick={handleConfirm}
        className="w-full min-h-[48px] rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98]"
      >
        Confirm Booking
      </button>
    </div>
  );
};
