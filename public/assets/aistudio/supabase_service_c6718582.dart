import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  static Future<void> init() async {
    await Supabase.initialize(
      url: 'https://rnzzijbytvzoostywicr.supabase.co',
      anonKey: 'sb_publishable_7R5Os4KUVGM4tm1FjnpepQ_SxaCiwZG',
    );
  }

  static SupabaseClient get client => Supabase.instance.client;

  static Future<AuthResponse> signUp(String email, String password) async {
    return await client.auth.signUp(email: email, password: password);
  }

  static Future<AuthResponse> signIn(String email, String password) async {
    return await client.auth
        .signInWithPassword(email: email, password: password);
  }

  static Future<void> signOut() async => await client.auth.signOut();

  static Future<void> saveMood(String mood) async {
    await client.from('mood_checkins').insert({
      'user_id': client.auth.currentUser?.id,
      'mood': mood,
    });
  }
}
