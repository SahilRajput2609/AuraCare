import type {
  AppNotification,
  AppSettings,
  Booking,
  CommunityPost,
  Counsellor,
  JournalEntry,
  MoodEntry,
  MoodType,
  PeerMessage,
  SubscriptionState,
  UserProfile,
  VentEntry,
} from '../types/auracare';

export const MOOD_SCORE_MAP: Record<MoodType, number> = {
  Happy: 92,
  Calm: 80,
  Neutral: 62,
  Stressed: 42,
  Sad: 32,
  Overwhelmed: 24,
};

export const COUNSELLORS: Counsellor[] = [
  {
    id: 'ananya',
    name: 'Dr. Ananya Sharma',
    initials: 'AS',
    specialty: 'Stress & Anxiety',
    category: 'Anxiety',
    rating: 4.9,
    sessionsCount: 120,
    nextAvailable: 'Today, 10:00 AM',
    bio: 'Clinical psychologist specializing in student burnout, panic spirals, and calming cognitive routines.',
  },
  {
    id: 'rohit',
    name: 'Mr. Rohit Verma',
    initials: 'RV',
    specialty: 'Exam Stress',
    category: 'Exams',
    rating: 4.8,
    sessionsCount: 95,
    nextAvailable: 'Today, 02:00 PM',
    bio: 'Academic wellness coach helping students manage test anxiety, focus blocks, and study-life balance.',
  },
  {
    id: 'priya',
    name: 'Ms. Priya Nair',
    initials: 'PN',
    specialty: 'Relationships & Confidence',
    category: 'Relationships',
    rating: 4.9,
    sessionsCount: 80,
    nextAvailable: 'Tomorrow, 11:00 AM',
    bio: 'Counselling therapist focused on peer dynamics, self-esteem, and navigating family expectations.',
  },
  {
    id: 'kabir',
    name: 'Dr. Kabir Singh',
    initials: 'KS',
    specialty: 'Sleep & Overthinking',
    category: 'Sleep',
    rating: 4.7,
    sessionsCount: 150,
    nextAvailable: 'Tomorrow, 04:00 PM',
    bio: 'Behavioral specialist supporting healthier sleep cycles, late-night rumination relief, and digital rest.',
  },
];

const DB_NAME = 'auracare_db_v1';
const STORE_NAME = 'app_state';
const STATE_KEY = 'snapshot';

export interface PersistedAuraState {
  user: UserProfile | null;
  savedProfiles: Record<string, UserProfile>;
  moods: MoodEntry[];
  vents: VentEntry[];
  bookings: Booking[];
  communityPosts: CommunityPost[];
  peerMessages: PeerMessage[];
  journalEntries: JournalEntry[];
  notifications: AppNotification[];
  subscription: SubscriptionState;
  settings: AppSettings;
}

export function getProfileStorageKey(user: Pick<UserProfile, 'id' | 'email' | 'phone'>): string {
  if (user.email) return `email:${user.email.trim().toLowerCase()}`;
  if (user.phone) return `phone:${user.phone.replace(/\s+/g, '')}`;
  return `id:${user.id}`;
}

export function calculateAgeFromDob(dob: string): number | undefined {
  if (!dob) return undefined;
  const birth = new Date(`${dob}T00:00:00`);
  if (Number.isNaN(birth.getTime())) return undefined;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : undefined;
}

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

