import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  type ConfirmationResult,
} from 'firebase/auth';
import { get, getDatabase, limitToLast, push, query, ref, set } from 'firebase/database';
import type { Booking, MoodType, UserProfile, VentEntry } from '../types/auracare';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

let appInstance: FirebaseApp | null = null;
let confirmationResultRef: ConfirmationResult | null = null;

function getFirebaseApp(): FirebaseApp | null {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) return null;
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  }
  return appInstance;
}

export const FirebaseService = {
  isConfigured(): boolean {
    return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
  },

  async signInWithGoogle() {
    const app = getFirebaseApp();
    if (!app) return null;
    const auth = getAuth(app);
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return result.user;
  },

  async sendPhoneOtp(phoneNumber: string, recaptchaContainerId: string): Promise<boolean> {
    const app = getFirebaseApp();
    if (!app) return false;
    const auth = getAuth(app);
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: 'invisible',
    });
    confirmationResultRef = await signInWithPhoneNumber(auth, phoneNumber, verifier);
    return true;
  },

  async verifyPhoneOtp(code: string) {
    if (!confirmationResultRef) return null;
    const result = await confirmationResultRef.confirm(code);
    return result.user;
  },

  async signOut() {
    const app = getFirebaseApp();
    if (!app) return;
    const auth = getAuth(app);
    await firebaseSignOut(auth).catch(() => {});
  },

  async saveMood(mood: MoodType) {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return;
    try {
      const db = getDatabase(app);
      const moodRef = push(ref(db, 'moods'));
      await set(moodRef, {
        mood,
        time: new Date().toISOString(),
      });
    } catch {
      // Non-blocking sync
    }
  },

  async saveVent(vent: VentEntry) {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return;
    try {
      const db = getDatabase(app);
      const ventRef = push(ref(db, 'vents'));
      await set(ventRef, vent);
    } catch {
      // Non-blocking sync
    }
  },

  async fetchVents(): Promise<VentEntry[]> {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return [];
    try {
      const db = getDatabase(app);
      const snap = await get(query(ref(db, 'vents'), limitToLast(25)));
      if (!snap.exists()) return [];
      const val = snap.val() as Record<string, Partial<VentEntry>>;
      return Object.entries(val)
        .map(([key, item]) => ({
          id: item.id || key,
          topic: item.topic || 'Just Venting',
          content: item.content || '',
          sharedToCommunity: Boolean(item.sharedToCommunity),
          createdAt: item.createdAt || new Date().toISOString(),
        }))
        .reverse();
    } catch {
      return [];
    }
  },

  async saveBooking(booking: Booking) {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return;
    try {
      const db = getDatabase(app);
      const bookingRef = push(ref(db, 'bookings'));
      await set(bookingRef, booking);
    } catch {
      // Non-blocking sync
    }
  },

  async saveStudentProfile(profile: UserProfile) {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return;
    try {
      const db = getDatabase(app);
      const safeKey = profile.id.replace(/[.#$[\]]/g, '_');
      await set(ref(db, `student_profiles/${safeKey}`), {
        ...profile,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      // Non-blocking sync
    }
  },

  async fetchStudentProfile(userId: string): Promise<Partial<UserProfile> | null> {
    const app = getFirebaseApp();
    if (!app || !firebaseConfig.databaseURL) return null;
    try {
      const db = getDatabase(app);
      const safeKey = userId.replace(/[.#$[\]]/g, '_');
      const snap = await get(ref(db, `student_profiles/${safeKey}`));
      if (!snap.exists()) return null;
      return snap.val() as Partial<UserProfile>;
    } catch {
      return null;
    }
  },
};
