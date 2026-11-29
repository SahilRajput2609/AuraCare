import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  ChevronRight,
  HeartHandshake,
  MessageCircleHeart,
  PhoneCall,
  Users,
  Wind,
  X,
} from 'lucide-react';

import type { EmergencyHelpline } from '../types/auracare';

interface SupportScreenProps {
  helplines?: EmergencyHelpline[];
  ventingEnabled?: boolean;
  peerSupportEnabled?: boolean;
  counsellorsEnabled?: boolean;
  onOpenVenting: () => void;
  onOpenPeerSupport: () => void;
  onOpenCounsellors: () => void;
  onOpenBreathing: () => void;
}

const DEFAULT_HELPLINES: EmergencyHelpline[] = [
  {
    id: 'tele-manas',
    name: 'Tele-MANAS Helpline',
    number: '14416',
    subtitle: '24/7 Free & Confidential',
  },
  {
    id: 'kiran',
    name: 'KIRAN Mental Health Helpline',
    number: '1800-599-0019',
    subtitle: 'Toll-Free',
  },
];

export const SupportScreen: React.FC<SupportScreenProps> = ({
  helplines = DEFAULT_HELPLINES,
  ventingEnabled = true,
  peerSupportEnabled = true,
  counsellorsEnabled = true,
  onOpenVenting,
  onOpenPeerSupport,
  onOpenCounsellors,
  onOpenBreathing,
}) => {
  const [showEmergency, setShowEmergency] = useState(false);

  const items = [
    ...(ventingEnabled
      ? [
          {
            title: 'Venting Box',
            subtitle: 'Share anonymously, no judgement',
            icon: MessageCircleHeart,
            onClick: onOpenVenting,
          },
        ]
      : []),
    ...(peerSupportEnabled
      ? [
          {
            title: 'Peer Support',
            subtitle: 'Talk with students like you in topic circles',
            icon: Users,
            onClick: onOpenPeerSupport,
          },
        ]
      : []),
    ...(counsellorsEnabled
      ? [
          {
            title: 'Book a Counsellor',
            subtitle: 'Licensed professional, private & safe',
            icon: HeartHandshake,
            onClick: onOpenCounsellors,
          },
        ]
      : []),
    {
      title: '2-Minute Calm Breathing',
      subtitle: 'Guided 4-4-6 inhale and exhale rhythm',
      icon: Wind,
      onClick: onOpenBreathing,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">Support</h2>
        <p className="mt-1 text-sm text-gray-500">
          Choose the level of care that fits how you feel right now.
        </p>
      </div>

      <div className="rounded-2xl bg-[#EDE9FE] p-4 text-sm text-[#1E1B4B]">
        Peer support is not therapy. For professional help, book a licensed counsellor below.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <motion.button
              key={item.title}
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={item.onClick}
              className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-center gap-4 min-h-[76px]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <Icon className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-sm text-gray-500 truncate">{item.subtitle}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
            </motion.button>
          );
        })}
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.985 }}
        onClick={() => setShowEmergency(true)}
        className="w-full text-left rounded-3xl bg-white p-5 shadow-xs border border-red-200 hover:border-red-300 transition-all flex items-center gap-4 min-h-[76px]"
      >
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <AlertCircle className="h-6 w-6" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
            Emergency Help
          </h3>
          <p className="mt-0.5 text-sm text-gray-500 tabular-nums">
            {helplines.map((h) => `${h.name.split(' ')[0]} ${h.number}`).join(' · ')}
          </p>
        </div>
        <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
      </motion.button>

      <AnimatePresence>
        {showEmergency && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/45 backdrop-blur-xs sm:p-4"
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 pb-8 shadow-2xl border border-[#EDE9FE]"
            >
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-gray-200 sm:hidden" />
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-[#1E1B4B]">
                  24/7 Crisis Support
                </h3>
                <button
                  type="button"
                  onClick={() => setShowEmergency(false)}
                  aria-label="Close emergency support"
                  className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-[#F8F7FF] text-gray-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                If you or a friend feel overwhelmed or unsafe right now, trained counsellors are available 24/7 for free.
              </p>

              <div className="mt-5 space-y-3">
                {helplines.map((h, idx) => (
                  <a
                    key={h.id}
                    href={`tel:${h.number.replace(/[^+\d]/g, '')}`}
                    className={`w-full min-h-[52px] flex items-center justify-between rounded-2xl px-5 py-3 font-semibold ${
                      idx === 0
                        ? 'bg-[#7C3AED] text-white shadow-sm hover:bg-[#6D28D9]'
                        : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                    }`}
                  >
                    <div>
                      <span className="block text-sm">{h.name}</span>
                      <span
                        className={`block text-xs tabular-nums ${
                          idx === 0 ? 'text-[#EDE9FE]' : 'text-gray-600'
                        }`}
                      >
                        {h.number} · {h.subtitle}
                      </span>
                    </div>
                    <PhoneCall
                      className={`h-5 w-5 shrink-0 ${
                        idx === 0 ? 'text-white' : 'text-[#7C3AED]'
                      }`}
                    />
                  </a>
                ))}
              </div>

              <div className="mt-5 rounded-2xl bg-[#F8F7FF] p-4 border border-[#EDE9FE]">
                <p className="text-xs font-semibold text-[#7C3AED]">5-4-3-2-1 Grounding</p>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, and 1 slow breath in.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
