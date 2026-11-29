import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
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
        title: const Row(
          children: [
            Icon(Icons.event_available_rounded, color: AuraColors.primary),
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
                    color: AuraColors.primary, fontWeight: FontWeight.w700)),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              Navigator.pop(context);
            },
            child: const Text('Done',
                style: TextStyle(color: AuraColors.primary)),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Book a Session')),
      backgroundColor: AuraColors.canvas,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          AuraCard(
            child: Row(
              children: [
                Container(
                  width: 48,
                  height: 48,
                  decoration: BoxDecoration(
                    color: AuraColors.lavenderSoft,
                    borderRadius: BorderRadius.circular(16),
                  ),
                  child: const Icon(Icons.person_outline_rounded,
                      color: AuraColors.primary, size: 26),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(widget.counsellorName,
                          style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      const SizedBox(height: 2),
                      Text('${widget.specialty} • 45 min session',
                          style: const TextStyle(
                              fontSize: 13, color: AuraColors.muted)),
                    ],
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          const Text('Choose a day',
              style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AuraColors.ink)),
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
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  decoration: BoxDecoration(
                    color:
                        active ? AuraColors.primary : AuraColors.lavenderSoft,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(day,
                      style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : AuraColors.ink)),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),
          const Text('Pick a time slot',
              style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AuraColors.ink)),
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
                  padding:
                      const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                  decoration: BoxDecoration(
                    color:
                        active ? AuraColors.primary : AuraColors.lavenderSoft,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Text(slot,
                      style: TextStyle(
                          fontWeight: FontWeight.w600,
                          color: active ? Colors.white : AuraColors.ink)),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 18),
          const Text('Session format',
              style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AuraColors.ink)),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: formats.map((f) {
              final active = selectedFormat == f;
              return ChoiceChip(
                label: Text(f),
                selected: active,
                selectedColor: AuraColors.primary,
                backgroundColor: AuraColors.lavenderSoft,
                labelStyle: TextStyle(
                    color: active ? Colors.white : AuraColors.ink,
                    fontWeight: FontWeight.w600),
                onSelected: (_) => setState(() => selectedFormat = f),
              );
            }).toList(),
          ),
          const SizedBox(height: 20),
          const Text('Session fee: Free with Campus Wellness Pro',
              style: TextStyle(fontSize: 13, color: AuraColors.muted)),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 48,
            child: ElevatedButton(
              onPressed: isSaving ? null : _confirm,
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
