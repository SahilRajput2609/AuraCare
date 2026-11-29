import 'package:flutter/material.dart';
import '../services/admin_sync_service.dart';
import '../smooth_route.dart';
import '../theme/aura_theme.dart';
import 'booking_screen.dart';

class CounsellorListScreen extends StatefulWidget {
  const CounsellorListScreen({super.key});

  @override
  State<CounsellorListScreen> createState() => _CounsellorListScreenState();
}

class _CounsellorListScreenState extends State<CounsellorListScreen> {
  List<AdminCounsellor> _counsellors =
      AdminSyncService.currentPublicConfig.counsellors;

  @override
  void initState() {
    super.initState();
    AdminSyncService.fetchPublicConfig().then((cfg) {
      if (mounted) setState(() => _counsellors = cfg.counsellors);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Counsellors')),
      backgroundColor: AuraColors.canvas,
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text(
            'Licensed professionals • Private & safe',
            style: TextStyle(fontSize: 13, color: AuraColors.muted),
          ),
          const SizedBox(height: 14),
          ..._counsellors.map(
            (c) => AuraCard(
              margin: const EdgeInsets.only(bottom: 12),
              onTap: () {
                Navigator.push(
                  context,
                  SmoothPageRoute(
                    page: BookingScreen(
                      counsellorName: c.name,
                      specialty: c.specialty,
                    ),
                  ),
                );
              },
              child: Row(
                children: [
                  CircleAvatar(
                    radius: 24,
                    backgroundColor: AuraColors.lavenderSoft,
                    child: Text(
                      c.initials,
                      style: const TextStyle(
                        color: AuraColors.primary,
                        fontWeight: FontWeight.w700,
                      ),
                    ),
                  ),
                  const SizedBox(width: 14),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          c.name,
                          style: const TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w700,
                            color: AuraColors.ink,
                          ),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          '${c.specialty} • ${c.rating.toStringAsFixed(1)} ★ • ${c.sessionsCount} sessions',
                          style: const TextStyle(
                            fontSize: 13,
                            color: AuraColors.muted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.chevron_right_rounded,
                      color: AuraColors.mutedLight),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
