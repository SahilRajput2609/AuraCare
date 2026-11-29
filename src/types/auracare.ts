export type MoodType = 'Happy' | 'Calm' | 'Neutral' | 'Stressed' | 'Sad' | 'Overwhelmed';

export type TabId = 'home' | 'support' | 'community' | 'insights' | 'profile';

export type SubScreen =
  | { type: 'none' }
  | { type: 'venting' }
  | { type: 'counsellors' }
  | { type: 'booking'; counsellor: Counsellor }
  | { type: 'peer-support' }
  | { type: 'journal' }
  | { type: 'notifications' }
  | { type: 'subscription' }
  | { type: 'edit-profile' }
  | { type: 'video-call'; counsellorName: string; specialty: string; bookingId?: string }
  | { type: 'profile-detail'; section: 'privacy' | 'help' | 'settings' };

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  school: string;
  gradeOrYear?: string;
  dob?: string;
  age?: number;
  gender?: 'Prefer not to say' | 'Female' | 'Male' | 'Non-binary' | 'Other';
  city?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  bio?: string;
  profileCompleted?: boolean;
  provider: 'email' | 'google' | 'phone';
}

export interface MoodEntry {
  id: string;
  mood: MoodType;
  score: number;
  createdAt: string;
}

export interface VentEntry {
  id: string;
  topic: string;
  content: string;
  sharedToCommunity: boolean;
  createdAt: string;
}

export interface Counsellor {
  id: string;
  name: string;
  initials: string;
  specialty: string;
  category: 'Anxiety' | 'Exams' | 'Relationships' | 'Sleep';
  rating: number;
  sessionsCount: number;
  nextAvailable: string;
  bio: string;
}

export interface Booking {
  id: string;
  counsellorId: string;
  counsellorName: string;
  specialty: string;
  dateLabel: string;
  slot: string;
  format: 'Video Call' | 'Audio Only' | 'Private Chat';
  note?: string;
  createdAt: string;
}

export interface CommunityReply {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  title: string;
  body: string;
  category: 'Exams' | 'Overthinking' | 'Wins' | 'Self-Care';
  createdAtLabel: string;
  supportCount: number;
  supportedByMe?: boolean;
  replies: CommunityReply[];
}

export interface PeerMessage {
  id: string;
  room: string;
  sender: string;
  text: string;
  timeLabel: string;
  isMe?: boolean;
}

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood: MoodType;
  createdAt: string;
}

export interface AppSettings {
  dailyReminder: boolean;
  communityAlerts: boolean;
  gentleAnimations: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: 'reminder' | 'session' | 'community' | 'billing';
  timeLabel: string;
  read: boolean;
  targetTab?: TabId;
}

export interface SubscriptionState {
  planId: 'starter' | 'pro' | 'enterprise';
  planName: string;
  billingCycle: 'monthly' | 'annual';
  status: 'active' | 'trial';
  lastPaymentId?: string;
  orderId?: string;
  verifiedMode?: 'razorpay' | 'preview' | 'free';
  activatedAt?: string;
}

export interface GlobalFeatureFlags {
  ventingEnabled: boolean;
  peerSupportEnabled: boolean;
  counsellorsEnabled: boolean;
  communityEnabled: boolean;
  videoCallEnabled: boolean;
  subscriptionsEnabled: boolean;
  allowNewSignups: boolean;
}

export interface StudentFeatureAccess {
  venting: boolean;
  peerSupport: boolean;
  counselling: boolean;
  community: boolean;
  videoCall: boolean;
}

export interface StudentAccessRule {
  id: string;
  identifier: string; // email or phone
  name: string;
  status: 'active' | 'suspended';
  grantedPlan: 'default' | 'starter' | 'pro' | 'enterprise';
  features: StudentFeatureAccess;
  notes?: string;
  updatedAt: string;
}

export interface EmergencyHelpline {
  id: string;
  name: string;
  number: string;
  subtitle: string;
}

export interface AdminBroadcast {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface AdminConfig {
  features: GlobalFeatureFlags;
  counsellors: Counsellor[];
  studentAccess: StudentAccessRule[];
  helplines: EmergencyHelpline[];
  removedPostIds: string[];
  broadcasts: AdminBroadcast[];
  updatedAt: string;
}

