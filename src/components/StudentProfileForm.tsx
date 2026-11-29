import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  HeartPulse,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { AuraLogo } from './AuraLogo';
import { calculateAgeFromDob } from '../services/auraStore';
import type { UserProfile } from '../types/auracare';

interface StudentProfileFormProps {
  user: UserProfile;
  mode: 'onboarding' | 'edit';
  onSave: (updatedUser: UserProfile) => Promise<void> | void;
  onCancel?: () => void;
  onLogout?: () => void;
}

const GRADE_OPTIONS = [
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  '1st Year Undergraduate',
  '2nd Year Undergraduate',
  '3rd Year Undergraduate',
  '4th Year Undergraduate',
  'Postgraduate / Masters',
  'Other',
];

const GENDER_OPTIONS: NonNullable<UserProfile['gender']>[] = [
  'Prefer not to say',
  'Female',
  'Male',
  'Non-binary',
  'Other',
];

export const StudentProfileForm: React.FC<StudentProfileFormProps> = ({
  user,
  mode,
  onSave,
  onCancel,
  onLogout,
}) => {
  const [name, setName] = useState(
    user.name && user.name !== 'Student' ? user.name : ''
  );
  const [dob, setDob] = useState(user.dob || '');
  const [gender, setGender] = useState<NonNullable<UserProfile['gender']>>(
    user.gender || 'Prefer not to say'
  );
  const [school, setSchool] = useState(
    user.school && user.school !== 'Campus Wellness Member' ? user.school : ''
  );
  const [gradeOrYear, setGradeOrYear] = useState(user.gradeOrYear || '');
  const [city, setCity] = useState(user.city || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [emergencyContactName, setEmergencyContactName] = useState(
    user.emergencyContactName || ''
  );
  const [emergencyContactPhone, setEmergencyContactPhone] = useState(
    user.emergencyContactPhone || ''
  );
  const [bio, setBio] = useState(user.bio || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const computedAge = useMemo(() => calculateAgeFromDob(dob), [dob]);

  const maxDob = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 10);
    return d.toISOString().split('T')[0];
  }, []);

  const minDob = useMemo(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 75);
    return d.toISOString().split('T')[0];
  }, []);

  const essentialCompletedCount = useMemo(() => {
    let count = 0;
    if (name.trim().length >= 2) count++;
    if (dob && computedAge !== undefined && computedAge >= 10 && computedAge <= 75) count++;
    if (school.trim().length >= 2) count++;
    if (gradeOrYear.trim().length >= 2) count++;
    if (city.trim().length >= 2) count++;
    if (
      emergencyContactName.trim().length >= 2 &&
      emergencyContactPhone.replace(/\D/g, '').length >= 10
    ) {
      count++;
    }
    return count;
  }, [
    name,
    dob,
    computedAge,
    school,
    gradeOrYear,
    city,
    emergencyContactName,
    emergencyContactPhone,
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!dob || computedAge === undefined || computedAge < 10 || computedAge > 75) {
      setError('Please enter a valid date of birth (student age between 10 and 75).');
      return;
    }
    if (school.trim().length < 2) {
      setError('Please enter your school, college, or university name.');
      return;
    }
    if (!gradeOrYear.trim()) {
      setError('Please select your class, grade, or academic year.');
      return;
    }
    if (city.trim().length < 2) {
      setError('Please enter your city or campus location.');
      return;
    }
    const cleanEmPhone = emergencyContactPhone.replace(/\D/g, '');
    if (emergencyContactName.trim().length < 2 || cleanEmPhone.length < 10) {
      setError(
        'Please add a trusted parent, guardian, or emergency contact name and 10-digit phone.'
      );
      return;
    }

    const cleanStudentPhone = phone.trim();
    const cleanEmail = email.trim();
    if (cleanEmail && !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...user,
        name: name.trim(),
        dob,
        age: computedAge,
        gender,
        school: school.trim(),
        gradeOrYear: gradeOrYear.trim(),
        city: city.trim(),
        email: cleanEmail || undefined,
        phone: cleanStudentPhone || undefined,
        emergencyContactName: emergencyContactName.trim(),
        emergencyContactPhone: cleanEmPhone.length === 10 ? `+91 ${cleanEmPhone}` : cleanEmPhone,
        bio: bio.trim() || undefined,
        profileCompleted: true,
      });
    } catch {
      setError('Unable to save profile right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={
        mode === 'onboarding'
          ? 'min-h-dvh w-full bg-[#F8F7FF] px-4 py-6 sm:px-8 sm:py-10'
          : 'space-y-5'
      }
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className={mode === 'onboarding' ? 'mx-auto w-full max-w-2xl space-y-5' : 'space-y-5'}
      >
        {mode === 'onboarding' ? (
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AuraLogo size={44} className="shadow-sm shadow-[#7C3AED]/20 shrink-0" />
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1E1B4B] tracking-tight">
                  Complete Your Student Profile
                </h1>
                <p className="mt-0.5 text-sm text-gray-500">
                  Essential details to personalize care and keep your account safe.
                </p>
              </div>
            </div>
            {onLogout && (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-gray-600 border border-[#EDE9FE] hover:text-red-600 shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Switch Account</span>
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onCancel}
                aria-label="Back to Profile"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#7C3AED] shadow-xs border border-[#EDE9FE] hover:bg-[#EDE9FE]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  Edit Student Profile
                </h2>
                <p className="text-xs text-gray-500">
                  Keep your academic, personal, and safety details up to date.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Completion Progress Bar */}
        <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-xs border border-[#EDE9FE]">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-[#1E1B4B]">Profile Completeness</span>
            <span className="text-[#7C3AED] tabular-nums">
              {essentialCompletedCount} / 6 essential fields
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EDE9FE] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
              style={{ width: `${Math.round((essentialCompletedCount / 6) * 100)}%` }}
            />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Basic Identity */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 shadow-xs border border-[#EDE9FE] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
              <User className="h-4 w-4 text-[#7C3AED]" />
              <span>Personal Identity</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                Full Name <span className="text-[#7C3AED]">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Verma"
                className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Date of Birth (DOB) <span className="text-[#7C3AED]">*</span>
                </label>
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type="date"
                    min={minDob}
                    max={maxDob}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-4 text-sm text-[#1E1B4B] tabular-nums focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Age (Auto-calculated)
                </label>
                <div className="min-h-[48px] rounded-2xl border border-[#EDE9FE] bg-[#F8F7FF] px-4 flex items-center justify-between text-sm">
                  <span
                    className={`font-semibold tabular-nums ${
                      computedAge !== undefined ? 'text-[#1E1B4B]' : 'text-gray-400'
                    }`}
                  >
                    {computedAge !== undefined ? `${computedAge} years` : 'Select DOB first'}
                  </span>
                  {computedAge !== undefined && computedAge >= 10 && computedAge <= 75 && (
                    <CheckCircle2 className="h-4 w-4 text-[#7C3AED]" />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                Gender
              </label>
              <div className="flex flex-wrap gap-2">
                {GENDER_OPTIONS.map((opt) => {
                  const active = gender === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setGender(opt)}
                      className={`min-h-[40px] rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#7C3AED] text-white shadow-xs'
                          : 'bg-[#EDE9FE] text-[#1E1B4B] hover:bg-[#DDD6FE]'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Section 2: Academic Details */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 shadow-xs border border-[#EDE9FE] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
              <GraduationCap className="h-4 w-4 text-[#7C3AED]" />
              <span>School &amp; Academic Details</span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                School / College / University <span className="text-[#7C3AED]">*</span>
              </label>
              <div className="relative">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                <input
                  type="text"
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="e.g. Delhi Public School / Delhi University"
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Class / Grade / Year <span className="text-[#7C3AED]">*</span>
                </label>
                <select
                  value={gradeOrYear}
                  onChange={(e) => setGradeOrYear(e.target.value)}
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                >
                  <option value="">Select class or year</option>
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  City / Campus Location <span className="text-[#7C3AED]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru, Karnataka"
                    className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-10 pr-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 3: Contact & Emergency Safety */}
          <section className="rounded-3xl bg-white p-5 sm:p-6 shadow-xs border border-[#EDE9FE] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1E1B4B]">
              <HeartPulse className="h-4 w-4 text-[#7C3AED]" />
              <span>Contact &amp; Trusted Safety Contact</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Student Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type="email"
                    value={email}
                    readOnly={user.provider === 'email' || user.provider === 'google'}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@school.edu"
                    className={`w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] pl-10 pr-4 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:outline-none ${
                      user.provider === 'email' || user.provider === 'google'
                        ? 'bg-[#F8F7FF] text-gray-600 cursor-not-allowed'
                        : 'bg-[#F8F7FF]/60 focus:bg-white'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Student Phone Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#7C3AED]" />
                  <input
                    type="tel"
                    value={phone}
                    readOnly={user.provider === 'phone'}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className={`w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] pl-10 pr-4 text-sm text-[#1E1B4B] tabular-nums focus:border-[#7C3AED] focus:outline-none ${
                      user.provider === 'phone'
                        ? 'bg-[#F8F7FF] text-gray-600 cursor-not-allowed'
                        : 'bg-[#F8F7FF]/60 focus:bg-white'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Parent / Guardian / Trusted Contact Name <span className="text-[#7C3AED]">*</span>
                </label>
                <input
                  type="text"
                  value={emergencyContactName}
                  onChange={(e) => setEmergencyContactName(e.target.value)}
                  placeholder="e.g. Meera Verma (Mother)"
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                  Trusted Contact Phone <span className="text-[#7C3AED]">*</span>
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  value={emergencyContactPhone}
                  onChange={(e) => setEmergencyContactPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-[48px] rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-4 text-sm text-[#1E1B4B] tabular-nums placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E1B4B] mb-1.5">
                Personal Wellbeing Focus (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={180}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g. Preparing for finals, working on calmer sleep routines..."
                className="w-full rounded-2xl border border-[#DDD6FE] bg-[#F8F7FF]/60 p-3.5 text-sm text-[#1E1B4B] placeholder:text-gray-400 focus:border-[#7C3AED] focus:bg-white focus:outline-none resize-none"
              />
            </div>
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-600"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row items-center gap-3 pt-1">
            {mode === 'edit' && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={saving}
                className="w-full sm:w-auto min-h-[48px] rounded-full border border-[#DDD6FE] bg-white px-7 py-3 text-sm font-semibold text-[#1E1B4B] hover:bg-[#F8F7FF] transition-colors"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="w-full sm:flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#7C3AED]/20 hover:bg-[#6D28D9] transition-all active:scale-[0.98] disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span>
                  {mode === 'onboarding' ? 'Save & Continue to AuraCare' : 'Save Profile Changes'}
                </span>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 pt-1">
            <ShieldCheck className="h-4 w-4 text-[#7C3AED]" />
            <span>Your personal profile stays private and is never shared publicly.</span>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
