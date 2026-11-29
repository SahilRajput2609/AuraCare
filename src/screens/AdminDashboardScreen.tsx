import React, { useMemo, useState } from 'react';
import {
  Bell,
  Check,
  KeyRound,
  Layers,
  LogOut,
  PhoneCall,
  Plus,
  Search,
  Shield,
  Sliders,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { AuraLogo } from '../components/AuraLogo';
import { AdminService } from '../services/adminService';
import type {
  AdminConfig,
  CommunityPost,
  Counsellor,
  EmergencyHelpline,
  GlobalFeatureFlags,
  StudentAccessRule,
  UserProfile,
} from '../types/auracare';

type AdminTab = 'overview' | 'access' | 'counsellors' | 'features' | 'account';

interface AdminDashboardScreenProps {
  adminToken: string;
  adminEmail: string;
  configuredViaEnv: boolean;
  config: AdminConfig;
  knownStudents: UserProfile[];
  communityPosts: CommunityPost[];
  onConfigSaved: (next: AdminConfig) => void;
  onCredentialsUpdated: (payload: { token: string; adminEmail: string }) => void;
  onLogout: () => void;
  onNotifyToast: (msg: string) => void;
}

const ADMIN_TABS: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: Layers },
  { id: 'access', label: 'Student Access', icon: Users },
  { id: 'counsellors', label: 'Counsellors', icon: UserCheck },
  { id: 'features', label: 'App Controls', icon: Sliders },
  { id: 'account', label: 'Admin Account', icon: KeyRound },
];

const FEATURE_META: {
  key: keyof GlobalFeatureFlags;
  label: string;
  description: string;
}[] = [
  {
    key: 'ventingEnabled',
    label: 'Venting Box',
    description: 'Allow students to write and store private or shared vents.',
  },
  {
    key: 'peerSupportEnabled',
    label: 'Peer Support Circles',
    description: 'Enable anonymous topic-based student chat rooms.',
  },
  {
    key: 'counsellorsEnabled',
    label: 'Counsellor Directory & Booking',
    description: 'Allow browsing counsellors and scheduling 1-on-1 sessions.',
  },
  {
    key: 'videoCallEnabled',
    label: 'HD Video Call Room',
    description: 'Allow joining in-app video sessions from bookings.',
  },
  {
    key: 'communityEnabled',
    label: 'Anonymous Community Feed',
    description: 'Show community posts, replies, and support reactions.',
  },
  {
    key: 'subscriptionsEnabled',
    label: 'Subscription & Razorpay Page',
    description: 'Show upgrade plans and Razorpay checkout screens.',
  },
  {
    key: 'allowNewSignups',
    label: 'Allow New Student Signups',
    description: 'Let new students create accounts on the sign-in screen.',
  },
];

