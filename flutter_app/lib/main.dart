import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:firebase_messaging/firebase_messaging.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'screens/community_screen.dart';
import 'screens/counsellor_list_screen.dart';
import 'screens/insights_screen.dart';
import 'screens/login_screen.dart';
import 'screens/profile_screen.dart';
import 'screens/subscription_screen.dart';
import 'screens/support_screen.dart';
import 'screens/venting_screen.dart';
import 'services/admin_sync_service.dart';
import 'services/firebase_service.dart';
import 'services/supabase_service.dart';
import 'smooth_route.dart';
import 'theme/aura_theme.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(const SystemUiOverlayStyle(
    statusBarColor: AuraColors.primary,
    statusBarIconBrightness: Brightness.light,
    systemNavigationBarColor: Colors.white,
    systemNavigationBarIconBrightness: Brightness.dark,
  ));
  await Firebase.initializeApp();
  await SupabaseService.init();
  runApp(const AuraCareApp());
}

class AuraCareApp extends StatelessWidget {
  const AuraCareApp({super.key});

  @override
  Widget build(BuildContext context) {
    final bool hasSession = FirebaseAuth.instance.currentUser != null ||
        (SupabaseService.isReady &&
            SupabaseService.client.auth.currentUser != null);

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'AuraCare',
      theme: AuraTheme.light,
      themeMode: ThemeMode.light,
      home: hasSession ? const MainScreen() : const LoginScreen(),
    );
  }
}

class MainScreen extends StatefulWidget {
  const MainScreen({super.key});

  @override
  State<MainScreen> createState() => _MainScreenState();
}

class _MainScreenState extends State<MainScreen> {
  int _index = 0;
  AdminConfigModel _adminConfig = AdminConfigModel.defaults();
  StudentAccessRule? _studentAccess;
  String _studentName = 'Friend';

  final List<({String title, String body, String time, bool read})>
      _notifications = [
    (
      title: 'Evening Mood Check-In',
      body: 'Take 10 seconds to log how you feel today.',
      time: 'Just now',
      read: false,
    ),
    (
      title: 'Community Support Reply',
      body: 'Anonymous Fern replied to your exam stress post.',
      time: '42m ago',
      read: false,
    ),
  ];

  @override
  void initState() {
    super.initState();
    _initMessaging();
    _syncAdminAndProfile();
  }

  Future<void> _syncAdminAndProfile() async {
    final fbUser = FirebaseAuth.instance.currentUser;
    final sbUser =
        SupabaseService.isReady ? SupabaseService.client.auth.currentUser : null;
    final profile = await FirebaseService.getStudentProfile() ??
        await SupabaseService.getStudentProfile();

    final cfg = await AdminSyncService.fetchPublicConfig();
    final access = await AdminSyncService.checkStudentAccess([
      fbUser?.email,
      fbUser?.phoneNumber,
      sbUser?.email,
      fbUser?.uid ?? sbUser?.id,
    ]);

    if (!mounted) return;
    setState(() {
      _adminConfig = cfg;
      _studentAccess = access;
      final rawName =
          (profile?['name'] as String?) ?? fbUser?.displayName ?? 'Friend';
      _studentName = rawName.split(' ').first;
      for (final b in cfg.broadcasts.reversed) {
        final already = _notifications.any((n) => n.title == b.title);
        if (!already) {
          _notifications.insert(
            0,
            (
              title: b.title,
              body: b.message,
              time: 'Campus Update',
              read: false,
            ),
          );
        }
      }
    });
  }

  Future<void> _initMessaging() async {
    try {
      await FirebaseMessaging.instance.requestPermission();
      FirebaseMessaging.onMessage.listen((msg) {
        final title = msg.notification?.title ?? 'AuraCare Alert';
        final body = msg.notification?.body ?? 'You have a new update.';
        if (!mounted) return;
        setState(() {
          _notifications.insert(
              0, (title: title, body: body, time: 'Now', read: false));
        });
      });
    } catch (_) {
      // Safe fallback when FCM is not yet configured on emulator
    }
  }

