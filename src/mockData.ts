import { User, Match, Prediction, GalleryItem, Notification, TournamentSettings, Ad } from './types';

export const INITIAL_SETTINGS: TournamentSettings = {
  isRegistrationOngoing: true,
  startDate: "2026-08-01",
  countdownTarget: "2026-08-01T12:00:00",
  prize1st: "₦50,000",
  prize2nd: "₦20,000",
  prize3rd: "₦15,000",
  prizeConsolation: "₦3,000 each (4th–8th Place)",
  whatsappNumber: "+2348123456789",
  whatsappGroupLink: "https://chat.whatsapp.com/ExampleGOEDLSGroup",
  tiktokUsername: "@goe_dls_championship",
  tiktokLink: "https://www.tiktok.com/@goe_dls_championship",
  telegramLink: "https://t.me/GOE_DLS_Tournament",
  supportEmail: "support@goe.com",
  twitterLink: "https://twitter.com/GOE_DLS",
  registrationFee: 1000,
  paymentGateway: "free",
  paystackPublicKey: "pk_test_example567890abcdef1234567890",
  paymentInstructions: "Transfer ₦1,000 NGN to Opay Bank - Account: 8123456789 (Name: GOE DLS Championship) and send proof of payment on WhatsApp!"
};

export const INITIAL_RULES = [
  "Strict 2-Minute Join Rule: Any player that doesn't join the game lobby within 2 minutes of the scheduled match time without a valid reason reported to the Admin will lose the match automatically.",
  "Strict 8-Minute Result Submission: Either player must send the official match results to the Admin within 8 minutes of starting the match. Failure to do so counts for an automatic rematch or splitting of points at the discretion of the Admin.",
  "Players must arrive on time for their scheduled matches. Ensure a stable internet connection before joining. Disconnections during active play will be evaluated by the Admin.",
  "No cheating, modding, or bug exploitation. Standard Dream League Soccer client only. Violations result in immediate ban.",
  "Respect all opponents and tournament officials. Toxic behavior or abusive language in chat/WhatsApp will lead to disqualification.",
  "Matches must be played using the 'Friend Match' mode in DLS.",
  "Submit match score screenshots to the WhatsApp tournament group immediately after the game.",
  "Admin decisions are final and binding in all disputes."
];

