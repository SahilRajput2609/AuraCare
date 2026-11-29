import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter/material.dart';
import '../services/admin_sync_service.dart';
import '../services/firebase_service.dart';
import '../services/supabase_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
import 'complete_profile_screen.dart';
import 'login_screen.dart';
import 'subscription_screen.dart';
import 'video_call_screen.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  Map<String, dynamic>? _profile;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    final data = await FirebaseService.getStudentProfile() ??
        await SupabaseService.getStudentProfile();
    if (mounted && data != null) {
      setState(() => _profile = data);
    }
  }

  String get _effectivePlanLabel {
    final granted = AdminSyncService.currentStudentAccess?.grantedPlan;
    if (granted == 'pro') return 'Campus Wellness Pro (Admin Granted)';
    if (granted == 'enterprise') return 'Institution Enterprise (Admin Granted)';
    if (granted == 'starter') return 'Starter Student';
    return 'Razorpay · Starter, Pro & Enterprise';
  }

  @override
  Widget build(BuildContext context) {
    final fbUser = FirebaseAuth.instance.currentUser;
    final sbUser =
        SupabaseService.isReady ? SupabaseService.client.auth.currentUser : null;
    final displayName =
        (_profile?['name'] as String?) ?? fbUser?.displayName ?? 'Student';
    final school = (_profile?['school'] as String?) ?? 'Campus Wellness Member';
    final grade = _profile?['gradeOrYear'] as String?;
    final age = _profile?['age'];
    final dob = _profile?['dob'] as String?;
    final contact =
        fbUser?.email ?? fbUser?.phoneNumber ?? sbUser?.email ?? 'Student Account';

    final subscriptionsEnabled =
        AdminSyncService.currentPublicConfig.features.subscriptionsEnabled;
    final videoEnabled =
        AdminSyncService.currentPublicConfig.features.videoCallEnabled &&
            (AdminSyncService.currentStudentAccess?.features.videoCall ?? true);

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        AuraCard(
          padding: const EdgeInsets.all(20),
          child: Column(
            children: [
              const CircleAvatar(
                radius: 36,
                backgroundColor: AuraColors.primary,
                child: Icon(Icons.person_rounded, size: 36, color: Colors.white),
              ),
              const SizedBox(height: 12),
              Text(displayName,
                  style: const TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 4),
              Text(
                grade != null ? '$school • $grade' : school,
                textAlign: TextAlign.center,
                style: const TextStyle(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: AuraColors.primary,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                [
                  contact,
                  if (age != null) 'Age $age',
                  if (dob != null) 'DOB $dob',
                ].join(' • '),
                textAlign: TextAlign.center,
                style: const TextStyle(fontSize: 12, color: AuraColors.muted),
              ),
              const SizedBox(height: 14),
              SizedBox(
                height: 42,
                child: ElevatedButton.icon(
                  onPressed: () async {
                    final updated = await Navigator.push<Map<String, dynamic>>(
                      context,
                      SmoothPageRoute(
                        page: CompleteProfileScreen(
                          isEditing: true,
                          initialProfile: _profile,
                        ),
                      ),
                    );
                    if (updated != null && mounted) {
                      setState(() => _profile = updated);
                    }
                  },
                  icon: const Icon(Icons.edit_outlined, size: 16),
                  label: const Text('Edit Profile'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AuraColors.lavenderSoft,
                    foregroundColor: AuraColors.primary,
                    elevation: 0,
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        if (subscriptionsEnabled)
          _actionRow(
            context,
            'Subscription Plans',
            _effectivePlanLabel,
            Icons.card_membership_outlined,
            () => Navigator.push(
              context,
              SmoothPageRoute(page: const SubscriptionScreen()),
            ),
          ),
        if (videoEnabled)
          _actionRow(
            context,
            'Video Counselling Room',
            'Test private 1-on-1 video call room',
            Icons.videocam_rounded,
            () => Navigator.push(
              context,
              SmoothPageRoute(
                page: const VideoCallScreen(
                  counsellorName: 'Dr. Ananya Sharma',
                  specialty: 'Stress & Anxiety',
                ),
              ),
            ),
          ),
        _detailCard(
          context,
          'Privacy & Safety',
          'Your data, your control',
          Icons.shield_outlined,
          'Privacy & Safety',
          'Your mood, journal, vents and counselling are private.\n\n• Schools see only anonymised, grouped data\n• Minimum group size is 30 students\n• Crisis help: Tele-MANAS 14416, KIRAN 1800-599-0019',
        ),
        _detailCard(
          context,
          'Help & Support',
          'FAQs, contact us',
          Icons.help_outline_rounded,
          'Help & Support',
          'Need help?\n\n• Email: support@auracare.in\n• FAQs: How to book a counsellor, how to post anonymously, how to change your mood\n• In an emergency, call Tele-MANAS 14416 immediately.',
        ),
        _detailCard(
          context,
          'Settings',
          'Notifications, theme, account',
          Icons.settings_outlined,
          'Settings',
          'Settings\n\n• Notifications: On\n• Theme: Lavender / Light\n• Account: Student',
        ),
        const SizedBox(height: 14),
        SizedBox(
          width: double.infinity,
          height: 48,
          child: ElevatedButton.icon(
            onPressed: () async {
              await SupabaseService.signOut();
              await FirebaseService.signOut();
              if (context.mounted) {
                Navigator.pushAndRemoveUntil(
                  context,
                  SmoothPageRoute(page: const LoginScreen()),
                  (route) => false,
                );
              }
            },
            icon: const Icon(Icons.logout_rounded, color: Colors.white),
            label: const Text(
              'Logout',
              style: TextStyle(
                color: Colors.white,
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
            style: ElevatedButton.styleFrom(
              backgroundColor: AuraColors.danger,
            ),
          ),
        ),
      ],
    );
  }

  Widget _actionRow(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    VoidCallback onTap,
  ) {
    return AuraCard(
      margin: const EdgeInsets.only(bottom: 10),
      onTap: onTap,
      child: Row(
        children: [
          Container(
            width: 44,
            height: 44,
            decoration: BoxDecoration(
              color: AuraColors.lavenderSoft,
              borderRadius: BorderRadius.circular(14),
            ),
            child: Icon(icon, color: AuraColors.primary, size: 22),
          ),
          const SizedBox(width: 14),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title,
                    style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AuraColors.ink)),
                const SizedBox(height: 2),
                Text(subtitle,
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

  Widget _detailCard(
    BuildContext context,
    String title,
    String subtitle,
    IconData icon,
    String pageTitle,
    String pageText,
  ) {
    return _actionRow(
      context,
      title,
      subtitle,
      icon,
      () => Navigator.push(
        context,
        SmoothPageRoute(
          page: DetailScreen(title: pageTitle, text: pageText),
        ),
      ),
    );
  }
}

class DetailScreen extends StatelessWidget {
  final String title;
  final String text;

  const DetailScreen({super.key, required this.title, required this.text});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text(title)),
      backgroundColor: AuraColors.canvas,
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: AuraCard(
          child: Text(
            text,
            style: const TextStyle(
                fontSize: 15, height: 1.6, color: AuraColors.ink),
          ),
        ),
      ),
    );
  }
}