  void _openNotificationsSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AuraColors.canvas,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) {
          return SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      const Text(
                        'Notifications',
                        style: TextStyle(
                          fontSize: 20,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink,
                        ),
                      ),
                      TextButton(
                        onPressed: () {
                          setState(() {
                            for (var i = 0; i < _notifications.length; i++) {
                              final n = _notifications[i];
                              _notifications[i] = (
                                title: n.title,
                                body: n.body,
                                time: n.time,
                                read: true,
                              );
                            }
                          });
                          setSheetState(() {});
                        },
                        child: const Text('Mark all read',
                            style: TextStyle(color: AuraColors.primary)),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ..._notifications.map((n) => AuraCard(
                        color: n.read
                            ? AuraColors.surface
                            : AuraColors.lavenderSoft,
                        borderColor: AuraColors.lavenderBorder,
                        margin: const EdgeInsets.only(bottom: 8),
                        radius: 18,
                        padding: const EdgeInsets.symmetric(
                            horizontal: 14, vertical: 12),
                        child: Row(
                          children: [
                            const Icon(Icons.notifications_rounded,
                                color: AuraColors.primary),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(n.title,
                                      style: const TextStyle(
                                          fontWeight: FontWeight.w600,
                                          color: AuraColors.ink)),
                                  const SizedBox(height: 2),
                                  Text(n.body,
                                      style: const TextStyle(
                                          fontSize: 13,
                                          color: AuraColors.muted)),
                                ],
                              ),
                            ),
                            const SizedBox(width: 8),
                            Text(n.time,
                                style: const TextStyle(
                                    fontSize: 11, color: AuraColors.muted)),
                          ],
                        ),
                      )),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_studentAccess?.status == 'suspended') {
      return Scaffold(
        backgroundColor: AuraColors.canvas,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: AuraCard(
              borderColor: AuraColors.dangerBorder,
              padding: const EdgeInsets.all(24),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const AuraLogo(size: 52),
                  const SizedBox(height: 16),
                  const Text(
                    'Account Access Paused',
                    style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink,
                    ),
                  ),
                  const SizedBox(height: 8),
                  const Text(
                    'Your campus administrator has currently paused access for this account.',
                    textAlign: TextAlign.center,
                    style: TextStyle(fontSize: 14, color: AuraColors.muted),
                  ),
                  const SizedBox(height: 20),
                  SizedBox(
                    width: double.infinity,
                    height: 46,
                    child: ElevatedButton(
                      style: ElevatedButton.styleFrom(
                          backgroundColor: AuraColors.ink),
                      onPressed: () async {
                        await SupabaseService.signOut();
                        await FirebaseService.signOut();
                        if (context.mounted) {
                          Navigator.pushAndRemoveUntil(
                            context,
                            SmoothPageRoute(page: const LoginScreen()),
                            (route) => false,
                          );
                        }
                      },
                      child: const Text('Sign Out'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    final g = _adminConfig.features;
    final s = _studentAccess?.features;
    final ventingAllowed = g.ventingEnabled && (s?.venting ?? true);
    final peerAllowed = g.peerSupportEnabled && (s?.peerSupport ?? true);
    final counsellingAllowed = g.counsellorsEnabled && (s?.counselling ?? true);
    final communityAllowed = g.communityEnabled && (s?.community ?? true);
    final subscriptionsAllowed = g.subscriptionsEnabled;

    final screens = <Widget>[
      HomeScreen(
        key: const ValueKey('home'),
        firstName: _studentName,
        ventingEnabled: ventingAllowed,
        counsellorsEnabled: counsellingAllowed,
        subscriptionsEnabled: subscriptionsAllowed,
        onOpenInsights: () => setState(() => _index = 3),
      ),
      SupportScreen(
        key: const ValueKey('support'),
        ventingEnabled: ventingAllowed,
        peerSupportEnabled: peerAllowed,
        counsellorsEnabled: counsellingAllowed,
        helplines: _adminConfig.helplines,
      ),
      communityAllowed
          ? const CommunityScreen(key: ValueKey('community'))
          : const _PausedFeatureCard(
              key: ValueKey('community-paused'),
              title: 'Community Temporarily Paused',
              body:
                  'Your campus administrator has currently restricted access to Community circles.',
            ),
      const InsightsScreen(key: ValueKey('insights')),
      const ProfileScreen(key: ValueKey('profile')),
    ];

    final unread = _notifications.where((n) => !n.read).length;

    return Scaffold(
      backgroundColor: AuraColors.canvas,
      appBar: AppBar(
        title: const Row(
          children: [
            AuraLogo(size: 30, borderHighlight: true),
            SizedBox(width: 10),
            Text(
              'AuraCare',
              style: TextStyle(fontWeight: FontWeight.w800),
            ),
          ],
        ),
        actions: [
          IconButton(
            onPressed: _openNotificationsSheet,
            tooltip: 'Notifications',
            icon: Stack(
              clipBehavior: Clip.none,
              children: [
                const Icon(Icons.notifications_outlined),
                if (unread > 0)
                  Positioned(
                    right: -2,
                    top: -2,
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 5, vertical: 1),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Text(
                        '$unread',
                        style: const TextStyle(
                          color: AuraColors.primary,
                          fontSize: 10,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ),
                  ),
              ],
            ),
          ),
        ],
      ),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 220),
        switchInCurve: Curves.easeOutCubic,
        switchOutCurve: Curves.easeInCubic,
        child: screens[_index],
      ),
      bottomNavigationBar: Container(
        decoration: const BoxDecoration(
          border: Border(
            top: BorderSide(color: AuraColors.lavenderSoft, width: 1),
          ),
        ),
        child: NavigationBar(
          selectedIndex: _index,
          onDestinationSelected: (i) {
            HapticFeedback.lightImpact();
            setState(() => _index = i);
          },
          destinations: const [
            NavigationDestination(
              icon: Icon(Icons.home_outlined),
              selectedIcon: Icon(Icons.home_rounded, color: AuraColors.primary),
              label: 'Home',
            ),
            NavigationDestination(
              icon: Icon(Icons.support_agent_outlined),
              selectedIcon:
                  Icon(Icons.support_agent_rounded, color: AuraColors.primary),
              label: 'Support',
            ),
            NavigationDestination(
              icon: Icon(Icons.groups_outlined),
              selectedIcon:
                  Icon(Icons.groups_rounded, color: AuraColors.primary),
              label: 'Community',
            ),
            NavigationDestination(
              icon: Icon(Icons.insights_outlined),
              selectedIcon:
                  Icon(Icons.insights_rounded, color: AuraColors.primary),
              label: 'Insights',
            ),
            NavigationDestination(
              icon: Icon(Icons.person_outline_rounded),
              selectedIcon:
                  Icon(Icons.person_rounded, color: AuraColors.primary),
              label: 'Profile',
            ),
          ],
        ),
      ),
    );
  }
}

class _PausedFeatureCard extends StatelessWidget {
  final String title;
  final String body;

  const _PausedFeatureCard({
    super.key,
    required this.title,
    required this.body,
  });

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        AuraCard(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: AuraColors.ink,
                ),
              ),
              const SizedBox(height: 8),
              Text(
                body,
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 14, color: AuraColors.muted),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class HomeScreen extends StatefulWidget {
  final String firstName;
  final bool ventingEnabled;
  final bool counsellorsEnabled;
  final bool subscriptionsEnabled;
  final VoidCallback onOpenInsights;

  const HomeScreen({
    super.key,
    this.firstName = 'Friend',
    this.ventingEnabled = true,
    this.counsellorsEnabled = true,
    this.subscriptionsEnabled = true,
    required this.onOpenInsights,
  });

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String selectedMood = 'Calm';
  final List<({String label, IconData icon})> moods = const [
    (label: 'Happy', icon: Icons.wb_sunny_rounded),
    (label: 'Calm', icon: Icons.auto_awesome_rounded),
    (label: 'Neutral', icon: Icons.sentiment_satisfied_rounded),
    (label: 'Stressed', icon: Icons.bolt_rounded),
    (label: 'Sad', icon: Icons.cloud_outlined),
    (label: 'Overwhelmed', icon: Icons.explore_outlined),
  ];

  String get _greeting {
    final hour = DateTime.now().hour;
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }

  void _openBreathingSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AuraColors.canvas,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (_) => const _CalmBreathingSheet(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    '$_greeting, ${widget.firstName}',
                    style: const TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.primary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'How are you feeling today?',
                    style: TextStyle(
                      fontSize: 24,
                      fontWeight: FontWeight.w700,
                      letterSpacing: -0.3,
                      color: AuraColors.ink,
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(width: 10),
            AuraCard(
              radius: 16,
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
              onTap: widget.onOpenInsights,
              child: const Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Icon(Icons.local_fire_department_rounded,
                      size: 16, color: AuraColors.primary),
                  SizedBox(width: 5),
                  Text(
                    '7-day streak',
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink,
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 18),
        AuraCard(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Daily Mood Check-In',
                    style: TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink,
                    ),
                  ),
                  Text(
                    'Tap to log privately',
                    style: TextStyle(fontSize: 12, color: AuraColors.muted),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              GridView.builder(
                shrinkWrap: true,
                physics: const NeverScrollableScrollPhysics(),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 10,
                  mainAxisSpacing: 10,
                  childAspectRatio: 2.85,
                ),
                itemCount: moods.length,
                itemBuilder: (context, index) {
                  final m = moods[index];
                  final isSelected = selectedMood == m.label;
                  return GestureDetector(
                    onTap: () async {
                      HapticFeedback.selectionClick();
                      setState(() => selectedMood = m.label);
                      await SupabaseService.saveMood(m.label);
                      await FirebaseService.saveMood(m.label);
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(
                            backgroundColor: AuraColors.ink,
                            content: Text('Mood saved: ${m.label}'),
                          ),
                        );
                      }
                    },
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      curve: Curves.easeOutCubic,
                      padding: const EdgeInsets.symmetric(horizontal: 14),
                      decoration: BoxDecoration(
                        color: isSelected
                            ? AuraColors.primary
                            : AuraColors.lavenderSoft,
                        borderRadius: BorderRadius.circular(16),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            m.icon,
                            size: 16,
                            color:
                                isSelected ? Colors.white : AuraColors.primary,
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              m.label,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                fontSize: 13,
                                fontWeight: FontWeight.w600,
                                color:
                                    isSelected ? Colors.white : AuraColors.ink,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  );
                },
              ),
            ],
          ),
        ),
        if (widget.ventingEnabled) ...[
          const SizedBox(height: 14),
          AuraCard(
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const VentingScreen()));
            },
            child: Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: AuraColors.lavenderSoft,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Icon(Icons.chat_bubble_outline_rounded,
                      color: AuraColors.primary, size: 24),
                ),
                const SizedBox(width: 14),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Venting Box',
                          style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      SizedBox(height: 2),
                      Text('Share anonymously, no judgement',
                          style: TextStyle(
                              fontSize: 13, color: AuraColors.muted)),
                    ],
                  ),
                ),
                const Icon(Icons.chevron_right_rounded,
                    color: AuraColors.mutedLight),
              ],
            ),
          ),
        ],
        if (widget.counsellorsEnabled) ...[
          const SizedBox(height: 12),
          AuraCard(
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const CounsellorListScreen()));
            },
            child: Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: AuraColors.lavenderSoft,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Icon(Icons.support_agent_rounded,
                      color: AuraColors.primary, size: 24),
                ),
                const SizedBox(width: 14),
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Book a Counsellor',
                          style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      SizedBox(height: 2),
                      Text('Licensed professional, private & safe',
                          style: TextStyle(
                              fontSize: 13, color: AuraColors.muted)),
                    ],
                  ),
                ),
                const Icon(Icons.chevron_right_rounded,
                    color: AuraColors.mutedLight),
              ],
            ),
          ),
        ],
        const SizedBox(height: 12),
        AuraCard(
          color: AuraColors.lavenderSoft.withValues(alpha: 0.7),
          borderColor: AuraColors.lavenderBorder,
          child: Row(
            children: [
              Container(
                width: 48,
                height: 48,
                decoration: BoxDecoration(
                  color: AuraColors.primary,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: const Icon(Icons.air_rounded,
                    color: Colors.white, size: 24),
              ),
              const SizedBox(width: 14),
              const Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('2-Minute Calm Reset',
                        style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: AuraColors.ink)),
                    SizedBox(height: 2),
                    Text('Guided 4-4-6 breathing to steady your heart rate',
                        style:
                            TextStyle(fontSize: 13, color: AuraColors.muted)),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              ElevatedButton(
                onPressed: _openBreathingSheet,
                style: ElevatedButton.styleFrom(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 18, vertical: 10),
                ),
                child: const Text('Start'),
              ),
            ],
          ),
        ),
        if (widget.subscriptionsEnabled) ...[
          const SizedBox(height: 12),
          AuraCard(
            child: Row(
              children: [
                const Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('Campus Wellness Pro',
                          style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: AuraColors.primary)),
                      SizedBox(height: 2),
                      Text('Private check-ins stay yours',
                          style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      SizedBox(height: 2),
                      Text(
                          'Only you can see your mood logs, journal, and vents.',
                          style: TextStyle(
                              fontSize: 13, color: AuraColors.muted)),
                    ],
                  ),
                ),
                const SizedBox(width: 10),
                TextButton(
                  style: TextButton.styleFrom(
                    backgroundColor: AuraColors.lavenderSoft,
                    foregroundColor: AuraColors.primary,
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(24)),
                    padding: const EdgeInsets.symmetric(
                        horizontal: 16, vertical: 10),
                  ),
                  onPressed: () {
                    Navigator.push(context,
                        SmoothPageRoute(page: const SubscriptionScreen()));
                  },
                  child: const Text('View Plans',
                      style: TextStyle(fontWeight: FontWeight.w600)),
                ),
              ],
            ),
          ),
        ],
      ],
    );
  }
}