export const INITIAL_USERS: User[] = [
  {
    id: "admin-1",
    fullName: "Tournament Admin",
    dlsUsername: "GOE_Admin",
    whatsappNumber: "+2348000000001",
    email: "admin@goe.com",
    country: "Nigeria",
    age: 28,
    favouriteClub: "Chelsea",
    playingPosition: "Coach",
    teamName: "GOE Staff",
    password: "password123",
    role: "admin",
    profilePicture: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 0,
    correctScoresCount: 0,
    correctWinnerCount: 0,
    predictionsCount: 0,
    createdAt: "2026-07-01T12:00:00Z"
  },
  {
    id: "player-1",
    fullName: "Ojo Adebowale",
    dlsUsername: "De_GOE_Champ",
    whatsappNumber: "+2348123456789",
    email: "ojo@goe.com",
    country: "Nigeria",
    age: 22,
    favouriteClub: "Real Madrid",
    playingPosition: "FW",
    teamName: "GOE United",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 28,
    correctScoresCount: 4,
    correctWinnerCount: 2,
    predictionsCount: 8,
    createdAt: "2026-07-02T10:30:00Z",
    earnings: 24500,
    balance: 12500,
    registeredLeagues: ["champions-league", "premier-league"]
  },
  {
    id: "player-2",
    fullName: "Chinedu Obi",
    dlsUsername: "Nedu_DLS_King",
    whatsappNumber: "+2348022223333",
    email: "chinedu@goe.com",
    country: "Nigeria",
    age: 24,
    favouriteClub: "Barcelona",
    playingPosition: "MF",
    teamName: "Super Eaglets DLS",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 20,
    correctScoresCount: 2,
    correctWinnerCount: 3,
    predictionsCount: 8,
    createdAt: "2026-07-03T14:15:00Z",
    earnings: 14000,
    balance: 4000,
    registeredLeagues: ["premier-league"]
  },
  {
    id: "player-3",
    fullName: "Tunde Bakare",
    dlsUsername: "Tunde_DLS_Master",
    whatsappNumber: "+2348033334444",
    email: "tunde@goe.com",
    country: "Nigeria",
    age: 20,
    favouriteClub: "Manchester United",
    playingPosition: "GK",
    teamName: "Red Devils NG",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 15,
    correctScoresCount: 1,
    correctWinnerCount: 3,
    predictionsCount: 7,
    createdAt: "2026-07-04T09:45:00Z"
  },
  {
    id: "player-4",
    fullName: "Amara Egwu",
    dlsUsername: "Queen_Amara",
    whatsappNumber: "+2348044445555",
    email: "amara@goe.com",
    country: "Nigeria",
    age: 19,
    favouriteClub: "Arsenal",
    playingPosition: "FW",
    teamName: "Gunners Ladies",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 10,
    correctScoresCount: 1,
    correctWinnerCount: 1,
    predictionsCount: 6,
    createdAt: "2026-07-05T11:20:00Z"
  },
  {
    id: "player-5",
    fullName: "Sani Bello",
    dlsUsername: "Sani_DLS_Pro",
    whatsappNumber: "+2348055556666",
    email: "sani@goe.com",
    country: "Nigeria",
    age: 21,
    favouriteClub: "Manchester City",
    playingPosition: "DF",
    teamName: "Kano Pillars Junior",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: false,
    points: 8,
    correctScoresCount: 0,
    correctWinnerCount: 2,
    predictionsCount: 5,
    createdAt: "2026-07-06T15:30:00Z"
  },
  {
    id: "player-6",
    fullName: "Yusuf Ibrahim",
    dlsUsername: "Yusuf_GOE",
    whatsappNumber: "+2348066667777",
    email: "yusuf@goe.com",
    country: "Nigeria",
    age: 23,
    favouriteClub: "Chelsea",
    playingPosition: "MF",
    teamName: "Ibadan Warriors",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1542909168-82c3e7fdca5c?auto=format&fit=crop&w=150&q=80",
    isApproved: false, // Pending Approval
    isBanned: false,
    points: 0,
    correctScoresCount: 0,
    correctWinnerCount: 0,
    predictionsCount: 0,
    createdAt: "2026-07-10T16:00:00Z"
  },
  {
    id: "player-7",
    fullName: "Bisi Adebayo",
    dlsUsername: "Bisi_DLS_Queen",
    whatsappNumber: "+2348077778888",
    email: "bisi@goe.com",
    country: "Nigeria",
    age: 20,
    favouriteClub: "Liverpool",
    playingPosition: "FW",
    teamName: "Lagos Sirens",
    password: "password123",
    role: "player",
    profilePicture: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80",
    isApproved: true,
    isBanned: true, // Banned player
    points: 3,
    correctScoresCount: 0,
    correctWinnerCount: 1,
    predictionsCount: 3,
    createdAt: "2026-07-08T09:00:00Z"
  }
];

