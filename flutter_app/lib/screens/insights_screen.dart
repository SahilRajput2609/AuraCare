import 'package:flutter/material.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';

class InsightsScreen extends StatefulWidget {
  const InsightsScreen({super.key});

  @override
  State<InsightsScreen> createState() => _InsightsScreenState();
}

class _InsightsScreenState extends State<InsightsScreen> {
  int _selectedDayIdx = 6;

  static const _weekData = [
    (day: 'Mon', mood: 'Calm', score: 62.0),
    (day: 'Tue', mood: 'Happy', score: 78.0),
    (day: 'Wed', mood: 'Neutral', score: 56.0),
    (day: 'Thu', mood: 'Happy', score: 88.0),
    (day: 'Fri', mood: 'Calm', score: 70.0),
    (day: 'Sat', mood: 'Happy', score: 84.0),
    (day: 'Sun', mood: 'Calm', score: 74.0),
  ];

  static const _thirtyDayScores = <double>[
    58, 64, 61, 72, 68, 75, 70, 66, 74, 79,
    72, 65, 69, 77, 82, 76, 71, 68, 75, 80,
    78, 74, 83, 79, 73, 76, 85, 81, 78, 74,
  ];

  void _showReportPreview(BuildContext context) {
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
            const Text('AuraCare Wellbeing Report',
                style: TextStyle(
                    fontSize: 19,
                    fontWeight: FontWeight.w700,
                    color: AuraColors.ink)),
            const SizedBox(height: 8),
            const Text(
              'Weekly Mood: Mostly Calm (4 check-ins)\n30-Day Average: 74 / 100\nStreak: 7-day streak\nJournal Entries: 1 reflection saved',
              style: TextStyle(height: 1.6, color: AuraColors.muted),
            ),
            const SizedBox(height: 18),
            SizedBox(
              width: double.infinity,
              height: 46,
              child: ElevatedButton.icon(
                onPressed: () {
                  Navigator.pop(context);
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      backgroundColor: AuraColors.primary,
                      content: Text('Wellbeing report saved'),
                    ),
                  );
                },
                icon: const Icon(Icons.download_rounded, color: Colors.white),
                label: const Text('Save Summary',
                    style: TextStyle(color: Colors.white)),
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final activeBar = _weekData[_selectedDayIdx];
    final avg30 = (_thirtyDayScores.reduce((a, b) => a + b) /
            _thirtyDayScores.length)
        .round();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Insights',
                      style: TextStyle(
                          fontSize: 24,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink)),
                  SizedBox(height: 2),
                  Text('Private — only you can see this',
                      style: TextStyle(fontSize: 13, color: AuraColors.muted)),
                ],
              ),
            ),
            ElevatedButton.icon(
              onPressed: () => _showReportPreview(context),
              icon: const Icon(Icons.download_rounded,
                  size: 16, color: Colors.white),
              label: const Text('Report',
                  style: TextStyle(color: Colors.white, fontSize: 12)),
            ),
          ],
        ),
        const SizedBox(height: 16),
        AuraCard(
          margin: const EdgeInsets.only(bottom: 12),
          child: const Row(
            children: [
              _IconBadge(icon: Icons.show_chart_rounded),
              SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('This week: Mostly Calm',
                        style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AuraColors.ink)),
                    SizedBox(height: 2),
                    Text('4 check-ins • 3 calm days',
                        style:
                            TextStyle(fontSize: 13, color: AuraColors.muted)),
                  ],
                ),
              ),
            ],
          ),
        ),
        AuraCard(
          margin: const EdgeInsets.only(bottom: 16),
          child: const Row(
            children: [
              _IconBadge(icon: Icons.local_fire_department_rounded),
              SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('7-day streak',
                        style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AuraColors.ink)),
                    SizedBox(height: 2),
                    Text('You checked in consistently',
                        style:
                            TextStyle(fontSize: 13, color: AuraColors.muted)),
                  ],
                ),
              ),
            ],
          ),
        ),
        AuraCard(
          margin: const EdgeInsets.only(bottom: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('30-Day Emotional Wellbeing Trend',
                            style: TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.w700,
                                color: AuraColors.ink)),
                        SizedBox(height: 2),
                        Text('Smooth daily score trajectory',
                            style: TextStyle(
                                fontSize: 12, color: AuraColors.muted)),
                      ],
                    ),
                  ),
                  Text('Avg: $avg30/100',
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.primary)),
                ],
              ),
              const SizedBox(height: 16),
              SizedBox(
                height: 155,
                width: double.infinity,
                child: CustomPaint(
                  painter: _ThirtyDayTrendPainter(
                    scores: _thirtyDayScores,
                    avgScore: avg30.toDouble(),
                  ),
                ),
              ),
              const SizedBox(height: 6),
              const Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('30 days ago',
                      style: TextStyle(fontSize: 11, color: AuraColors.muted)),
                  Text('15 days ago',
                      style: TextStyle(fontSize: 11, color: AuraColors.muted)),
                  Text('Today',
                      style: TextStyle(fontSize: 11, color: AuraColors.muted)),
                ],
              ),
            ],
          ),
        ),
        AuraCard(
          margin: const EdgeInsets.only(bottom: 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('Mood this week',
                      style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink)),
                  Text('${activeBar.day}: ${activeBar.mood}',
                      style: const TextStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.primary)),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                crossAxisAlignment: CrossAxisAlignment.end,
                children: List.generate(_weekData.length, (i) {
                  final bar = _weekData[i];
                  final active = i == _selectedDayIdx;
                  return GestureDetector(
                    onTap: () => setState(() => _selectedDayIdx = i),
                    child: Column(
                      children: [
                        TweenAnimationBuilder<double>(
                          tween: Tween(begin: 0, end: bar.score),
                          duration: const Duration(milliseconds: 450),
                          curve: Curves.easeOutCubic,
                          builder: (_, val, __) => Container(
                            width: 28,
                            height: val,
                            decoration: BoxDecoration(
                              color: active
                                  ? AuraColors.primary
                                  : AuraColors.lavenderBorder,
                              borderRadius: BorderRadius.circular(10),
                            ),
                          ),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          bar.day,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight:
                                active ? FontWeight.w700 : FontWeight.w500,
                            color:
                                active ? AuraColors.primary : AuraColors.muted,
                          ),
                        ),
                      ],
                    ),
                  );
                }),
              ),
            ],
          ),
        ),
        AuraCard(
          onTap: () {
            Navigator.push(
              context,
              SmoothPageRoute(page: const JournalScreen()),
            );
          },
          child: const Row(
            children: [
              _IconBadge(icon: Icons.book_outlined),
              SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('My Journal',
                        style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AuraColors.ink)),
                    SizedBox(height: 2),
                    Text('Write & view private reflections',
                        style:
                            TextStyle(fontSize: 13, color: AuraColors.muted)),
                  ],
                ),
              ),
              Icon(Icons.chevron_right_rounded, color: AuraColors.mutedLight),
            ],
          ),
        ),
      ],
    );
  }
}

