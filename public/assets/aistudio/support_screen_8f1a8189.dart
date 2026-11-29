import 'package:flutter/material.dart';
import 'venting_screen.dart';
import 'counsellor_list_screen.dart';
import '../smooth_route.dart';

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Support',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.all(12),
          decoration: BoxDecoration(
              color: const Color(0xFFEDE9FE),
              borderRadius: BorderRadius.circular(12)),
          child: const Text(
              'Peer support is not therapy. For professional help, book a counsellor below.',
              style: TextStyle(fontSize: 14)),
        ),
        const SizedBox(height: 16),
        _card('Venting Box', 'Share anonymously, no judgement',
            Icons.chat_bubble_outline, () {
          Navigator.push(context, SmoothPageRoute(page: const VentingScreen()));
        }),
        _card('Peer Support', 'Talk with students like you',
            Icons.group_outlined, () {}),
        _card('Book a Counsellor', 'Licensed professional, private & safe',
            Icons.support_agent, () {
          Navigator.push(
              context, SmoothPageRoute(page: const CounsellorListScreen()));
        }),
        _card('Emergency Help', 'Tele-MANAS 14416  •  KIRAN 1800-599-0019',
            Icons.emergency_outlined, () {}),
      ],
    );
  }

  Widget _card(
      String title, String subtitle, IconData icon, VoidCallback onTap) {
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
        onTap: onTap,
      ),
    );
  }
}
