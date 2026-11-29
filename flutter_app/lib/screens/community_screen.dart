import 'package:flutter/material.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';

class _PostItem {
  final String title;
  final String body;
  final String category;
  final String timeLabel;
  int hearts;
  bool hearted;
  final List<String> replies;

  _PostItem({
    required this.title,
    required this.body,
    required this.category,
    required this.timeLabel,
    required this.hearts,
    this.hearted = false,
    required this.replies,
  });
}

class CommunityScreen extends StatefulWidget {
  const CommunityScreen({super.key});

  @override
  State<CommunityScreen> createState() => _CommunityScreenState();
}

class _CommunityScreenState extends State<CommunityScreen> {
  String selectedCategory = 'All';
  final categories = ['All', 'Exams', 'Overthinking', 'Wins'];

  final List<_PostItem> posts = [
    _PostItem(
      title: 'Feeling stressed before exams',
      body: 'Taking 20-minute study chunks with short breaks helps a bit.',
      category: 'Exams',
      timeLabel: '2h ago',
      hearts: 18,
      replies: ['You are doing better than you think!'],
    ),
    _PostItem(
      title: 'How do you handle overthinking at night?',
      body: 'My mind replays the whole day right before sleep.',
      category: 'Overthinking',
      timeLabel: '5h ago',
      hearts: 14,
      replies: ['Writing a 3-line brain dump before bed helps me.'],
    ),
    _PostItem(
      title: 'Small win today — finished my revision',
      body: 'Put my phone in another room and completed two chapters.',
      category: 'Wins',
      timeLabel: '1d ago',
      hearts: 31,
      replies: ['Proud of you!'],
    ),
  ];