export const INITIAL_MATCHES: Match[] = [
  // Group A
  {
    id: "match-g1",
    playerAId: "player-1",
    playerBId: "player-2",
    playerAName: "De_GOE_Champ (GOE United)",
    playerBName: "Nedu_DLS_King (Super Eaglets DLS)",
    scoreA: 3,
    scoreB: 1,
    date: "2026-08-01",
    kickoffTime: "14:00",
    status: "Completed",
    group: "Group A",
    stage: "Group Stage",
    tournamentType: "championship"
  },
  {
    id: "match-g2",
    playerAId: "player-3",
    playerBId: "player-4",
    playerAName: "Tunde_DLS_Master (Red Devils NG)",
    playerBName: "Queen_Amara (Gunners Ladies)",
    scoreA: 2,
    scoreB: 2,
    date: "2026-08-01",
    kickoffTime: "15:30",
    status: "Completed",
    group: "Group A",
    stage: "Group Stage",
    tournamentType: "championship"
  },
  // Group B
  {
    id: "match-g3",
    playerAId: "player-5",
    playerBId: "player-1",
    playerAName: "Sani_DLS_Pro (Kano Pillars Junior)",
    playerBName: "De_GOE_Champ (GOE United)",
    scoreA: 1,
    scoreB: 2,
    date: "2026-08-02",
    kickoffTime: "14:00",
    status: "Completed",
    group: "Group B",
    stage: "Group Stage",
    tournamentType: "championship"
  },
  {
    id: "match-g4",
    playerAId: "player-2",
    playerBId: "player-3",
    playerAName: "Nedu_DLS_King (Super Eaglets DLS)",
    playerBName: "Tunde_DLS_Master (Red Devils NG)",
    scoreA: 0,
    scoreB: 1,
    date: "2026-08-02",
    kickoffTime: "15:30",
    status: "Completed",
    group: "Group B",
    stage: "Group Stage",
    tournamentType: "championship"
  },
  // Upcoming Knockout / Live matches
  {
    id: "match-q1",
    playerAId: "player-1",
    playerBId: "player-3",
    playerAName: "De_GOE_Champ (GOE United)",
    playerBName: "Tunde_DLS_Master (Red Devils NG)",
    date: "2026-08-05",
    kickoffTime: "16:00",
    status: "Live",
    scoreA: 1,
    scoreB: 0,
    stage: "Quarter Finals",
    tournamentType: "championship"
  },
  {
    id: "match-q2",
    playerAId: "player-2",
    playerBId: "player-4",
    playerAName: "Nedu_DLS_King (Super Eaglets DLS)",
    playerBName: "Queen_Amara (Gunners Ladies)",
    date: "2026-08-05",
    kickoffTime: "18:00",
    status: "Scheduled",
    stage: "Quarter Finals",
    tournamentType: "championship"
  },
  {
    id: "match-s1",
    playerAName: "Winner QF 1",
    playerBName: "Winner QF 2",
    date: "2026-08-08",
    kickoffTime: "16:00",
    status: "Scheduled",
    stage: "Semi Finals",
    tournamentType: "championship"
  },
  {
    id: "match-f1",
    playerAName: "Winner SF 1",
    playerBName: "Winner SF 2",
    date: "2026-08-10",
    kickoffTime: "18:00",
    status: "Scheduled",
    stage: "Final",
    tournamentType: "championship"
  },
  
  // GOE Premier League Matches
  {
    id: "match-pl1",
    playerAId: "player-1",
    playerBId: "player-2",
    playerAName: "De_GOE_Champ (GOE United)",
    playerBName: "Nedu_DLS_King (Super Eaglets DLS)",
    scoreA: 2,
    scoreB: 0,
    date: "2026-08-12",
    kickoffTime: "15:00",
    status: "Completed",
    stage: "League Match",
    tournamentType: "premier-league"
  },
  {
    id: "match-pl2",
    playerAId: "player-3",
    playerBId: "player-4",
    playerAName: "Tunde_DLS_Master (Red Devils NG)",
    playerBName: "Queen_Amara (Gunners Ladies)",
    scoreA: 1,
    scoreB: 3,
    date: "2026-08-12",
    kickoffTime: "16:30",
    status: "Completed",
    stage: "League Match",
    tournamentType: "premier-league"
  },
  {
    id: "match-pl3",
    playerAId: "player-5",
    playerBId: "player-1",
    playerAName: "Sani_DLS_Pro (Kano Pillars Junior)",
    playerBName: "De_GOE_Champ (GOE United)",
    scoreA: 2,
    scoreB: 2,
    date: "2026-08-15",
    kickoffTime: "14:00",
    status: "Completed",
    stage: "League Match",
    tournamentType: "premier-league"
  },
  {
    id: "match-pl4",
    playerAId: "player-2",
    playerBId: "player-3",
    playerAName: "Nedu_DLS_King (Super Eaglets DLS)",
    playerBName: "Tunde_DLS_Master (Red Devils NG)",
    scoreA: 1,
    scoreB: 0,
    date: "2026-08-15",
    kickoffTime: "15:30",
    status: "Completed",
    stage: "League Match",
    tournamentType: "premier-league"
  },
  {
    id: "match-pl5",
    playerAId: "player-4",
    playerBId: "player-5",
    playerAName: "Queen_Amara (Gunners Ladies)",
    playerBName: "Sani_DLS_Pro (Kano Pillars Junior)",
    date: "2026-08-18",
    kickoffTime: "16:00",
    status: "Live",
    scoreA: 1,
    scoreB: 1,
    stage: "League Match",
    tournamentType: "premier-league"
  },
  {
    id: "match-pl6",
    playerAId: "player-1",
    playerBId: "player-3",
    playerAName: "De_GOE_Champ (GOE United)",
    playerBName: "Tunde_DLS_Master (Red Devils NG)",
    date: "2026-08-20",
    kickoffTime: "17:00",
    status: "Scheduled",
    stage: "League Match",
    tournamentType: "premier-league"
  }
];

