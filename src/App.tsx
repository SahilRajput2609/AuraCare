import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  BarChart3,
  Bell,
  HeartHandshake,
  Home,
  User,
  Users,
  CheckCircle2,
} from 'lucide-react';
import { AuraLogo } from './components/AuraLogo';
import { BreathingModal } from './components/BreathingModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { StudentProfileForm } from './components/StudentProfileForm';
import { AdminDashboardScreen } from './screens/AdminDashboardScreen';
import { AdminLoginScreen } from './screens/AdminLoginScreen';
import { BookingScreen } from './screens/BookingScreen';
import { CommunityScreen } from './screens/CommunityScreen';
import { CounsellorListScreen } from './screens/CounsellorListScreen';
import { HomeScreen } from './screens/HomeScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { LoginScreen } from './screens/LoginScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PeerSupportScreen } from './screens/PeerSupportScreen';
import { PhoneScreen } from './screens/PhoneScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SubscriptionScreen } from './screens/SubscriptionScreen';
import { SupportScreen } from './screens/SupportScreen';
import { VentingScreen } from './screens/VentingScreen';
import { VideoCallScreen } from './screens/VideoCallScreen';
import {
  AdminService,
  getDefaultAdminConfig,
  type PublicAdminConfig,
  type StudentAccessCheckResult,
} from './services/adminService';
import {
  clearAuraState,
  getDefaultState,
  getProfileStorageKey,
  loadAuraState,
  MOOD_SCORE_MAP,
  saveAuraState,
  type PersistedAuraState,
} from './services/auraStore';
import { FirebaseService } from './services/firebaseClient';
import { SupabaseService } from './services/supabaseClient';
import type {
  AdminConfig,
  AppNotification,
  AppSettings,
  Booking,
  CommunityPost,
  MoodType,
  SubScreen,
  SubscriptionState,
  TabId,
  UserProfile,
} from './types/auracare';