  void _openNewPostSheet() {
    final titleCtrl = TextEditingController();
    final bodyCtrl = TextEditingController();
    String category = 'Exams';

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            20,
            20,
            MediaQuery.of(ctx).viewInsets.bottom + 24,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Share Anonymously',
                  style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                children: ['Exams', 'Overthinking', 'Wins'].map((c) {
                  final active = category == c;
                  return ChoiceChip(
                    label: Text(c),
                    selected: active,
                    selectedColor: const Color(0xFF7C3AED),
                    backgroundColor: const Color(0xFFEDE9FE),
                    labelStyle: TextStyle(
                      color: active ? Colors.white : Colors.black87,
                    ),
                    onSelected: (_) => setSheetState(() => category = c),
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: titleCtrl,
                decoration: const InputDecoration(
                  hintText: 'Short headline...',
                  border: OutlineInputBorder(
                      borderRadius: BorderRadius.all(Radius.circular(12))),
                ),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: bodyCtrl,
                maxLines: 3,
                decoration: const InputDecoration(
                  hintText: 'Share what is on your mind...',
                  border: OutlineInputBorder(
                      borderRadius: BorderRadius.all(Radius.circular(12))),
                ),
              ),
              const SizedBox(height: 14),
              SizedBox(
                width: double.infinity,
                height: 46,
                child: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFF7C3AED),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(24)),
                  ),
                  onPressed: () async {
                    if (titleCtrl.text.trim().isEmpty ||
                        bodyCtrl.text.trim().isEmpty) {
                      return;
                    }
                    final title = titleCtrl.text.trim();
                    final body = bodyCtrl.text.trim();
                    setState(() {
                      posts.insert(
                        0,
                        _PostItem(
                          title: title,
                          body: body,
                          category: category,
                          timeLabel: 'Just now',
                          hearts: 1,
                          hearted: true,
                          replies: [],
                        ),
                      );
                    });
                    Navigator.pop(ctx);
                    await SupabaseService.saveCommunityPost(
                      title: title,
                      body: body,
                      category: category,
                    );
                    await FirebaseService.saveCommunityPost(
                      title: title,
                      body: body,
                      category: category,
                    );
                  },
                  child: const Text('Post Anonymously',
                      style: TextStyle(
                          color: Colors.white, fontWeight: FontWeight.w600)),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _openReplies(_PostItem post) {
    final replyCtrl = TextEditingController();
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFFF8F7FF),
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setSheetState) => Padding(
          padding: EdgeInsets.fromLTRB(
            20,
            20,
            20,
            MediaQuery.of(ctx).viewInsets.bottom + 24,
          ),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(post.title,
                  style: const TextStyle(
                      fontSize: 17, fontWeight: FontWeight.bold)),
              const SizedBox(height: 6),
              Text(post.body, style: const TextStyle(color: Colors.black87)),
              const SizedBox(height: 14),
              ...post.replies.map(
                (r) => Container(
                  width: double.infinity,
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text('Anonymous Peer: $r'),
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: replyCtrl,
                      decoration: const InputDecoration(
                        hintText: 'Write a kind reply...',
                        filled: true,
                        fillColor: Colors.white,
                        border: OutlineInputBorder(
                            borderRadius: BorderRadius.all(Radius.circular(24))),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  CircleAvatar(
                    backgroundColor: const Color(0xFF7C3AED),
                    child: IconButton(
                      icon: const Icon(Icons.send_rounded,
                          color: Colors.white, size: 18),
                      onPressed: () {
                        if (replyCtrl.text.trim().isEmpty) return;
                        setState(() {
                          post.replies.add(replyCtrl.text.trim());
                        });
                        setSheetState(() {});
                        replyCtrl.clear();
                      },
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final visible = selectedCategory == 'All'
        ? posts
        : posts.where((p) => p.category == selectedCategory).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            const Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Community',
                    style:
                        TextStyle(fontSize: 22, fontWeight: FontWeight.bold)),
                SizedBox(height: 4),
                Text('Anonymous • Moderated • Safe space',
                    style: TextStyle(fontSize: 13, color: Colors.grey)),
              ],
            ),
            ElevatedButton.icon(
              onPressed: _openNewPostSheet,
              icon: const Icon(Icons.add_rounded, size: 18, color: Colors.white),
              label: const Text('New Post',
                  style: TextStyle(color: Colors.white)),
              style: ElevatedButton.styleFrom(
                backgroundColor: const Color(0xFF7C3AED),
                shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(20)),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: categories.map((c) {
              final active = selectedCategory == c;
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  label: Text(c),
                  selected: active,
                  selectedColor: const Color(0xFF7C3AED),
                  backgroundColor: const Color(0xFFEDE9FE),
                  labelStyle: TextStyle(
                      color: active ? Colors.white : Colors.black87,
                      fontWeight: FontWeight.w600),
                  onSelected: (_) => setState(() => selectedCategory = c),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),
        ...visible.map(
          (post) => Card(
            color: Colors.white,
            elevation: 2,
            margin: const EdgeInsets.only(bottom: 12),
            shape:
                RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    'Anonymous • ${post.category} • ${post.timeLabel}',
                    style: const TextStyle(fontSize: 12, color: Colors.grey),
                  ),
                  const SizedBox(height: 6),
                  Text(post.title,
                      style: const TextStyle(
                          fontSize: 16, fontWeight: FontWeight.w600)),
                  const SizedBox(height: 4),
                  Text(post.body, style: const TextStyle(color: Colors.black87)),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      TextButton.icon(
                        onPressed: () {
                          setState(() {
                            post.hearted = !post.hearted;
                            post.hearts += post.hearted ? 1 : -1;
                          });
                        },
                        icon: Icon(
                          post.hearted
                              ? Icons.favorite_rounded
                              : Icons.favorite_border_rounded,
                          size: 18,
                          color: const Color(0xFF7C3AED),
                        ),
                        label: Text('${post.hearts}',
                            style: const TextStyle(color: Color(0xFF7C3AED))),
                      ),
                      TextButton.icon(
                        onPressed: () => _openReplies(post),
                        icon: const Icon(Icons.chat_bubble_outline_rounded,
                            size: 18, color: Color(0xFF7C3AED)),
                        label: Text('${post.replies.length} replies',
                            style: const TextStyle(color: Color(0xFF7C3AED))),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}
