/**
 * GOE DLS CHAMPIONSHIP 1.0
 * Type Definitions
 */

export type UserRole = 'player' | 'admin' | 'spectator';

export interface User {
  id: string;
  fullName: string;
  dlsUsername: string;
  whatsappNumber: string;
  email: string;
  country: string;
  age: number;
  favouriteClub: string;
  playingPosition: string;
  teamName: string;
  password?: string;
  role: UserRole;
  profilePicture?: string;
  isApproved: boolean;
  isBanned: boolean;
  points: number;
  correctScoresCount: number;
  correctWinnerCount: number;
  predictionsCount: number;
  createdAt: string;
  paymentReference?: string;
  paymentStatus?: 'free' | 'pending' | 'paid';
  earnings?: number;
  balance?: number;
  pendingReferralEarnings?: number;
  pendingBetWinnings?: number;
  registeredLeagues?: string[];
  referralCode?: string;
  referredBy?: string;
  isFriendlyChallenger?: boolean;
}

export type MatchStage = 'Group Stage' | 'Round of 16' | 'Quarter Finals' | 'Semi Finals' | 'Final' | 'League Match' | 'Friendly Challenge';
export type MatchStatus = 'Scheduled' | 'Live' | 'Completed';

export interface Match {
  id: string;
  playerAId?: string; // Links to User id
  playerBId?: string; // Links to User id
  playerAName: string;
  playerBName: string;
  scoreA?: number;
  scoreB?: number;
  date: string;
  kickoffTime: string; // e.g. "18:00"
  status: MatchStatus;
  group?: string; // e.g. "Group A"
  stage: MatchStage;
  tournamentType?: 'championship' | 'premier-league' | 'friendly';
  probabilityHome?: number;
  probabilityDraw?: number;
  probabilityAway?: number;
  isFriendly?: boolean;
}

export interface Prediction {
  id: string;
  userId: string;
  matchId: string;
  scoreA: number;
  scoreB: number;
  pointsEarned?: number; // Calculated after match is Completed
  evaluated: boolean;
  timestamp: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  url: string;
  type: 'image' | 'video';
  category: 'Screenshots' | 'Highlights' | 'Celebrations' | 'Player Photos';
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: 'info' | 'success' | 'warning';
}

export interface TournamentSettings {
  isRegistrationOngoing: boolean;
  startDate: string; // e.g. "2026-08-01"
  countdownTarget: string; // e.g. "2026-08-01T12:00:00"
  prize1st: string;
  prize2nd: string;
  prize3rd: string;
  prizeConsolation: string;
  whatsappNumber?: string;
  whatsappGroupLink?: string;
  tiktokUsername?: string;
  tiktokLink?: string;
  telegramLink?: string;
  supportEmail?: string;
  twitterLink?: string;
  registrationFee?: number;
  paymentGateway?: 'free' | 'paystack' | 'whatsapp';
  paystackPublicKey?: string;
  paymentInstructions?: string;
}

export interface Ad {
  id: string;
  title: string;
  type: 'image' | 'video';
  mediaUrl: string;
  whatsappLink: string;
  isActive: boolean;
  views: number;
  clicks: number;
}

export interface PoolBet {
  id: string;
  userId: string;
  matchId: string;
  prediction: 'home' | 'draw' | 'away'; // 'home' = Team A wins, 'draw' = draw, 'away' = Team B wins
  amount: number;
  evaluated: boolean;
  won?: boolean;
  payout?: number;
  timestamp: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userFullName: string;
  userEmail: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  method: string;
  status: 'Pending' | 'Completed' | 'Failed';
  date: string;
  details?: string;
  accountNumber?: string; // For withdrawals
  bankName?: string; // For withdrawals
}
