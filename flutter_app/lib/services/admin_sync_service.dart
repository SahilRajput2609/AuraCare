import 'dart:convert';
import 'package:http/http.dart' as http;

class AdminFeatureFlags {
  final bool ventingEnabled;
  final bool peerSupportEnabled;
  final bool counsellorsEnabled;
  final bool communityEnabled;
  final bool videoCallEnabled;
  final bool subscriptionsEnabled;
  final bool allowNewSignups;

  const AdminFeatureFlags({
    this.ventingEnabled = true,
    this.peerSupportEnabled = true,
    this.counsellorsEnabled = true,
    this.communityEnabled = true,
    this.videoCallEnabled = true,
    this.subscriptionsEnabled = true,
    this.allowNewSignups = true,
  });

  factory AdminFeatureFlags.fromJson(Map<String, dynamic>? json) {
    if (json == null) return const AdminFeatureFlags();
    return AdminFeatureFlags(
      ventingEnabled: json['ventingEnabled'] != false,
      peerSupportEnabled: json['peerSupportEnabled'] != false,
      counsellorsEnabled: json['counsellorsEnabled'] != false,
      communityEnabled: json['communityEnabled'] != false,
      videoCallEnabled: json['videoCallEnabled'] != false,
      subscriptionsEnabled: json['subscriptionsEnabled'] != false,
      allowNewSignups: json['allowNewSignups'] != false,
    );
  }

  Map<String, dynamic> toJson() => {
        'ventingEnabled': ventingEnabled,
        'peerSupportEnabled': peerSupportEnabled,
        'counsellorsEnabled': counsellorsEnabled,
        'communityEnabled': communityEnabled,
        'videoCallEnabled': videoCallEnabled,
        'subscriptionsEnabled': subscriptionsEnabled,
        'allowNewSignups': allowNewSignups,
      };

  AdminFeatureFlags copyWith({
    bool? ventingEnabled,
    bool? peerSupportEnabled,
    bool? counsellorsEnabled,
    bool? communityEnabled,
    bool? videoCallEnabled,
    bool? subscriptionsEnabled,
    bool? allowNewSignups,
  }) {
    return AdminFeatureFlags(
      ventingEnabled: ventingEnabled ?? this.ventingEnabled,
      peerSupportEnabled: peerSupportEnabled ?? this.peerSupportEnabled,
      counsellorsEnabled: counsellorsEnabled ?? this.counsellorsEnabled,
      communityEnabled: communityEnabled ?? this.communityEnabled,
      videoCallEnabled: videoCallEnabled ?? this.videoCallEnabled,
      subscriptionsEnabled: subscriptionsEnabled ?? this.subscriptionsEnabled,
      allowNewSignups: allowNewSignups ?? this.allowNewSignups,
    );
  }
}

class AdminCounsellor {
  final String id;
  final String name;
  final String initials;
  final String specialty;
  final String category;
  final double rating;
  final int sessionsCount;
  final String nextAvailable;
  final String bio;

  const AdminCounsellor({
    required this.id,
    required this.name,
    required this.initials,
    required this.specialty,
    required this.category,
    required this.rating,
    required this.sessionsCount,
    required this.nextAvailable,
    required this.bio,
  });

  factory AdminCounsellor.fromJson(Map<String, dynamic> json) {
    return AdminCounsellor(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      initials: (json['initials'] ?? 'AC').toString(),
      specialty: (json['specialty'] ?? 'Student Support').toString(),
      category: (json['category'] ?? 'Anxiety').toString(),
      rating: (json['rating'] is num) ? (json['rating'] as num).toDouble() : 4.8,
      sessionsCount: (json['sessionsCount'] is num)
          ? (json['sessionsCount'] as num).toInt()
          : 40,
      nextAvailable: (json['nextAvailable'] ?? 'Tomorrow, 11:00 AM').toString(),
      bio: (json['bio'] ?? '').toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'initials': initials,
        'specialty': specialty,
        'category': category,
        'rating': rating,
        'sessionsCount': sessionsCount,
        'nextAvailable': nextAvailable,
        'bio': bio,
      };
}

class AdminHelpline {
  final String id;
  final String name;
  final String number;
  final String subtitle;

  const AdminHelpline({
    required this.id,
    required this.name,
    required this.number,
    required this.subtitle,
  });

