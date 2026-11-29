import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../services/admin_sync_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
import 'counsellor_list_screen.dart';
import 'venting_screen.dart';

class SupportScreen extends StatelessWidget {
  final bool ventingEnabled;
  final bool peerSupportEnabled;
  final bool counsellorsEnabled;
  final List<AdminHelpline> helplines;

  const SupportScreen({
    super.key,
    this.ventingEnabled = true,
    this.peerSupportEnabled = true,
    this.counsellorsEnabled = true,
    this.helplines = const [
      AdminHelpline(
        id: 'tele-manas',
        name: 'Tele-MANAS Helpline',
        number: '14416',
        subtitle: '24/7 Free & Confidential',
      ),
      AdminHelpline(
        id: 'kiran',
        name: 'KIRAN Mental Health Helpline',
        number: '1800-599-0019',
        subtitle: 'Toll-Free',
      ),
    ],
  });

  Future<void> _dial(String number) async {
    final cleaned = number.replaceAll(RegExp(r'[^0-9+]'), '');
    final uri = Uri(scheme: 'tel', path: cleaned);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  void _showEmergencySheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AuraColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
      ),
      builder: (_) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('24/7 Crisis Support',
                style: TextStyle(
                    fontSize: 20,
                    fontWeight: FontWeight.w700,
                    color: AuraColors.ink)),
            const SizedBox(height: 6),
            const Text(
              'Free, confidential help is available right now.',
              style: TextStyle(color: AuraColors.muted),
            ),
            const SizedBox(height: 16),
            ...helplines.asMap().entries.map((entry) {
              final idx = entry.key;
              final h = entry.value;
              return Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: idx == 0
                      ? ElevatedButton.icon(
                          onPressed: () => _dial(h.number),
                          icon: const Icon(Icons.call_rounded,
                              color: Colors.white),
                          label: Text('${h.name} (${h.number})',
                              style: const TextStyle(color: Colors.white)),
                        )
                      : OutlinedButton.icon(
                          onPressed: () => _dial(h.number),
                          icon: const Icon(Icons.call_rounded,
                              color: AuraColors.primary),
                          label: Text('${h.name} (${h.number})',
                              style: const TextStyle(color: AuraColors.ink)),
                        ),
                ),
              );
            }),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final helplineSummary = helplines.isEmpty
        ? 'Tele-MANAS 14416 · KIRAN 1800-599-0019'
        : helplines.map((h) => '${h.name} ${h.number}').join(' · ');

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        const Text('Support',
            style: TextStyle(
                fontSize: 24,
                fontWeight: FontWeight.w700,
                color: AuraColors.ink)),
        const SizedBox(height: 10),
        Container(
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AuraColors.lavenderSoft,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: AuraColors.lavenderBorder),
          ),
          child: const Text(
            'Peer support is not therapy. For professional help, book a counsellor below.',
            style: TextStyle(fontSize: 13, color: AuraColors.ink, height: 1.4),
          ),
        ),
        const SizedBox(height: 16),
        if (ventingEnabled)
          _card(
            'Venting Box',
            'Share anonymously, no judgement',
            Icons.chat_bubble_outline_rounded,
            () => Navigator.push(
                context, SmoothPageRoute(page: const VentingScreen())),
          ),
        if (peerSupportEnabled)
          _card(
            'Peer Support',
            'Talk with students like you',
            Icons.group_outlined,
            () => Navigator.push(
                context, SmoothPageRoute(page: const PeerSupportScreen())),
          ),
        if (counsellorsEnabled)
          _card(
            'Book a Counsellor',
            'Licensed professional, private & safe',
            Icons.support_agent_rounded,
            () => Navigator.push(
                context, SmoothPageRoute(page: const CounsellorListScreen())),
          ),
        _card(
          'Emergency Help',
          helplineSummary,
          Icons.emergency_outlined,
          () => _showEmergencySheet(context),
        ),
      ],
    );
  }

  Widget _card(
      String title, String subtitle, IconData icon, VoidCallback onTap) {
    return AuraCard(
      margin: const EdgeInsets.only(bottom: 12),
      onTap: onTap,
      child: Row(
        children: [
          Container(
            width: 48,
            height: 48,
            decoration: BoxDecoration(
              color: AuraColors.lavenderSoft,
              borderRadius: BorderRadius.circular(16),
            ),
            child: Icon(icon, color: AuraColors.primary, size: 24),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AuraColors.ink)),
                const SizedBox(height: 2),
                Text(subtitle,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style:
                        const TextStyle(fontSize: 13, color: AuraColors.muted)),
              ],
            ),
          ),
          const Icon(Icons.chevron_right_rounded, color: AuraColors.mutedLight),
        ],
      ),
    );
  }
}

class PeerSupportScreen extends StatefulWidget {
  const PeerSupportScreen({super.key});

  @override
  State<PeerSupportScreen> createState() => _PeerSupportScreenState();
}

class _PeerSupportScreenState extends State<PeerSupportScreen> {
  final msgCtrl = TextEditingController();
  final List<({String sender, String text, bool isMe})> messages = [
    (
      sender: 'Anonymous Sparrow',
      text: 'Reminder to unclench your jaw and take a slow breath.',
      isMe: false,
    ),
    (
      sender: 'Anonymous River',
      text: 'Studying slowly with warm tea tonight. We have got this!',
      isMe: false,
    ),
  ];

  @override
  void dispose() {
    msgCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Peer Support')),
      backgroundColor: AuraColors.canvas,
      body: Column(
        children: [
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: messages.length,
              itemBuilder: (_, i) {
                final m = messages[i];
                return Align(
                  alignment:
                      m.isMe ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 10),
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: m.isMe ? AuraColors.primary : AuraColors.surface,
                      borderRadius: BorderRadius.circular(18),
                      border: m.isMe
                          ? null
                          : Border.all(color: AuraColors.lavenderSoft),
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          m.sender,
                          style: TextStyle(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            color: m.isMe
                                ? AuraColors.lavenderSoft
                                : AuraColors.primary,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          m.text,
                          style: TextStyle(
                            color: m.isMe ? Colors.white : AuraColors.ink,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          Container(
            color: AuraColors.surface,
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 20),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: msgCtrl,
                    decoration: InputDecoration(
                      hintText: 'Send an encouraging message...',
                      filled: true,
                      fillColor: AuraColors.canvas,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.circular(24),
                        borderSide:
                            const BorderSide(color: AuraColors.lavenderBorder),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                CircleAvatar(
                  radius: 24,
                  backgroundColor: AuraColors.primary,
                  child: IconButton(
                    icon: const Icon(Icons.send_rounded, color: Colors.white),
                    onPressed: () {
                      if (msgCtrl.text.trim().isEmpty) return;
                      setState(() {
                        messages.add((
                          sender: 'You (Anonymous)',
                          text: msgCtrl.text.trim(),
                          isMe: true,
                        ));
                      });
                      msgCtrl.clear();
                    },
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