export function getDefaultState(): PersistedAuraState {
  return {
    user: null,
    savedProfiles: {},
    moods: [
      { id: 'm_30_1', mood: 'Neutral', score: 62, createdAt: daysAgoIso(28) },
      { id: 'm_30_2', mood: 'Stressed', score: 42, createdAt: daysAgoIso(25) },
      { id: 'm_30_3', mood: 'Calm', score: 80, createdAt: daysAgoIso(22) },
      { id: 'm_30_4', mood: 'Happy', score: 92, createdAt: daysAgoIso(19) },
      { id: 'm_30_5', mood: 'Sad', score: 32, createdAt: daysAgoIso(16) },
      { id: 'm_30_6', mood: 'Neutral', score: 62, createdAt: daysAgoIso(13) },
      { id: 'm_30_7', mood: 'Calm', score: 80, createdAt: daysAgoIso(10) },
      { id: 'm_30_8', mood: 'Happy', score: 92, createdAt: daysAgoIso(8) },
      { id: 'm1', mood: 'Neutral', score: 62, createdAt: daysAgoIso(6) },
      { id: 'm2', mood: 'Calm', score: 80, createdAt: daysAgoIso(5) },
      { id: 'm3', mood: 'Stressed', score: 42, createdAt: daysAgoIso(4) },
      { id: 'm4', mood: 'Happy', score: 92, createdAt: daysAgoIso(3) },
      { id: 'm5', mood: 'Calm', score: 80, createdAt: daysAgoIso(2) },
      { id: 'm6', mood: 'Calm', score: 80, createdAt: daysAgoIso(1) },
      { id: 'm7', mood: 'Calm', score: 80, createdAt: new Date().toISOString() },
    ],
    vents: [],
    bookings: [],
    communityPosts: [
      {
        id: 'p1',
        title: 'Feeling stressed before exams',
        body: 'Midterms are three days away and every time I open my notes my mind goes blank. Taking 20-minute study chunks helps a little.',
        category: 'Exams',
        createdAtLabel: '2h ago',
        supportCount: 18,
        supportedByMe: false,
        replies: [
          {
            id: 'r1',
            author: 'Anonymous Owl',
            content: 'You are doing better than you think. One chapter at a time — take a 5 minute water break.',
            createdAt: '1h ago',
          },
          {
            id: 'r2',
            author: 'Anonymous Fern',
            content: '20-minute chunks saved me last semester too. Sending calm energy your way!',
            createdAt: '42m ago',
          },
        ],
      },
      {
        id: 'p2',
        title: 'How do you handle overthinking at night?',
        body: 'My brain replays every awkward conversation right when I try to sleep. What routines actually quiet things down?',
        category: 'Overthinking',
        createdAtLabel: '5h ago',
        supportCount: 14,
        supportedByMe: false,
        replies: [
          {
            id: 'r3',
            author: 'Anonymous Willow',
            content: 'Writing a 3-line brain dump in My Journal before bed helps me close the tab mentally.',
            createdAt: '3h ago',
          },
        ],
      },
      {
        id: 'p3',
        title: 'Small win today — finished my revision',
        body: 'Procrastinated for three days straight, then finally sat down with my phone in another room and finished two full units.',
        category: 'Wins',
        createdAtLabel: '1d ago',
        supportCount: 31,
        supportedByMe: true,
        replies: [
          {
            id: 'r4',
            author: 'Anonymous Cedar',
            content: 'Huge win! Proud of you for starting even when it felt heavy.',
            createdAt: '20h ago',
          },
        ],
      },
    ],
    peerMessages: [
      {
        id: 'pm1',
        room: 'Exam Stress Circle',
        sender: 'Anonymous Sparrow',
        text: 'Anyone else studying late tonight? Just a reminder to unclench your jaw and drop your shoulders.',
        timeLabel: '7:42 PM',
      },
      {
        id: 'pm2',
        room: 'Exam Stress Circle',
        sender: 'Anonymous River',
        text: 'Thank you for that reminder. Drinking warm tea and reviewing flashcards slowly.',
        timeLabel: '7:45 PM',
      },
      {
        id: 'pm3',
        room: 'Late Night Overthinking',
        sender: 'Anonymous Moon',
        text: 'You do not have to figure out the next five years tonight. Just tonight is enough.',
        timeLabel: '9:10 PM',
      },
      {
        id: 'pm4',
        room: 'Small Wins & Gratitude',
        sender: 'Anonymous Maple',
        text: 'I asked a question in class today even though my voice shook. Feeling proud!',
        timeLabel: '4:18 PM',
      },
    ],
    journalEntries: [
      {
        id: 'j1',
        title: 'Took a walk after afternoon lecture',
        content: 'Leaving my headphones in my bag and walking under the trees for 15 minutes cleared a lot of mental noise.',
        mood: 'Calm',
        createdAt: daysAgoIso(1),
      },
      {
        id: 'j2',
        title: 'Pre-quiz nerves',
        content: 'Felt tight in my chest before lab, tried 4-4-6 breathing twice and felt much steadier.',
        mood: 'Neutral',
        createdAt: daysAgoIso(3),
      },
    ],
    notifications: [
      {
        id: 'n1',
        title: 'Evening Mood Check-In',
        body: 'Take 10 seconds to log how you feel today and keep your streak going.',
        category: 'reminder',
        timeLabel: 'Just now',
        read: false,
        targetTab: 'home',
      },
      {
        id: 'n2',
        title: 'New supportive reply in Community',
        body: 'Anonymous Fern replied to "Feeling stressed before exams".',
        category: 'community',
        timeLabel: '42m ago',
        read: false,
        targetTab: 'community',
      },
      {
        id: 'n3',
        title: 'Your weekly Insights are ready',
        body: 'Download your personal mood trend PDF or PNG report anytime.',
        category: 'reminder',
        timeLabel: '3h ago',
        read: true,
        targetTab: 'insights',
      },
    ],
    subscription: {
      planId: 'starter',
      planName: 'Starter Student',
      billingCycle: 'annual',
      status: 'active',
    },
    settings: {
      dailyReminder: true,
      communityAlerts: true,
      gentleAnimations: true,
    },
  };
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadAuraState(): Promise<PersistedAuraState> {
  try {
    const db = await openDatabase();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(STATE_KEY);
      req.onsuccess = () => {
        if (req.result) {
          resolve({ ...getDefaultState(), ...req.result });
        } else {
          resolve(getDefaultState());
        }
      };
      req.onerror = () => resolve(getDefaultState());
    });
  } catch {
    return getDefaultState();
  }
}

export async function saveAuraState(state: PersistedAuraState): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(state, STATE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Graceful no-op if IndexedDB unavailable
  }
}

export async function clearAuraState(): Promise<PersistedAuraState> {
  const fresh = getDefaultState();
  await saveAuraState(fresh);
  return fresh;
}
