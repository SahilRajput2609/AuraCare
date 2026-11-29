import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, KeyRound, Loader2, Phone, RefreshCw } from 'lucide-react';
import { FirebaseService } from '../services/firebaseClient';
import type { UserProfile } from '../types/auracare';

interface PhoneScreenProps {
  onBack: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const PhoneScreen: React.FC<PhoneScreenProps> = ({ onBack, onSuccess }) => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [usingLiveFirebase, setUsingLiveFirebase] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [countdown]);

  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      if (FirebaseService.isConfigured()) {
        const sent = await FirebaseService.sendPhoneOtp(`+91${digits}`, 'recaptcha-container');
        if (sent) {
          setUsingLiveFirebase(true);
          setCodeSent(true);
          setCountdown(45);
          return;
        }
      }
      setUsingLiveFirebase(false);
      setCodeSent(true);
      setCountdown(45);
    } catch {
      setError('Failed to send OTP. Please double-check your number.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) {
      setError('Enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      if (usingLiveFirebase) {
        const fbUser = await FirebaseService.verifyPhoneOtp(cleanOtp);
        if (fbUser) {
          onSuccess({
            id: fbUser.uid,
            name: 'Student',
            phone: fbUser.phoneNumber || `+91 ${phone.trim()}`,
            school: 'Campus Wellness Member',
            provider: 'phone',
          });
          return;
        }
      }
      onSuccess({
        id: `phone_${Date.now()}`,
        name: 'Student',
        phone: `+91 ${phone.trim()}`,
        school: 'Campus Wellness Member',
        provider: 'phone',
      });
    } catch {
      setError('Wrong OTP. Please re-enter or resend the code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#F8F7FF] flex flex-col">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-3 bg-[#7C3AED] px-4 text-white shadow-xs">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to login"
          className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/15 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-display text-base font-semibold">Phone Login</h1>
      </header>

      <div className="flex-1 flex items-center justify-center px-5 py-8">
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-7 shadow-sm border border-[#EDE9FE]"
        >
          {!codeSent ? (
            <form onSubmit={handleSendOtp} className="space-y-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <Phone className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#1E1B4B]">
                  Enter your phone number
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  We will send a 6-digit verification code via SMS.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Phone Number
                </label>
                <div className="flex items-center rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 focus-within:border-[#7C3AED] focus-within:bg-white transition-colors">
                  <span className="text-sm font-semibold text-[#7C3AED] pr-2.5 border-r border-[#EDE9FE] tabular-nums">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full min-h-[48px] bg-transparent pl-3 text-sm text-[#1E1B4B] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                <KeyRound className="h-6 w-6" />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-[#1E1B4B]">Enter OTP</h2>
                <p className="mt-1 text-sm text-gray-500 tabular-nums">
                  Sent to +91 {phone}
                </p>
                {!usingLiveFirebase && (
                  <p className="mt-1 text-xs text-[#7C3AED]">
                    Enter any 6 digits (e.g. 123456) to verify in preview mode.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  6-digit OTP
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="• • • • • •"
                  className="w-full min-h-[52px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-center font-display text-xl font-bold tracking-[0.35em] text-[#1E1B4B] tabular-nums focus:border-[#7C3AED] focus:bg-white focus:outline-none transition-colors"
                />
              </div>

              {error && (
                <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Verify & Login'}
              </button>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setCodeSent(false);
                    setOtp('');
                    setError('');
                  }}
                  className="min-h-[44px] text-xs font-medium text-gray-500 hover:text-[#1E1B4B]"
                >
                  Change number
                </button>
                <button
                  type="button"
                  disabled={countdown > 0 || loading}
                  onClick={() => handleSendOtp()}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED] disabled:text-gray-400"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span className="tabular-nums">
                    {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                  </span>
                </button>
              </div>
            </form>
          )}
          <div id="recaptcha-container" />
        </motion.div>
      </div>
    </div>
  );
};
