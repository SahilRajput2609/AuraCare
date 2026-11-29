import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../theme/aura_theme.dart';

class VideoCallScreen extends StatefulWidget {
  final String counsellorName;
  final String specialty;

  const VideoCallScreen({
    super.key,
    required this.counsellorName,
    required this.specialty,
  });

  @override
  State<VideoCallScreen> createState() => _VideoCallScreenState();
}

class _VideoCallScreenState extends State<VideoCallScreen>
    with SingleTickerProviderStateMixin {
  bool _micOn = true;
  bool _camOn = true;
  bool _speakerOn = true;
  bool _showGroundingCue = false;
  int _seconds = 0;
  Timer? _timer;
  late final AnimationController _pulseCtrl;
  final TextEditingController _chatCtrl = TextEditingController();
  final List<({bool isMe, String text})> _messages = [
    (
      isMe: false,
      text:
          'Hi! Welcome to our private session. Take a comfortable breath whenever you are ready.',
    ),
  ];

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() => _seconds++);
    });
    _pulseCtrl = AnimationController(
      vsync: this,
      duration: const Duration(seconds: 3),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _pulseCtrl.dispose();
    _chatCtrl.dispose();
    super.dispose();
  }

  String get _timerLabel {
    final m = (_seconds ~/ 60).toString().padLeft(2, '0');
    final s = (_seconds % 60).toString().padLeft(2, '0');
    return '$m:$s';
  }

  String get _initials {
    final parts = widget.counsellorName
        .split(' ')
        .where((p) => p.isNotEmpty && !p.endsWith('.'))
        .take(2)
        .map((p) => p[0].toUpperCase())
        .join();
    return parts.isEmpty ? 'AC' : parts;
  }

  void _openChatDrawer() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AuraColors.canvas,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) {
          return Padding(
            padding: EdgeInsets.only(
              bottom: MediaQuery.of(ctx).viewInsets.bottom,
            ),
            child: SizedBox(
              height: MediaQuery.of(ctx).size.height * 0.56,
              child: Column(
                children: [
                  Container(
                    padding: const EdgeInsets.symmetric(
                        horizontal: 20, vertical: 14),
                    decoration: const BoxDecoration(
                      color: AuraColors.primary,
                      borderRadius:
                          BorderRadius.vertical(top: Radius.circular(24)),
                    ),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const Text(
                              'Session Chat',
                              style: TextStyle(
                                color: Colors.white,
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            Text(
                              'Private with ${widget.counsellorName}',
                              style: const TextStyle(
                                  color: AuraColors.lavenderSoft, fontSize: 12),
                            ),
                          ],
                        ),
                        IconButton(
                          icon: const Icon(Icons.close, color: Colors.white),
                          onPressed: () => Navigator.pop(ctx),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: ListView.builder(
                      padding: const EdgeInsets.all(16),
                      itemCount: _messages.length,
                      itemBuilder: (_, i) {
                        final m = _messages[i];
                        return Align(
                          alignment: m.isMe
                              ? Alignment.centerRight
                              : Alignment.centerLeft,
                          child: Container(
                            margin: const EdgeInsets.only(bottom: 10),
                            padding: const EdgeInsets.symmetric(
                                horizontal: 14, vertical: 10),
                            constraints: const BoxConstraints(maxWidth: 260),
                            decoration: BoxDecoration(
                              color: m.isMe
                                  ? AuraColors.primary
                                  : AuraColors.surface,
                              borderRadius: BorderRadius.circular(16),
                              border: m.isMe
                                  ? null
                                  : Border.all(color: AuraColors.lavenderSoft),
                            ),
                            child: Text(
                              m.text,
                              style: TextStyle(
                                color: m.isMe ? Colors.white : AuraColors.ink,
                                fontSize: 14,
                              ),
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.fromLTRB(12, 8, 12, 16),
                    color: AuraColors.surface,
                    child: Row(
                      children: [
                        Expanded(
                          child: TextField(
                            controller: _chatCtrl,
                            decoration: InputDecoration(
                              hintText: 'Type silently if you prefer...',
                              filled: true,
                              fillColor: AuraColors.canvas,
                              contentPadding: const EdgeInsets.symmetric(
                                  horizontal: 16, vertical: 10),
                              border: OutlineInputBorder(
                                borderRadius: BorderRadius.circular(24),
                                borderSide: const BorderSide(
                                    color: AuraColors.lavenderBorder),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        CircleAvatar(
                          backgroundColor: AuraColors.primary,
                          child: IconButton(
                            icon: const Icon(Icons.send_rounded,
                                color: Colors.white, size: 18),
                            onPressed: () {
                              final txt = _chatCtrl.text.trim();
                              if (txt.isEmpty) return;
                              setSheetState(() {
                                _messages.add((isMe: true, text: txt));
                              });
                              _chatCtrl.clear();
                            },
                          ),
                        ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AuraColors.ink,
      body: SafeArea(
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              child: Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            const Icon(Icons.verified_user_rounded,
                                size: 14, color: AuraColors.lavenderAccent),
                            const SizedBox(width: 6),
                            Text(
                              'Private Session · $_timerLabel',
                              style: const TextStyle(
                                color: AuraColors.lavenderBorder,
                                fontSize: 12,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 2),
                        Text(
                          widget.counsellorName,
                          style: const TextStyle(
                            color: Colors.white,
                            fontSize: 18,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        Text(
                          widget.specialty,
                          style: const TextStyle(
                              color: AuraColors.lavenderAccent, fontSize: 12),
                        ),
                      ],
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () =>
                        setState(() => _showGroundingCue = !_showGroundingCue),
                    style: TextButton.styleFrom(
                      backgroundColor: Colors.white.withValues(alpha: 0.12),
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(20),
                      ),
                    ),
                    icon: const Icon(Icons.air_rounded, size: 16),
                    label: const Text('Grounding'),
                  ),
                ],
              ),
            ),
            Expanded(
              child: Stack(
                children: [
                  Center(
                    child: Container(
                      margin: const EdgeInsets.all(16),
                      width: double.infinity,
                      decoration: BoxDecoration(
                        gradient: const LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [AuraColors.inkMid, AuraColors.ink],
                        ),
                        borderRadius: BorderRadius.circular(28),
                        border: Border.all(
                            color: Colors.white.withValues(alpha: 0.1)),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          ScaleTransition(
                            scale: Tween<double>(begin: 0.96, end: 1.05)
                                .animate(_pulseCtrl),
                            child: Container(
                              width: 112,
                              height: 112,
                              decoration: BoxDecoration(
                                color: AuraColors.primary,
                                shape: BoxShape.circle,
                                boxShadow: [
                                  BoxShadow(
                                    color: AuraColors.primary
                                        .withValues(alpha: 0.4),
                                    blurRadius: 24,
                                    spreadRadius: 8,
                                  ),
                                ],
                              ),
                              child: Center(
                                child: Text(
                                  _initials,
                                  style: const TextStyle(
                                    color: Colors.white,
                                    fontSize: 32,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ),
                            ),
                          ),
                          const SizedBox(height: 18),
                          Text(
                            widget.counsellorName,
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 20,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            _speakerOn
                                ? 'Connected · Audio active'
                                : 'Speaker muted',
                            style: const TextStyle(
                                color: AuraColors.lavenderBorder, fontSize: 13),
                          ),
                          if (_showGroundingCue) ...[
                            const SizedBox(height: 20),
                            Container(
                              margin:
                                  const EdgeInsets.symmetric(horizontal: 24),
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: Colors.black.withValues(alpha: 0.35),
                                borderRadius: BorderRadius.circular(18),
                                border: Border.all(
                                    color: Colors.white.withValues(alpha: 0.14)),
                              ),
                              child: const Text(
                                'Drop your shoulders, unclench your jaw, and take one 4-second breath before replying.',
                                textAlign: TextAlign.center,
                                style: TextStyle(
                                    color: Colors.white, fontSize: 12),
                              ),
                            ),
                          ],
                        ],
                      ),
                    ),
                  ),
                  Positioned(
                    right: 28,
                    bottom: 28,
                    child: Container(
                      width: 102,
                      height: 140,
                      decoration: BoxDecoration(
                        color: const Color(0xFF0F0D2E),
                        borderRadius: BorderRadius.circular(18),
                        border:
                            Border.all(color: AuraColors.primary, width: 2),
                      ),
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          Icon(
                            _camOn
                                ? Icons.person_rounded
                                : Icons.videocam_off_rounded,
                            color: AuraColors.lavenderBorder,
                            size: 28,
                          ),
                          const SizedBox(height: 6),
                          Text(
                            _camOn ? 'You' : 'Camera Off',
                            style: const TextStyle(
                                color: AuraColors.lavenderBorder, fontSize: 11),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 18),
              color: Colors.black.withValues(alpha: 0.25),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _controlBtn(
                    icon: _micOn ? Icons.mic_rounded : Icons.mic_off_rounded,
                    active: _micOn,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      setState(() => _micOn = !_micOn);
                    },
                  ),
                  _controlBtn(
                    icon: _camOn
                        ? Icons.videocam_rounded
                        : Icons.videocam_off_rounded,
                    active: _camOn,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      setState(() => _camOn = !_camOn);
                    },
                  ),
                  _controlBtn(
                    icon: _speakerOn
                        ? Icons.volume_up_rounded
                        : Icons.volume_off_rounded,
                    active: _speakerOn,
                    onTap: () {
                      HapticFeedback.selectionClick();
                      setState(() => _speakerOn = !_speakerOn);
                    },
                  ),
                  _controlBtn(
                    icon: Icons.chat_bubble_rounded,
                    active: true,
                    onTap: _openChatDrawer,
                  ),
                  GestureDetector(
                    onTap: () {
                      HapticFeedback.mediumImpact();
                      Navigator.pop(context);
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(
                          backgroundColor: AuraColors.primary,
                          content: Text('Session ended · $_timerLabel'),
                        ),
                      );
                    },
                    child: Container(
                      width: 60,
                      height: 50,
                      decoration: BoxDecoration(
                        color: AuraColors.danger,
                        borderRadius: BorderRadius.circular(25),
                      ),
                      child: const Icon(Icons.call_end_rounded,
                          color: Colors.white),
                    ),
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _controlBtn({
    required IconData icon,
    required bool active,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 50,
        height: 50,
        decoration: BoxDecoration(
          color: active ? Colors.white.withValues(alpha: 0.16) : Colors.white,
          shape: BoxShape.circle,
        ),
        child: Icon(
          icon,
          color: active ? Colors.white : AuraColors.ink,
        ),
      ),
    );
  }
}
