import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Booking,
  CommunityPost,
  JournalEntry,
  MoodType,
  UserProfile,
  VentEntry,
} from '../types/auracare';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!supabaseUrl || !supabaseAnonKey) return null;
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey);
  }
  return client;
}

export const SupabaseService = {
  isConfigured(): boolean {
    return Boolean(supabaseUrl && supabaseAnonKey);
  },

  async signIn(email: string, password: string) {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data.user;
  },

  async signUp(email: string, password: string) {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw error;
    return data.user;
  },

  async signOut() {
    const sb = getSupabaseClient();
    if (!sb) return;
    await sb.auth.signOut().catch(() => {});
  },

  async saveMood(mood: MoodType) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getUser();
    await sb
      .from('mood_checkins')
      .insert({
        user_id: data.user?.id ?? null,
        mood,
      })
      .then(() => undefined, () => undefined);
  },

  async saveVent(vent: VentEntry): Promise<boolean> {
    const sb = getSupabaseClient();
    if (!sb) return false;
    const { data } = await sb.auth.getUser();
    const userId = data.user?.id ?? null;

    const { error } = await sb.from('vents').insert({
      user_id: userId,
      topic: vent.topic,
      content: vent.content,
      shared_to_community: vent.sharedToCommunity,
    });

    if (!error) return true;

    const fallback = await sb.from('vents').insert({
      user_id: userId,
      content: vent.content,
    });
    return !fallback.error;
  },

  async fetchVents(): Promise<VentEntry[]> {
    const sb = getSupabaseClient();
    if (!sb) return [];
    const { data, error } = await sb
      .from('vents')
      .select('id, topic, content, shared_to_community, created_at')
      .order('created_at', { ascending: false })
      .limit(25);
    if (error || !data) return [];
    return data.map((row) => ({
      id: String(row.id ?? `sb_${Date.now()}`),
      topic: typeof row.topic === 'string' && row.topic ? row.topic : 'Just Venting',
      content: String(row.content ?? ''),
      sharedToCommunity: Boolean(row.shared_to_community),
      createdAt: String(row.created_at ?? new Date().toISOString()),
    }));
  },

  async saveBooking(booking: Booking) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getUser();
    await sb
      .from('bookings')
      .insert({
        user_id: data.user?.id ?? null,
        counsellor_name: booking.counsellorName,
        specialty: booking.specialty,
        date_label: booking.dateLabel,
        slot: booking.slot,
        format: booking.format,
        note: booking.note ?? null,
      })
      .then(() => undefined, () => undefined);
  },

  async saveCommunityPost(post: CommunityPost) {
    const sb = getSupabaseClient();
    if (!sb) return;
    await sb
      .from('community_posts')
      .insert({
        title: post.title,
        body: post.body,
        category: post.category,
      })
      .then(() => undefined, () => undefined);
  },

  async saveJournalEntry(entry: JournalEntry) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getUser();
    await sb
      .from('journal_entries')
      .insert({
        user_id: data.user?.id ?? null,
        title: entry.title,
        content: entry.content,
        mood: entry.mood,
      })
      .then(() => undefined, () => undefined);
  },

  async saveStudentProfile(profile: UserProfile) {
    const sb = getSupabaseClient();
    if (!sb) return;
    const { data } = await sb.auth.getUser();
    const userId = data.user?.id ?? profile.id;
    await sb
      .from('student_profiles')
      .upsert({
        id: userId,
        name: profile.name,
        email: profile.email ?? null,
        phone: profile.phone ?? null,
        school: profile.school,
        grade_or_year: profile.gradeOrYear ?? null,
        dob: profile.dob ?? null,
        age: profile.age ?? null,
        gender: profile.gender ?? null,
        city: profile.city ?? null,
        emergency_contact_name: profile.emergencyContactName ?? null,
        emergency_contact_phone: profile.emergencyContactPhone ?? null,
        bio: profile.bio ?? null,
        profile_completed: Boolean(profile.profileCompleted),
        updated_at: new Date().toISOString(),
      })
      .then(() => undefined, () => undefined);
  },

  async fetchStudentProfile(userId: string): Promise<Partial<UserProfile> | null> {
    const sb = getSupabaseClient();
    if (!sb) return null;
    const { data, error } = await sb
      .from('student_profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error || !data) return null;
    return {
      name: typeof data.name === 'string' ? data.name : undefined,
      school: typeof data.school === 'string' ? data.school : undefined,
      gradeOrYear: typeof data.grade_or_year === 'string' ? data.grade_or_year : undefined,
      dob: typeof data.dob === 'string' ? data.dob : undefined,
      age: typeof data.age === 'number' ? data.age : undefined,
      gender: data.gender as UserProfile['gender'] | undefined,
      city: typeof data.city === 'string' ? data.city : undefined,
      emergencyContactName:
        typeof data.emergency_contact_name === 'string'
          ? data.emergency_contact_name
          : undefined,
      emergencyContactPhone:
        typeof data.emergency_contact_phone === 'string'
          ? data.emergency_contact_phone
          : undefined,
      bio: typeof data.bio === 'string' ? data.bio : undefined,
      profileCompleted: Boolean(data.profile_completed),
    };
  },
};
