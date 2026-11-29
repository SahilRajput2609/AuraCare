import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { AuraLogo } from '../components/AuraLogo';
import { AdminService, type AdminStatusResponse } from '../services/adminService';

interface AdminLoginScreenProps {
  onBack: () => void;
  onAdminAuthenticated: (payload: {
    token: string;
    adminEmail: string;
    configuredViaEnv: boolean;
  }) => void;
}

export const AdminLoginScreen: React.FC<AdminLoginScreenProps> = ({
  onBack,
  onAdminAuthenticated,
}) => {
  const [status, setStatus] = useState<AdminStatusResponse | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    AdminService.getStatus()
      .then((res) => {
        if (active) setStatus(res);
      })
      .catch(() => {
        if (active) setError('Unable to reach server Admin portal.');
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isFirstRunSetup = Boolean(status && !status.initialized && !status.configuredViaEnv);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Enter a valid admin email address.');
      return;
    }

    if (isFirstRunSetup) {
      if (cleanPass.length < 8) {
        setError('Admin password must be at least 8 characters.');
        return;
      }
      if (cleanPass !== confirmPassword.trim()) {
        setError('Passwords do not match.');
        return;
      }
    } else if (!cleanPass) {
      setError('Enter your admin password.');
      return;
    }

    setSubmitting(true);
    try {
      const auth = isFirstRunSetup
        ? await AdminService.setup(cleanEmail, cleanPass)
        : await AdminService.login(cleanEmail, cleanPass);
      onAdminAuthenticated({
        token: auth.token,
        adminEmail: auth.adminEmail,
        configuredViaEnv: Boolean(auth.configuredViaEnv),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-[#F8F7FF] flex flex-col justify-center px-5 py-8 sm:px-8">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto w-full max-w-md"
      >
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#7C3AED] hover:text-[#6D28D9]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Student Sign In</span>
        </button>

        <div className="mb-6 flex items-center gap-3.5">
          <AuraLogo size={46} className="shadow-sm shrink-0" />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#1E1B4B]">
              AuraCare Admin
            </h1>
            <p className="text-xs text-gray-500">
              Manage access, counsellors, and app controls
            </p>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 sm:p-7 border border-[#EDE9FE]">
          {checking ? (
            <div className="py-10 flex flex-col items-center gap-3 text-sm text-gray-500">
              <Loader2 className="h-6 w-6 animate-spin text-[#7C3AED]" />
              <span>Checking admin configuration...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="rounded-2xl bg-[#F8F7FF] p-3.5 border border-[#EDE9FE] flex items-start gap-2.5">
                <KeyRound className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <div className="text-xs text-gray-600 leading-relaxed">
                  {isFirstRunSetup ? (
                    <span>
                      Set your own Admin email and password to claim this workspace. Server{' '}
                      <code className="font-mono text-[#7C3AED]">ADMIN_EMAIL</code> /{' '}
                      <code className="font-mono text-[#7C3AED]">ADMIN_PASSWORD</code> Secrets
                      will override this whenever configured.
                    </span>
                  ) : status?.configuredViaEnv ? (
                    <span>
                      Sign in using the admin credentials configured in your server Secrets.
                    </span>
                  ) : (
                    <span>Sign in with your claimed Admin email and password.</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Admin Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@auracare.app"
                    autoComplete="username"
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  {isFirstRunSetup ? 'Create Admin Password (8+ chars)' : 'Admin Password'}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isFirstRunSetup ? 'At least 8 characters' : 'Enter admin password'}
                    autoComplete={isFirstRunSetup ? 'new-password' : 'current-password'}
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-12 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 hover:text-[#7C3AED]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {isFirstRunSetup && (
                <div>
                  <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                    Confirm Admin Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter admin password"
                    autoComplete="new-password"
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              )}

              {error && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#1E1B4B] px-6 py-3 text-sm font-semibold text-white hover:bg-[#312E81] transition-all active:scale-[0.98] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <span>{isFirstRunSetup ? 'Save Admin Login & Open Console' : 'Sign In to Admin Console'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
          <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
          <span>Server-verified Admin session · Does not alter student databases</span>
        </div>
      </motion.div>
    </div>
  );
};
