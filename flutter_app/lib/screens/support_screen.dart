import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';
import '../smooth_route.dart';
import 'counsellor_list_screen.dart';
import 'venting_screen.dart';

class SupportScreen extends StatelessWidget {
  const SupportScreen({super.key});

  Future<void> _dial(String number) async {
    final uri = Uri(scheme: 'tel', path: number);
    if (await canLaunchUrl(uri)) {
      await launchUrl(uri);
    }
  }

  void _showEmergencySheet(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (_) => Padding(
        padding: const EdgeInsets.fromLTRB(20, 20, 20, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('24/7 Crisis Support',
                style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
            const SizedBox(height: 6),
            const Text(
              'Free, confidential help is available right now.',
              style: TextStyle(color: Colors.grey),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: ElevatedButton.icon(
                onPressed: () => _dial('14416'),
                icon: const Icon(Icons.call_rounded, color: Colors.white),
                label: const Text('Call Tele-MANAS (14416)',
                    style: TextStyle(color: Colors.white)),
                style: ElevatedButton.styleFrom(
                  backgroundColor: const Color(0xFF7C3AED),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24)),
                ),
              ),
            ),
            const SizedBox(height: 10),
            SizedBox(
              width: double.infinity,
              height: 48,
              child: OutlinedButton.icon(
                onPressed: () => _dial('18005990019'),
                icon:
                    const Icon(Icons.call_rounded, color: Color(0xFF7C3AED)),
                label: const Text('Call KIRAN (1800-599-0019)',
                    style: TextStyle(color: Colors.black87)),
                style: OutlinedButton.styleFrom(
                  side: const BorderSide(color: Color(0xFF7C3AED)),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(24)),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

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
            borderRadius: BorderRadius.circular(12),
          ),
          child: const Text(
            'Peer support is not therapy. For professional help, book a counsellor below.',
            style: TextStyle(fontSize: 14),
          ),
        ),
        const SizedBox(height: 16),
        _card(
          'Venting Box',
          'Share anonymously, no judgement',
          Icons.chat_bubble_outline_rounded,
          () => Navigator.push(
              context, SmoothPageRoute(page: const VentingScreen())),
        ),
        _card(
          'Peer Support',
          'Talk with students like you',
          Icons.group_outlined,
          () => Navigator.push(
              context, SmoothPageRoute(page: const PeerSupportScreen())),
        ),
        _card(
          'Book a Counsellor',
          'Licensed professional, private & safe',
          Icons.support_agent_rounded,
          () => Navigator.push(
              context, SmoothPageRoute(page: const CounsellorListScreen())),
        ),
        _card(
          'Emergency Help',
          'Tele-MANAS 14416  •  KIRAN 1800-599-0019',
          Icons.emergency_outlined,
          () => _showEmergencySheet(context),
        ),
      ],
    );
  }

  Widget _card(
      String title, String subtitle, IconData icon, VoidCallback onTap) {
    return Card(
      color: Colors.white,
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 12),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: ListTile(
        leading: Icon(icon, color: const Color(0xFF7C3AED), size: 28),
        title: Text(title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle,
            style: const TextStyle(fontSize: 14, color: Colors.grey)),
        trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
        onTap: onTap,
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
      appBar: AppBar(
        title: const Text('Peer Support'),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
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
                      color: m.isMe ? const Color(0xFF7C3AED) : Colors.white,
                      borderRadius: BorderRadius.circular(16),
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
                                ? const Color(0xFFEDE9FE)
                                : const Color(0xFF7C3AED),
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          m.text,
                          style: TextStyle(
                            color: m.isMe ? Colors.white : Colors.black87,
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 20),
            child: Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: msgCtrl,
                    decoration: const InputDecoration(
                      hintText: 'Send an encouraging message...',
                      filled: true,
                      fillColor: Colors.white,
                      border: OutlineInputBorder(
                        borderRadius: BorderRadius.all(Radius.circular(24)),
                      ),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                CircleAvatar(
                  radius: 24,
                  backgroundColor: const Color(0xFF7C3AED),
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
