import 'package:flutter/material.dart';
import 'login_screen.dart';
import '../smooth_route.dart';
import '../services/supabase_service.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Center(
          child: CircleAvatar(
            radius: 40,
            backgroundColor: Color(0xFF7C3AED),
            child: Icon(Icons.person, size: 40, color: Colors.white),
          ),
        ),
        const SizedBox(height: 12),
        const Center(
            child: Text('Student Name',
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold))),
        const Center(
            child: Text('Student • Your School Name',
                style: TextStyle(fontSize: 14, color: Colors.grey))),
        const SizedBox(height: 20),
        _card(
            context,
            'Subscription Plans',
            'Campus Wellness Pro • ₹30,000/year',
            Icons.card_membership_outlined,
            'Subscription Plans',
            'Campus Wellness Pro — ₹30,000/year\n\n• Unlimited counselling sessions\n• Mindfulness webinars\n• School analytics\n• Teacher workshops\n\nStarter Campus and Enterprise plans are also available. Contact your school to upgrade.'),
        _card(
            context,
            'Privacy & Safety',
            'Your data, your control',
            Icons.shield_outlined,
            'Privacy & Safety',
            'Your mood, journal, vents and counselling are private.\n\n• Schools see only anonymised, grouped data\n• Minimum group size is 30 students\n• You can delete your data anytime from Settings\n• Crisis help: Tele-MANAS 14416, KIRAN 1800-599-0019'),
        _card(
            context,
            'Help & Support',
            'FAQs, contact us',
            Icons.help_outline,
            'Help & Support',
            'Need help?\n\n• Email: support@auracare.in\n• FAQs: How to book a counsellor, how to post anonymously, how to change your mood\n• In an emergency, call Tele-MANAS 14416 immediately.'),
        _card(
            context,
            'Settings',
            'Notifications, theme, account',
            Icons.settings_outlined,
            'Settings',
            'Settings\n\n• Notifications: On\n• Theme: Lavender / Light\n• Account: Student\n• Change password and delete account options will be added here.'),
        const SizedBox(height: 16),
        SizedBox(
          width: double.infinity,
          height: 48,
          child: ElevatedButton(
            onPressed: () async {
              await SupabaseService.signOut();
              if (context.mounted) {
                Navigator.pushAndRemoveUntil(
                    context,
                    SmoothPageRoute(page: const LoginScreen()),
                    (route) => false);
              }
            },
            style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red,
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(24))),
            child: const Text('Logout',
                style: TextStyle(
                    color: Colors.white,
                    fontSize: 16,
                    fontWeight: FontWeight.w600)),
          ),
        ),
      ],
    );
  }

  Widget _card(BuildContext context, String title, String subtitle,
      IconData icon, String pageTitle, String pageText) {
    return Card(
      color: Colors.white,
      elevation: 2,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: ListTile(
        leading: Icon(icon, color: const Color(0xFF7C3AED), size: 28),
        title: Text(title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle,
            style: const TextStyle(fontSize: 14, color: Colors.grey)),
        trailing: const Icon(Icons.arrow_forward_ios, size: 16),
        onTap: () {
          Navigator.push(
              context,
              SmoothPageRoute(
                  page: DetailScreen(title: pageTitle, text: pageText)));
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
          foregroundColor: Colors.white),
      backgroundColor: const Color(0xFFF8F7FF),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Text(text, style: const TextStyle(fontSize: 16, height: 1.6)),
      ),
    );
  }
}
