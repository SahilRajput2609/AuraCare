import 'package:flutter/material.dart';
import '../smooth_route.dart';
import 'booking_screen.dart';

class CounsellorInfo {
  final String name;
  final String specialty;
  final String rating;
  final String sessions;

  const CounsellorInfo({
    required this.name,
    required this.specialty,
    required this.rating,
    required this.sessions,
  });
}

class CounsellorListScreen extends StatelessWidget {
  const CounsellorListScreen({super.key});

  static const counsellors = [
    CounsellorInfo(
      name: 'Dr. Ananya Sharma',
      specialty: 'Stress & Anxiety',
      rating: '4.9 ★',
      sessions: '120 sessions',
    ),
    CounsellorInfo(
      name: 'Mr. Rohit Verma',
      specialty: 'Exam Stress',
      rating: '4.8 ★',
      sessions: '95 sessions',
    ),
    CounsellorInfo(
      name: 'Ms. Priya Nair',
      specialty: 'Relationships & Confidence',
      rating: '4.9 ★',
      sessions: '80 sessions',
    ),
    CounsellorInfo(
      name: 'Dr. Kabir Singh',
      specialty: 'Sleep & Overthinking',
      rating: '4.7 ★',
      sessions: '150 sessions',
    ),
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Counsellors'),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text('Licensed professionals • Private & safe',
              style: TextStyle(fontSize: 14, color: Colors.grey)),
          const SizedBox(height: 16),
          ...counsellors.map(
            (c) => Card(
              color: Colors.white,
              elevation: 2,
              margin: const EdgeInsets.only(bottom: 12),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16)),
              child: ListTile(
                leading: const CircleAvatar(
                  backgroundColor: Color(0xFFEDE9FE),
                  child: Icon(Icons.person_outline_rounded,
                      color: Color(0xFF7C3AED)),
                ),
                title: Text(c.name,
                    style: const TextStyle(
                        fontSize: 16, fontWeight: FontWeight.w600)),
                subtitle: Text(
                  '${c.specialty} • ${c.rating} • ${c.sessions}',
                  style: const TextStyle(fontSize: 13, color: Colors.grey),
                ),
                trailing:
                    const Icon(Icons.arrow_forward_ios_rounded, size: 16),
                onTap: () {
                  Navigator.push(
                    context,
                    SmoothPageRoute(
                      page: BookingScreen(
                        counsellorName: c.name,
                        specialty: c.specialty,
                      ),
                    ),
                  );
                },
              ),
            ),
          ),
        ],
      ),
    );
  }
}