  factory AdminHelpline.fromJson(Map<String, dynamic> json) {
    return AdminHelpline(
      id: (json['id'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      number: (json['number'] ?? '').toString(),
      subtitle: (json['subtitle'] ?? '24/7 Support').toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'number': number,
        'subtitle': subtitle,
      };
}

class AdminBroadcast {
  final String id;
  final String title;
  final String message;
  final String createdAt;

  const AdminBroadcast({
    required this.id,
    required this.title,
    required this.message,
    required this.createdAt,
  });

  factory AdminBroadcast.fromJson(Map<String, dynamic> json) {
    return AdminBroadcast(
      id: (json['id'] ?? '').toString(),
      title: (json['title'] ?? '').toString(),
      message: (json['message'] ?? '').toString(),
      createdAt: (json['createdAt'] ?? '').toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'message': message,
        'createdAt': createdAt,
      };
}

class StudentFeatureAccess {
  final bool venting;
  final bool peerSupport;
  final bool counselling;
  final bool community;
  final bool videoCall;

  const StudentFeatureAccess({
    this.venting = true,
    this.peerSupport = true,
    this.counselling = true,
    this.community = true,
    this.videoCall = true,
  });

  factory StudentFeatureAccess.fromJson(Map<String, dynamic>? json) {
    if (json == null) return const StudentFeatureAccess();
    return StudentFeatureAccess(
      venting: json['venting'] != false,
      peerSupport: json['peerSupport'] != false,
      counselling: json['counselling'] != false,
      community: json['community'] != false,
      videoCall: json['videoCall'] != false,
    );
  }

  Map<String, dynamic> toJson() => {
        'venting': venting,
        'peerSupport': peerSupport,
        'counselling': counselling,
        'community': community,
        'videoCall': videoCall,
      };

  StudentFeatureAccess copyWith({
    bool? venting,
    bool? peerSupport,
    bool? counselling,
    bool? community,
    bool? videoCall,
  }) {
    return StudentFeatureAccess(
      venting: venting ?? this.venting,
      peerSupport: peerSupport ?? this.peerSupport,
      counselling: counselling ?? this.counselling,
      community: community ?? this.community,
      videoCall: videoCall ?? this.videoCall,
    );
  }
}

class StudentAccessRule {
  final String id;
  final String identifier;
  final String name;
  final String status;
  final String grantedPlan;
  final StudentFeatureAccess features;
  final String? notes;
  final String updatedAt;

  const StudentAccessRule({
    required this.id,
    required this.identifier,
    required this.name,
    required this.status,
    required this.grantedPlan,
    required this.features,
    this.notes,
    required this.updatedAt,
  });

  factory StudentAccessRule.fromJson(Map<String, dynamic> json) {
    return StudentAccessRule(
      id: (json['id'] ?? '').toString(),
      identifier: (json['identifier'] ?? '').toString(),
      name: (json['name'] ?? '').toString(),
      status: json['status'] == 'suspended' ? 'suspended' : 'active',
      grantedPlan: (json['grantedPlan'] ?? 'default').toString(),
      features: StudentFeatureAccess.fromJson(
        json['features'] is Map<String, dynamic>
            ? json['features'] as Map<String, dynamic>
            : null,
      ),
      notes: json['notes']?.toString(),
      updatedAt: (json['updatedAt'] ?? '').toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'identifier': identifier,
        'name': name,
        'status': status,
        'grantedPlan': grantedPlan,
        'features': features.toJson(),
        if (notes != null && notes!.isNotEmpty) 'notes': notes,
        'updatedAt': updatedAt,
      };
}

class AdminConfigModel {
  final AdminFeatureFlags features;
  final List<AdminCounsellor> counsellors;
  final List<StudentAccessRule> studentAccess;
  final List<AdminHelpline> helplines;
  final List<String> removedPostIds;
  final List<AdminBroadcast> broadcasts;
  final String updatedAt;

  const AdminConfigModel({
    required this.features,
    required this.counsellors,
    required this.studentAccess,
    required this.helplines,
    required this.removedPostIds,
    required this.broadcasts,
    required this.updatedAt,
  });

  factory AdminConfigModel.defaults() => AdminConfigModel(
        features: const AdminFeatureFlags(),
        counsellors: const [
          AdminCounsellor(
            id: 'c_ananya',
            name: 'Dr. Ananya Sharma',
            initials: 'AS',
            specialty: 'Stress & Anxiety',
            category: 'Anxiety',
            rating: 4.9,
            sessionsCount: 120,
            nextAvailable: 'Today, 4:00 PM',
            bio:
                'Helps college and high school students manage overwhelm, panic, and daily anxiety.',
          ),
          AdminCounsellor(
            id: 'c_rohit',
            name: 'Mr. Rohit Verma',
            initials: 'RV',
            specialty: 'Exam Stress & Focus',
            category: 'Exams',
            rating: 4.8,
            sessionsCount: 95,
            nextAvailable: 'Tomorrow, 10:00 AM',
            bio:
                'Supports students with test pressure, academic confidence, and balanced study routines.',
          ),
          AdminCounsellor(
            id: 'c_priya',
            name: 'Ms. Priya Nair',
            initials: 'PN',
            specialty: 'Relationships & Confidence',
            category: 'Relationships',
            rating: 4.9,
            sessionsCount: 80,
            nextAvailable: 'Today, 6:00 PM',
            bio:
                'Warm, non-judgmental support for friendships, family expectations, and self-esteem.',
          ),
          AdminCounsellor(
            id: 'c_kabir',
            name: 'Dr. Kabir Singh',
            initials: 'KS',
            specialty: 'Sleep & Overthinking',
            category: 'Sleep',
            rating: 4.7,
            sessionsCount: 150,
            nextAvailable: 'Tomorrow, 11:00 AM',
            bio:
                'Guides students out of late-night rumination loops and restores healthy sleep habits.',
          ),
        ],
        studentAccess: const [],
        helplines: const [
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
        removedPostIds: const [],
        broadcasts: const [],
        updatedAt: DateTime.now().toIso8601String(),
      );

  factory AdminConfigModel.fromJson(Map<String, dynamic> json) {
    final defaults = AdminConfigModel.defaults();
    final counsellorsList = json['counsellors'] is List
        ? (json['counsellors'] as List)
            .whereType<Map>()
            .map((e) => AdminCounsellor.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : defaults.counsellors;

    final helplinesList = json['helplines'] is List
        ? (json['helplines'] as List)
            .whereType<Map>()
            .map((e) => AdminHelpline.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : defaults.helplines;

    final accessList = json['studentAccess'] is List
        ? (json['studentAccess'] as List)
            .whereType<Map>()
            .map((e) => StudentAccessRule.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : <StudentAccessRule>[];

    final broadcastsList = json['broadcasts'] is List
        ? (json['broadcasts'] as List)
            .whereType<Map>()
            .map((e) => AdminBroadcast.fromJson(Map<String, dynamic>.from(e)))
            .toList()
        : <AdminBroadcast>[];

    final removedIds = json['removedPostIds'] is List
        ? (json['removedPostIds'] as List).map((e) => e.toString()).toList()
        : <String>[];

    return AdminConfigModel(
      features: AdminFeatureFlags.fromJson(
        json['features'] is Map<String, dynamic>
            ? json['features'] as Map<String, dynamic>
            : null,
      ),
      counsellors: counsellorsList,
      studentAccess: accessList,
      helplines: helplinesList,
      removedPostIds: removedIds,
      broadcasts: broadcastsList,
      updatedAt: (json['updatedAt'] ?? DateTime.now().toIso8601String()).toString(),
    );
  }

  Map<String, dynamic> toJson() => {
        'features': features.toJson(),
        'counsellors': counsellors.map((c) => c.toJson()).toList(),
        'studentAccess': studentAccess.map((s) => s.toJson()).toList(),
        'helplines': helplines.map((h) => h.toJson()).toList(),
        'removedPostIds': removedPostIds,
        'broadcasts': broadcasts.map((b) => b.toJson()).toList(),
        'updatedAt': updatedAt,
      };

  AdminConfigModel copyWith({
    AdminFeatureFlags? features,
    List<AdminCounsellor>? counsellors,
    List<StudentAccessRule>? studentAccess,
    List<AdminHelpline>? helplines,
    List<String>? removedPostIds,
    List<AdminBroadcast>? broadcasts,
  }) {
    return AdminConfigModel(
      features: features ?? this.features,
      counsellors: counsellors ?? this.counsellors,
      studentAccess: studentAccess ?? this.studentAccess,
      helplines: helplines ?? this.helplines,
      removedPostIds: removedPostIds ?? this.removedPostIds,
      broadcasts: broadcasts ?? this.broadcasts,
      updatedAt: DateTime.now().toIso8601String(),
    );
  }
}

class AdminStatusResult {
  final bool configuredViaEnv;
  final bool initialized;

  const AdminStatusResult({
    required this.configuredViaEnv,
    required this.initialized,
  });
}

class AdminAuthResult {
  final String token;
  final String adminEmail;
  final bool configuredViaEnv;

  const AdminAuthResult({
    required this.token,
    required this.adminEmail,
    required this.configuredViaEnv,
  });
}

class AdminSyncService {
  static const String _apiBaseUrl =
      String.fromEnvironment('API_BASE_URL', defaultValue: '');

  static AdminConfigModel currentPublicConfig = AdminConfigModel.defaults();
  static StudentAccessRule? currentStudentAccess;

  static Uri _uri(String path) => Uri.parse('$_apiBaseUrl$path');

  static bool get hasBackend => _apiBaseUrl.isNotEmpty;

  static Future<AdminConfigModel> fetchPublicConfig() async {
    if (_apiBaseUrl.isEmpty) return currentPublicConfig;
    try {
      final res = await http
          .get(_uri('/api/admin/public-config'))
          .timeout(const Duration(seconds: 6));
      if (res.statusCode == 200) {
        final decoded = jsonDecode(res.body) as Map<String, dynamic>;
        currentPublicConfig = AdminConfigModel.fromJson(decoded);
      }
    } catch (_) {}
    return currentPublicConfig;
  }

  static Future<StudentAccessRule?> checkStudentAccess(
      List<String?> identifiers) async {
    final clean = identifiers
        .whereType<String>()
        .map((e) => e.trim())
        .where((e) => e.isNotEmpty)
        .toList();
    if (_apiBaseUrl.isEmpty || clean.isEmpty) return null;
    try {
      final res = await http
          .post(
            _uri('/api/student/access-check'),
            headers: {'Content-Type': 'application/json'},
            body: jsonEncode({'identifiers': clean}),
          )
          .timeout(const Duration(seconds: 6));
      if (res.statusCode == 200) {
        final decoded = jsonDecode(res.body) as Map<String, dynamic>;
        if (decoded['rule'] is Map<String, dynamic>) {
          currentStudentAccess = StudentAccessRule.fromJson(
            decoded['rule'] as Map<String, dynamic>,
          );
          return currentStudentAccess;
        }
      }
    } catch (_) {}
    currentStudentAccess = null;
    return null;
  }

  static Future<AdminStatusResult> getAdminStatus() async {
    if (_apiBaseUrl.isEmpty) {
      throw Exception('Server URL is not configured for Admin login.');
    }
    final res = await http
        .get(_uri('/api/admin/status'))
        .timeout(const Duration(seconds: 8));
    if (res.statusCode != 200) {
      throw Exception('Unable to reach AuraCare Admin server.');
    }
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    return AdminStatusResult(
      configuredViaEnv: decoded['configuredViaEnv'] == true,
      initialized: decoded['initialized'] == true,
    );
  }

  static Future<AdminAuthResult> setupAdmin(
      String email, String password) async {
    final res = await http
        .post(
          _uri('/api/admin/setup'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 8));
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(decoded['error'] ?? 'Could not complete Admin setup.');
    }
    return AdminAuthResult(
      token: decoded['token'].toString(),
      adminEmail: decoded['adminEmail'].toString(),
      configuredViaEnv: decoded['configuredViaEnv'] == true,
    );
  }

  static Future<AdminAuthResult> loginAdmin(
      String email, String password) async {
    final res = await http
        .post(
          _uri('/api/admin/login'),
          headers: {'Content-Type': 'application/json'},
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 8));
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(decoded['error'] ?? 'Invalid admin credentials.');
    }
    return AdminAuthResult(
      token: decoded['token'].toString(),
      adminEmail: decoded['adminEmail'].toString(),
      configuredViaEnv: decoded['configuredViaEnv'] == true,
    );
  }

  static Future<AdminAuthResult> changeAdminCredentials(
    String token,
    String email,
    String password,
  ) async {
    final res = await http
        .post(
          _uri('/api/admin/change-credentials'),
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer $token',
          },
          body: jsonEncode({'email': email, 'password': password}),
        )
        .timeout(const Duration(seconds: 8));
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200) {
      throw Exception(decoded['error'] ?? 'Could not update credentials.');
    }
    return AdminAuthResult(
      token: decoded['token'].toString(),
      adminEmail: decoded['adminEmail'].toString(),
      configuredViaEnv: false,
    );
  }

  static Future<AdminConfigModel> fetchFullConfig(String token) async {
    final res = await http
        .get(
          _uri('/api/admin/config'),
          headers: {'Authorization': 'Bearer $token'},
        )
        .timeout(const Duration(seconds: 8));
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200 || decoded['config'] == null) {
      throw Exception(decoded['error'] ?? 'Unable to load Admin console.');
    }
    return AdminConfigModel.fromJson(
      decoded['config'] as Map<String, dynamic>,
    );
  }

  static Future<AdminConfigModel> saveConfig(
    String token,
    AdminConfigModel config,
  ) async {
    final res = await http
        .put(
          _uri('/api/admin/config'),
          headers: {
            'Content-Type': 'application/json',
            'Authorization': 'Bearer $token',
          },
          body: jsonEncode({'config': config.toJson()}),
        )
        .timeout(const Duration(seconds: 8));
    final decoded = jsonDecode(res.body) as Map<String, dynamic>;
    if (res.statusCode != 200 || decoded['config'] == null) {
      throw Exception(decoded['error'] ?? 'Unable to save Admin changes.');
    }
    final saved = AdminConfigModel.fromJson(
      decoded['config'] as Map<String, dynamic>,
    );
    currentPublicConfig = saved;
    return saved;
  }
}
