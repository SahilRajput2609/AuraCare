import 'package:flutter/material.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';

class InsightsScreen extends StatelessWidget {
  const InsightsScreen({super.key});

  void _showReportPreview(BuildContext context) {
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
            const Text('AuraCare Wellbeing Report',
                style: TextStyle(fontSize: 19, fontWeight: FontWeight.bold)),
            const SizedBox(height: 8),
            const Text(
              'Weekly Mood: Mostly Calm (4 check-ins)\nStreak: 7-day streak\nJournal Entries: 1 reflection saved',
              style: TextStyle(height: 1.6, color: Colors.black87),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 46,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.pop(context);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      behavior: SnackBarBehavior.floating,
                      backgroundColor: Color(0xFF7C3AED),
                      content: Text('Summary report prepared'),
                    ),
                  );
                },
                icon: const Icon(Icons.download_rounded, color: Colors.white),
                label: const Text('Save Summary',
                    style: TextStyle(color: Colors.white)),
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

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Insights',
                    style:
                        TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                SizedBox(height: 4),
                Text('Private — only you can see this',
                    style: TextStyle(fontSize: 13, color: Colors.grey)),
              ],
            ),
            ElevatedButton.icon(
              onPressed: () => _showReportPreview(context),
              icon: const Icon(Icons.download_rounded,
                  size: 18, color: Colors.white),
              label: const Text('Download Report',
                  style: TextStyle(color: Colors.white, fontSize: 12)),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
            ),
          ],
        ),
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
            color: Colors.white,
            borderRadius: BorderRadius.circular(16),
          ),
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
        Card(
          color: Colors.white,
          elevation: 2,
          shape:
              RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          child: ListTile(
            leading: const Icon(Icons.book_outlined,
                color: Color(0xFF7C3AED), size: 28),
            title: const Text('My Journal',
                style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
            subtitle: const Text('Write & view private reflections',
                style: TextStyle(fontSize: 14, color: Colors.grey)),
            trailing: const Icon(Icons.arrow_forward_ios_rounded, size: 16),
            onTap: () {
              Navigator.push(
                  context, SmoothPageRoute(page: const JournalScreen()));
            },
          ),
        ),
      ],
    );
  }

  Widget _card(String title, String subtitle, IconData icon) {
    return Card(
      color: Colors.white,
      elevation: 2,
      margin: const EdgeInsets.only(bottom: 10),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      child: ListTile(
        leading: Icon(icon, color: const Color(0xFF7C3AED), size: 28),
        title: Text(title,
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600)),
        subtitle: Text(subtitle,
            style: const TextStyle(fontSize: 14, color: Colors.grey)),
      ),
    );
  }

  Widget _bar(String day, double height) {
    return Column(
      children: [
        TweenAnimationBuilder<double>(
          tween: Tween(begin: 0, end: height),
          duration: const Duration(milliseconds: 500),
          curve: Curves.easeOutCubic,
          builder: (_, val, __) => Container(
            width: 24,
            height: val,
            decoration: BoxDecoration(
              color: const Color(0xFF7C3AED),
              borderRadius: BorderRadius.circular(8),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text(day, style: const TextStyle(fontSize: 12, color: Colors.grey)),
      ],
    );
  }
}

class JournalScreen extends StatefulWidget {
  const JournalScreen({super.key});

  @override
  State<JournalScreen> createState() => _JournalScreenState();
}

class _JournalScreenState extends State<JournalScreen> {
  final titleCtrl = TextEditingController();
  final bodyCtrl = TextEditingController();
  final List<({String title, String body, String date})> entries = [
    (
      title: 'Afternoon walk without headphones',
      body: 'Walking under the trees for 15 minutes quieted my thoughts.',
      date: 'Yesterday',
    ),
  ];

  @override
  void dispose() {
    titleCtrl.dispose();
    bodyCtrl.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (titleCtrl.text.trim().isEmpty || bodyCtrl.text.trim().isEmpty) return;
    final title = titleCtrl.text.trim();
    final body = bodyCtrl.text.trim();
    setState(() {
      entries.insert(0, (title: title, body: body, date: 'Today'));
    });
    titleCtrl.clear();
    bodyCtrl.clear();
    await SupabaseService.saveJournalEntry(
        title: title, content: body, mood: 'Calm');
    await FirebaseService.saveJournalEntry(
        title: title, content: body, mood: 'Calm');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Journal'),
        backgroundColor: const Color(0xFF7C3AED),
        foregroundColor: Colors.white,
      ),
      backgroundColor: const Color(0xFFF8F7FF),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          TextField(
            controller: titleCtrl,
            decoration: const InputDecoration(
              hintText: 'Entry title...',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.all(Radius.circular(14))),
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: bodyCtrl,
            maxLines: 4,
            decoration: const InputDecoration(
              hintText: 'Write privately...',
              filled: true,
              fillColor: Colors.white,
              border: OutlineInputBorder(
                  borderRadius: BorderRadius.all(Radius.circular(14))),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            height: 46,
            child: ElevatedButton(
              onPressed: _save,
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(24)),
              ),
              child: const Text('Save Entry',
                  style: TextStyle(color: Colors.white)),
            ),
          ),
          const SizedBox(height: 20),
          ...entries.map(
            (e) => Card(
              color: Colors.white,
              margin: const EdgeInsets.only(bottom: 10),
              shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(16)),
              child: ListTile(
                title: Text(e.title,
                    style: const TextStyle(fontWeight: FontWeight.w600)),
                subtitle: Text('${e.date}\n${e.body}'),
                isThreeLine: true,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
