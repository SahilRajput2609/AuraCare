import 'package:flutter/material.dart';

class InsightsScreen extends StatelessWidget {
  const InsightsScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Insights',
            style: TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
        const SizedBox(height: 8),
        const Text('Private — only you can see this',
            style: TextStyle(fontSize: 14, color: Colors.grey)),
        const SizedBox(height: 16),
        _card('This week: Mostly Calm', '4 check-ins • 3 calm days',
            Icons.insights_outlined),
        _card('7-day streak', 'You checked in 7 days in a row',
            Icons.local_fire_department_outlined),
        const SizedBox(height: 16),
        const Text('Mood this week',
            style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
              color: Colors.white, borderRadius: BorderRadius.circular(16)),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              _bar('Mon', 40),
              _bar('Tue', 70),
              _bar('Wed', 50),
              _bar('Thu', 90),
              _bar('Fri', 60),
              _bar('Sat', 80),
              _bar('Sun', 65),
            ],
          ),
        ),
        const SizedBox(height: 16),
        _card('My Journal', '3 entries this week', Icons.book_outlined),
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

  Widget _bar(String day, double height) {
    return Column(
      children: [
        Container(
            width: 24,
            height: height,
            decoration: BoxDecoration(
                color: const Color(0xFF7C3AED),
                borderRadius: BorderRadius.circular(8))),
        const SizedBox(height: 8),
        Text(day, style: const TextStyle(fontSize: 12, color: Colors.grey)),
      ],
    );
  }
}
