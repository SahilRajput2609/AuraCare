import 'package:flutter/material.dart';
import '../services/admin_sync_service.dart';
import '../theme/aura_theme.dart';

class AdminLoginScreen extends StatefulWidget {
  const AdminLoginScreen({super.key});

  @override
  State<AdminLoginScreen> createState() => _AdminLoginScreenState();
}

class _AdminLoginScreenState extends State<AdminLoginScreen> {
  final _emailCtrl = TextEditingController();
  final _passCtrl = TextEditingController();
  final _confirmCtrl = TextEditingController();

  bool _checking = true;
  bool _submitting = false;
  bool _obscure = true;
  bool _isFirstRunSetup = false;
  bool _configuredViaEnv = false;
  String _error = '';

  @override
  void initState() {
    super.initState();
    _loadStatus();
  }

  @override
  void dispose() {
    _emailCtrl.dispose();
    _passCtrl.dispose();
    _confirmCtrl.dispose();
    super.dispose();
  }

  Future<void> _loadStatus() async {
    try {
      final status = await AdminSyncService.getAdminStatus();
      if (!mounted) return;
      setState(() {
        _configuredViaEnv = status.configuredViaEnv;
        _isFirstRunSetup = !status.initialized && !status.configuredViaEnv;
        _checking = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _checking = false;
        _error = e.toString().replaceFirst('Exception: ', '');
      });
    }
  }

