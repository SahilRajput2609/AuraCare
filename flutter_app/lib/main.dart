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
import 'screens/support_screen.dart';
import 'screens/venting_screen.dart';
import 'services/firebase_service.dart';
import 'services/supabase_service.dart';
import 'smooth_route.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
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
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF7C3AED),
          primary: const Color(0xFF7C3AED),
          surface: const Color(0xFFF8F7FF),
        ),
        primaryColor: const Color(0xFF7C3AED),
        scaffoldBackgroundColor: const Color(0xFFF8F7FF),
        fontFamily: 'Inter',
      ),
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

  final List<Widget> _screens = const [
    HomeScreen(key: ValueKey('home')),
    SupportScreen(key: ValueKey('support')),
    CommunityScreen(key: ValueKey('community')),
    InsightsScreen(key: ValueKey('insights')),
    ProfileScreen(key: ValueKey('profile')),
  ];

  @override
  void initState() {
    super.initState();
    _initMessaging();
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
      backgroundColor: const Color(0xFFF8F7FF),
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
                            fontSize: 20, fontWeight: FontWeight.bold),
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
                            style: TextStyle(color: Color(0xFF7C3AED))),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  ..._notifications.map((n) => Card(
                        color: n.read ? Colors.white : const Color(0xFFEDE9FE),
                        margin: const EdgeInsets.only(bottom: 8),
                        shape: RoundedRectangleBorder(
                            borderRadius: BorderRadius.circular(16)),
                        child: ListTile(
                          leading: const Icon(Icons.notifications_rounded,
                              color: Color(0xFF7C3AED)),
                          title: Text(n.title,
                              style:
                                  const TextStyle(fontWeight: FontWeight.w600)),
                          subtitle: Text(n.body),
                          trailing: Text(n.time,
                              style: const TextStyle(
                                  fontSize: 11, color: Colors.grey)),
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
    final unread = _notifications.where((n) => !n.read).length;
    return Scaffold(
      appBar: AppBar(
        title: const Row(
          children: [
            Icon(Icons.spa_rounded, size: 22),
            SizedBox(width: 8),
            Text(
              'AuraCare',
              style: TextStyle(fontWeight: FontWeight.bold),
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
                          color: Color(0xFF7C3AED),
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
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 260),
        switchInCurve: Curves.easeOutCubic,
        switchOutCurve: Curves.easeInCubic,
        transitionBuilder: (child, animation) {
          final offset = Tween<Offset>(
            begin: const Offset(0, 0.03),
            end: Offset.zero,
          ).animate(animation);
          return FadeTransition(
            opacity: animation,
            child: SlideTransition(position: offset, child: child),
          );
        },
        child: _screens[_index],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        backgroundColor: Colors.white,
        indicatorColor: const Color(0xFFEDE9FE),
        onDestinationSelected: (i) {
          HapticFeedback.lightImpact();
          setState(() => _index = i);
        },
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded, color: Color(0xFF7C3AED)),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.support_agent_outlined),
            selectedIcon:
                Icon(Icons.support_agent_rounded, color: Color(0xFF7C3AED)),
            label: 'Support',
          ),
          NavigationDestination(
            icon: Icon(Icons.groups_outlined),
            selectedIcon: Icon(Icons.groups_rounded, color: Color(0xFF7C3AED)),
            label: 'Community',
          ),
          NavigationDestination(
            icon: Icon(Icons.insights_outlined),
            selectedIcon:
                Icon(Icons.insights_rounded, color: Color(0xFF7C3AED)),
            label: 'Insights',
          ),
          NavigationDestination(
            icon: Icon(Icons.person_outline_rounded),
            selectedIcon: Icon(Icons.person_rounded, color: Color(0xFF7C3AED)),
            label: 'Profile',
          ),
        ],
      ),
    );
  }
}

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  String selectedMood = 'Calm';
  final List<({String label, IconData icon})> moods = const [
    (label: 'Happy', icon: Icons.wb_sunny_rounded),
    (label: 'Calm', icon: Icons.spa_rounded),
    (label: 'Neutral', icon: Icons.sentiment_satisfied_rounded),
    (label: 'Stressed', icon: Icons.bolt_rounded),
    (label: 'Sad', icon: Icons.cloud_outlined),
    (label: 'Overwhelmed', icon: Icons.explore_outlined),
  ];

  void _openBreathingSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFFF8F7FF),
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
        const Text(
          'Hello, Welcome to AuraCare!',
          style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold),
        ),
        const SizedBox(height: 16),
        const Text(
          'How are you feeling today?',
          style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: moods.map((m) {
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
                      behavior: SnackBarBehavior.floating,
                      backgroundColor: const Color(0xFF7C3AED),
                      content: Text('Mood saved: ${m.label}'),
                    ),
                  );
                }
              },
              child: AnimatedContainer(
                duration: const Duration(milliseconds: 220),
                curve: Curves.easeOutCubic,
                padding:
                    const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                decoration: BoxDecoration(
                  color: isSelected
                      ? const Color(0xFF7C3AED)
                      : const Color(0xFFEDE9FE),
                  borderRadius: BorderRadius.circular(20),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      m.icon,
                      size: 16,
                      color:
                          isSelected ? Colors.white : const Color(0xFF7C3AED),
                    ),
                    const SizedBox(width: 6),
                    Text(
                      m.label,
                      style: TextStyle(
                        fontWeight: FontWeight.w600,
                        color: isSelected ? Colors.white : Colors.black87,
                      ),
                    ),
                  ],
                ),
              ),
            );
          }).toList(),
        ),
        const SizedBox(height: 20),
        Card(
          color: Colors.white,
          elevation: 2,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.chat_bubble_outline_rounded,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Venting Box',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Share anonymously, no judgement',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const VentingScreen()));
            },
          ),
        ),
        const SizedBox(height: 12),
        Card(
          color: Colors.white,
          elevation: 2,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.support_agent_rounded,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Book a Counsellor',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Licensed professional, private & safe',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const CounsellorListScreen()));
            },
          ),
        ),
        const SizedBox(height: 12),
        Card(
          color: const Color(0xFFEDE9FE),
          elevation: 0,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.air_rounded,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('2-Minute Calm Reset',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Guided 4-4-6 breathing exercise',
                style: TextStyle(fontSize: 14, color: Colors.black54)),
            trailing: const Icon(Icons.play_circle_fill_rounded,
                color: Color(0xFF7C3AED), size: 28),
            onTap: _openBreathingSheet,
          ),
        ),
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
              color: const Color(0xFFDDD6FE),
              borderRadius: BorderRadius.circular(4),
            ),
          ),
          const SizedBox(height: 16),
          const Text(
            'Calm Breathing',
            style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 6),
          const Text(
            'Follow the circle — breathe in slowly, then let go.',
            style: TextStyle(color: Colors.grey),
          ),
          const SizedBox(height: 28),
          ScaleTransition(
            scale: _scale,
            child: Container(
              width: 140,
              height: 140,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: const Color(0xFF7C3AED),
                boxShadow: [
                  BoxShadow(
                    color: const Color(0xFF7C3AED).withValues(alpha: 0.28),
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
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
              ),
              child: const Text(
                'Done',
                style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
