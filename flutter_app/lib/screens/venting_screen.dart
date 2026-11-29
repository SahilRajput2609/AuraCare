import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';

class VentingScreen extends StatefulWidget {
  const VentingScreen({super.key});

  @override
  State<VentingScreen> createState() => _VentingScreenState();
}

class _VentingScreenState extends State<VentingScreen> {
  final controller = TextEditingController();
  final topics = [
    'Exam Stress',
    'Overthinking',
    'Sleep',
    'Loneliness',
    'Just Venting',
  ];
  String selectedTopic = 'Just Venting';
  bool shareToCommunity = false;
  bool isSending = false;
  bool showSaved = false;
  List<Map<String, dynamic>> savedVents = [];

  @override
  void initState() {
    super.initState();
    _loadVents();
  }

  @override
  void dispose() {
    controller.dispose();
    super.dispose();
  }

  Future<void> _loadVents() async {
    final sbVents = await SupabaseService.getVents();
    final fbVents = await FirebaseService.getVents();
    if (!mounted) return;
    setState(() {
      savedVents = [...sbVents, ...fbVents];
    });
  }

  Future<void> _submit() async {
    final text = controller.text.trim();
    if (text.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Write something before sharing.')),
      );
      return;
    }

    setState(() => isSending = true);
    HapticFeedback.mediumImpact();

    await SupabaseService.saveVent(
      topic: selectedTopic,
      content: text,
      shareToCommunity: shareToCommunity,
    );
    await FirebaseService.saveVent(
      topic: selectedTopic,
      content: text,
      shareToCommunity: shareToCommunity,
    );

    if (!mounted) return;
    setState(() {
      isSending = false;
      savedVents.insert(0, {
        'topic': selectedTopic,
        'content': text,
        'time': DateTime.now().toIso8601String(),
      });
    });
    controller.clear();

    await showDialog(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Row(
          children: [
            Icon(Icons.check_circle_rounded, color: Color(0xFF7C3AED)),
            SizedBox(width: 8),
            Text('Saved Safely'),
          ],
        ),
        content: Text(
          shareToCommunity
              ? 'Your anonymous note was saved to the database and shared gently with the Community.'
              : 'Your vent was saved privately to the database without your name.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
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
        title: const Text('Venting Box'),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
        actions: [
          TextButton(
            onPressed: () => setState(() => showSaved = !showSaved),
            child: Text(
              showSaved ? 'Write' : 'Saved (${savedVents.length})',
              style: const TextStyle(color: Colors.white),
            ),
          ),
        ],
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: showSaved
          ? ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: savedVents.length,
              itemBuilder: (_, i) {
                final v = savedVents[i];
                return Card(
                  color: Colors.white,
                  margin: const EdgeInsets.only(bottom: 10),
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(16)),
                  child: ListTile(
                    title: Text(
                      (v['topic'] ?? 'Just Venting').toString(),
                      style: const TextStyle(
                        fontWeight: FontWeight.w600,
                        color: Color(0xFF7C3AED),
                      ),
                    ),
                    subtitle: Text((v['content'] ?? '').toString()),
                  ),
                );
              },
            )
          : Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text("Share what's on your mind",
                      style:
                          TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                  const SizedBox(height: 6),
                  const Text('Anonymous • No name • Saved securely',
                      style: TextStyle(fontSize: 14, color: Colors.grey)),
                  const SizedBox(height: 12),
                  SingleChildScrollView(
                    scrollDirection: Axis.horizontal,
                    child: Row(
                      children: topics.map((t) {
                        final active = selectedTopic == t;
                        return Padding(
                          padding: const EdgeInsets.only(right: 8),
                          child: ChoiceChip(
                            label: Text(t),
                            selected: active,
                            selectedColor: const Color(0xFF7C3AED),
                            backgroundColor: const Color(0xFFEDE9FE),
                            labelStyle: TextStyle(
                              color: active ? Colors.white : Colors.black87,
                              fontWeight: FontWeight.w600,
                            ),
                            onSelected: (_) =>
                                setState(() => selectedTopic = t),
                          ),
                        );
                      }).toList(),
                    ),
                  ),
                  const SizedBox(height: 12),
                  Expanded(
                    child: TextField(
                      controller: controller,
                      maxLines: null,
                      expands: true,
                      textAlignVertical: TextAlignVertical.top,
                      decoration: const InputDecoration(
                        hintText: 'Write here... no judgement, just share.',
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.all(Radius.circular(16)),
                        ),
                        filled: true,
                        fillColor: Colors.white,
                      ),
                    ),
                  ),
                  const SizedBox(height: 8),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Also post anonymously to Community',
                        style: TextStyle(
                            fontSize: 14, fontWeight: FontWeight.w600)),
                    activeThumbColor: const Color(0xFF7C3AED),
                    value: shareToCommunity,
                    onChanged: (v) => setState(() => shareToCommunity = v),
                  ),
                  const SizedBox(height: 8),
                  SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: ElevatedButton.icon(
                      onPressed: isSending ? null : _submit,
                      icon: isSending
                          ? const SizedBox(
                              width: 18,
                              height: 18,
                              child: CircularProgressIndicator(
                                  strokeWidth: 2, color: Colors.white),
                            )
                          : const Icon(Icons.send_rounded, color: Colors.white),
                      label: const Text('Share Anonymously',
                          style: TextStyle(
                              color: Colors.white,
                              fontSize: 16,
                              fontWeight: FontWeight.w600)),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF7C3AED),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(24),
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
    );
  }
}
