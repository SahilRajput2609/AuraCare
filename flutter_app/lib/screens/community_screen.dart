import 'package:flutter/material.dart';
import '../services/admin_sync_service.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../theme/aura_theme.dart';

class _PostItem {
  final String id;
  final String title;
  final String body;
  final String category;
  final String timeLabel;
  int hearts;
  bool hearted;
  final List<String> replies;

  _PostItem({
    required this.id,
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
      id: 'post-1',
      title: 'Feeling stressed before exams',
      body: 'Taking 20-minute study chunks with short breaks helps a bit.',
      category: 'Exams',
      timeLabel: '2h ago',
      hearts: 18,
      replies: ['You are doing better than you think!'],
    ),
    _PostItem(
      id: 'post-2',
      title: 'How do you handle overthinking at night?',
      body: 'My mind replays the whole day right before sleep.',
      category: 'Overthinking',
      timeLabel: '5h ago',
      hearts: 14,
      replies: ['Writing a 3-line brain dump before bed helps me.'],
    ),
    _PostItem(
      id: 'post-3',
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
      backgroundColor: AuraColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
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
                  style: TextStyle(
                      fontSize: 18,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                children: ['Exams', 'Overthinking', 'Wins'].map((c) {
                  final active = category == c;
                  return ChoiceChip(
                    label: Text(c),
                    selected: active,
                    selectedColor: AuraColors.primary,
                    backgroundColor: AuraColors.lavenderSoft,
                    labelStyle: TextStyle(
                      color: active ? Colors.white : AuraColors.ink,
                      fontWeight: FontWeight.w600,
                    ),
                    onSelected: (_) => setSheetState(() => category = c),
                  );
                }).toList(),
              ),
              const SizedBox(height: 12),
              TextField(
                controller: titleCtrl,
                decoration:
                    const InputDecoration(hintText: 'Short headline...'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: bodyCtrl,
                maxLines: 3,
                decoration: const InputDecoration(
                    hintText: 'Share what is on your mind...'),
              ),
              const SizedBox(height: 14),
              SizedBox(
                width: double.infinity,
                height: 46,
                child: ElevatedButton(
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
                          id: 'post_${DateTime.now().millisecondsSinceEpoch}',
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
      backgroundColor: AuraColors.canvas,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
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
                      fontSize: 17,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 6),
              Text(post.body, style: const TextStyle(color: AuraColors.muted)),
              const SizedBox(height: 14),
              ...post.replies.map(
                (r) => AuraCard(
                  margin: const EdgeInsets.only(bottom: 8),
                  radius: 14,
                  padding: const EdgeInsets.all(12),
                  child: Text('Anonymous Peer: $r',
                      style: const TextStyle(color: AuraColors.ink)),
                ),
              ),
              const SizedBox(height: 8),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: replyCtrl,
                      decoration: InputDecoration(
                        hintText: 'Write a kind reply...',
                        filled: true,
                        fillColor: AuraColors.surface,
                        border: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(24),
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
    final removedIds =
        AdminSyncService.currentPublicConfig.removedPostIds.toSet();
    final moderated = posts.where((p) => !removedIds.contains(p.id));
    final visible = selectedCategory == 'All'
        ? moderated.toList()
        : moderated.where((p) => p.category == selectedCategory).toList();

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
                    style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: AuraColors.ink)),
                SizedBox(height: 2),
                Text('Anonymous • Moderated • Safe space',
                    style: TextStyle(fontSize: 13, color: AuraColors.muted)),
              ],
            ),
            ElevatedButton.icon(
              onPressed: _openNewPostSheet,
              icon: const Icon(Icons.add_rounded, size: 18, color: Colors.white),
              label: const Text('New Post',
                  style: TextStyle(color: Colors.white)),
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
                  selectedColor: AuraColors.primary,
                  backgroundColor: AuraColors.lavenderSoft,
                  labelStyle: TextStyle(
                      color: active ? Colors.white : AuraColors.ink,
                      fontWeight: FontWeight.w600),
                  onSelected: (_) => setState(() => selectedCategory = c),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 14),
        ...visible.map(
          (post) => AuraCard(
            margin: const EdgeInsets.only(bottom: 12),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Anonymous • ${post.category} • ${post.timeLabel}',
                  style:
                      const TextStyle(fontSize: 12, color: AuraColors.muted),
                ),
                const SizedBox(height: 6),
                Text(post.title,
                    style: const TextStyle(
                        fontSize: 16,
                        fontWeight: FontWeight.w700,
                        color: AuraColors.ink)),
                const SizedBox(height: 4),
                Text(post.body,
                    style:
                        const TextStyle(color: AuraColors.muted, height: 1.45)),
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
                        color: AuraColors.primary,
                      ),
                      label: Text('${post.hearts}',
                          style: const TextStyle(color: AuraColors.primary)),
                    ),
                    TextButton.icon(
                      onPressed: () => _openReplies(post),
                      icon: const Icon(Icons.chat_bubble_outline_rounded,
                          size: 18, color: AuraColors.primary),
                      label: Text('${post.replies.length} replies',
                          style: const TextStyle(color: AuraColors.primary)),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}
