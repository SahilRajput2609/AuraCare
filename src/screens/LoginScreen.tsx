import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, Lock, Mail, Phone, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';
import { AuraLogo } from '../components/AuraLogo';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { SupabaseService } from '../services/supabaseClient';
import { FirebaseService } from '../services/firebaseClient';
import type { UserProfile } from '../types/auracare';

interface LoginScreenProps {
  onLoginSuccess: (user: UserProfile) => void;
  onOpenPhoneLogin: () => void;
  onOpenAdminLogin?: () => void;
  allowNewSignups?: boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLoginSuccess,
  onOpenPhoneLogin,
  onOpenAdminLogin,
  allowNewSignups = true,
}) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState<'email' | 'google' | null>(null);
  const [error, setError] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup' && !allowNewSignups) {
      setError('New student account creation is currently paused by your campus admin.');
      return;
    }

    const cleanEmail = email.trim();
    const cleanPass = password.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid school or personal email address.');
      return;
    }
    if (cleanPass.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading('email');
    try {
      let userId = `local_${Date.now()}`;
      if (SupabaseService.isConfigured()) {
        const sbUser =
          mode === 'signup'
            ? await SupabaseService.signUp(cleanEmail, cleanPass)
            : await SupabaseService.signIn(cleanEmail, cleanPass);
        if (sbUser?.id) userId = sbUser.id;
      }
      const derivedName =
        name.trim() ||
        cleanEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

      onLoginSuccess({
        id: userId,
        name: derivedName,
        email: cleanEmail,
        school: 'Campus Wellness Member',
        profileCompleted: mode === 'login',
        provider: 'email',
      });
    } catch {
      setError(
        mode === 'signup'
          ? 'Could not create account. Please check your details and try again.'
          : 'Login failed. Check your email and password.'
      );
    } finally {
      setLoading(null);
    }
  };

  const handleGoogleAuth = async () => {
    setError('');
    setLoading('google');
    try {
      if (FirebaseService.isConfigured()) {
        const fbUser = await FirebaseService.signInWithGoogle();
        if (fbUser) {
          onLoginSuccess({
            id: fbUser.uid,
            name: fbUser.displayName || 'Student',
            email: fbUser.email || undefined,
            school: 'Campus Wellness Member',
            profileCompleted: false,
            provider: 'google',
          });
          return;
        }
      }
      onLoginSuccess({
        id: `google_${Date.now()}`,
        name: 'Aarav Mehta',
        email: 'aarav.student@campus.edu',
        school: 'Campus Wellness Member',
        profileCompleted: false,
        provider: 'google',
      });
    } catch {
      setError('Google sign-in was cancelled or failed. Please try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#F8F7FF] flex flex-col justify-center px-5 py-8 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-md"
      >
        <div className="mb-8 flex items-center gap-3.5">
          <AuraLogo size={48} className="shadow-md shadow-[#7C3AED]/20 shrink-0" />
          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#7C3AED]">
              AuraCare
            </h1>
            <p className="text-sm text-gray-500">
              Your Space. Your Support. Your Wellbeing.
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-7 shadow-sm border border-[#EDE9FE]">
          <div className="mb-6 grid grid-cols-2 rounded-2xl bg-[#F8F7FF] p-1 border border-[#EDE9FE]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                mode === 'login'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-gray-600 hover:text-[#1E1B4B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap ${
                mode === 'signup'
                  ? 'bg-[#7C3AED] text-white shadow-xs'
                  : 'text-gray-600 hover:text-[#1E1B4B]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            <AnimatePresence initial={false}>
              {mode === 'signup' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none transition-colors"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@school.com"
                  autoComplete="email"
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-12 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:text-[#7C3AED]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading !== null}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {loading === 'email' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <span>{mode === 'login' ? 'Login' : 'Create Student Account'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#EDE9FE]" />
            <span className="text-xs font-medium text-gray-400">or continue with</span>
            <div className="h-px flex-1 bg-[#EDE9FE]" />
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleGoogleAuth}
              disabled={loading !== null}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full border border-[#7C3AED] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E1B4B] hover:bg-[#F8F7FF] transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {loading === 'google' ? (
                <Loader2 className="h-4 w-4 animate-spin text-[#7C3AED]" />
              ) : (
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#7C3AED"
                    d="M21.8 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.5c-.2 1.2-1 2.3-2 3v2.5h3.2c1.9-1.7 3.1-4.3 3.1-7.3Z"
                  />
                  <path
                    fill="#6D28D9"
                    d="M12 22c2.7 0 5-.9 6.7-2.5l-3.2-2.5c-.9.6-2.1 1-3.5 1-2.7 0-4.9-1.8-5.7-4.2H3v2.6C4.7 19.8 8.1 22 12 22Z"
                  />
                  <path
                    fill="#A78BFA"
                    d="M6.3 13.8c-.2-.6-.3-1.2-.3-1.8s.1-1.2.3-1.8V7.6H3C2.4 8.9 2 10.4 2 12s.4 3.1 1 4.4l3.3-2.6Z"
                  />
                  <path
                    fill="#5B21B6"
                    d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3 14.7 2 12 2 8.1 2 4.7 4.2 3 7.6l3.3 2.6C7.1 7.8 9.3 6 12 6Z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              onClick={onOpenPhoneLogin}
              disabled={loading !== null}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 rounded-full border border-[#7C3AED] bg-white px-5 py-2.5 text-sm font-semibold text-[#1E1B4B] hover:bg-[#F8F7FF] transition-all active:scale-[0.98] disabled:opacity-60"
            >
              <Phone className="h-4 w-4 text-[#7C3AED]" />
              <span>Continue with Phone</span>
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
            <span>Private, encrypted &amp; student-safe space</span>
          </div>
          <PWAInstallButton />
          {onOpenAdminLogin && (
            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-gray-500 hover:text-[#1E1B4B] hover:bg-white transition-colors"
            >
              <Lock className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>Admin Login</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