const NAV_ITEMS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'support', label: 'Support', icon: HeartHandshake },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'insights', label: 'Insights', icon: BarChart3 },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function App() {
  const [state, setState] = useState<PersistedAuraState>(getDefaultState);
  const [hydrated, setHydrated] = useState(false);
  const [authScreen, setAuthScreen] = useState<'login' | 'phone' | 'admin-login'>('login');
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [subScreen, setSubScreen] = useState<SubScreen>({ type: 'none' });
  const [breathingOpen, setBreathingOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [publicConfig, setPublicConfig] = useState<PublicAdminConfig>(getDefaultAdminConfig);
  const [studentAccessRule, setStudentAccessRule] = useState<StudentAccessCheckResult | null>(null);
  const [adminSession, setAdminSession] = useState<{
    token: string;
    adminEmail: string;
    configuredViaEnv: boolean;
  } | null>(null);
  const [adminFullConfig, setAdminFullConfig] = useState<AdminConfig | null>(null);

  useEffect(() => {
    Promise.all([
      loadAuraState(),
      SupabaseService.fetchVents(),
      FirebaseService.fetchVents(),
      AdminService.fetchPublicConfig(),
    ]).then(([loaded, sbVents, fbVents, pubCfg]) => {
      const mergedVents = [...loaded.vents];
      const seen = new Set(mergedVents.map((v) => v.id));
      for (const remote of [...sbVents, ...fbVents]) {
        if (!seen.has(remote.id) && remote.content) {
          seen.add(remote.id);
          mergedVents.push(remote);
        }
      }
      setState({ ...loaded, vents: mergedVents });
      setPublicConfig(pubCfg);
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveAuraState(state);
  }, [state, hydrated]);

  useEffect(() => {
    if (!state.user) {
      setStudentAccessRule(null);
      return;
    }
    let active = true;
    AdminService.checkStudentAccess([
      state.user.email,
      state.user.phone,
      state.user.id,
    ]).then((rule) => {
      if (active) setStudentAccessRule(rule);
    });
    return () => {
      active = false;
    };
  }, [state.user, publicConfig.updatedAt]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  };

  const selectedMood: MoodType = useMemo(() => {
    const latest = state.moods[state.moods.length - 1];
    return latest ? latest.mood : 'Calm';
  }, [state.moods]);

  const streakDays = useMemo(() => {
    return Math.max(1, Math.min(30, state.moods.length));
  }, [state.moods.length]);

  const mergedNotifications = useMemo(() => {
    const existingIds = new Set(state.notifications.map((n) => n.id));
    const broadcastItems: AppNotification[] = publicConfig.broadcasts
      .filter((b) => !existingIds.has(b.id))
      .map((b) => ({
        id: b.id,
        title: b.title,
        body: b.message,
        category: 'reminder' as const,
        timeLabel: 'Campus Update',
        read: false,
        targetTab: 'home' as const,
      }));
    return [...broadcastItems, ...state.notifications];
  }, [publicConfig.broadcasts, state.notifications]);

  const unreadCount = useMemo(
    () => mergedNotifications.filter((n) => !n.read).length,
    [mergedNotifications]
  );

  const visibleCommunityPosts = useMemo(() => {
    const removed = new Set(publicConfig.removedPostIds);
    return state.communityPosts.filter((p) => !removed.has(p.id));
  }, [publicConfig.removedPostIds, state.communityPosts]);

  const effectiveFeatures = useMemo(() => {
    const g = publicConfig.features;
    const s = studentAccessRule?.features;
    return {
      venting: g.ventingEnabled && (s ? s.venting : true),
      peerSupport: g.peerSupportEnabled && (s ? s.peerSupport : true),
      counselling: g.counsellorsEnabled && (s ? s.counselling : true),
      community: g.communityEnabled && (s ? s.community : true),
      videoCall: g.videoCallEnabled && (s ? s.videoCall : true),
      subscriptions: g.subscriptionsEnabled,
    };
  }, [publicConfig.features, studentAccessRule]);

  const effectiveSubscription: SubscriptionState = useMemo(() => {
    const grant = studentAccessRule?.grantedPlan;
    if (grant && grant !== 'default') {
      const planNames = {
        starter: 'Starter Student',
        pro: 'Campus Wellness Pro',
        enterprise: 'Institution Enterprise',
      } as const;
      return {
        ...state.subscription,
        planId: grant,
        planName: planNames[grant],
        status: 'active',
      };
    }
    return state.subscription;
  }, [state.subscription, studentAccessRule]);

  const handleAdminAuthenticated = async (payload: {
    token: string;
    adminEmail: string;
    configuredViaEnv: boolean;
  }) => {
    try {
      const { config } = await AdminService.fetchFullConfig(payload.token);
      setAdminSession(payload);
      setAdminFullConfig(config);
      setAuthScreen('login');
      showToast('Signed in as Admin');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load Admin console');
    }
  };

  const handleAdminConfigSaved = (next: AdminConfig) => {
    setAdminFullConfig(next);
    const { studentAccess: _sa, ...pub } = next;
    setPublicConfig(pub);
  };

  const handleAdminLogout = () => {
    setAdminSession(null);
    setAdminFullConfig(null);
    setAuthScreen('login');
    AdminService.fetchPublicConfig().then(setPublicConfig);
    showToast('Signed out of Admin');
  };

  const handleLoginSuccess = async (incomingUser: UserProfile) => {
    const profileKey = getProfileStorageKey(incomingUser);
    const localSaved = state.savedProfiles[profileKey];

    // If explicitly creating a new account, require fresh profile completion
    let resolvedUser: UserProfile = incomingUser;

    if (incomingUser.profileCompleted !== false && localSaved?.profileCompleted) {
      resolvedUser = {
        ...localSaved,
        ...incomingUser,
        name: localSaved.name || incomingUser.name,
        school: localSaved.school || incomingUser.school,
        profileCompleted: true,
      };
    } else if (incomingUser.profileCompleted !== false) {
      const remoteProfile =
        (await SupabaseService.fetchStudentProfile(incomingUser.id)) ||
        (await FirebaseService.fetchStudentProfile(incomingUser.id));
      if (remoteProfile?.profileCompleted) {
        resolvedUser = {
          ...incomingUser,
          ...remoteProfile,
          profileCompleted: true,
        };
      } else if (incomingUser.provider === 'email' && incomingUser.school !== 'Campus Wellness Member') {
        resolvedUser = { ...incomingUser, profileCompleted: true };
      }
    }

    setState((prev) => ({
      ...prev,
      user: resolvedUser,
      savedProfiles: resolvedUser.profileCompleted
        ? { ...prev.savedProfiles, [profileKey]: resolvedUser }
        : prev.savedProfiles,
    }));
    setAuthScreen('login');
    setActiveTab('home');
    setSubScreen({ type: 'none' });
  };

  const handleSaveStudentProfile = async (updatedUser: UserProfile) => {
    const key = getProfileStorageKey(updatedUser);
    setState((prev) => ({
      ...prev,
      user: updatedUser,
      savedProfiles: {
        ...prev.savedProfiles,
        [key]: updatedUser,
      },
    }));
    await Promise.all([
      SupabaseService.saveStudentProfile(updatedUser),
      FirebaseService.saveStudentProfile(updatedUser),
    ]);
    if (subScreen.type === 'edit-profile') {
      setSubScreen({ type: 'none' });
    }
    showToast('Student profile saved');
  };

  const handleSelectMood = (mood: MoodType) => {
    const entry = {
      id: `m_${Date.now()}`,
      mood,
      score: MOOD_SCORE_MAP[mood],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      moods: [...prev.moods, entry],
    }));
    SupabaseService.saveMood(mood);
    FirebaseService.saveMood(mood);
    showToast(`Mood saved: ${mood}`);
  };

  const handleSubmitVent = (payload: {
    topic: string;
    content: string;
    shareToCommunity: boolean;
  }) => {
    const vent = {
      id: `v_${Date.now()}`,
      topic: payload.topic,
      content: payload.content,
      sharedToCommunity: payload.shareToCommunity,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => {
      const nextPosts = payload.shareToCommunity
        ? [
            {
              id: `p_${Date.now()}`,
              title: payload.topic,
              body: payload.content,
              category:
                payload.topic === 'Exam Stress'
                  ? ('Exams' as const)
                  : payload.topic === 'Overthinking'
                    ? ('Overthinking' as const)
                    : ('Self-Care' as const),
              createdAtLabel: 'Just now',
              supportCount: 1,
              supportedByMe: true,
              replies: [],
            },
            ...prev.communityPosts,
          ]
        : prev.communityPosts;

      return {
        ...prev,
        vents: [vent, ...prev.vents],
        communityPosts: nextPosts,
      };
    });

    SupabaseService.saveVent(vent);
    FirebaseService.saveVent(vent);
    showToast('Vent saved to database');
  };

  const handleDeleteVent = (ventId: string) => {
    setState((prev) => ({
      ...prev,
      vents: prev.vents.filter((v) => v.id !== ventId),
    }));
    showToast('Vent removed');
  };

  const handleConfirmBooking = (booking: Booking) => {
    const sessionNotification: AppNotification = {
      id: `n_${Date.now()}`,
      title: `Session Booked: ${booking.counsellorName}`,
      body: `${booking.dateLabel} at ${booking.slot} · ${booking.format}`,
      category: 'session',
      timeLabel: 'Just now',
      read: false,
      targetTab: 'profile',
    };
    setState((prev) => ({
      ...prev,
      bookings: [booking, ...prev.bookings],
      notifications: [sessionNotification, ...prev.notifications],
    }));
    SupabaseService.saveBooking(booking);
    FirebaseService.saveBooking(booking);
    showToast(`Booked ${booking.counsellorName} · ${booking.slot}`);
  };

  const handleMarkNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    }));
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    showToast('All notifications marked read');
  };

  const handleDeleteNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const handleSendTestNotification = () => {
    const newAlert: AppNotification = {
      id: `n_${Date.now()}`,
      title: 'Gentle AuraCare Reminder',
      body: 'Take a slow breath and check in with your mood whenever you have a minute.',
      category: 'reminder',
      timeLabel: 'Just now',
      read: false,
      targetTab: 'home',
    };
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      new Notification(newAlert.title, {
        body: newAlert.body,
        icon: '/pwa-192x192.png',
      });
    }
    setState((prev) => ({
      ...prev,
      notifications: [newAlert, ...prev.notifications],
    }));
    showToast('Test notification sent');
  };

  const handleUpgradeSubscription = (sub: SubscriptionState) => {
    const billingAlert: AppNotification = {
      id: `n_${Date.now()}`,
      title: `Plan Updated: ${sub.planName}`,
      body: `Your ${sub.billingCycle} plan is active${sub.lastPaymentId ? ` · ID ${sub.lastPaymentId}` : ''}.`,
      category: 'billing',
      timeLabel: 'Just now',
      read: false,
      targetTab: 'profile',
    };
    setState((prev) => ({
      ...prev,
      subscription: sub,
      notifications: [billingAlert, ...prev.notifications],
    }));
    showToast(`${sub.planName} activated`);
  };

  const handleCancelBooking = (bookingId: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.filter((b) => b.id !== bookingId),
    }));
    showToast('Session cancelled');
  };

  const handleToggleSupport = (postId: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) => {
        if (p.id !== postId) return p;
        const nextSupported = !p.supportedByMe;
        return {
          ...p,
          supportedByMe: nextSupported,
          supportCount: Math.max(0, p.supportCount + (nextSupported ? 1 : -1)),
        };
      }),
    }));
  };

  const handleAddReply = (postId: string, content: string) => {
    setState((prev) => ({
      ...prev,
      communityPosts: prev.communityPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                {
                  id: `r_${Date.now()}`,
                  author: 'Anonymous Peer',
                  content,
                  createdAt: 'Just now',
                },
              ],
            }
          : p
      ),
    }));
    showToast('Reply sent');
  };

  const handleCreatePost = (payload: {
    title: string;
    body: string;
    category: CommunityPost['category'];
  }) => {
    const post: CommunityPost = {
      id: `p_${Date.now()}`,
      title: payload.title,
      body: payload.body,
      category: payload.category,
      createdAtLabel: 'Just now',
      supportCount: 1,
      supportedByMe: true,
      replies: [],
    };
    setState((prev) => ({
      ...prev,
      communityPosts: [post, ...prev.communityPosts],
    }));
    SupabaseService.saveCommunityPost(post);
    showToast('Posted anonymously');
  };

  const handleSendPeerMessage = (room: string, text: string) => {
    const timeLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    setState((prev) => ({
      ...prev,
      peerMessages: [
        ...prev.peerMessages,
        {
          id: `pm_${Date.now()}`,
          room,
          sender: 'You (Anonymous)',
          text,
          timeLabel,
          isMe: true,
        },
      ],
    }));
  };

  const handleAddJournalEntry = (payload: {
    title: string;
    content: string;
    mood: MoodType;
  }) => {
    const entry = {
      id: `j_${Date.now()}`,
      title: payload.title,
      content: payload.content,
      mood: payload.mood,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      journalEntries: [entry, ...prev.journalEntries],
    }));
    SupabaseService.saveJournalEntry(entry);
    showToast('Journal entry saved');
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleClearData = async () => {
    const activeUser = state.user;
    const fresh = await clearAuraState();
    setState({ ...fresh, user: activeUser });
    setSubScreen({ type: 'none' });
    showToast('Local data reset');
  };

  const handleLogout = async () => {
    await SupabaseService.signOut();
    await FirebaseService.signOut();
    setState((prev) => ({ ...prev, user: null }));
    setSubScreen({ type: 'none' });
    setActiveTab('home');
    setAuthScreen('login');
  };

  const motionReduced = !state.settings.gentleAnimations ? 'always' : 'user';

  if (!hydrated) {
    return (
      <div className="min-h-dvh bg-[#F8F7FF] flex flex-col items-center justify-center gap-3">
        <AuraLogo size={52} />
        <p className="font-display text-lg font-bold text-[#7C3AED]">AuraCare</p>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion={motionReduced}>
      {adminSession && adminFullConfig ? (
        <>
          <AdminDashboardScreen
            adminToken={adminSession.token}
            adminEmail={adminSession.adminEmail}
            configuredViaEnv={adminSession.configuredViaEnv}
            config={adminFullConfig}
            knownStudents={Object.values(state.savedProfiles)}
            communityPosts={state.communityPosts}
            onConfigSaved={handleAdminConfigSaved}
            onCredentialsUpdated={(creds) =>
              setAdminSession((prev) =>
                prev ? { ...prev, token: creds.token, adminEmail: creds.adminEmail } : null
              )
            }
            onLogout={handleAdminLogout}
            onNotifyToast={showToast}
          />
          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#1E1B4B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
              >
                <CheckCircle2 className="h-4 w-4 text-[#C4B5FD]" />
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : !state.user ? (
        <AnimatePresence mode="wait">
          {authScreen === 'login' ? (
            <motion.div
              key="auth-login"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <LoginScreen
                onLoginSuccess={handleLoginSuccess}
                onOpenPhoneLogin={() => setAuthScreen('phone')}
                onOpenAdminLogin={() => setAuthScreen('admin-login')}
                allowNewSignups={publicConfig.features.allowNewSignups}
              />
            </motion.div>
          ) : authScreen === 'admin-login' ? (
            <motion.div
              key="auth-admin"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <AdminLoginScreen
                onBack={() => setAuthScreen('login')}
                onAdminAuthenticated={handleAdminAuthenticated}
              />
            </motion.div>
          ) : (
            <motion.div
              key="auth-phone"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <PhoneScreen
                onBack={() => setAuthScreen('login')}
                onSuccess={handleLoginSuccess}
              />
            </motion.div>
          )}
        </AnimatePresence>
      ) : studentAccessRule?.status === 'suspended' ? (
        <div className="min-h-dvh bg-[#F8F7FF] flex items-center justify-center px-5 py-8">
          <div className="w-full max-w-md rounded-3xl bg-white p-7 border border-red-200 text-center space-y-4">
            <AuraLogo size={48} className="mx-auto" />
            <h2 className="font-display text-xl font-bold text-[#1E1B4B]">
              Account Access Paused
            </h2>
            <p className="text-sm text-gray-600">
              Access for <strong>{state.user.email || state.user.phone || state.user.name}</strong>{' '}
              has been paused by your campus administrator.
            </p>
            <button
              type="button"
              onClick={handleLogout}
              className="w-full min-h-[46px] rounded-full bg-[#1E1B4B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#312E81]"
            >
              Sign Out
            </button>
          </div>
        </div>
      ) : !state.user.profileCompleted ? (
        <StudentProfileForm
          user={state.user}
          mode="onboarding"
          onSave={handleSaveStudentProfile}
          onLogout={handleLogout}
        />
      ) : (
        <div className="min-h-dvh bg-[#F8F7FF] text-[#1E1B4B] flex flex-col md:flex-row">
          {/* Desktop / Tablet Side App Rail */}
          <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-[#EDE9FE] px-4 py-6 justify-between z-30">
            <div className="space-y-7">
              <div className="flex items-center justify-between gap-2 px-2">
                <div className="flex items-center gap-3 min-w-0">
                  <AuraLogo size={38} />
                  <div className="min-w-0">
                    <h1 className="font-display text-lg font-extrabold text-[#7C3AED] leading-none">
                      AuraCare
                    </h1>
                    <p className="mt-1 text-[11px] text-gray-500">Student Wellbeing</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubScreen({ type: 'notifications' })}
                  aria-label="Open notifications"
                  className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#F8F7FF] text-[#7C3AED] border border-[#EDE9FE] hover:bg-[#EDE9FE] transition-colors"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#7C3AED] px-1 text-[10px] font-bold text-white tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>
              </div>

              <nav aria-label="Primary navigation" className="space-y-1.5">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                  const active = activeTab === id && subScreen.type === 'none';
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setActiveTab(id);
                        setSubScreen({ type: 'none' });
                      }}
                      className={`relative w-full min-h-[46px] flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'text-white'
                          : 'text-gray-600 hover:bg-[#F8F7FF] hover:text-[#1E1B4B]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="desktopNavIndicator"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-2xl bg-[#7C3AED]"
                        />
                      )}
                      <Icon className="relative z-10 h-5 w-5 shrink-0" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#F3F0FF]">
              <PWAInstallButton />
              <div className="rounded-2xl bg-[#F8F7FF] px-3.5 py-3 border border-[#EDE9FE]">
                <p className="text-xs font-semibold text-[#1E1B4B] truncate">
                  {state.user.name}
                </p>
                <p className="text-[11px] text-gray-500 truncate">
                  {state.user.email || state.user.phone || state.user.school}
                </p>
              </div>
            </div>
          </aside>

          {/* Mobile Sticky Top App Bar */}
          <header className="md:hidden sticky top-0 z-30 flex h-14 items-center justify-between bg-[#7C3AED] px-4 text-white shadow-xs">
            <div className="flex items-center gap-2.5">
              <AuraLogo size={30} className="ring-2 ring-white/25 rounded-xl" />
              <span className="font-display text-lg font-bold tracking-tight">AuraCare</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSubScreen({ type: 'notifications' })}
                aria-label="Open notifications"
                className="relative flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/15 transition-colors"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex min-w-[17px] h-[17px] items-center justify-center rounded-full bg-white px-1 text-[10px] font-bold text-[#7C3AED] tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              <PWAInstallButton compact />
            </div>
          </header>

          {/* Main App Viewport */}
          <main className="flex-1 md:pl-64 pb-24 md:pb-10">
            <div className="mx-auto w-full max-w-4xl px-4 py-5 sm:px-8 sm:py-8">
              <AnimatePresence mode="wait">
                {subScreen.type === 'venting' ? (
                  <motion.div
                    key="sub-venting"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <VentingScreen
                      vents={state.vents}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onSubmitVent={handleSubmitVent}
                      onDeleteVent={handleDeleteVent}
                    />
                  </motion.div>
                ) : subScreen.type === 'counsellors' ? (
                  <motion.div
                    key="sub-counsellors"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <CounsellorListScreen
                      counsellors={publicConfig.counsellors}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onSelectCounsellor={(counsellor) =>
                        setSubScreen({ type: 'booking', counsellor })
                      }
                    />
                  </motion.div>
                ) : subScreen.type === 'booking' ? (
                  <motion.div
                    key="sub-booking"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <BookingScreen
                      counsellor={subScreen.counsellor}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onConfirmBooking={handleConfirmBooking}
                      onJoinVideoCall={(booking) =>
                        effectiveFeatures.videoCall
                          ? setSubScreen({
                              type: 'video-call',
                              counsellorName: booking.counsellorName,
                              specialty: booking.specialty,
                              bookingId: booking.id,
                            })
                          : showToast('Video calls are currently disabled by Admin')
                      }
                    />
                  </motion.div>
                ) : subScreen.type === 'peer-support' ? (
                  <motion.div
                    key="sub-peer"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <PeerSupportScreen
                      messages={state.peerMessages}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onSendMessage={handleSendPeerMessage}
                    />
                  </motion.div>
                ) : subScreen.type === 'journal' ? (
                  <motion.div
                    key="sub-journal"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <InsightsScreen
                      moods={state.moods}
                      journalEntries={state.journalEntries}
                      streakDays={streakDays}
                      showJournalOnly
                      onOpenJournal={() => setSubScreen({ type: 'journal' })}
                      onBackFromJournal={() => setSubScreen({ type: 'none' })}
                      onAddJournalEntry={handleAddJournalEntry}
                    />
                  </motion.div>
                ) : subScreen.type === 'notifications' ? (
                  <motion.div
                    key="sub-notifications"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <NotificationsScreen
                      notifications={mergedNotifications}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onMarkRead={handleMarkNotificationRead}
                      onMarkAllRead={handleMarkAllNotificationsRead}
                      onDeleteNotification={handleDeleteNotification}
                      onSendTestNotification={handleSendTestNotification}
                      onNavigateTab={(tab) => {
                        setActiveTab(tab);
                        setSubScreen({ type: 'none' });
                      }}
                    />
                  </motion.div>
                ) : subScreen.type === 'subscription' ? (
                  <motion.div
                    key="sub-subscription"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <SubscriptionScreen
                      user={state.user}
                      currentSubscription={effectiveSubscription}
                      onBack={() => setSubScreen({ type: 'none' })}
                      onUpgradeSuccess={handleUpgradeSubscription}
                    />
                  </motion.div>
                ) : subScreen.type === 'edit-profile' ? (
                  <motion.div
                    key="sub-edit-profile"
                    initial={{ opacity: 0, x: 18, scale: 0.985 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -12, scale: 0.99 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <StudentProfileForm
                      user={state.user}
                      mode="edit"
                      onSave={handleSaveStudentProfile}
                      onCancel={() => setSubScreen({ type: 'none' })}
                    />
                  </motion.div>
                ) : (
                  <motion.div
                    key={`tab-${activeTab}-${subScreen.type === 'profile-detail' ? subScreen.section : 'root'}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {activeTab === 'home' && (
                      <HomeScreen
                        user={state.user}
                        selectedMood={selectedMood}
                        streakDays={streakDays}
                        upcomingBooking={state.bookings[0]}
                        ventingEnabled={effectiveFeatures.venting}
                        counsellorsEnabled={effectiveFeatures.counselling}
                        videoCallEnabled={effectiveFeatures.videoCall}
                        subscriptionsEnabled={effectiveFeatures.subscriptions}
                        onSelectMood={handleSelectMood}
                        onOpenVenting={() => setSubScreen({ type: 'venting' })}
                        onOpenCounsellors={() => setSubScreen({ type: 'counsellors' })}
                        onOpenBreathing={() => setBreathingOpen(true)}
                        onOpenInsights={() => setActiveTab('insights')}
                        onJoinVideoCall={(booking) =>
                          setSubScreen({
                            type: 'video-call',
                            counsellorName: booking.counsellorName,
                            specialty: booking.specialty,
                            bookingId: booking.id,
                          })
                        }
                        onOpenSubscription={() => setSubScreen({ type: 'subscription' })}
                      />
                    )}
                    {activeTab === 'support' && (
                      <SupportScreen
                        helplines={publicConfig.helplines}
                        ventingEnabled={effectiveFeatures.venting}
                        peerSupportEnabled={effectiveFeatures.peerSupport}
                        counsellorsEnabled={effectiveFeatures.counselling}
                        onOpenVenting={() => setSubScreen({ type: 'venting' })}
                        onOpenPeerSupport={() => setSubScreen({ type: 'peer-support' })}
                        onOpenCounsellors={() => setSubScreen({ type: 'counsellors' })}
                        onOpenBreathing={() => setBreathingOpen(true)}
                      />
                    )}
                    {activeTab === 'community' && (
                      effectiveFeatures.community ? (
                        <CommunityScreen
                          posts={visibleCommunityPosts}
                          onToggleSupport={handleToggleSupport}
                          onAddReply={handleAddReply}
                          onCreatePost={handleCreatePost}
                        />
                      ) : (
                        <div className="rounded-3xl bg-white p-8 border border-[#EDE9FE] text-center space-y-2">
                          <h3 className="font-display text-lg font-bold text-[#1E1B4B]">
                            Community Temporarily Paused
                          </h3>
                          <p className="text-sm text-gray-500">
                            Your campus administrator has currently restricted access to Community circles.
                          </p>
                        </div>
                      )
                    )}
                    {activeTab === 'insights' && (
                      <InsightsScreen
                        moods={state.moods}
                        journalEntries={state.journalEntries}
                        streakDays={streakDays}
                        onOpenJournal={() => setSubScreen({ type: 'journal' })}
                        onBackFromJournal={() => setSubScreen({ type: 'none' })}
                        onAddJournalEntry={handleAddJournalEntry}
                        onReportDownloaded={(fmt) =>
                          showToast(`Insights ${fmt.toUpperCase()} report downloaded`)
                        }
                      />
                    )}
                    {activeTab === 'profile' && (
                      <ProfileScreen
                        user={state.user}
                        bookings={state.bookings}
                        settings={state.settings}
                        subscription={effectiveSubscription}
                        activeSection={
                          subScreen.type === 'profile-detail' ? subScreen.section : null
                        }
                        onOpenSection={(section) =>
                          setSubScreen({ type: 'profile-detail', section })
                        }
                        onOpenEditProfile={() => setSubScreen({ type: 'edit-profile' })}
                        onOpenSubscription={() =>
                          effectiveFeatures.subscriptions
                            ? setSubScreen({ type: 'subscription' })
                            : showToast('Subscriptions are currently managed by Admin')
                        }
                        onJoinVideoCall={(booking) =>
                          effectiveFeatures.videoCall
                            ? setSubScreen({
                                type: 'video-call',
                                counsellorName: booking.counsellorName,
                                specialty: booking.specialty,
                                bookingId: booking.id,
                              })
                            : showToast('Video calls are currently disabled by Admin')
                        }
                        onBackFromSection={() => setSubScreen({ type: 'none' })}
                        onCancelBooking={handleCancelBooking}
                        onUpdateSettings={handleUpdateSettings}
                        onClearData={handleClearData}
                        onLogout={handleLogout}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </main>

          {/* Mobile Fixed Bottom Navigation Bar */}
          <nav
            aria-label="Mobile navigation"
            className="md:hidden fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 items-center bg-white/95 backdrop-blur-md border-t border-[#EDE9FE] h-16 pb-safe"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setActiveTab(id);
                    setSubScreen({ type: 'none' });
                  }}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 transition-colors ${
                    active ? 'text-[#7C3AED]' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobileNavIndicator"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute top-0 h-0.5 w-8 rounded-full bg-[#7C3AED]"
                    />
                  )}
                  <Icon className="h-5 w-5" />
                  <span className="text-[11px] font-semibold tracking-tight">{label}</span>
                </button>
              );
            })}
          </nav>

          <BreathingModal open={breathingOpen} onClose={() => setBreathingOpen(false)} />
          {subScreen.type === 'video-call' && (
            <VideoCallScreen
              counsellorName={subScreen.counsellorName}
              specialty={subScreen.specialty}
              onEndCall={(duration) => {
                setSubScreen({ type: 'none' });
                showToast(`Session ended · ${duration}`);
              }}
            />
          )}
          <OfflineIndicator />

          <AnimatePresence>
            {toast && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-[#1E1B4B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
              >
                <CheckCircle2 className="h-4 w-4 text-[#C4B5FD]" />
                <span>{toast}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </MotionConfig>
  );
}