export const INITIAL_PREDICTIONS: Prediction[] = [
  // Predictions for De_GOE_Champ on match-g1: 3-1 (Correct score!)
  {
    id: "pred-1",
    userId: "player-1",
    matchId: "match-g1",
    scoreA: 3,
    scoreB: 1,
    pointsEarned: 5,
    evaluated: true,
    timestamp: "2026-07-31T20:00:00Z"
  },
  // Predictions for De_GOE_Champ on match-g2: 2-2 (Correct score!)
  {
    id: "pred-2",
    userId: "player-1",
    matchId: "match-g2",
    scoreA: 2,
    scoreB: 2,
    pointsEarned: 5,
    evaluated: true,
    timestamp: "2026-07-31T20:05:00Z"
  },
  // Predictions for Nedu_DLS_King on match-g1: 2-1 (Correct winner, wrong score)
  {
    id: "pred-3",
    userId: "player-2",
    matchId: "match-g1",
    scoreA: 2,
    scoreB: 1,
    pointsEarned: 3,
    evaluated: true,
    timestamp: "2026-07-31T21:10:00Z"
  },
  // Predictions for Nedu_DLS_King on match-g2: 1-1 (Correct draw, wrong score)
  {
    id: "pred-4",
    userId: "player-2",
    matchId: "match-g2",
    scoreA: 1,
    scoreB: 1,
    pointsEarned: 3,
    evaluated: true,
    timestamp: "2026-07-31T21:15:00Z"
  },
  // Active predictions for Q2 match (Un-evaluated)
  {
    id: "pred-active-1",
    userId: "player-1",
    matchId: "match-q2",
    scoreA: 2,
    scoreB: 1,
    evaluated: false,
    timestamp: "2026-07-12T12:00:00Z"
  },
  {
    id: "pred-active-2",
    userId: "player-2",
    matchId: "match-q2",
    scoreA: 0,
    scoreB: 2,
    evaluated: false,
    timestamp: "2026-07-12T12:05:00Z"
  }
];

export const INITIAL_GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Tournament Bracket Draw Day 1",
    url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80",
    type: "image",
    category: "Screenshots"
  },
  {
    id: "gal-2",
    title: "GOE Champ scoring with Mbappe in DLS26",
    url: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&w=600&q=80",
    type: "image",
    category: "Screenshots"
  },
  {
    id: "gal-3",
    title: "Dream League Stadium in Lights",
    url: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=600&q=80",
    type: "image",
    category: "Highlights"
  },
  {
    id: "gal-4",
    title: "Grand Prize Trophy Reveal",
    url: "https://images.unsplash.com/photo-1486282424096-52229c4217f9?auto=format&fit=crop&w=600&q=80",
    type: "image",
    category: "Celebrations"
  },
  {
    id: "gal-5",
    title: "Top 8 Finalists Media Day",
    url: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=600&q=80",
    type: "image",
    category: "Player Photos"
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    title: "🟢 Registration Ongoing!",
    message: "Welcome to GOE DLS CHAMPIONSHIP 1.0! Complete your registration form today to reserve your spot.",
    date: "2026-07-12",
    type: "success"
  },
  {
    id: "notif-2",
    title: "🏆 Prize Pool Announcement",
    message: "The total cash prize has been announced: 1st Place walks home with ₦50,000!",
    date: "2026-07-11",
    type: "info"
  },
  {
    id: "notif-3",
    title: "⏰ Predictions Reminder",
    message: "Remember to predict upcoming Quarter Finals scores before kickoff to score leaderboard points!",
    date: "2026-07-10",
    type: "warning"
  }
];

export const INITIAL_ADS: Ad[] = [
  {
    id: "ad-1",
    title: "Official GOE DLS Jersey Store 👕",
    type: "image",
    mediaUrl: "https://images.unsplash.com/photo-1540747737956-3787217a9602?auto=format&fit=crop&w=800&q=80",
    whatsappLink: "https://wa.me/2348123456789?text=Hello%20GOE,%20I%20want%20to%20order%20the%20custom%20tournament%20jersey!",
    isActive: true,
    views: 128,
    clicks: 45
  },
  {
    id: "ad-2",
    title: "Premium DLS Players Hub WhatsApp Group",
    type: "image",
    mediaUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    whatsappLink: "https://wa.me/2348123456789?text=Hi,%20I'm%20interested%20in%20sponsoring%20my%20business%20banner%20on%20GOE%20DLS!",
    isActive: true,
    views: 94,
    clicks: 22
  },
  {
    id: "ad-3",
    title: "Watch DLS Pro Highlights & Skill Tricks",
    type: "video",
    mediaUrl: "https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-ball-in-stadium-1563-large.mp4",
    whatsappLink: "https://wa.me/2348123456789?text=Hello%20Admin,%20I%20want%20to%20advertise%20my%20business%20video%20on%20your%20site!",
    isActive: true,
    views: 240,
    clicks: 58
  }
];

