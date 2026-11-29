import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CalendarCheck,
  ChevronRight,
  CreditCard,
  GraduationCap,
  HeartPulse,
  HelpCircle,
  LogOut,
  MapPin,
  Pencil,
  Settings,
  Shield,
  Trash2,
  Video,
} from 'lucide-react';
import { PWAInstallButton } from '../components/PWAInstallButton';
import type {
  AppSettings,
  Booking,
  SubscriptionState,
  UserProfile,
} from '../types/auracare';

interface ProfileScreenProps {
  user: UserProfile;
  bookings: Booking[];
  settings: AppSettings;
  subscription: SubscriptionState;
  activeSection: 'privacy' | 'help' | 'settings' | null;
  onOpenSection: (section: 'privacy' | 'help' | 'settings') => void;
  onOpenEditProfile: () => void;
  onOpenSubscription: () => void;
  onJoinVideoCall: (booking: Booking) => void;
  onBackFromSection: () => void;
  onCancelBooking: (bookingId: string) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onClearData: () => void;
  onLogout: () => void;
}

function formatDobLabel(dob?: string): string | null {
  if (!dob) return null;
  const parsed = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dob;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  user,
  bookings,
  settings,
  subscription,
  activeSection,
  onOpenSection,
  onOpenEditProfile,
  onOpenSubscription,
  onJoinVideoCall,
  onBackFromSection,
  onCancelBooking,
  onUpdateSettings,
  onClearData,
  onLogout,
}) => {
  if (activeSection) {
    const titles = {
      privacy: 'Privacy & Safety',
      help: 'Help & Support',
      settings: 'Settings',
    };

    return (
      <div className="space-y-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackFromSection}
            aria-label="Back to Profile"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
            {titles[activeSection]}
          </h2>
        </div>

        {activeSection === 'privacy' && (
          <div className="space-y-4">
            <div className="rounded-3xl bg-white p-6 shadow-xs border border-[#EDE9FE] space-y-3 text-sm text-gray-700 leading-relaxed">
              <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                Your data, your control
              </h3>
              <p>
                Your mood check-ins, journal entries, vents, profile details, and counselling bookings are strictly private.
              </p>
              <p>• Schools see only anonymised, grouped wellbeing trends.</p>
              <p>• Minimum reporting group size is 30 students to prevent re-identification.</p>
              <p>• Crisis helplines: Tele-MANAS 14416 · KIRAN 1800-599-0019.</p>
            </div>
            <button
              type="button"
              onClick={onClearData}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
              <span>Reset Local App Data</span>
            </button>
          </div>
        )}

        {activeSection === 'help' && (
          <div className="rounded-3xl bg-white p-6 shadow-xs border border-[#EDE9FE] space-y-4 text-sm text-gray-700">
            <div>
              <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                How do I book a counsellor?
              </h3>
              <p className="mt-1 text-gray-600">
                Tap Book a Counsellor on Home or Support, choose a specialist, pick a day and time slot, and confirm.
              </p>
            </div>
            <div className="border-t border-[#F5F3FF] pt-4">
              <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                Are Venting Box posts really anonymous?
              </h3>
              <p className="mt-1 text-gray-600">
                Yes. Your name and email are never attached to vents or anonymous community posts.
              </p>
            </div>
            <div className="border-t border-[#F5F3FF] pt-4">
              <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                Contact AuraCare Support
              </h3>
              <p className="mt-1 text-[#7C3AED] font-medium">support@auracare.in</p>
            </div>
          </div>
        )}

        {activeSection === 'settings' && (
          <div className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] divide-y divide-[#F5F3FF]">
            <label className="flex items-center justify-between py-3.5 cursor-pointer">
              <div>
                <span className="block text-sm font-semibold text-[#1E1B4B]">
                  Daily Mood Check-In Reminder
                </span>
                <span className="block text-xs text-gray-500">
                  Gentle evening nudge at 8:00 PM
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.dailyReminder}
                onChange={(e) => onUpdateSettings({ dailyReminder: e.target.checked })}
                className="h-5 w-5 accent-[#7C3AED]"
              />
            </label>

            <label className="flex items-center justify-between py-3.5 cursor-pointer">
              <div>
                <span className="block text-sm font-semibold text-[#1E1B4B]">
                  Community Reply Alerts
                </span>
                <span className="block text-xs text-gray-500">
                  Notify when a peer encourages your post
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.communityAlerts}
                onChange={(e) => onUpdateSettings({ communityAlerts: e.target.checked })}
                className="h-5 w-5 accent-[#7C3AED]"
              />
            </label>

            <label className="flex items-center justify-between py-3.5 cursor-pointer">
              <div>
                <span className="block text-sm font-semibold text-[#1E1B4B]">
                  Smooth Screen Transitions
                </span>
                <span className="block text-xs text-gray-500">
                  Lavender slide &amp; fade motion
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.gentleAnimations}
                onChange={(e) => onUpdateSettings({ gentleAnimations: e.target.checked })}
                className="h-5 w-5 accent-[#7C3AED]"
              />
            </label>
          </div>
        )}
      </div>
    );
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const dobLabel = formatDobLabel(user.dob);

  const rows = [
    {
      key: 'plans' as const,
      title: 'Subscription Plans',
      subtitle: `${subscription.planName} · ${subscription.billingCycle === 'annual' ? 'Annual' : 'Monthly'} · Razorpay`,
      icon: CreditCard,
    },
    {
      key: 'privacy' as const,
      title: 'Privacy & Safety',
      subtitle: 'Your data, your control',
      icon: Shield,
    },
    {
      key: 'help' as const,
      title: 'Help & Support',
      subtitle: 'FAQs, contact us',
      icon: HelpCircle,
    },
    {
      key: 'settings' as const,
      title: 'Settings',
      subtitle: 'Reminders, motion, account',
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Professional Student Identity Card */}
      <section className="rounded-3xl bg-white p-6 shadow-xs border border-[#EDE9FE]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-[#7C3AED] font-display text-xl sm:text-2xl font-bold text-white shadow-md shadow-[#7C3AED]/20">
              {initials || 'ST'}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-[#1E1B4B] truncate">
                {user.name}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#7C3AED] truncate">
                {user.school}
                {user.gradeOrYear ? ` · ${user.gradeOrYear}` : ''}
              </p>
              <p className="mt-1 text-xs text-gray-500 truncate">
                {user.email || user.phone || 'Student Account'}
                {user.age ? ` · Age ${user.age}` : ''}
                {dobLabel ? ` · DOB ${dobLabel}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenEditProfile}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-[#EDE9FE] px-5 py-2.5 text-xs font-semibold text-[#7C3AED] hover:bg-[#DDD6FE] transition-all active:scale-95 whitespace-nowrap shrink-0"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit Profile</span>
          </button>
        </div>

        {user.bio && (
          <p className="mt-4 rounded-2xl bg-[#F8F7FF] px-4 py-3 text-xs leading-relaxed text-gray-600 border border-[#EDE9FE]">
            {user.bio}
          </p>
        )}

        {/* Essential Details Summary Grid */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-[#F3F0FF] pt-4 text-xs">
          <div className="flex items-start gap-2.5">
            <GraduationCap className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-gray-400 font-medium">Academic</p>
              <p className="font-semibold text-[#1E1B4B] truncate">
                {user.gradeOrYear || 'Not set'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-gray-400 font-medium">Location &amp; Gender</p>
              <p className="font-semibold text-[#1E1B4B] truncate">
                {[user.city, user.gender && user.gender !== 'Prefer not to say' ? user.gender : null]
                  .filter(Boolean)
                  .join(' · ') || 'Not set'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <HeartPulse className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-gray-400 font-medium">Trusted Safety Contact</p>
              <p className="font-semibold text-[#1E1B4B] truncate">
                {user.emergencyContactName
                  ? `${user.emergencyContactName}${user.emergencyContactPhone ? ` · ${user.emergencyContactPhone}` : ''}`
                  : 'Add in Edit Profile'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {bookings.length > 0 && (
        <section className="rounded-3xl bg-white p-5 shadow-xs border border-[#EDE9FE] space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
            <CalendarCheck className="h-4 w-4 text-[#7C3AED]" />
            <span>Your Upcoming Sessions</span>
          </div>
          {bookings.map((bk) => (
            <div
              key={bk.id}
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8F7FF] p-3.5 border border-[#EDE9FE]"
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#1E1B4B] truncate">
                  {bk.counsellorName}
                </p>
                <p className="text-xs text-gray-500 tabular-nums">
                  {bk.dateLabel} · {bk.slot} · {bk.format}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onJoinVideoCall(bk)}
                  className="min-h-[38px] inline-flex items-center gap-1 rounded-full bg-[#7C3AED] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#6D28D9] whitespace-nowrap"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Join Call</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCancelBooking(bk.id)}
                  className="min-h-[38px] rounded-full px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {rows.map((row) => {
          const Icon = row.icon;
          return (
            <motion.button
              key={row.key}
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() =>
                row.key === 'plans' ? onOpenSubscription() : onOpenSection(row.key)
              }
              className="w-full text-left rounded-3xl bg-white p-4 shadow-xs border border-[#EDE9FE] hover:border-[#C4B5FD] transition-all flex items-center gap-4 min-h-[72px]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-base font-semibold text-[#1E1B4B]">
                  {row.title}
                </h3>
                <p className="text-xs text-gray-500 truncate">{row.subtitle}</p>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 shrink-0" />
            </motion.button>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="sm:w-1/2">
          <PWAInstallButton fullWidth />
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full sm:flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-xs hover:bg-red-700 transition-all active:scale-[0.98]"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};
