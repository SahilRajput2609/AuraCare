import 'package:flutter/material.dart';

class BookingScreen extends StatefulWidget {
  const BookingScreen({super.key});
  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  String selectedSlot = '10:00 AM';
  final slots = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '02:00 PM',
    '04:00 PM',
    '06:00 PM'
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
          title: const Text('Book a Session'),
          backgroundColor: const Color(0xFF7C3AED),
          foregroundColor: Colors.white),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: Colors.white,
            elevation: 2,
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: const ListTile(
              leading: Icon(Icons.person_outline,
                  color: Color(0xFF7C3AED), size: 28),
              title: Text('Dr. Ananya Sharma',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
              subtitle: Text('Stress & Anxiety • 45 min session',
                  style: TextStyle(fontSize: 14, color: Colors.grey)),
            ),
          ),
          const SizedBox(height: 16),
          const Text('Pick a time slot',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w600)),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: slots
                .map((slot) => GestureDetector(
                      onTap: () => setState(() => selectedSlot = slot),
                      child: Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 16, vertical: 10),
                        decoration: BoxDecoration(
                          color: selectedSlot == slot
                              ? const Color(0xFF7C3AED)
                              : const Color(0xFFEDE9FE),
                          borderRadius: BorderRadius.circular(20),
                        ),
                        child: Text(slot,
                            style: TextStyle(
                                color: selectedSlot == slot
                                    ? Colors.white
                                    : Colors.black)),
                      ),
                    ))
                .toList(),
          ),
          const SizedBox(height: 20),
          const Text('Session fee: Free with Campus Wellness Pro',
              style: TextStyle(fontSize: 14, color: Colors.grey)),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: () {},
              style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF7C3AED),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24))),
              child: const Text('Confirm Booking',
                  style: TextStyle(
                      color: Colors.white,
                      fontSize: 16,
                      fontWeight: FontWeight.w600)),
            ),
          ),
        ],
      ),
    );
  }
}
