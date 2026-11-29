import 'package:firebase_database/firebase_database.dart';

class FirebaseService {
  static final db = FirebaseDatabase.instance.ref();

  static Future<void> saveMood(String mood) async {
    await db.child('moods').push().set({
      'mood': mood,
      'time': DateTime.now().toString(),
    });
  }
}
