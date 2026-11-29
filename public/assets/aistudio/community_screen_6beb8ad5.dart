import 'package:flutter/material.dart';

class CommunityScreen extends StatelessWidget {
  const CommunityScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Community',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        const Text('Anonymous • Moderated • Safe space',
            style: TextStyle(fontSize: 14, color: Colors.grey)),
        const SizedBox(height: 16),
        _card('Feeling stressed before exams',
            'Anonymous • 2h ago • 12 replies', Icons.person_outline),
        _card('How do you handle overthinking at night?',
            'Anonymous • 5h ago • 8 replies', Icons.person_outline),
        _card('Small win today — finished my revision',
            'Anonymous • 1d ago • 24 replies', Icons.person_outline),
      ],
    );
  }

  Widget _card(String title, String subtitle, IconData icon) {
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
      ),
    );
  }
}
