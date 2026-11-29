import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  static const String _supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const String _supabaseAnonKey = String.fromEnvironment('SUPABASE_ANON_KEY');
  static bool _initialized = false;

  static Future<void> init() async {
    if (_supabaseUrl.isEmpty || _supabaseAnonKey.isEmpty) return;
    await Supabase.initialize(
      url: _supabaseUrl,
      anonKey: _supabaseAnonKey,
    );
    _initialized = true;
  }

  static bool get isReady => _initialized;
  static SupabaseClient get client => Supabase.instance.client;

  static Future<AuthResponse?> signUp(String email, String password) async {
    if (!_initialized) return null;
    return await client.auth.signUp(email: email, password: password);
  }

  static Future<AuthResponse?> signIn(String email, String password) async {
    if (!_initialized) return null;
    return await client.auth.signInWithPassword(email: email, password: password);
  }

  static Future<void> signOut() async {
    if (!_initialized) return;
    await client.auth.signOut();
  }

  static Future<void> saveMood(String mood) async {
    if (!_initialized) return;
    try {
      await client.from('mood_checkins').insert({
        'user_id': client.auth.currentUser?.id,
        'mood': mood,
      });
    } catch (_) {}
  }

  static Future<void> saveVent({
    required String topic,
    required String content,
    required bool shareToCommunity,
  }) async {
    if (!_initialized) return;
    final userId = client.auth.currentUser?.id;
    try {
      await client.from('vents').insert({
        'user_id': userId,
        'topic': topic,
        'content': content,
        'shared_to_community': shareToCommunity,
      });
    } catch (_) {
      try {
        await client.from('vents').insert({
          'user_id': userId,
          'content': content,
        });
      } catch (_) {}
    }
  }

  static Future<List<Map<String, dynamic>>> getVents() async {
    if (!_initialized) return [];
    try {
      final rows = await client
          .from('vents')
          .select()
          .order('created_at', ascending: false)
          .limit(25);
      return List<Map<String, dynamic>>.from(rows);
    } catch (_) {
      return [];
    }
  }

  static Future<void> saveBooking({
    required String counsellorName,
    required String specialty,
    required String dateLabel,
    required String slot,
    required String format,
    String? note,
  }) async {
    if (!_initialized) return;
    try {
      await client.from('bookings').insert({
        'user_id': client.auth.currentUser?.id,
        'counsellor_name': counsellorName,
        'specialty': specialty,
        'date_label': dateLabel,
        'slot': slot,
        'format': format,
        'note': note,
      });
    } catch (_) {}
  }

  static Future<void> saveCommunityPost({
    required String title,
    required String body,
    required String category,
  }) async {
    if (!_initialized) return;
    try {
      await client.from('community_posts').insert({
        'title': title,
        'body': body,
        'category': category,
      });
    } catch (_) {}
  }

  static Future<void> saveJournalEntry({
    required String title,
    required String content,
    required String mood,
  }) async {
    if (!_initialized) return;
    try {
      await client.from('journal_entries').insert({
        'user_id': client.auth.currentUser?.id,
        'title': title,
        'content': content,
        'mood': mood,
      });
    } catch (_) {}
  }
  static Future<void> saveStudentProfile(Map<String, dynamic> profile) async {
    if (!_initialized) return;
    try {
      await client.from('student_profiles').upsert({
        'id': client.auth.currentUser?.id,
        'name': profile['name'],
        'email': profile['email'],
        'phone': profile['phone'],
        'school': profile['school'],
        'grade_or_year': profile['gradeOrYear'],
        'dob': profile['dob'],
        'age': profile['age'],
        'gender': profile['gender'],
        'city': profile['city'],
        'emergency_contact_name': profile['emergencyContactName'],
        'emergency_contact_phone': profile['emergencyContactPhone'],
        'bio': profile['bio'],
        'profile_completed': true,
        'updated_at': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<Map<String, dynamic>?> getStudentProfile() async {
    if (!_initialized) return null;
    try {
      final uid = client.auth.currentUser?.id;
      if (uid == null) return null;
      final row = await client
          .from('student_profiles')
          .select()
          .eq('id', uid)
          .maybeSingle();
      return row;
    } catch (_) {
      return null;
    }
  }
}
