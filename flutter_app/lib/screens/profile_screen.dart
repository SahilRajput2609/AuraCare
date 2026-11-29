import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import 'complete_profile_screen.dart';
import 'login_screen.dart';
import 'subscription_screen.dart';
import 'video_call_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  Map<String, dynamic>? _profile;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final data = await FirebaseService.getStudentProfile() ??
        await SupabaseService.getStudentProfile();
    if (mounted && data != null) {
      setState(() => _profile = data);
    }
  }

  @override
  Widget build(BuildContext context) {
    final fbUser = FirebaseAuth.instance.currentUser;
    final sbUser =
        SupabaseService.isReady ? SupabaseService.client.auth.currentUser : null;
    final displayName =
        (_profile?['name'] as String?) ?? fbUser?.displayName ?? 'Student';
    final school = (_profile?['school'] as String?) ?? 'Campus Wellness Member';
    final grade = _profile?['gradeOrYear'] as String?;
    final age = _profile?['age'];
    final dob = _profile?['dob'] as String?;
    final contact =
        fbUser?.email ?? fbUser?.phoneNumber ?? sbUser?.email ?? 'Student Account';

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Card(
          color: Colors.white,
          elevation: 2,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              children: [
                const CircleAvatar(
                  radius: 36,
                  backgroundColor: Color(0xFF7C3AED),
                  child:
                      Icon(Icons.person_rounded, size: 36, color: Colors.white),
                ),
                const SizedBox(height: 12),
                Text(displayName,
                    style: const TextStyle(
                        fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                Text(
                  grade != null ? '$school • $grade' : school,
                  textAlign: TextAlign.center,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFF7C3AED),
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  [
                    contact,
                    if (age != null) 'Age $age',
                    if (dob != null) 'DOB $dob',
                  ].join(' • '),
                  textAlign: TextAlign.center,
                  style: const TextStyle(fontSize: 12, color: Colors.grey),
                ),
                const SizedBox(height: 14),
                SizedBox(
                  height: 40,
                  child: ElevatedButton.icon(
                    onPressed: () async {
                      final updated = await Navigator.push<Map<String, dynamic>>(
                        context,
                        SmoothPageRoute(
                          page: CompleteProfileScreen(
                            isEditing: true,
                            initialProfile: _profile,
                          ),
                        ),
                      );
                      if (updated != null && mounted) {
                        setState(() => _profile = updated);
                      }
                    },
                    icon: const Icon(Icons.edit_outlined, size: 16),
                    label: const Text('Edit Profile'),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFFEDE9FE),
                      foregroundColor: const Color(0xFF7C3AED),
                      elevation: 0,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(20),
                      ),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        Card(
          color: Colors.white,
          elevation: 2,
          margin: const EdgeInsets.only(bottom: 10),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.card_membership_outlined,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Subscription Plans',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Razorpay · Starter, Pro & Enterprise',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
            onTap: () {
              Navigator.push(
                context,
                SmoothPageRoute(page: const SubscriptionScreen()),
              );
            },
          ),
        ),
        Card(
          color: Colors.white,
          elevation: 2,
          margin: const EdgeInsets.only(bottom: 10),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.videocam_rounded,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('Video Counselling Room',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Test private 1-on-1 video call room',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
            onTap: () {
              Navigator.push(
                context,
                SmoothPageRoute(
                  page: const VideoCallScreen(
                    counsellorName: 'Dr. Ananya Sharma',
                    specialty: 'Stress & Anxiety',
                  ),
                ),
              );
            },
          ),
        ),
        _card(
          context,
          'Privacy & Safety',
          'Your data, your control',
          Icons.shield_outlined,
          'Privacy & Safety',
          'Your mood, journal, vents and counselling are private.\n\n• Schools see only anonymised, grouped data\n• Minimum group size is 30 students\n• Crisis help: Tele-MANAS 14416, KIRAN 1800-599-0019',
        ),
        _card(
          context,
          'Help & Support',
          'FAQs, contact us',
          Icons.help_outline_rounded,
          'Help & Support',
          'Need help?\n\n• Email: support@auracare.in\n• FAQs: How to book a counsellor, how to post anonymously, how to change your mood\n• In an emergency, call Tele-MANAS 14416 immediately.',
        ),
        _card(
          context,
          'Settings',
          'Notifications, theme, account',
          Icons.settings_outlined,
          'Settings',
          'Settings\n\n• Notifications: On\n• Theme: Lavender / Light\n• Account: Student',
        ),
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          height: 48,
          child: ElevatedButton.icon(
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
            icon: const Icon(Icons.logout_rounded, color: Colors.white),
            label: const Text(
              'Logout',
              style: TextStyle(
                color: Colors.white,
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(24),
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _card(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    String pageTitle,
    String pageText,
  ) {
    return Card(
      color: Colors.white,
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 10),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: ListTile(
        leading: Icon(icon, color: const Color(0xFF7C3AED), size: 28),
        title: Text(title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle,
            style: const TextStyle(fontSize: 14, color: Colors.grey)),
        trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
        onTap: () {
          Navigator.push(
            context,
            SmoothPageRoute(
              page: DetailScreen(title: pageTitle, text: pageText),
            ),
          );
        },
      ),
    );
  }
}

class DetailScreen extends StatelessWidget {
  final String title;
  final String text;

  const DetailScreen({super.key, required this.title, required this.text});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(title),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Text(text, style: const TextStyle(fontSize: 16, height: 1.6)),
      ),
    );
  }
}