class _IconBadge extends StatelessWidget {
  final IconData icon;

  const _IconBadge({required this.icon});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 48,
      height: 48,
      decoration: BoxDecoration(
        color: AuraColors.lavenderSoft,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Icon(icon, color: AuraColors.primary, size: 24),
    );
  }
}

class _ThirtyDayTrendPainter extends CustomPainter {
  final List<double> scores;
  final double avgScore;

  const _ThirtyDayTrendPainter({
    required this.scores,
    required this.avgScore,
  });

  @override
  void paint(Canvas canvas, Size size) {
    if (scores.length < 2) return;

    final gridPaint = Paint()
      ..color = AuraColors.lavenderSoft
      ..strokeWidth = 1;

    for (var i = 0; i <= 3; i++) {
      final y = size.height * (i / 3);
      canvas.drawLine(Offset(0, y), Offset(size.width, y), gridPaint);
    }

    final avgY = size.height * (1 - (avgScore.clamp(0, 100) / 100));
    final avgPaint = Paint()
      ..color = AuraColors.lavenderAccent
      ..strokeWidth = 1.2;
    const dash = 5.0;
    for (double x = 0; x < size.width; x += dash * 2) {
      canvas.drawLine(
        Offset(x, avgY),
        Offset((x + dash).clamp(0, size.width), avgY),
        avgPaint,
      );
    }

    final points = <Offset>[];
    for (var i = 0; i < scores.length; i++) {
      final x = (i / (scores.length - 1)) * size.width;
      final y = size.height * (1 - (scores[i].clamp(0, 100) / 100));
      points.add(Offset(x, y));
    }

    final linePath = Path()..moveTo(points.first.dx, points.first.dy);
    for (var i = 0; i < points.length - 1; i++) {
      final p0 = points[i];
      final p1 = points[i + 1];
      final midX = (p0.dx + p1.dx) / 2;
      linePath.cubicTo(midX, p0.dy, midX, p1.dy, p1.dx, p1.dy);
    }

    final areaPath = Path.from(linePath)
      ..lineTo(points.last.dx, size.height)
      ..lineTo(points.first.dx, size.height)
      ..close();

    final areaPaint = Paint()
      ..shader = LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [
          AuraColors.primary.withValues(alpha: 0.24),
          AuraColors.lavenderSoft.withValues(alpha: 0.02),
        ],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawPath(areaPath, areaPaint);

    final strokePaint = Paint()
      ..color = AuraColors.primary
      ..strokeWidth = 2.6
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;
    canvas.drawPath(linePath, strokePaint);

    final dotFill = Paint()..color = AuraColors.primary;
    final dotStroke = Paint()
      ..color = Colors.white
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;

    for (var i = 0; i < points.length; i += 4) {
      canvas.drawCircle(points[i], 3.5, dotFill);
      canvas.drawCircle(points[i], 3.5, dotStroke);
    }
    canvas.drawCircle(points.last, 4.5, dotFill);
    canvas.drawCircle(points.last, 4.5, dotStroke);
  }

  @override
  bool shouldRepaint(covariant _ThirtyDayTrendPainter oldDelegate) =>
      oldDelegate.scores != scores || oldDelegate.avgScore != avgScore;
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
      appBar: AppBar(title: const Text('My Journal')),
      backgroundColor: AuraColors.canvas,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          AuraCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                TextField(
                  controller: titleCtrl,
                  decoration: const InputDecoration(hintText: 'Entry title...'),
                ),
                const SizedBox(height: 10),
                TextField(
                  controller: bodyCtrl,
                  maxLines: 4,
                  decoration:
                      const InputDecoration(hintText: 'Write privately...'),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  height: 46,
                  child: ElevatedButton(
                    onPressed: _save,
                    child: const Text('Save Entry',
                        style: TextStyle(color: Colors.white)),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 18),
          ...entries.map(
            (e) => AuraCard(
              margin: const EdgeInsets.only(bottom: 10),
              radius: 20,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(e.date,
                      style: const TextStyle(
                          fontSize: 11,
                          fontWeight: FontWeight.w600,
                          color: AuraColors.primary)),
                  const SizedBox(height: 4),
                  Text(e.title,
                      style: const TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: AuraColors.ink)),
                  const SizedBox(height: 4),
                  Text(e.body,
                      style: const TextStyle(
                          fontSize: 14, color: AuraColors.muted)),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
