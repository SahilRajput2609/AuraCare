import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import 'video_call_screen.dart';

class BookingScreen extends StatefulWidget {
  final String counsellorName;
  final String specialty;

  const BookingScreen({
    super.key,
    this.counsellorName = 'Dr. Ananya Sharma',
    this.specialty = 'Stress & Anxiety',
  });

  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  String selectedDay = 'Today';
  String selectedSlot = '10:00 AM';
  String selectedFormat = 'Video Call';
  bool isSaving = false;

  final days = ['Today', 'Tomorrow', 'Wed', 'Thu', 'Fri'];
  final slots = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '02:00 PM',
    '04:00 PM',
    '06:00 PM',
  ];
  final formats = ['Video Call', 'Audio Only', 'Private Chat'];

  Future<void> _confirm() async {
    setState(() => isSaving = true);
    HapticFeedback.mediumImpact();

    await SupabaseService.saveBooking(
      counsellorName: widget.counsellorName,
      specialty: widget.specialty,
      dateLabel: selectedDay,
      slot: selectedSlot,
      format: selectedFormat,
    );
    await FirebaseService.saveBooking(
      counsellorName: widget.counsellorName,
      specialty: widget.specialty,
      dateLabel: selectedDay,
      slot: selectedSlot,
      format: selectedFormat,
    );

    if (!mounted) return;
    setState(() => isSaving = false);

    await showDialog(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.event_available_rounded, color: Color(0xFF7C3AED)),
            SizedBox(width: 8),
            Text('Booking Confirmed'),
          ],
        ),
        content: Text(
          '${widget.counsellorName}\n$selectedDay at $selectedSlot ($selectedFormat)',
        ),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.push(
                context,
                SmoothPageRoute(
                  page: VideoCallScreen(
                    counsellorName: widget.counsellorName,
                    specialty: widget.specialty,
                  ),
                ),
              );
            },
            child: const Text('Join Video Call',
                style: TextStyle(
                    color: Color(0xFF7C3AED), fontWeight: FontWeight.w700)),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pop(context);
            },
            child: const Text('Done',
                style: TextStyle(color: Color(0xFF7C3AED))),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Book a Session'),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            color: Colors.white,
            elevation: 2,
            shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16)),
            child: ListTile(
              leading: const Icon(Icons.person_outline_rounded,
                  color: Color(0xFF7C3AED), size: 28),
              title: Text(widget.counsellorName,
                  style: const TextStyle(
                      fontSize: 16, fontWeight: FontWeight.w600)),
              subtitle: Text('${widget.specialty} • 45 min session',
                  style: const TextStyle(fontSize: 14, color: Colors.grey)),
            ),
          ),
          const SizedBox(height: 16),
          const Text('Choose a day',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: days.map((day) {
              final active = selectedDay == day;
              return GestureDetector(
                onTap: () => setState(() => selectedDay = day),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 180),
                  padding: const EdgeInsets.symmetric(
                      horizontal: 16, vertical: 10),
                  decoration: BoxDecoration(
                    color: active
                        ? const Color(0xFF7C3AED)
                        : const Color(0xFFEDE9FE),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(day,
                      style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : Colors.black87)),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),
          const Text('Pick a time slot',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: slots.map((slot) {
              final active = selectedSlot == slot;
              return GestureDetector(
                onTap: () => setState(() => selectedSlot = slot),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 180),
                  padding: const EdgeInsets.symmetric(
                      horizontal: 16, vertical: 10),
                  decoration: BoxDecoration(
                    color: active
                        ? const Color(0xFF7C3AED)
                        : const Color(0xFFEDE9FE),
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(slot,
                      style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : Colors.black87)),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),
          const Text('Session format',
              style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: formats.map((f) {
              final active = selectedFormat == f;
              return ChoiceChip(
                label: Text(f),
                selected: active,
                selectedColor: const Color(0xFF7C3AED),
                backgroundColor: const Color(0xFFEDE9FE),
                labelStyle: TextStyle(
                    color: active ? Colors.white : Colors.black87,
                    fontWeight: FontWeight.w600),
                onSelected: (_) => setState(() => selectedFormat = f),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),
          const Text('Session fee: Free with Campus Wellness Pro',
              style: TextStyle(fontSize: 14, color: Colors.grey)),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: isSaving ? null : _confirm,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(24),
                ),
              ),
              child: isSaving
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                          strokeWidth: 2, color: Colors.white),
                    )
                  : const Text('Confirm Booking',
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
