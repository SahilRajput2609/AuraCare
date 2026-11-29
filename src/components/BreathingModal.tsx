import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Pause, Play, RotateCcw, Wind, X } from 'lucide-react';

interface BreathingModalProps {
  open: boolean;
  onClose: () => void;
}

const PHASES = [
  { label: 'Breathe In', seconds: 4, scale: 1.24, hint: 'Slowly through your nose' },
  { label: 'Hold Gently', seconds: 4, scale: 1.24, hint: 'Relax your shoulders' },
  { label: 'Breathe Out', seconds: 6, scale: 0.9, hint: 'Let tension leave slowly' },
];

export const BreathingModal: React.FC<BreathingModalProps> = ({ open, onClose }) => {
  const [running, setRunning] = useState(true);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [remaining, setRemaining] = useState(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!open) {
      setPhaseIdx(0);
      setRemaining(PHASES[0].seconds);
      setCycles(0);
      setRunning(true);
    }
  }, [open]);

  useEffect(() => {
    if (!open || !running) return;
    const timer = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((curr) => {
          const next = (curr + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          setRemaining(PHASES[next].seconds);
          return next;
        });
        return prev;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [open, running]);

  const currentPhase = PHASES[phaseIdx];

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/40 backdrop-blur-xs sm:p-4"
        >
          <motion.div
            initial={{ y: '100%', opacity: 0.8 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0.8 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#F8F7FF] p-6 pb-8 shadow-2xl border border-[#EDE9FE]"
          >
            <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#DDD6FE] sm:hidden" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                  <Wind className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#1E1B4B]">Calm Breathing</h2>
                  <p className="text-xs text-gray-500">4-4-6 grounding rhythm · {cycles} cycles</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close breathing exercise"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-600 shadow-xs hover:bg-[#EDE9FE] hover:text-[#7C3AED] transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="my-10 flex flex-col items-center justify-center">
              <div className="relative flex h-52 w-52 items-center justify-center">
                <motion.div
                  animate={{ scale: running ? currentPhase.scale * 1.1 : 1 }}
                  transition={{ duration: currentPhase.seconds, ease: 'easeInOut' }}
                  className="absolute inset-4 rounded-full bg-[#EDE9FE]"
                />
                <motion.div
                  animate={{ scale: running ? currentPhase.scale : 1 }}
                  transition={{ duration: currentPhase.seconds, ease: 'easeInOut' }}
                  className="relative flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#7C3AED] text-white shadow-lg shadow-[#7C3AED]/25"
                >
                  <span className="font-display text-3xl font-bold tabular-nums">{remaining}</span>
                  <span className="mt-1 text-xs font-medium text-[#EDE9FE]">
                    {currentPhase.label}
                  </span>
                </motion.div>
              </div>
              <p className="mt-4 text-sm font-medium text-[#1E1B4B]">{currentPhase.hint}</p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#6D28D9] transition-all active:scale-[0.98]"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>{running ? 'Pause' : 'Resume'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhaseIdx(0);
                  setRemaining(PHASES[0].seconds);
                  setCycles(0);
                  setRunning(true);
                }}
                aria-label="Reset breathing timer"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#7C3AED] border border-[#DDD6FE] hover:bg-[#EDE9FE] transition-colors active:scale-95"
              >
                <RotateCcw className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
