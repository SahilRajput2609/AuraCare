import 'package:firebase_auth/firebase_auth.dart';
import 'package:firebase_database/firebase_database.dart';
import 'package:google_sign_in/google_sign_in.dart';

class FirebaseService {
  static final DatabaseReference db = FirebaseDatabase.instance.ref();

  static String get _uid => FirebaseAuth.instance.currentUser?.uid ?? 'anonymous';

  static Future<void> saveMood(String mood) async {
    try {
      await db.child('moods').child(_uid).push().set({
        'mood': mood,
        'time': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<void> saveVent({
    required String topic,
    required String content,
    required bool shareToCommunity,
  }) async {
    try {
      await db.child('vents').push().set({
        'user_id': _uid,
        'topic': topic,
        'content': content,
        'shared_to_community': shareToCommunity,
        'time': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<List<Map<String, dynamic>>> getVents() async {
    try {
      final snapshot = await db.child('vents').limitToLast(25).get();
      if (!snapshot.exists || snapshot.value is! Map) return [];
      final raw = Map<dynamic, dynamic>.from(snapshot.value as Map);
      return raw.values
          .whereType<Map>()
          .map((e) => Map<String, dynamic>.from(e))
          .toList()
          .reversed
          .toList();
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
    try {
      await db.child('bookings').child(_uid).push().set({
        'counsellor': counsellorName,
        'specialty': specialty,
        'date': dateLabel,
        'slot': slot,
        'format': format,
        'note': note ?? '',
        'time': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<void> saveCommunityPost({
    required String title,
    required String body,
    required String category,
  }) async {
    try {
      await db.child('community_posts').push().set({
        'title': title,
        'body': body,
        'category': category,
        'time': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<void> saveJournalEntry({
    required String title,
    required String content,
    required String mood,
  }) async {
    try {
      await db.child('journal').child(_uid).push().set({
        'title': title,
        'content': content,
        'mood': mood,
        'time': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Map<String, dynamic>? cachedProfile;

  static Future<void> saveStudentProfile(Map<String, dynamic> profile) async {
    cachedProfile = Map<String, dynamic>.from(profile);
    try {
      await db.child('student_profiles').child(_uid).set({
        ...profile,
        'updatedAt': DateTime.now().toIso8601String(),
      });
    } catch (_) {}
  }

  static Future<Map<String, dynamic>?> getStudentProfile() async {
    if (cachedProfile != null) return cachedProfile;
    try {
      final snap = await db.child('student_profiles').child(_uid).get();
      if (snap.exists && snap.value is Map) {
        cachedProfile = Map<String, dynamic>.from(snap.value as Map);
        return cachedProfile;
      }
    } catch (_) {}
    return null;
  }

  static Future<void> signOut() async {
    cachedProfile = null;
    try {
      await GoogleSignIn().signOut();
    } catch (_) {}
    try {
      await FirebaseAuth.instance.signOut();
    } catch (_) {}
  }
}