export const AdminDashboardScreen: React.FC<AdminDashboardScreenProps> = ({
  adminToken,
  adminEmail,
  configuredViaEnv,
  config,
  knownStudents,
  communityPosts,
  onConfigSaved,
  onCredentialsUpdated,
  onLogout,
  onNotifyToast,
}) => {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Broadcast composer
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  // Student Access state
  const [accessSearch, setAccessSearch] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentIdentifier, setStudentIdentifier] = useState('');
  const [studentStatus, setStudentStatus] = useState<'active' | 'suspended'>('active');
  const [studentPlan, setStudentPlan] = useState<StudentAccessRule['grantedPlan']>('pro');
  const [studentNotes, setStudentNotes] = useState('');

  // Counsellor form state
  const [cName, setCName] = useState('');
  const [cSpecialty, setCSpecialty] = useState('');
  const [cCategory, setCCategory] = useState<Counsellor['category']>('Anxiety');
  const [cRating, setCRating] = useState('4.9');
  const [cSessions, setCSessions] = useState('40');
  const [cSlot, setCSlot] = useState('Tomorrow, 11:00 AM');
  const [cBio, setCBio] = useState('');

  // Helpline form state
  const [hName, setHName] = useState('');
  const [hNumber, setHNumber] = useState('');
  const [hSubtitle, setHSubtitle] = useState('24/7 Free Support');

  // Admin credential update state
  const [nextAdminEmail, setNextAdminEmail] = useState(adminEmail);
  const [nextAdminPass, setNextAdminPass] = useState('');
  const [updatingCreds, setUpdatingCreds] = useState(false);

  const persistConfig = async (next: AdminConfig, toastText: string) => {
    setError('');
    setSaving(true);
    try {
      const saved = await AdminService.saveConfig(adminToken, next);
      onConfigSaved(saved);
      onNotifyToast(toastText);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  const enabledFeatureCount = useMemo(
    () => Object.values(config.features).filter(Boolean).length,
    [config.features]
  );

  const filteredAccessRules = useMemo(() => {
    const q = accessSearch.trim().toLowerCase();
    if (!q) return config.studentAccess;
    return config.studentAccess.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.identifier.toLowerCase().includes(q) ||
        (r.notes || '').toLowerCase().includes(q)
    );
  }, [accessSearch, config.studentAccess]);

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMsg.trim()) return;
    const item = {
      id: `bc_${Date.now()}`,
      title: broadcastTitle.trim(),
      message: broadcastMsg.trim(),
      createdAt: new Date().toISOString(),
    };
    await persistConfig(
      {
        ...config,
        broadcasts: [item, ...config.broadcasts],
      },
      'Announcement sent to students'
    );
    setBroadcastTitle('');
    setBroadcastMsg('');
  };

  const handleRemoveBroadcast = async (id: string) => {
    await persistConfig(
      {
        ...config,
        broadcasts: config.broadcasts.filter((b) => b.id !== id),
      },
      'Announcement removed'
    );
  };

  const handleAddStudentRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = studentIdentifier.trim().toLowerCase();
    if (!cleanId) return;

    const existingIdx = config.studentAccess.findIndex(
      (r) => r.identifier.toLowerCase() === cleanId
    );
    const rule: StudentAccessRule = {
      id: existingIdx >= 0 ? config.studentAccess[existingIdx].id : `sa_${Date.now()}`,
      identifier: cleanId,
      name: studentName.trim() || cleanId,
      status: studentStatus,
      grantedPlan: studentPlan,
      features: {
        venting: true,
        peerSupport: true,
        counselling: true,
        community: true,
        videoCall: true,
      },
      notes: studentNotes.trim() || undefined,
      updatedAt: new Date().toISOString(),
    };

    const nextRules =
      existingIdx >= 0
        ? config.studentAccess.map((r, i) => (i === existingIdx ? rule : r))
        : [rule, ...config.studentAccess];

    await persistConfig(
      { ...config, studentAccess: nextRules },
      existingIdx >= 0 ? 'Student access updated' : 'Student access added'
    );
    setStudentName('');
    setStudentIdentifier('');
    setStudentNotes('');
  };

  const handleQuickAddKnownStudent = async (student: UserProfile) => {
    const id = (student.email || student.phone || student.id).trim().toLowerCase();
    if (config.studentAccess.some((r) => r.identifier.toLowerCase() === id)) {
      setAccessSearch(id);
      return;
    }
    const rule: StudentAccessRule = {
      id: `sa_${Date.now()}`,
      identifier: id,
      name: student.name,
      status: 'active',
      grantedPlan: 'default',
      features: {
        venting: true,
        peerSupport: true,
        counselling: true,
        community: true,
        videoCall: true,
      },
      notes: student.school,
      updatedAt: new Date().toISOString(),
    };
    await persistConfig(
      { ...config, studentAccess: [rule, ...config.studentAccess] },
      `Added access rule for ${student.name}`
    );
  };

  const handleUpdateStudentRule = async (
    id: string,
    patch: Partial<StudentAccessRule>,
    label: string
  ) => {
    const nextRules = config.studentAccess.map((r) =>
      r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
    );
    await persistConfig({ ...config, studentAccess: nextRules }, label);
  };

  const handleToggleStudentFeature = async (
    rule: StudentAccessRule,
    featureKey: keyof StudentAccessRule['features']
  ) => {
    const nextFeatures = {
      ...rule.features,
      [featureKey]: !rule.features[featureKey],
    };
    await handleUpdateStudentRule(
      rule.id,
      { features: nextFeatures },
      `Updated ${rule.name} permissions`
    );
  };

  const handleRemoveStudentRule = async (id: string) => {
    await persistConfig(
      {
        ...config,
        studentAccess: config.studentAccess.filter((r) => r.id !== id),
      },
      'Student access rule removed'
    );
  };

  const handleAddCounsellor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cSpecialty.trim()) return;
    const initials = cName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    const item: Counsellor = {
      id: `c_${Date.now()}`,
      name: cName.trim(),
      initials: initials || 'AC',
      specialty: cSpecialty.trim(),
      category: cCategory,
      rating: Math.min(5, Math.max(1, Number(cRating) || 4.8)),
      sessionsCount: Math.max(0, Number(cSessions) || 0),
      nextAvailable: cSlot.trim() || 'Tomorrow, 11:00 AM',
      bio: cBio.trim() || 'Licensed campus wellbeing specialist.',
    };
    await persistConfig(
      { ...config, counsellors: [item, ...config.counsellors] },
      `Added ${item.name}`
    );
    setCName('');
    setCSpecialty('');
    setCBio('');
  };

  const handleRemoveCounsellor = async (id: string) => {
    await persistConfig(
      {
        ...config,
        counsellors: config.counsellors.filter((c) => c.id !== id),
      },
      'Counsellor removed'
    );
  };

  const handleToggleGlobalFeature = async (key: keyof GlobalFeatureFlags) => {
    await persistConfig(
      {
        ...config,
        features: {
          ...config.features,
          [key]: !config.features[key],
        },
      },
      'App feature access updated'
    );
  };

  const handleAddHelpline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hName.trim() || !hNumber.trim()) return;
    const item: EmergencyHelpline = {
      id: `hl_${Date.now()}`,
      name: hName.trim(),
      number: hNumber.trim(),
      subtitle: hSubtitle.trim() || '24/7 Support',
    };
    await persistConfig(
      { ...config, helplines: [...config.helplines, item] },
      'Helpline added'
    );
    setHName('');
    setHNumber('');
  };

  const handleRemoveHelpline = async (id: string) => {
    await persistConfig(
      { ...config, helplines: config.helplines.filter((h) => h.id !== id) },
      'Helpline removed'
    );
  };

  const handleTogglePostVisibility = async (postId: string) => {
    const isRemoved = config.removedPostIds.includes(postId);
    const nextIds = isRemoved
      ? config.removedPostIds.filter((id) => id !== postId)
      : [...config.removedPostIds, postId];
    await persistConfig(
      { ...config, removedPostIds: nextIds },
      isRemoved ? 'Post restored' : 'Post hidden from students'
    );
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nextAdminEmail.trim().includes('@')) {
      setError('Enter a valid admin email.');
      return;
    }
    if (nextAdminPass.trim().length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setUpdatingCreds(true);
    try {
      const updated = await AdminService.changeCredentials(
        adminToken,
        nextAdminEmail.trim().toLowerCase(),
        nextAdminPass.trim()
      );
      onCredentialsUpdated({
        token: updated.token,
        adminEmail: updated.adminEmail,
      });
      setNextAdminPass('');
      onNotifyToast('Admin credentials updated');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update credentials.');
    } finally {
      setUpdatingCreds(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#F8F7FF] text-[#1E1B4B] flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#EDE9FE] px-4 py-6 justify-between z-30">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <AuraLogo size={36} />
            <div className="min-w-0">
              <p className="font-display text-base font-extrabold text-[#1E1B4B] leading-none">
                AuraCare Admin
              </p>
              <p className="mt-1 text-xs text-gray-500 truncate">{adminEmail}</p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="space-y-1">
            {ADMIN_TABS.map(({ id, label, icon: Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`w-full min-h-[44px] flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-[#1E1B4B] text-white'
                      : 'text-gray-600 hover:bg-[#F8F7FF] hover:text-[#1E1B4B]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#EDE9FE] bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-[#EDE9FE] px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-500 min-w-0">
            <span className="font-semibold text-[#1E1B4B] whitespace-nowrap">AuraCare</span>
            <span aria-hidden="true">/</span>
            <span className="whitespace-nowrap">Admin</span>
            <span aria-hidden="true">/</span>
            <span className="font-semibold text-[#7C3AED] truncate">
              {ADMIN_TABS.find((t) => t.id === tab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {saving && (
              <span className="text-xs font-medium text-[#7C3AED] whitespace-nowrap">
                Saving...
              </span>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="md:hidden inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#EDE9FE] px-3 py-1.5 text-xs font-semibold text-[#1E1B4B] whitespace-nowrap shrink-0"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="md:hidden bg-white border-b border-[#EDE9FE] px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {ADMIN_TABS.map(({ id, label }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'bg-[#1E1B4B] text-white' : 'bg-[#F8F7FF] text-gray-600'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6 sm:px-8 sm:py-8 space-y-6">
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  Admin Control Overview
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Changes apply across AuraCare immediately without disturbing student databases.
                </p>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="rounded-2xl bg-white p-4 border border-[#EDE9FE]">
                  <p className="text-xs text-gray-500">Active Counsellors</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1E1B4B] tabular-nums">
                    {config.counsellors.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-[#EDE9FE]">
                  <p className="text-xs text-gray-500">Student Access Rules</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1E1B4B] tabular-nums">
                    {config.studentAccess.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-[#EDE9FE]">
                  <p className="text-xs text-gray-500">Enabled Modules</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#7C3AED] tabular-nums">
                    {enabledFeatureCount} / {FEATURE_META.length}
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-4 border border-[#EDE9FE]">
                  <p className="text-xs text-gray-500">Announcements</p>
                  <p className="mt-1 font-display text-2xl font-bold text-[#1E1B4B] tabular-nums">
                    {config.broadcasts.length}
                  </p>
                </div>
              </div>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-[#7C3AED]" />
                  <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                    Send Campus Announcement
                  </h3>
                </div>
                <form onSubmit={handleSendBroadcast} className="space-y-3">
                  <input
                    type="text"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    placeholder="Announcement title (e.g. Exam Week Drop-In Hours)"
                    className="w-full min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={3}
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                    placeholder="Write message to appear in student notifications..."
                    className="w-full resize-none rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 p-3.5 text-sm text-[#1E1B4B] focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={saving || !broadcastTitle.trim() || !broadcastMsg.trim()}
                    className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Publish Announcement</span>
                  </button>
                </form>

                {config.broadcasts.length > 0 && (
                  <div className="pt-3 border-t border-[#F3F0FF] space-y-2.5">
                    {config.broadcasts.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-start justify-between gap-3 py-2 border-b last:border-b-0 border-[#F5F3FF]"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#1E1B4B]">{b.title}</p>
                          <p className="text-xs text-gray-600 mt-0.5">{b.message}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveBroadcast(b.id)}
                          aria-label={`Remove ${b.title}`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === 'access' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  Student Access &amp; Permissions
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Add or remove students, suspend accounts, grant Pro/Enterprise plans, or toggle individual features.
                </p>
              </div>

              {knownStudents.length > 0 && (
                <section className="rounded-2xl bg-white p-5 border border-[#EDE9FE] space-y-3">
                  <p className="text-xs font-semibold text-gray-500">
                    Students Signed In on This Device
                  </p>
                  <div className="divide-y divide-[#F5F3FF]">
                    {knownStudents.map((stu) => {
                      const id = (stu.email || stu.phone || stu.id).trim().toLowerCase();
                      const alreadyManaged = config.studentAccess.some(
                        (r) => r.identifier.toLowerCase() === id
                      );
                      return (
                        <div
                          key={stu.id + id}
                          className="py-2.5 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1E1B4B]">{stu.name}</p>
                            <p className="text-xs text-gray-500 tabular-nums">
                              {stu.email || stu.phone || stu.id} · {stu.school}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleQuickAddKnownStudent(stu)}
                            className="min-h-[38px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF] px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED] hover:bg-[#EDE9FE] whitespace-nowrap shrink-0"
                          >
                            {alreadyManaged ? 'Managed Below' : 'Manage Access'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <div className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-[#7C3AED]" />
                  <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                    Add or Update Student Access
                  </h3>
                </div>
                <form onSubmit={handleAddStudentRule} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Student Name (e.g. Ratin Kumar)"
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={studentIdentifier}
                    onChange={(e) => setStudentIdentifier(e.target.value)}
                    placeholder="Student Email or Phone *"
                    required
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={studentStatus}
                    onChange={(e) => setStudentStatus(e.target.value as 'active' | 'suspended')}
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  >
                    <option value="active">Access Status: Active</option>
                    <option value="suspended">Access Status: Suspended</option>
                  </select>
                  <select
                    value={studentPlan}
                    onChange={(e) =>
                      setStudentPlan(e.target.value as StudentAccessRule['grantedPlan'])
                    }
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  >
                    <option value="default">Plan Grant: Keep Student Default</option>
                    <option value="starter">Grant Plan: Starter Student</option>
                    <option value="pro">Grant Plan: Campus Wellness Pro</option>
                    <option value="enterprise">Grant Plan: Institution Enterprise</option>
                  </select>
                  <input
                    type="text"
                    value={studentNotes}
                    onChange={(e) => setStudentNotes(e.target.value)}
                    placeholder="Optional note (e.g. Scholarship waiver)"
                    className="sm:col-span-2 min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={saving || !studentIdentifier.trim()}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Save Student Access Rule</span>
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                    Access Directory ({filteredAccessRules.length})
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="search"
                      value={accessSearch}
                      onChange={(e) => setAccessSearch(e.target.value)}
                      placeholder="Filter by email or name..."
                      className="w-full min-h-[40px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 pl-9 pr-3 text-xs focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {filteredAccessRules.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    No student access rules yet. Add a student email or phone above to grant or restrict access.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3F0FF]">
                    {filteredAccessRules.map((rule) => (
                      <div key={rule.id} className="py-4 space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#1E1B4B]">{rule.name}</p>
                            <p className="text-xs text-gray-500 tabular-nums">
                              {rule.identifier}
                              {rule.notes ? ` · ${rule.notes}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStudentRule(
                                  rule.id,
                                  {
                                    status: rule.status === 'active' ? 'suspended' : 'active',
                                  },
                                  `${rule.name} ${rule.status === 'active' ? 'suspended' : 'activated'}`
                                )
                              }
                              className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold border whitespace-nowrap ${
                                rule.status === 'active'
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                  : 'border-red-200 bg-red-50 text-red-700'
                              }`}
                            >
                              {rule.status === 'active' ? 'Active' : 'Suspended'}
                            </button>

                            <select
                              aria-label={`Plan for ${rule.name}`}
                              value={rule.grantedPlan}
                              onChange={(e) =>
                                handleUpdateStudentRule(
                                  rule.id,
                                  {
                                    grantedPlan: e.target
                                      .value as StudentAccessRule['grantedPlan'],
                                  },
                                  `Updated plan for ${rule.name}`
                                )
                              }
                              className="min-h-[36px] rounded-lg border border-[#DDD6FE] bg-[#F8F7FF] px-2.5 text-xs font-semibold text-[#1E1B4B]"
                            >
                              <option value="default">Plan: Default</option>
                              <option value="starter">Plan: Starter</option>
                              <option value="pro">Plan: Pro</option>
                              <option value="enterprise">Plan: Enterprise</option>
                            </select>

                            <button
                              type="button"
                              onClick={() => handleRemoveStudentRule(rule.id)}
                              aria-label={`Remove ${rule.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {(
                            [
                              ['venting', 'Venting Box'],
                              ['peerSupport', 'Peer Support'],
                              ['counselling', 'Counselling'],
                              ['community', 'Community'],
                              ['videoCall', 'Video Calls'],
                            ] as const
                          ).map(([fKey, fLabel]) => {
                            const allowed = rule.features[fKey];
                            return (
                              <button
                                key={fKey}
                                type="button"
                                onClick={() => handleToggleStudentFeature(rule, fKey)}
                                className={`min-h-[34px] inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors ${
                                  allowed
                                    ? 'border-[#DDD6FE] bg-[#F8F7FF] text-[#1E1B4B]'
                                    : 'border-gray-200 bg-gray-100 text-gray-400 line-through'
                                }`}
                              >
                                <Check
                                  className={`h-3.5 w-3.5 ${
                                    allowed ? 'text-[#7C3AED]' : 'text-gray-400'
                                  }`}
                                />
                                <span>{fLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === 'counsellors' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  Counsellor Directory Management
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Add or remove counsellors visible to students in Book a Counsellor.
                </p>
              </div>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                  Add New Counsellor
                </h3>
                <form onSubmit={handleAddCounsellor} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={cName}
                    onChange={(e) => setCName(e.target.value)}
                    placeholder="Full Name (e.g. Dr. Meera Joshi) *"
                    required
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={cSpecialty}
                    onChange={(e) => setCSpecialty(e.target.value)}
                    placeholder="Specialty (e.g. Academic Burnout) *"
                    required
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <select
                    value={cCategory}
                    onChange={(e) => setCCategory(e.target.value as Counsellor['category'])}
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  >
                    <option value="Anxiety">Category: Anxiety</option>
                    <option value="Exams">Category: Exams</option>
                    <option value="Relationships">Category: Relationships</option>
                    <option value="Sleep">Category: Sleep</option>
                  </select>
                  <input
                    type="text"
                    value={cSlot}
                    onChange={(e) => setCSlot(e.target.value)}
                    placeholder="Next Available Slot"
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="5"
                    value={cRating}
                    onChange={(e) => setCRating(e.target.value)}
                    placeholder="Rating (1-5)"
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm tabular-nums focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="number"
                    min="0"
                    value={cSessions}
                    onChange={(e) => setCSessions(e.target.value)}
                    placeholder="Sessions Count"
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm tabular-nums focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <textarea
                    rows={2}
                    value={cBio}
                    onChange={(e) => setCBio(e.target.value)}
                    placeholder="Short counsellor bio..."
                    className="sm:col-span-2 resize-none rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 p-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={saving || !cName.trim() || !cSpecialty.trim()}
                      className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Counsellor</span>
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-3">
                <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                  Current Counsellors ({config.counsellors.length})
                </h3>
                {config.counsellors.length === 0 ? (
                  <p className="py-6 text-center text-sm text-gray-500">
                    No counsellors listed. Add one above.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F3F0FF]">
                    {config.counsellors.map((c) => (
                      <div
                        key={c.id}
                        className="py-3.5 flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1E1B4B]">{c.name}</p>
                          <p className="text-xs text-[#7C3AED] font-medium">
                            {c.specialty} · {c.category} · {c.nextAvailable}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {c.rating.toFixed(1)} rating · {c.sessionsCount} sessions
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCounsellor(c.id)}
                          aria-label={`Remove ${c.name}`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          {tab === 'features' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  App Controls &amp; Content Moderation
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enable or disable modules across AuraCare, customize emergency helplines, and moderate community posts.
                </p>
              </div>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] divide-y divide-[#F3F0FF]">
                {FEATURE_META.map((item) => {
                  const enabled = config.features[item.key];
                  return (
                    <div
                      key={item.key}
                      className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E1B4B]">{item.label}</p>
                        <p className="text-xs text-gray-500">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => handleToggleGlobalFeature(item.key)}
                        className={`min-h-[36px] min-w-[84px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors shrink-0 ${
                          enabled
                            ? 'bg-[#7C3AED] text-white'
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}
                      >
                        {enabled ? 'Enabled' : 'Disabled'}
                      </button>
                    </div>
                  );
                })}
              </section>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <div className="flex items-center gap-2">
                  <PhoneCall className="h-5 w-5 text-[#7C3AED]" />
                  <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                    Emergency Helplines
                  </h3>
                </div>
                <form onSubmit={handleAddHelpline} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    value={hName}
                    onChange={(e) => setHName(e.target.value)}
                    placeholder="Helpline Name *"
                    required
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={hNumber}
                    onChange={(e) => setHNumber(e.target.value)}
                    placeholder="Phone Number *"
                    required
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm tabular-nums focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    value={hSubtitle}
                    onChange={(e) => setHSubtitle(e.target.value)}
                    placeholder="Subtitle (e.g. 24/7 Toll-Free)"
                    className="min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                  />
                  <div className="sm:col-span-3">
                    <button
                      type="submit"
                      disabled={saving || !hName.trim() || !hNumber.trim()}
                      className="min-h-[42px] inline-flex items-center gap-2 rounded-xl bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9] disabled:opacity-50"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add Helpline</span>
                    </button>
                  </div>
                </form>

                <div className="divide-y divide-[#F3F0FF]">
                  {config.helplines.map((h) => (
                    <div key={h.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1E1B4B]">{h.name}</p>
                        <p className="text-xs text-gray-500 tabular-nums">
                          {h.number} · {h.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveHelpline(h.id)}
                        aria-label={`Remove ${h.name}`}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-3">
                <h3 className="font-display text-base font-bold text-[#1E1B4B]">
                  Community Post Moderation ({communityPosts.length})
                </h3>
                <div className="divide-y divide-[#F3F0FF]">
                  {communityPosts.map((post) => {
                    const hidden = config.removedPostIds.includes(post.id);
                    return (
                      <div
                        key={post.id}
                        className="py-3 flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold ${
                              hidden ? 'text-gray-400 line-through' : 'text-[#1E1B4B]'
                            }`}
                          >
                            {post.title}
                          </p>
                          <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                            {post.category} · {post.createdAtLabel} · {post.body}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleTogglePostVisibility(post.id)}
                          className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-semibold border whitespace-nowrap shrink-0 ${
                            hidden
                              ? 'border-[#DDD6FE] bg-[#F8F7FF] text-[#7C3AED]'
                              : 'border-red-200 bg-red-50 text-red-700'
                          }`}
                        >
                          {hidden ? 'Restore' : 'Remove'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {tab === 'account' && (
            <div className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#1E1B4B]">
                  Admin Credentials &amp; Security
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage how you authenticate into the AuraCare Admin Console.
                </p>
              </div>

              <section className="rounded-2xl bg-white p-5 sm:p-6 border border-[#EDE9FE] space-y-4">
                <div className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-[#7C3AED] shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold text-[#1E1B4B]">
                      Signed in as {adminEmail}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {configuredViaEnv
                        ? 'Credentials are enforced via server Secrets (ADMIN_EMAIL and ADMIN_PASSWORD).'
                        : 'Using your claimed Admin credentials. You can update them below or set ADMIN_EMAIL / ADMIN_PASSWORD in AI Studio Secrets.'}
                    </p>
                  </div>
                </div>

                {!configuredViaEnv && (
                  <form onSubmit={handleChangeCredentials} className="space-y-3 pt-3 border-t border-[#F3F0FF]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#1E1B4B] mb-1">
                          Admin Email
                        </label>
                        <input
                          type="email"
                          value={nextAdminEmail}
                          onChange={(e) => setNextAdminEmail(e.target.value)}
                          className="w-full min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#1E1B4B] mb-1">
                          New Password (8+ characters)
                        </label>
                        <input
                          type="password"
                          value={nextAdminPass}
                          onChange={(e) => setNextAdminPass(e.target.value)}
                          placeholder="Enter new admin password"
                          className="w-full min-h-[44px] rounded-xl border border-[#DDD6FE] bg-[#F8F7FF]/60 px-3.5 text-sm focus:border-[#7C3AED] focus:bg-white focus:outline-none"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={updatingCreds}
                      className="min-h-[44px] rounded-xl bg-[#1E1B4B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#312E81] disabled:opacity-50"
                    >
                      {updatingCreds ? 'Updating...' : 'Update Admin Login'}
                    </button>
                  </form>
                )}
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
