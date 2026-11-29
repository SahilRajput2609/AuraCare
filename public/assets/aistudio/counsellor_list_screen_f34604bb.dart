import 'package:flutter/material.dart';
import 'booking_screen.dart';
import '../smooth_route.dart';

class CounsellorListScreen extends StatelessWidget {
  const CounsellorListScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Counsellors'),
          backgroundColor: const Color(0xFF7C3AED),
          foregroundColor: Colors.white),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text('Licensed professionals • Private & safe',
              style: TextStyle(fontSize: 14, color: Colors.grey)),
          const SizedBox(height: 16),
          _card('Dr. Ananya Sharma', 'Stress & Anxiety • 4.9 ★ • 120 sessions',
              Icons.person_outline, () {
            Navigator.push(
                context, SmoothPageRoute(page: const BookingScreen()));
          }),
          _card('Mr. Rohit Verma', 'Exam Stress • 4.8 ★ • 95 sessions',
              Icons.person_outline, () {
            Navigator.push(
                context, SmoothPageRoute(page: const BookingScreen()));
          }),
          _card(
              'Ms. Priya Nair',
              'Relationships & Confidence • 4.9 ★ • 80 sessions',
              Icons.person_outline, () {
            Navigator.push(
                context, SmoothPageRoute(page: const BookingScreen()));
          }),
          _card(
              'Dr. Kabir Singh',
              'Sleep & Overthinking • 4.7 ★ • 150 sessions',
              Icons.person_outline, () {
            Navigator.push(
                context, SmoothPageRoute(page: const BookingScreen()));
          }),
        ],
      ),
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
