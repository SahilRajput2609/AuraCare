import 'package:flutter/material.dart';
import 'screens/support_screen.dart';
import 'screens/community_screen.dart';
import 'screens/insights_screen.dart';
import 'screens/profile_screen.dart';
import 'services/supabase_service.dart';
import 'services/firebase_service.dart';
import 'screens/login_screen.dart';
import 'screens/venting_screen.dart';
import 'smooth_route.dart';
import 'screens/counsellor_list_screen.dart';
import 'package:firebase_core/firebase_core.dart';
import 'services/firebase_service.dart';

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
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'AuraCare',
      theme: ThemeData(
        primaryColor: const Color(0xFF7C3AED),
        scaffoldBackgroundColor: const Color(0xFFF8F7FF),
        fontFamily: 'Inter',
      ),
      home: const LoginScreen(),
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
  final _screens = const [
    HomeScreen(),
    SupportScreen(),
    CommunityScreen(),
    InsightsScreen(),
    ProfileScreen(),
  ];
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('AuraCare'),
          backgroundColor: const Color(0xFF7C3AED),
          foregroundColor: Colors.white),
      body: AnimatedSwitcher(
        duration: const Duration(milliseconds: 250),
        transitionBuilder: (child, animation) =>
            FadeTransition(opacity: animation, child: child),
        child: _screens[_index],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _index,
        onTap: (i) => setState(() => _index = i),
        type: BottomNavigationBarType.fixed,
        selectedItemColor: const Color(0xFF7C3AED),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.support), label: 'Support'),
          BottomNavigationBarItem(icon: Icon(Icons.group), label: 'Community'),
          BottomNavigationBarItem(
              icon: Icon(Icons.insights), label: 'Insights'),
          BottomNavigationBarItem(icon: Icon(Icons.person), label: 'Profile'),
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
  final moods = ['Happy', 'Calm', 'Neutral', 'Stressed', 'Sad', 'Overwhelmed'];
  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Hello, Welcome to AuraCare!',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
        const SizedBox(height: 16),
        const Text('How are you feeling today?',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: moods
              .map((m) => GestureDetector(
                    onTap: () async {
                      setState(() => selectedMood = m);
                      await SupabaseService.saveMood(m);
                      await FirebaseService.saveMood(m);
                      if (mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          SnackBar(content: Text('Mood saved: $m')),
                        );
                      }
                    },
                    child: Container(
                      padding: const EdgeInsets.symmetric(
                          horizontal: 16, vertical: 10),
                      decoration: BoxDecoration(
                        color: selectedMood == m
                            ? const Color(0xFF7C3AED)
                            : const Color(0xFFEDE9FE),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(m,
                          style: TextStyle(
                              color: selectedMood == m
                                  ? Colors.white
                                  : Colors.black)),
                    ),
                  ))
              .toList(),
        ),
        const SizedBox(height: 20),
        Card(
          color: Colors.white,
          elevation: 2,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.chat_bubble_outline,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Venting Box',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Share anonymously, no judgement',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios, size: 16),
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
            leading: const Icon(Icons.support_agent,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Book a Counsellor',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Licensed professional, private & safe',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios, size: 16),
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const CounsellorListScreen()));
            },
          ),
        ),
      ],
    );
  }
}