class _CalmBreathingSheet extends StatefulWidget {
  const _CalmBreathingSheet();

  @override
  State<_CalmBreathingSheet> createState() => _CalmBreathingSheetState();
}

class _CalmBreathingSheetState extends State<_CalmBreathingSheet>
    with SingleTickerProviderStateMixin {
  late final AnimationController _controller;
  late final Animation<double> _scale;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 6),
    )..repeat(reverse: true);
    _scale = Tween<double>(begin: 0.78, end: 1.12).animate(
      CurvedAnimation(parent: _controller, curve: Curves.easeInOut),
    );
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 40,
            height: 4,
            decoration: BoxDecoration(
              color: AuraColors.lavenderBorder,
              borderRadius: BorderRadius.circular(4),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Calm Breathing',
            style: TextStyle(
              fontSize: 20,
              fontWeight: FontWeight.w700,
              color: AuraColors.ink,
            ),
          ),
          const SizedBox(height: 6),
          const Text(
            'Follow the circle — breathe in slowly, then let go.',
            style: TextStyle(color: AuraColors.muted),
          ),
          const SizedBox(height: 28),
          ScaleTransition(
            scale: _scale,
            child: Container(
              width: 140,
              height: 140,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: AuraColors.primary,
                boxShadow: [
                  BoxShadow(
                    color: AuraColors.primary.withValues(alpha: 0.28),
                    blurRadius: 24,
                    spreadRadius: 8,
                  ),
                ],
              ),
              child: const Center(
                child: Icon(Icons.spa_rounded, color: Colors.white, size: 42),
              ),
            ),
          ),
          const SizedBox(height: 28),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: () => Navigator.pop(context),
              child: const Text(
                'Done',
                style:
                    TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