  Future<void> _submit() async {
    final email = _emailCtrl.text.trim().toLowerCase();
    final pass = _passCtrl.text.trim();
    setState(() => _error = '');

    if (email.isEmpty || !email.contains('@')) {
      setState(() => _error = 'Enter a valid admin email address.');
      return;
    }
    if (_isFirstRunSetup) {
      if (pass.length < 8) {
        setState(() => _error = 'Admin password must be at least 8 characters.');
        return;
      }
      if (pass != _confirmCtrl.text.trim()) {
        setState(() => _error = 'Passwords do not match.');
        return;
      }
    } else if (pass.isEmpty) {
      setState(() => _error = 'Enter your admin password.');
      return;
    }

    setState(() => _submitting = true);
    try {
      final auth = _isFirstRunSetup
          ? await AdminSyncService.setupAdmin(email, pass)
          : await AdminSyncService.loginAdmin(email, pass);
      final config = await AdminSyncService.fetchFullConfig(auth.token);
      if (!mounted) return;
      Navigator.pushReplacement(
        context,
        MaterialPageRoute(
          builder: (_) => AdminDashboardScreen(
            adminToken: auth.token,
            adminEmail: auth.adminEmail,
            configuredViaEnv: auth.configuredViaEnv,
            initialConfig: config,
          ),
        ),
      );
    } catch (e) {
      if (!mounted) return;
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AuraColors.canvas,
      body: SafeArea(
        child: Center(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                TextButton.icon(
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.arrow_back_rounded,
                      size: 18, color: AuraColors.primary),
                  label: const Text(
                    'Back to Student Sign In',
                    style: TextStyle(
                      color: AuraColors.primary,
                      fontWeight: FontWeight.w600,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                const Row(
                  children: [
                    AuraLogo(size: 46),
                    SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            'AuraCare Admin',
                            style: TextStyle(
                              fontSize: 24,
                              fontWeight: FontWeight.w800,
                              color: AuraColors.ink,
                            ),
                          ),
                          Text(
                            'Manage access, counsellors, and app controls',
                            style: TextStyle(
                              fontSize: 12,
                              color: AuraColors.muted,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 22),
                AuraCard(
                  padding: const EdgeInsets.all(20),
                  child: _checking
                      ? const Padding(
                          padding: EdgeInsets.symmetric(vertical: 28),
                          child: Center(
                            child: CircularProgressIndicator(
                              color: AuraColors.primary,
                            ),
                          ),
                        )
                      : Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Container(
                              padding: const EdgeInsets.all(12),
                              decoration: BoxDecoration(
                                color: AuraColors.canvas,
                                borderRadius: BorderRadius.circular(14),
                                border: Border.all(
                                    color: AuraColors.lavenderSoft),
                              ),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Icon(Icons.vpn_key_outlined,
                                      size: 18, color: AuraColors.primary),
                                  const SizedBox(width: 10),
                                  Expanded(
                                    child: Text(
                                      _isFirstRunSetup
                                          ? 'Set your own Admin email and password to claim this workspace.'
                                          : _configuredViaEnv
                                              ? 'Sign in with your configured server Admin email and password.'
                                              : 'Sign in with your claimed Admin email and password.',
                                      style: const TextStyle(
                                        fontSize: 12,
                                        color: AuraColors.muted,
                                        height: 1.4,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(height: 16),
                            TextField(
                              controller: _emailCtrl,
                              keyboardType: TextInputType.emailAddress,
                              decoration: const InputDecoration(
                                labelText: 'Admin Email',
                                hintText: 'admin@auracare.app',
                                prefixIcon: Icon(Icons.mail_outline_rounded,
                                    color: AuraColors.primary),
                              ),
                            ),
                            const SizedBox(height: 12),
                            TextField(
                              controller: _passCtrl,
                              obscureText: _obscure,
                              decoration: InputDecoration(
                                labelText: _isFirstRunSetup
                                    ? 'Create Admin Password (8+ chars)'
                                    : 'Admin Password',
                                prefixIcon: const Icon(
                                    Icons.lock_outline_rounded,
                                    color: AuraColors.primary),
                                suffixIcon: IconButton(
                                  icon: Icon(_obscure
                                      ? Icons.visibility_off_outlined
                                      : Icons.visibility_outlined),
                                  onPressed: () =>
                                      setState(() => _obscure = !_obscure),
                                ),
                              ),
                            ),
                            if (_isFirstRunSetup) ...[
                              const SizedBox(height: 12),
                              TextField(
                                controller: _confirmCtrl,
                                obscureText: _obscure,
                                decoration: const InputDecoration(
                                  labelText: 'Confirm Admin Password',
                                  prefixIcon: Icon(Icons.lock_outline_rounded,
                                      color: AuraColors.primary),
                                ),
                              ),
                            ],
                            if (_error.isNotEmpty) ...[
                              const SizedBox(height: 12),
                              Container(
                                padding: const EdgeInsets.all(12),
                                decoration: BoxDecoration(
                                  color: AuraColors.dangerSoft,
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(
                                      color: AuraColors.dangerBorder),
                                ),
                                child: Text(
                                  _error,
                                  style: const TextStyle(
                                    color: AuraColors.danger,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w500,
                                  ),
                                ),
                              ),
                            ],
                            const SizedBox(height: 18),
                            SizedBox(
                              height: 48,
                              child: ElevatedButton(
                                onPressed: _submitting ? null : _submit,
                                style: ElevatedButton.styleFrom(
                                  backgroundColor: AuraColors.ink,
                                  foregroundColor: Colors.white,
                                ),
                                child: _submitting
                                    ? const SizedBox(
                                        width: 20,
                                        height: 20,
                                        child: CircularProgressIndicator(
                                          strokeWidth: 2,
                                          color: Colors.white,
                                        ),
                                      )
                                    : Text(
                                        _isFirstRunSetup
                                            ? 'Save Admin Login & Open Console'
                                            : 'Sign In to Admin Console',
                                      ),
                              ),
                            ),
                          ],
                        ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class AdminDashboardScreen extends StatefulWidget {
  final String adminToken;
  final String adminEmail;
  final bool configuredViaEnv;
  final AdminConfigModel initialConfig;

  const AdminDashboardScreen({
    super.key,
    required this.adminToken,
    required this.adminEmail,
    required this.configuredViaEnv,
    required this.initialConfig,
  });

  @override
  State<AdminDashboardScreen> createState() => _AdminDashboardScreenState();
}

class _AdminDashboardScreenState extends State<AdminDashboardScreen> {
  late String _token;
  late String _adminEmail;
  late AdminConfigModel _config;
  int _tab = 0;
  bool _saving = false;

  final _bcTitleCtrl = TextEditingController();
  final _bcMsgCtrl = TextEditingController();

  final _stuNameCtrl = TextEditingController();
  final _stuIdCtrl = TextEditingController();
  String _stuStatus = 'active';
  String _stuPlan = 'pro';

  final _cNameCtrl = TextEditingController();
  final _cSpecCtrl = TextEditingController();
  String _cCat = 'Anxiety';

  final _nextEmailCtrl = TextEditingController();
  final _nextPassCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _token = widget.adminToken;
    _adminEmail = widget.adminEmail;
    _config = widget.initialConfig;
    _nextEmailCtrl.text = widget.adminEmail;
  }

  @override
  void dispose() {
    _bcTitleCtrl.dispose();
    _bcMsgCtrl.dispose();
    _stuNameCtrl.dispose();
    _stuIdCtrl.dispose();
    _cNameCtrl.dispose();
    _cSpecCtrl.dispose();
    _nextEmailCtrl.dispose();
    _nextPassCtrl.dispose();
    super.dispose();
  }

  Future<void> _save(AdminConfigModel next, String message) async {
    setState(() => _saving = true);
    try {
      final saved = await AdminSyncService.saveConfig(_token, next);
      if (!mounted) return;
      setState(() => _config = saved);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(message)),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: AuraColors.danger,
          content: Text(e.toString().replaceFirst('Exception: ', '')),
        ),
      );
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final tabs = [
      'Overview',
      'Students',
      'Counsellors',
      'Controls',
      'Account',
    ];

    return Scaffold(
      backgroundColor: AuraColors.canvas,
      appBar: AppBar(
        backgroundColor: AuraColors.ink,
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text('AuraCare Admin',
                style: TextStyle(fontSize: 17, fontWeight: FontWeight.w700)),
            Text(_adminEmail,
                style: const TextStyle(
                    fontSize: 11, color: AuraColors.lavenderAccent)),
          ],
        ),
        actions: [
          if (_saving)
            const Padding(
              padding: EdgeInsets.only(right: 12),
              child: Center(
                child: SizedBox(
                  width: 16,
                  height: 16,
                  child: CircularProgressIndicator(
                      strokeWidth: 2, color: Colors.white),
                ),
              ),
            ),
          IconButton(
            tooltip: 'Sign Out',
            icon: const Icon(Icons.logout_rounded),
            onPressed: () => Navigator.pop(context),
          ),
        ],
      ),
      body: Column(
        children: [
          Container(
            color: AuraColors.surface,
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              child: Row(
                children: List.generate(tabs.length, (i) {
                  final active = _tab == i;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: ChoiceChip(
                      label: Text(tabs[i]),
                      selected: active,
                      selectedColor: AuraColors.ink,
                      backgroundColor: AuraColors.canvas,
                      labelStyle: TextStyle(
                        color: active ? Colors.white : AuraColors.ink,
                        fontWeight: FontWeight.w600,
                      ),
                      onSelected: (_) => setState(() => _tab = i),
                    ),
                  );
                }),
              ),
            ),
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                if (_tab == 0) _buildOverview(),
                if (_tab == 1) _buildStudents(),
                if (_tab == 2) _buildCounsellors(),
                if (_tab == 3) _buildControls(),
                if (_tab == 4) _buildAccount(),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildOverview() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Row(
          children: [
            Expanded(
              child: AuraCard(
                radius: 20,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Counsellors',
                        style: TextStyle(fontSize: 12, color: AuraColors.muted)),
                    const SizedBox(height: 4),
                    Text('${_config.counsellors.length}',
                        style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                            color: AuraColors.ink)),
                  ],
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: AuraCard(
                radius: 20,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text('Student Rules',
                        style: TextStyle(fontSize: 12, color: AuraColors.muted)),
                    const SizedBox(height: 4),
                    Text('${_config.studentAccess.length}',
                        style: const TextStyle(
                            fontSize: 24,
                            fontWeight: FontWeight.w800,
                            color: AuraColors.primary)),
                  ],
                ),
              ),
            ),
          ],
        ),
        const SizedBox(height: 16),
        AuraCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text('Send Campus Announcement',
                  style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 12),
              TextField(
                controller: _bcTitleCtrl,
                decoration: const InputDecoration(
                    labelText: 'Title',
                    hintText: 'e.g. Exam Week Drop-In Hours'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _bcMsgCtrl,
                maxLines: 3,
                decoration: const InputDecoration(
                    labelText: 'Message',
                    hintText: 'Appears in student notifications...'),
              ),
              const SizedBox(height: 12),
              ElevatedButton.icon(
                onPressed: () {
                  if (_bcTitleCtrl.text.trim().isEmpty ||
                      _bcMsgCtrl.text.trim().isEmpty) return;
                  final item = AdminBroadcast(
                    id: 'bc_${DateTime.now().millisecondsSinceEpoch}',
                    title: _bcTitleCtrl.text.trim(),
                    message: _bcMsgCtrl.text.trim(),
                    createdAt: DateTime.now().toIso8601String(),
                  );
                  _bcTitleCtrl.clear();
                  _bcMsgCtrl.clear();
                  _save(
                    _config
                        .copyWith(broadcasts: [item, ..._config.broadcasts]),
                    'Announcement published',
                  );
                },
                icon: const Icon(Icons.campaign_rounded, size: 18),
                label: const Text('Publish Announcement'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        ..._config.broadcasts.map(
          (b) => AuraCard(
            margin: const EdgeInsets.only(bottom: 10),
            radius: 18,
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(b.title,
                          style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      const SizedBox(height: 2),
                      Text(b.message,
                          style: const TextStyle(
                              fontSize: 13, color: AuraColors.muted)),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline_rounded,
                      color: AuraColors.danger),
                  onPressed: () => _save(
                    _config.copyWith(
                      broadcasts: _config.broadcasts
                          .where((item) => item.id != b.id)
                          .toList(),
                    ),
                    'Announcement removed',
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildStudents() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AuraCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text('Add or Update Student Access',
                  style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 12),
              TextField(
                controller: _stuNameCtrl,
                decoration: const InputDecoration(labelText: 'Student Name'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _stuIdCtrl,
                decoration:
                    const InputDecoration(labelText: 'Email or Phone *'),
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: _stuStatus,
                decoration: const InputDecoration(labelText: 'Access Status'),
                items: const [
                  DropdownMenuItem(value: 'active', child: Text('Active')),
                  DropdownMenuItem(
                      value: 'suspended', child: Text('Suspended')),
                ],
                onChanged: (v) => setState(() => _stuStatus = v ?? 'active'),
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: _stuPlan,
                decoration: const InputDecoration(labelText: 'Granted Plan'),
                items: const [
                  DropdownMenuItem(value: 'default', child: Text('Default')),
                  DropdownMenuItem(
                      value: 'starter', child: Text('Starter Student')),
                  DropdownMenuItem(
                      value: 'pro', child: Text('Campus Wellness Pro')),
                  DropdownMenuItem(
                      value: 'enterprise',
                      child: Text('Institution Enterprise')),
                ],
                onChanged: (v) => setState(() => _stuPlan = v ?? 'pro'),
              ),
              const SizedBox(height: 14),
              ElevatedButton(
                onPressed: () {
                  final id = _stuIdCtrl.text.trim().toLowerCase();
                  if (id.isEmpty) return;
                  final rule = StudentAccessRule(
                    id: 'sa_${DateTime.now().millisecondsSinceEpoch}',
                    identifier: id,
                    name: _stuNameCtrl.text.trim().isEmpty
                        ? id
                        : _stuNameCtrl.text.trim(),
                    status: _stuStatus,
                    grantedPlan: _stuPlan,
                    features: const StudentFeatureAccess(),
                    updatedAt: DateTime.now().toIso8601String(),
                  );
                  final filtered = _config.studentAccess
                      .where((r) => r.identifier.toLowerCase() != id)
                      .toList();
                  _stuNameCtrl.clear();
                  _stuIdCtrl.clear();
                  _save(
                    _config.copyWith(studentAccess: [rule, ...filtered]),
                    'Student access rule saved',
                  );
                },
                child: const Text('Save Student Rule'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        ..._config.studentAccess.map(
          (rule) => AuraCard(
            margin: const EdgeInsets.only(bottom: 10),
            radius: 18,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(rule.name,
                              style: const TextStyle(
                                  fontWeight: FontWeight.w700,
                                  color: AuraColors.ink)),
                          Text('${rule.identifier} · Plan: ${rule.grantedPlan}',
                              style: const TextStyle(
                                  fontSize: 12, color: AuraColors.muted)),
                        ],
                      ),
                    ),
                    TextButton(
                      onPressed: () {
                        final toggled = rule.status == 'active'
                            ? 'suspended'
                            : 'active';
                        final updated = _config.studentAccess
                            .map((r) => r.id == rule.id
                                ? StudentAccessRule(
                                    id: r.id,
                                    identifier: r.identifier,
                                    name: r.name,
                                    status: toggled,
                                    grantedPlan: r.grantedPlan,
                                    features: r.features,
                                    notes: r.notes,
                                    updatedAt:
                                        DateTime.now().toIso8601String(),
                                  )
                                : r)
                            .toList();
                        _save(
                          _config.copyWith(studentAccess: updated),
                          '${rule.name} is now $toggled',
                        );
                      },
                      child: Text(
                        rule.status == 'active' ? 'Active' : 'Suspended',
                        style: TextStyle(
                          color: rule.status == 'active'
                              ? AuraColors.success
                              : AuraColors.danger,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.delete_outline_rounded,
                          color: AuraColors.danger),
                      onPressed: () => _save(
                        _config.copyWith(
                          studentAccess: _config.studentAccess
                              .where((r) => r.id != rule.id)
                              .toList(),
                        ),
                        'Rule removed',
                      ),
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

  Widget _buildCounsellors() {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        AuraCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text('Add Counsellor',
                  style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w700,
                      color: AuraColors.ink)),
              const SizedBox(height: 12),
              TextField(
                controller: _cNameCtrl,
                decoration: const InputDecoration(labelText: 'Full Name *'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: _cSpecCtrl,
                decoration: const InputDecoration(labelText: 'Specialty *'),
              ),
              const SizedBox(height: 10),
              DropdownButtonFormField<String>(
                initialValue: _cCat,
                decoration: const InputDecoration(labelText: 'Category'),
                items: const [
                  DropdownMenuItem(value: 'Anxiety', child: Text('Anxiety')),
                  DropdownMenuItem(value: 'Exams', child: Text('Exams')),
                  DropdownMenuItem(
                      value: 'Relationships', child: Text('Relationships')),
                  DropdownMenuItem(value: 'Sleep', child: Text('Sleep')),
                ],
                onChanged: (v) => setState(() => _cCat = v ?? 'Anxiety'),
              ),
              const SizedBox(height: 14),
              ElevatedButton(
                onPressed: () {
                  if (_cNameCtrl.text.trim().isEmpty ||
                      _cSpecCtrl.text.trim().isEmpty) return;
                  final name = _cNameCtrl.text.trim();
                  final initials = name
                      .split(RegExp(r'\s+'))
                      .where((w) => w.isNotEmpty)
                      .take(2)
                      .map((w) => w[0].toUpperCase())
                      .join();
                  final item = AdminCounsellor(
                    id: 'c_${DateTime.now().millisecondsSinceEpoch}',
                    name: name,
                    initials: initials.isEmpty ? 'AC' : initials,
                    specialty: _cSpecCtrl.text.trim(),
                    category: _cCat,
                    rating: 4.9,
                    sessionsCount: 40,
                    nextAvailable: 'Tomorrow, 11:00 AM',
                    bio: 'Licensed campus wellbeing specialist.',
                  );
                  _cNameCtrl.clear();
                  _cSpecCtrl.clear();
                  _save(
                    _config
                        .copyWith(counsellors: [item, ..._config.counsellors]),
                    'Counsellor added',
                  );
                },
                child: const Text('Add Counsellor'),
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        ..._config.counsellors.map(
          (c) => AuraCard(
            margin: const EdgeInsets.only(bottom: 10),
            radius: 18,
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(c.name,
                          style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: AuraColors.ink)),
                      Text('${c.specialty} · ${c.category}',
                          style: const TextStyle(
                              fontSize: 12, color: AuraColors.primary)),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.delete_outline_rounded,
                      color: AuraColors.danger),
                  onPressed: () => _save(
                    _config.copyWith(
                      counsellors: _config.counsellors
                          .where((item) => item.id != c.id)
                          .toList(),
                    ),
                    'Counsellor removed',
                  ),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildControls() {
    final f = _config.features;
    return AuraCard(
      child: Column(
        children: [
          SwitchListTile(
            title: const Text('Venting Box',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.ventingEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(ventingEnabled: v)),
              'Updated Venting Box',
            ),
          ),
          SwitchListTile(
            title: const Text('Peer Support Circles',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.peerSupportEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(peerSupportEnabled: v)),
              'Updated Peer Support',
            ),
          ),
          SwitchListTile(
            title: const Text('Counsellors & Booking',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.counsellorsEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(counsellorsEnabled: v)),
              'Updated Counsellors',
            ),
          ),
          SwitchListTile(
            title: const Text('Video Calls',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.videoCallEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(videoCallEnabled: v)),
              'Updated Video Calls',
            ),
          ),
          SwitchListTile(
            title: const Text('Community Feed',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.communityEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(communityEnabled: v)),
              'Updated Community',
            ),
          ),
          SwitchListTile(
            title: const Text('Subscriptions & Razorpay',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.subscriptionsEnabled,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(subscriptionsEnabled: v)),
              'Updated Subscriptions',
            ),
          ),
          SwitchListTile(
            title: const Text('Allow New Student Signups',
                style: TextStyle(fontWeight: FontWeight.w600)),
            activeThumbColor: AuraColors.primary,
            value: f.allowNewSignups,
            onChanged: (v) => _save(
              _config.copyWith(features: f.copyWith(allowNewSignups: v)),
              'Updated Signup Access',
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAccount() {
    return AuraCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          const Text('Admin Login Credentials',
              style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w700,
                  color: AuraColors.ink)),
          const SizedBox(height: 6),
          Text(
            widget.configuredViaEnv
                ? 'Credentials are currently locked to server environment Secrets.'
                : 'Update your Admin sign-in email and password.',
            style: const TextStyle(fontSize: 13, color: AuraColors.muted),
          ),
          if (!widget.configuredViaEnv) ...[
            const SizedBox(height: 14),
            TextField(
              controller: _nextEmailCtrl,
              decoration: const InputDecoration(labelText: 'Admin Email'),
            ),
            const SizedBox(height: 10),
            TextField(
              controller: _nextPassCtrl,
              obscureText: true,
              decoration: const InputDecoration(
                  labelText: 'New Password (8+ characters)'),
            ),
            const SizedBox(height: 14),
            ElevatedButton(
              onPressed: () async {
                final email = _nextEmailCtrl.text.trim().toLowerCase();
                final pass = _nextPassCtrl.text.trim();
                if (!email.contains('@') || pass.length < 8) return;
                try {
                  final updated = await AdminSyncService.changeAdminCredentials(
                      _token, email, pass);
                  if (!mounted) return;
                  setState(() {
                    _token = updated.token;
                    _adminEmail = updated.adminEmail;
                  });
                  _nextPassCtrl.clear();
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(content: Text('Admin credentials updated')),
                  );
                } catch (e) {
                  if (!mounted) return;
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      backgroundColor: AuraColors.danger,
                      content: Text(
                          e.toString().replaceFirst('Exception: ', '')),
                    ),
                  );
                }
              },
              child: const Text('Update Admin Login'),
            ),
          ],
        ],
      ),
    );
  }
}
