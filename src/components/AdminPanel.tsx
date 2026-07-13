import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, Swords, Trophy, BarChart3, Download, UserX, UserCheck, Trash2, 
  Plus, Edit, Save, RefreshCw, AlertCircle, Ban, ShieldAlert, Sparkles, CheckSquare, Settings, Coins,
  Megaphone, Eye, EyeOff, ExternalLink, Video, ArrowRightLeft, ArrowUpRight, ArrowDownLeft, Check, X, KeyRound
} from 'lucide-react';
import { User, Match, Prediction, MatchStage, MatchStatus, TournamentSettings, Ad, PoolBet, Transaction } from '../types';

interface AdminPanelProps {
  users: User[];
  matches: Match[];
  predictions: Prediction[];
  settings: TournamentSettings;
  ads: Ad[];
  isAdminUnlocked?: boolean;
  onLockAdmin?: () => void;
  onUpdateUsers: (users: User[]) => void;
  onUpdateMatches: (matches: Match[]) => void;
  onUpdatePredictions: (predictions: Prediction[]) => void;
  onUpdateSettings: (settings: TournamentSettings) => void;
  onUpdateAds: (ads: Ad[]) => void;
  onAddNotification: (title: string, message: string, type: 'info' | 'success' | 'warning') => void;
  poolBets?: PoolBet[];
  onUpdatePoolBets: (bets: PoolBet[]) => void;
  allTransactions?: Transaction[];
  onUpdateTransactions?: (txs: Transaction[]) => void;
}

export default function AdminPanel({
  users,
  matches,
  predictions,
  settings,
  ads = [],
  isAdminUnlocked = false,
  onLockAdmin,
  onUpdateUsers,
  onUpdateMatches,
  onUpdatePredictions,
  onUpdateSettings,
  onUpdateAds,
  onAddNotification,
  poolBets = [],
  onUpdatePoolBets,
  allTransactions = [],
  onUpdateTransactions = () => {}
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'players' | 'fixtures' | 'analytics' | 'settings' | 'ads' | 'transactions' | 'earnings'>('players');
  const [txFilter, setTxFilter] = useState<'all' | 'Pending' | 'Completed' | 'Failed'>('Pending');

  // Password reset states
  const [resetPasswordUser, setResetPasswordUser] = useState<User | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('password1');

  // Submit Password Reset
  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPasswordUser) return;

    const updatedUsers = users.map(u => {
      if (u.id === resetPasswordUser.id) {
        return {
          ...u,
          password: newPasswordValue
        };
      }
      return u;
    });

    onUpdateUsers(updatedUsers);

    onAddNotification(
      "🔑 Password Reset Successful",
      `The password for ${resetPasswordUser.fullName} has been reset to "${newPasswordValue}". They can now log in using this one-time password and change it on their own dashboard.`,
      "success"
    );

    setResetPasswordUser(null);
  };

  // Approve Deposit
  const handleApproveDeposit = (txId: string) => {
    const tx = allTransactions.find(t => t.id === txId);
    if (!tx) return;

    // 1. Mark transaction Completed
    const updatedTransactions = allTransactions.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'Completed' as const, details: 'Confirmed by Administrator' };
      }
      return t;
    });
    onUpdateTransactions(updatedTransactions);

    // 2. Credit user's balance and calculate referral bonus if applicable
    const amount = tx.amount;
    const bonus = amount * 0.05;
    let targetUser = users.find(u => u.id === tx.userId);
    let referrerName = '';

    const updatedUsers = users.map(u => {
      if (u.id === tx.userId) {
        return {
          ...u,
          balance: (u.balance ?? 0) + amount,
          earnings: (u.earnings ?? 0) + amount
        };
      }
      // Credit referrer (calculated automatically to pendingReferralEarnings, awaiting admin activation)
      if (targetUser && targetUser.referredBy && 
          (u.referralCode?.toLowerCase() === targetUser.referredBy.toLowerCase() || 
           u.id.toLowerCase() === targetUser.referredBy.toLowerCase())) {
        referrerName = u.fullName;
        return {
          ...u,
          pendingReferralEarnings: (u.pendingReferralEarnings ?? 0) + bonus
        };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);

    // 3. Notify the player
    onAddNotification(
      "💰 Deposit Approved!",
      `Your payment of ₦${amount.toLocaleString()} has been confirmed. ₦${amount.toLocaleString()} NGN has been credited to your wallet balance.`,
      "success"
    );

    if (referrerName) {
      onAddNotification(
        "🎁 Referral Bonus Calculated!",
        `A 5% referral bonus of ₦${bonus.toLocaleString()} was calculated for ${referrerName} and added to pending earnings (awaiting admin activation).`,
        "info"
      );
    }
  };

  // Decline Deposit
  const handleDeclineDeposit = (txId: string) => {
    const tx = allTransactions.find(t => t.id === txId);
    if (!tx) return;

    if (!confirm(`Are you sure you want to decline this deposit of ₦${tx.amount.toLocaleString()}?`)) {
      return;
    }

    // Mark transaction Failed
    const updatedTransactions = allTransactions.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'Failed' as const, details: 'Payment could not be verified by Administrator' };
      }
      return t;
    });
    onUpdateTransactions(updatedTransactions);

    // Notify player
    onAddNotification(
      "❌ Deposit Declined",
      `Your deposit request of ₦${tx.amount.toLocaleString()} was declined because the payment could not be confirmed. Please check transfer reference or try again.`,
      "warning"
    );
  };

  // Approve Withdrawal
  const handleApproveWithdrawal = (txId: string) => {
    const tx = allTransactions.find(t => t.id === txId);
    if (!tx) return;

    // Mark transaction Completed
    const updatedTransactions = allTransactions.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'Completed' as const, details: 'Payout disbursed successfully' };
      }
      return t;
    });
    onUpdateTransactions(updatedTransactions);

    // Notify player
    onAddNotification(
      "💸 Cashout Disbursed!",
      `Your withdrawal request of ₦${tx.amount.toLocaleString()} to ${tx.method} has been fully approved and disbursed. Check your bank app.`,
      "success"
    );
  };

  // Decline Withdrawal (Refund!)
  const handleDeclineWithdrawal = (txId: string) => {
    const tx = allTransactions.find(t => t.id === txId);
    if (!tx) return;

    if (!confirm(`Are you sure you want to decline this withdrawal of ₦${tx.amount.toLocaleString()}? The money will be refunded to their wallet.`)) {
      return;
    }

    // 1. Mark transaction Failed
    const updatedTransactions = allTransactions.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'Failed' as const, details: 'Declined by Administrator (Funds Refunded)' };
      }
      return t;
    });
    onUpdateTransactions(updatedTransactions);

    // 2. Refund user's balance
    const updatedUsers = users.map(u => {
      if (u.id === tx.userId) {
        return {
          ...u,
          balance: (u.balance ?? 0) + tx.amount
        };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);

    // 3. Notify player
    onAddNotification(
      "⚠️ Withdrawal Declined (Refunded)",
      `Your withdrawal request of ₦${tx.amount.toLocaleString()} was declined. ₦${tx.amount.toLocaleString()} has been refunded back to your wallet.`,
      "warning"
    );
  };

  // --- AUTOMATIC EARNINGS ACTIVATION HANDLERS ---
  const handleActivateReferralEarnings = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const amount = user.pendingReferralEarnings || 0;
    if (amount <= 0) return;

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          balance: (u.balance ?? 0) + amount,
          earnings: (u.earnings ?? 0) + amount,
          pendingReferralEarnings: 0
        };
      }
      return u;
    });

    onUpdateUsers(updatedUsers);
    onAddNotification(
      "✅ Referral Earnings Activated",
      `Activated ₦${amount.toLocaleString()} in referral earnings for ${user.fullName}. Their wallet balance has been successfully credited.`,
      "success"
    );
  };

  const handleActivateBetWinnings = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const amount = user.pendingBetWinnings || 0;
    if (amount <= 0) return;

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          balance: (u.balance ?? 0) + amount,
          earnings: (u.earnings ?? 0) + amount,
          pendingBetWinnings: 0
        };
      }
      return u;
    });

    onUpdateUsers(updatedUsers);
    onAddNotification(
      "✅ Bet Winnings Activated",
      `Activated ₦${amount.toLocaleString()} in prediction winnings for ${user.fullName}. Their wallet balance has been successfully credited.`,
      "success"
    );
  };

  const handleActivateAllEarnings = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    const referralAmt = user.pendingReferralEarnings || 0;
    const betAmt = user.pendingBetWinnings || 0;
    const totalAmt = referralAmt + betAmt;
    if (totalAmt <= 0) return;

    const updatedUsers = users.map(u => {
      if (u.id === userId) {
        return {
          ...u,
          balance: (u.balance ?? 0) + totalAmt,
          earnings: (u.earnings ?? 0) + totalAmt,
          pendingReferralEarnings: 0,
          pendingBetWinnings: 0
        };
      }
      return u;
    });

    onUpdateUsers(updatedUsers);
    onAddNotification(
      "✨ All Earnings Activated",
      `Activated total ₦${totalAmt.toLocaleString()} (Referral: ₦${referralAmt.toLocaleString()}, Winnings: ₦${betAmt.toLocaleString()}) for ${user.fullName}.`,
      "success"
    );
  };

  // --- NEW ADS CAMPAIGNS MANAGEMENT STATE ---
  const [newAdTitle, setNewAdTitle] = useState('');
  const [newAdType, setNewAdType] = useState<'image' | 'video'>('image');
  const [newAdMediaUrl, setNewAdMediaUrl] = useState('');
  const [newAdWhatsappLink, setNewAdWhatsappLink] = useState('');
  const [adSuccessMessage, setAdSuccessMessage] = useState<string | null>(null);

  const handleCreateAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdTitle || !newAdMediaUrl || !newAdWhatsappLink) {
      alert("Please fill in all Ad Campaign details.");
      return;
    }

    const newAd: Ad = {
      id: `ad-${Date.now()}`,
      title: newAdTitle,
      type: newAdType,
      mediaUrl: newAdMediaUrl,
      whatsappLink: newAdWhatsappLink,
      isActive: true,
      views: 0,
      clicks: 0
    };

    onUpdateAds([newAd, ...ads]);
    setNewAdTitle('');
    setNewAdMediaUrl('');
    setNewAdWhatsappLink('');
    setAdSuccessMessage("✓ New advertisement campaign launched successfully!");
    onAddNotification("📢 Ad Campaign Created", `Ad "${newAdTitle}" is now running in rotation on the platform.`, "success");
    setTimeout(() => setAdSuccessMessage(null), 4000);
  };

  const handleToggleAd = (adId: string) => {
    const updated = ads.map(a => {
      if (a.id === adId) {
        const nextActive = !a.isActive;
        onAddNotification(
          nextActive ? "📢 Ad Resumed" : "⏸️ Ad Paused",
          `Advertisement "${a.title}" state updated successfully.`,
          nextActive ? "success" : "info"
        );
        return { ...a, isActive: nextActive };
      }
      return a;
    });
    onUpdateAds(updated);
  };

  const handleDeleteAd = (adId: string) => {
    if (confirm("Are you sure you want to permanently delete this Ad campaign? This is irreversible!")) {
      const updated = ads.filter(a => a.id !== adId);
      onUpdateAds(updated);
      onAddNotification("🗑️ Ad Campaign Deleted", "The selected campaign has been removed.", "warning");
    }
  };

  // New fixture state
  const [showAddFixture, setShowAddFixture] = useState(false);
  const [playerAId, setPlayerAId] = useState('');
  const [playerBId, setPlayerBId] = useState('');
  const [playerAName, setPlayerAName] = useState('');
  const [playerBName, setPlayerBName] = useState('');
  const [fixtureDate, setFixtureDate] = useState('2026-08-01');
  const [fixtureTime, setFixtureTime] = useState('16:00');
  const [fixtureStage, setFixtureStage] = useState<MatchStage>('Group Stage');
  const [fixtureGroup, setFixtureGroup] = useState('Group A');
  const [fixtureTournamentType, setFixtureTournamentType] = useState<'championship' | 'premier-league'>('championship');

  // Score edit state
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [editScoreA, setEditScoreA] = useState('');
  const [editScoreB, setEditScoreB] = useState('');
  const [editStatus, setEditStatus] = useState<MatchStatus>('Scheduled');
  const [editProbabilityHome, setEditProbabilityHome] = useState('');
  const [editProbabilityDraw, setEditProbabilityDraw] = useState('');
  const [editProbabilityAway, setEditProbabilityAway] = useState('');

  // Tournament Settings Edit State
  const [editStartDate, setEditStartDate] = useState(settings.startDate);
  const [editCountdownTarget, setEditCountdownTarget] = useState(settings.countdownTarget);
  const [editPrize1st, setEditPrize1st] = useState(settings.prize1st);
  const [editPrize2nd, setEditPrize2nd] = useState(settings.prize2nd);
  const [editPrize3rd, setEditPrize3rd] = useState(settings.prize3rd);
  const [editPrizeConsolation, setEditPrizeConsolation] = useState(settings.prizeConsolation);
  const [editIsRegistrationOngoing, setEditIsRegistrationOngoing] = useState(settings.isRegistrationOngoing);
  const [editWhatsappNumber, setEditWhatsappNumber] = useState(settings.whatsappNumber || '');
  const [editWhatsappGroupLink, setEditWhatsappGroupLink] = useState(settings.whatsappGroupLink || '');
  const [editTiktokUsername, setEditTiktokUsername] = useState(settings.tiktokUsername || '');
  const [editTiktokLink, setEditTiktokLink] = useState(settings.tiktokLink || '');
  const [editTelegramLink, setEditTelegramLink] = useState(settings.telegramLink || '');
  const [editSupportEmail, setEditSupportEmail] = useState(settings.supportEmail || '');
  const [editTwitterLink, setEditTwitterLink] = useState(settings.twitterLink || '');

  // Payment states
  const [editRegistrationFee, setEditRegistrationFee] = useState(settings.registrationFee !== undefined ? settings.registrationFee : 1000);
  const [editPaymentGateway, setEditPaymentGateway] = useState(settings.paymentGateway || 'free');
  const [editPaystackPublicKey, setEditPaystackPublicKey] = useState(settings.paystackPublicKey || '');
  const [editPaymentInstructions, setEditPaymentInstructions] = useState(settings.paymentInstructions || '');

  const [settingsSuccessMessage, setSettingsSuccessMessage] = useState<string | null>(null);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedSettings: TournamentSettings = {
      isRegistrationOngoing: editIsRegistrationOngoing,
      startDate: editStartDate,
      countdownTarget: editCountdownTarget,
      prize1st: editPrize1st,
      prize2nd: editPrize2nd,
      prize3rd: editPrize3rd,
      prizeConsolation: editPrizeConsolation,
      whatsappNumber: editWhatsappNumber,
      whatsappGroupLink: editWhatsappGroupLink,
      tiktokUsername: editTiktokUsername,
      tiktokLink: editTiktokLink,
      telegramLink: editTelegramLink,
      supportEmail: editSupportEmail,
      twitterLink: editTwitterLink,
      registrationFee: Number(editRegistrationFee),
      paymentGateway: editPaymentGateway as 'free' | 'paystack' | 'whatsapp',
      paystackPublicKey: editPaystackPublicKey,
      paymentInstructions: editPaymentInstructions
    };
    onUpdateSettings(updatedSettings);
    setSettingsSuccessMessage("✓ Tournament configuration saved successfully!");
    onAddNotification("⚙️ Settings Updated", "System configuration and contact details have been updated.", "success");
    setTimeout(() => setSettingsSuccessMessage(null), 4000);
  };

  const handleClearAllPlayers = () => {
    if (confirm("🚨 WARNING: This will permanently DELETE all registered players, their predictions, and all match fixtures, leaving only admin accounts intact. This is irreversible! Are you sure you want to perform a 100% clean start for the new season?")) {
      // Filter out all players, keep only admins
      const onlyAdmins = users.filter(u => u.role === 'admin');
      onUpdateUsers(onlyAdmins);
      onUpdatePredictions([]);
      onUpdateMatches([]);
      onAddNotification("🧹 Fresh Season Cleared", "All registered competitors, match fixtures, and forecasts have been cleared. Ready for new registrations!", "warning");
      alert("Success! All player registrations, score forecasts, and matches have been deleted. The database is now ready for a new season.");
    }
  };

  // Players actions
  const handleApprove = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        onAddNotification(
          "🟢 Registration Approved!", 
          `Congratulations ${u.fullName} (${u.dlsUsername}), your GOE Tournament account is approved. Get ready for kickoff!`, 
          'success'
        );
        return { ...u, isApproved: true };
      }
      return u;
    });
    onUpdateUsers(updated);
  };

  const handleBan = (userId: string) => {
    const updated = users.map(u => {
      if (u.id === userId) {
        const nextState = !u.isBanned;
        if (nextState) {
          onAddNotification("⚠️ Account Flagged", `User ${u.dlsUsername} has been suspended due to policy breaches.`, 'warning');
        }
        return { ...u, isBanned: nextState };
      }
      return u;
    });
    onUpdateUsers(updated);
  };

  const handleDeletePlayer = (userId: string) => {
    if (confirm("Are you sure you want to permanently delete this player? This action is irreversible.")) {
      const updated = users.filter(u => u.id !== userId);
      onUpdateUsers(updated);
    }
  };

  // Create new fixture
  const handleCreateFixture = (e: React.FormEvent) => {
    e.preventDefault();

    let finalNameA = playerAName;
    let finalNameB = playerBName;

    // Resolve name from selected user dropdown
    if (playerAId) {
      const u = users.find(x => x.id === playerAId);
      if (u) finalNameA = `${u.dlsUsername} (${u.teamName})`;
    }
    if (playerBId) {
      const u = users.find(x => x.id === playerBId);
      if (u) finalNameB = `${u.dlsUsername} (${u.teamName})`;
    }

    if (!finalNameA || !finalNameB) {
      alert("Please provide names for both Player A and Player B.");
      return;
    }

    const newMatch: Match = {
      id: `match-${Date.now()}`,
      playerAId: playerAId || undefined,
      playerBId: playerBId || undefined,
      playerAName: finalNameA,
      playerBName: finalNameB,
      date: fixtureDate,
      kickoffTime: fixtureTime,
      status: 'Scheduled',
      stage: fixtureTournamentType === 'premier-league' ? 'League Match' : fixtureStage,
      group: fixtureTournamentType === 'premier-league' ? undefined : (fixtureStage === 'Group Stage' ? fixtureGroup : undefined),
      tournamentType: fixtureTournamentType
    };

    onUpdateMatches([newMatch, ...matches]);
    setShowAddFixture(false);
    setPlayerAId('');
    setPlayerBId('');
    setPlayerAName('');
    setPlayerBName('');
    onAddNotification("⚽ New Fixture Created", `${finalNameA} vs ${finalNameB} scheduled for ${fixtureDate} at ${fixtureTime}.`, 'info');
  };

  // Save score and run real-time point calculations
  const handleSaveScore = (matchId: string) => {
    const sa = editScoreA !== '' ? parseInt(editScoreA) : undefined;
    const sb = editScoreB !== '' ? parseInt(editScoreB) : undefined;

    if (editStatus === 'Completed' && (sa === undefined || sb === undefined || isNaN(sa) || isNaN(sb))) {
      alert("Please enter valid numeric scores to complete the match.");
      return;
    }

    const pH = editProbabilityHome !== '' ? parseInt(editProbabilityHome) : 0;
    const pD = editProbabilityDraw !== '' ? parseInt(editProbabilityDraw) : 0;
    const pA = editProbabilityAway !== '' ? parseInt(editProbabilityAway) : 0;

    if ((pH > 0 || pD > 0 || pA > 0) && (pH + pD + pA !== 100)) {
      alert(`⚠️ Sum of probabilities must equal exactly 100%.\n\nCurrent sum: ${pH + pD + pA}% (${pH}% Home, ${pD}% Draw, ${pA}% Away)`);
      return;
    }

    // 1. Update the match object
    const updatedMatches = matches.map(m => {
      if (m.id === matchId) {
        return {
          ...m,
          scoreA: sa,
          scoreB: sb,
          status: editStatus,
          probabilityHome: editProbabilityHome !== '' ? parseInt(editProbabilityHome) : undefined,
          probabilityDraw: editProbabilityDraw !== '' ? parseInt(editProbabilityDraw) : undefined,
          probabilityAway: editProbabilityAway !== '' ? parseInt(editProbabilityAway) : undefined
        };
      }
      return m;
    });

    onUpdateMatches(updatedMatches);

    // 2. If Completed, trigger prediction calculation!
    if (editStatus === 'Completed') {
      const finalScoreA = sa as number;
      const finalScoreB = sb as number;
      const matchPredictions = predictions.filter(p => p.matchId === matchId && !p.evaluated);
      
      let updatedPredictions = [...predictions];
      let updatedUsers = [...users];

      matchPredictions.forEach(pred => {
        let pointsEarned = 0;
        let correctScore = false;
        let correctWinner = false;

        // Prediction details
        const predScoreA = pred.scoreA;
        const predScoreB = pred.scoreB;

        // Correct score scenario
        if (predScoreA === finalScoreA && predScoreB === finalScoreB) {
          pointsEarned = 5;
          correctScore = true;
        } else {
          // Check winner/draw scenario
          const actualWinner = finalScoreA > finalScoreB ? 'A' : finalScoreA < finalScoreB ? 'B' : 'Draw';
          const predictedWinner = predScoreA > predScoreB ? 'A' : predScoreA < predScoreB ? 'B' : 'Draw';

          if (actualWinner === predictedWinner) {
            pointsEarned = 3;
            correctWinner = true;
          }
        }

        // Apply evaluation changes to prediction
        updatedPredictions = updatedPredictions.map(p => {
          if (p.id === pred.id) {
            return { ...p, pointsEarned, evaluated: true };
          }
          return p;
        });

        // Award points to the corresponding user
        updatedUsers = updatedUsers.map(u => {
          if (u.id === pred.userId) {
            return {
              ...u,
              points: u.points + pointsEarned,
              correctScoresCount: u.correctScoresCount + (correctScore ? 1 : 0),
              correctWinnerCount: u.correctWinnerCount + (correctWinner ? 1 : 0),
              predictionsCount: u.predictionsCount + 1
            };
          }
          return u;
        });
      });

      // 3. Settle Prediction Pool Bets (P2P Betting)
      const matchBets = poolBets.filter(b => b.matchId === matchId && !b.evaluated);
      let updatedPoolBets = [...poolBets];

      if (matchBets.length > 0) {
        const actualOutcome: 'home' | 'draw' | 'away' = finalScoreA > finalScoreB ? 'home' : finalScoreA === finalScoreB ? 'draw' : 'away';

        // Calculate total stakes on each option
        const totalHomeStakes = matchBets.filter(b => b.prediction === 'home').reduce((sum, b) => sum + b.amount, 0);
        const totalDrawStakes = matchBets.filter(b => b.prediction === 'draw').reduce((sum, b) => sum + b.amount, 0);
        const totalAwayStakes = matchBets.filter(b => b.prediction === 'away').reduce((sum, b) => sum + b.amount, 0);
        const totalPoolStakes = totalHomeStakes + totalDrawStakes + totalAwayStakes;

        const winningStakesOption = actualOutcome === 'home' ? totalHomeStakes : actualOutcome === 'draw' ? totalDrawStakes : totalAwayStakes;
        const losingStakes = totalPoolStakes - winningStakesOption;

        if (winningStakesOption > 0) {
          // Calculate payouts
          // Each winner gets their stake back + their proportional share of (losingStakes * 98%)
          const distributableLosingPool = losingStakes * 0.98;

          matchBets.forEach(bet => {
            const isWinner = bet.prediction === actualOutcome;
            let payout = 0;
            let won = false;

            if (isWinner) {
              won = true;
              const winRatio = bet.amount / winningStakesOption;
              const netWinnings = distributableLosingPool * winRatio;
              payout = bet.amount + netWinnings;
            }

            // Update pool bet state
            updatedPoolBets = updatedPoolBets.map(b => b.id === bet.id ? { ...b, evaluated: true, won, payout } : b);

            // Pay the user (calculated automatically to pendingBetWinnings, awaiting admin activation)
            updatedUsers = updatedUsers.map(u => {
              if (u.id === bet.userId) {
                if (won) {
                  return {
                    ...u,
                    pendingBetWinnings: (u.pendingBetWinnings ?? 0) + payout
                  };
                }
              }
              return u;
            });
          });

          onAddNotification(
            "💰 Prediction Pool Settled!",
            `Match pool settled. Total pool: ₦${totalPoolStakes.toLocaleString()}. Outcome: ${actualOutcome.toUpperCase()}. Winners shared the losers' stakes (with 2% Admin cut).`,
            "success"
          );
        } else {
          // No winners! Refund everyone's stakes
          matchBets.forEach(bet => {
            updatedPoolBets = updatedPoolBets.map(b => b.id === bet.id ? { ...b, evaluated: true, won: false, payout: bet.amount } : b);

            updatedUsers = updatedUsers.map(u => {
              if (u.id === bet.userId) {
                const prevBal = u.balance || 0;
                return {
                  ...u,
                  balance: prevBal + bet.amount
                };
              }
              return u;
            });
          });

          onAddNotification(
            "🔄 Prediction Pool Refunded",
            `No bettors predicted the correct outcome (${actualOutcome.toUpperCase()}). All pool stakes have been 100% refunded to user wallets.`,
            "info"
          );
        }

        onUpdatePoolBets(updatedPoolBets);
      }

      onUpdatePredictions(updatedPredictions);
      onUpdateUsers(updatedUsers);
      onAddNotification(
        "🏆 Match Results Updated", 
        `Match results processed. Leaderboard and points recalculations completed for ${matchPredictions.length} prediction slips.`, 
        'success'
      );
    } else {
      onAddNotification("🕒 Match Status Updated", `Match details saved successfully.`, 'info');
    }

    setEditingMatchId(null);
  };

  // Reset all user predictions for a fresh season
  const handleResetPredictions = () => {
    if (confirm("⚠️ WARNING: This will permanently erase ALL prediction slips and reset all player points to 0! Do you wish to continue?")) {
      const resetUsers = users.map(u => ({
        ...u,
        points: 0,
        correctScoresCount: 0,
        correctWinnerCount: 0,
        predictionsCount: 0
      }));
      onUpdateUsers(resetUsers);
      onUpdatePredictions([]);
      onAddNotification("🗑️ Predictions Reset", "All score forecasts and leaderboards have been cleared.", 'warning');
    }
  };

  // Export registrations to CSV/Excel
  const handleExportCSV = () => {
    const approvedPlayers = users.filter(u => u.role === 'player' && u.isApproved);
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Full Name,DLS Username,WhatsApp Number,Email,Country,Age,Favourite Club,Team Name,Points,Correct Scores\n";

    approvedPlayers.forEach(u => {
      csvContent += `"${u.fullName}","${u.dlsUsername}","${u.whatsappNumber}","${u.email}","${u.country}",${u.age},"${u.favouriteClub}","${u.teamName}",${u.points},${u.correctScoresCount}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `goe_dls_championship_registrations_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate analytics metrics
  const totalRegistered = users.filter(u => u.role === 'player').length;
  const approvedCount = users.filter(u => u.role === 'player' && u.isApproved).length;
  const pendingCount = users.filter(u => u.role === 'player' && !u.isApproved).length;
  const totalMatchCount = matches.length;
  const completedMatchCount = matches.filter(m => m.status === 'Completed').length;
  const activePredictionsCount = predictions.length;

  return (
    <div className="space-y-8 text-left">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white flex items-center gap-2">
            <ShieldAlert className="text-blue-400" /> TOURNAMENT ADMIN CENTER
          </h2>
          <p className="text-slate-400 text-sm">
            Approve players, manage fixtures, post match scores, and analyze prediction entries.
          </p>
        </div>

        {/* Action button bar */}
        <div className="flex flex-wrap gap-2">
          {onLockAdmin && (
            <button
              onClick={() => {
                if (confirm("🔒 LOCK & HIDE ADMIN MODE?\n\nThis will instantly hide the Admin button on this device. You will need to use your secret admin link to reveal it again. Do you want to hide it now?")) {
                  onLockAdmin();
                }
              }}
              className="px-4 py-2 bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-400 border border-rose-500/20 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer uppercase tracking-wider transition-all"
            >
              Lock & Hide Admin Tab
            </button>
          )}
          <button
            onClick={handleExportCSV}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-xs hover:from-blue-500 hover:to-indigo-500 shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Register (CSV)
          </button>
        </div>
      </div>

      {/* Admin Invisible Access Instruction banner */}
      <div className="p-5 rounded-3xl border border-yellow-500/15 bg-gradient-to-r from-yellow-500/10 via-yellow-500/5 to-transparent flex flex-col md:flex-row md:items-center justify-between gap-4 text-left">
        <div className="space-y-1">
          <p className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wide">
            <span className="p-1 bg-yellow-500/10 rounded-lg text-yellow-400">🔑</span> Dual-Link Privacy Control Active
          </p>
          <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
            To keep your Admin Center confidential, normal players visiting the app cannot see the "Admin" menu. You must visit using your secret URL key, then hide it when done.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-3 border-t border-yellow-500/10">
            <div className="p-3 rounded-xl bg-slate-950/80 border border-blue-500/10">
              <span className="text-[10px] font-bold text-blue-400 block uppercase tracking-wider">⚽ General Link for Players</span>
              <code className="text-xs text-emerald-400 block mt-1 select-all break-all">{window.location.origin}</code>
              <span className="text-[9px] text-slate-500 block mt-1">Normal link. Hides all Admin buttons & helper presets.</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-950/80 border border-yellow-500/20">
              <span className="text-[10px] font-bold text-yellow-400 block uppercase tracking-wider">🔑 Secret Link for You (Admin)</span>
              <code className="text-xs text-yellow-400 block mt-1 select-all break-all">{window.location.origin}/?admin=true</code>
              <span className="text-[9px] text-slate-400 block mt-1">Reveals the "Admin" button and quick admin login.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Tab Selectors */}
      <div className="flex flex-wrap border-b border-blue-500/10 pb-2 gap-2">
        {[
          { id: 'players', label: 'Players List', icon: <Users className="w-4 h-4" /> },
          { id: 'fixtures', label: 'Schedule & Scores', icon: <Swords className="w-4 h-4" /> },
          { id: 'transactions', label: 'Deposits & Withdrawals', icon: <ArrowRightLeft className="w-4 h-4" /> },
          { id: 'earnings', label: 'Activate Earnings', icon: <Coins className="w-4 h-4" /> },
          { id: 'analytics', label: 'Analytics Insights', icon: <BarChart3 className="w-4 h-4" /> },
          { id: 'settings', label: 'System Settings', icon: <RefreshCw className="w-4 h-4" /> },
          { id: 'ads', label: 'Manage Ads Popup', icon: <Megaphone className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-blue-600 border border-blue-500 text-white shadow-lg'
                : 'bg-blue-950/20 border border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT panels */}
      <div className="bg-slate-950/20 rounded-3xl border border-blue-500/10 p-6">
        
        {/* TAB 1: Players Directory & Approval */}
        {activeTab === 'players' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Competitors Register ({users.filter(u => u.role === 'player').length})</h3>
              <span className="text-xs text-blue-300 font-semibold bg-blue-950/60 border border-blue-500/10 px-3 py-1 rounded-full">
                ⏳ Pending Approval: {pendingCount}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-blue-950/70 text-xs font-bold text-blue-300 uppercase tracking-widest border-b border-blue-500/10">
                    <th className="py-3 px-4">Player Details</th>
                    <th className="py-3 px-4">WhatsApp / Contact</th>
                    <th className="py-3 px-4 text-center">Age / Country</th>
                    <th className="py-3 px-4 text-center">Fav Club / Team</th>
                    <th className="py-3 px-4 text-center">Payment Status</th>
                    <th className="py-3 px-4 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/5 text-sm text-slate-300">
                  {users.filter(u => u.role === 'player').map((player) => (
                    <tr key={player.id} className="hover:bg-blue-900/5">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                           <img 
                            src={player.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80"} 
                            alt={player.fullName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <strong className="text-white text-sm block">{player.fullName}</strong>
                            <span className="text-xs font-mono text-slate-400">DLS: {player.dlsUsername}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-xs">
                        <div>{player.whatsappNumber}</div>
                        <div className="text-[10px] text-slate-500">{player.email}</div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="text-xs">{player.country}</div>
                        <div className="text-[10px] text-slate-500">Age: {player.age}</div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="text-xs text-white font-semibold">{player.teamName}</div>
                        <div className="text-[10px] text-slate-400">Fav: {player.favouriteClub}</div>
                      </td>

                      <td className="py-3 px-4 text-center">
                        {player.paymentStatus === 'paid' ? (
                          <div className="space-y-0.5">
                            <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-emerald-500/20 uppercase tracking-wider">Paid (Online)</span>
                            {player.paymentReference && <div className="text-[9px] text-slate-500 font-mono truncate max-w-[120px] mx-auto" title={player.paymentReference}>Ref: {player.paymentReference}</div>}
                          </div>
                        ) : player.paymentStatus === 'pending' ? (
                          <div className="space-y-1">
                            <span className="bg-amber-500/10 text-amber-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-amber-500/20 uppercase tracking-wider animate-pulse">Verify Transfer</span>
                            {player.paymentReference && (
                              <div className="bg-amber-500/5 text-amber-300 text-[9px] p-1 rounded font-mono border border-amber-500/10 max-w-[130px] mx-auto truncate font-semibold" title={player.paymentReference}>
                                Sender: {player.paymentReference}
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 text-[10px] px-2 py-0.5 rounded-full border border-slate-500/10 uppercase font-semibold">Free</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        {player.isBanned ? (
                          <span className="bg-red-500/10 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-red-500/20 uppercase tracking-wider">Banned</span>
                        ) : player.isApproved ? (
                          <span className="bg-green-500/10 text-green-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-green-500/20 uppercase tracking-wider">Approved</span>
                        ) : (
                          <span className="bg-yellow-500/10 text-yellow-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-yellow-500/20 uppercase tracking-wider animate-pulse">Pending</span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-2 justify-end">
                          {!player.isApproved && !player.isBanned && (
                            <button
                              onClick={() => handleApprove(player.id)}
                              className="px-2.5 py-1 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-bold cursor-pointer"
                              title="Approve Player"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => handleBan(player.id)}
                            className={`p-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                              player.isBanned 
                                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20' 
                                : 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/20'
                            }`}
                            title={player.isBanned ? "Unban Player" : "Ban Player"}
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              setResetPasswordUser(player);
                              setNewPasswordValue('password1');
                            }}
                            className="p-1.5 bg-blue-600/20 border border-blue-500/30 hover:bg-blue-600/40 text-blue-300 rounded-lg text-xs cursor-pointer"
                            title="Reset Player Password"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeletePlayer(player.id)}
                            className="p-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-xs cursor-pointer"
                            title="Delete Player Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: Fixture Scheduler & Scores poster */}
        {activeTab === 'fixtures' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold text-white">Fixtures Schedule ({matches.length})</h3>
              <button
                onClick={() => setShowAddFixture(!showAddFixture)}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-blue-500/10"
              >
                <Plus className="w-4 h-4" /> Create Fixture
              </button>
            </div>

            {/* Create Fixture expansion */}
            <AnimatePresence>
              {showAddFixture && (
                <motion.form 
                  onSubmit={handleCreateFixture}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-blue-950/30 p-5 rounded-2xl border border-blue-500/15 grid grid-cols-1 md:grid-cols-2 gap-4 text-left overflow-hidden"
                >
                  <h4 className="text-sm font-bold text-white md:col-span-2 flex items-center gap-1.5 border-b border-blue-500/10 pb-2 mb-2">
                    <Sparkles className="w-4 h-4 text-blue-400" /> Add New Fixture Details
                  </h4>

                  {/* Tournament Type */}
                  <div className="md:col-span-2 bg-blue-950/20 p-3 rounded-xl border border-blue-500/5 mb-2">
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-2">Competition / League</label>
                    <div className="flex flex-wrap gap-4">
                      <label className="inline-flex items-center gap-2 text-xs text-white font-bold cursor-pointer">
                        <input
                          type="radio"
                          name="fixtureTournamentType"
                          checked={fixtureTournamentType === 'championship'}
                          onChange={() => setFixtureTournamentType('championship')}
                          className="accent-blue-500"
                        />
                        🏆 GOE DLS Championship
                      </label>
                      <label className="inline-flex items-center gap-2 text-xs text-white font-bold cursor-pointer">
                        <input
                          type="radio"
                          name="fixtureTournamentType"
                          checked={fixtureTournamentType === 'premier-league'}
                          onChange={() => setFixtureTournamentType('premier-league')}
                          className="accent-blue-500"
                        />
                        ⭐ GOE Premier League
                      </label>
                    </div>
                  </div>

                  {/* Player A dropdown */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Player A (Home)</label>
                    <select
                      value={playerAId}
                      onChange={(e) => {
                        setPlayerAId(e.target.value);
                        if (!e.target.value) setPlayerAName('');
                      }}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="">-- Select Approved Player (or Type Below) --</option>
                      {users.filter(u => u.role === 'player' && u.isApproved).map(p => (
                        <option key={p.id} value={p.id}>{p.dlsUsername} ({p.teamName})</option>
                      ))}
                    </select>
                    {!playerAId && (
                      <input
                        type="text"
                        required
                        placeholder="Or type custom team name..."
                        value={playerAName}
                        onChange={(e) => setPlayerAName(e.target.value)}
                        className="w-full bg-slate-900/40 border border-blue-500/15 rounded-xl px-3 py-2 text-white text-xs mt-2 focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Player B dropdown */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Player B (Away)</label>
                    <select
                      value={playerBId}
                      onChange={(e) => {
                        setPlayerBId(e.target.value);
                        if (!e.target.value) setPlayerBName('');
                      }}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="">-- Select Approved Player (or Type Below) --</option>
                      {users.filter(u => u.role === 'player' && u.isApproved).map(p => (
                        <option key={p.id} value={p.id}>{p.dlsUsername} ({p.teamName})</option>
                      ))}
                    </select>
                    {!playerBId && (
                      <input
                        type="text"
                        required
                        placeholder="Or type custom team name..."
                        value={playerBName}
                        onChange={(e) => setPlayerBName(e.target.value)}
                        className="w-full bg-slate-900/40 border border-blue-500/15 rounded-xl px-3 py-2 text-white text-xs mt-2 focus:outline-none"
                      />
                    )}
                  </div>

                  {/* Date & Time */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Kickoff Date</label>
                    <input
                      type="date"
                      required
                      value={fixtureDate}
                      onChange={(e) => setFixtureDate(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Kickoff Time (WAT)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 16:30"
                      value={fixtureTime}
                      onChange={(e) => setFixtureTime(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                   {/* Stage & Group (Only for DLS Championship) */}
                  {fixtureTournamentType === 'championship' ? (
                    <>
                      <div>
                        <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Tournament Stage</label>
                        <select
                          value={fixtureStage}
                          onChange={(e) => setFixtureStage(e.target.value as any)}
                          className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                        >
                          <option value="Group Stage">Group Stage</option>
                          <option value="Round of 16">Round of 16</option>
                          <option value="Quarter Finals">Quarter Finals</option>
                          <option value="Semi Finals">Semi Finals</option>
                          <option value="Final">Final</option>
                        </select>
                      </div>

                      {fixtureStage === 'Group Stage' ? (
                        <div>
                          <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Group Name</label>
                          <input
                            type="text"
                            placeholder="e.g. Group A"
                            value={fixtureGroup}
                            onChange={(e) => setFixtureGroup(e.target.value)}
                            className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      ) : <div />}
                    </>
                  ) : (
                    <div className="md:col-span-2 text-xs text-blue-400 font-semibold bg-blue-950/20 p-3 rounded-xl border border-blue-500/5">
                      ℹ️ Premier League matches are registered as standard <strong>League Match</strong> stages automatically. No stages or groups needed.
                    </div>
                  )}

                  <div className="md:col-span-2 pt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAddFixture(false)}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs cursor-pointer shadow"
                    >
                      Create Scheduled Match
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* List of matches with score posting capability */}
            <div className="space-y-4">
              {matches.map((match) => {
                const isEditingThis = editingMatchId === match.id;

                return (
                  <div 
                    key={match.id}
                    className="glass-card p-4 rounded-xl border border-blue-500/5 flex flex-col md:flex-row items-center justify-between gap-4"
                  >
                    <div className="text-left">
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className="text-[10px] font-mono text-blue-400 bg-blue-950 px-2.5 py-0.5 rounded uppercase font-bold tracking-wider">
                          {match.stage} {match.group ? `• ${match.group}` : ''}
                        </span>
                        {match.tournamentType === 'premier-league' ? (
                          <span className="text-[9px] font-bold text-sky-300 bg-sky-950/60 border border-sky-500/10 px-2 py-0.5 rounded uppercase">
                            ⭐ Premier League
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold text-yellow-300 bg-yellow-950/60 border border-yellow-500/10 px-2 py-0.5 rounded uppercase">
                            🏆 Championship
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{match.date} • {match.kickoffTime} WAT</p>
                    </div>

                    {/* Match edit forms or display */}
                    {!isEditingThis ? (
                      <div className="flex-1 flex items-center justify-center gap-4 text-center">
                        <span className="text-xs font-bold text-white text-right max-w-[150px] truncate">{match.playerAName.split(' (')[0]}</span>
                        
                        <div className="px-3 py-1 bg-slate-900 rounded font-mono text-sm font-black border border-blue-500/10">
                          {match.status === 'Scheduled' ? 'VS' : `${match.scoreA} - ${match.scoreB}`}
                        </div>

                        <span className="text-xs font-bold text-white text-left max-w-[150px] truncate">{match.playerBName.split(' (')[0]}</span>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-wrap items-center justify-center gap-3">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={2}
                            value={editScoreA}
                            onChange={(e) => setEditScoreA(e.target.value)}
                            placeholder="?"
                            className="w-10 h-10 bg-slate-950 border border-blue-500/20 rounded text-center text-sm font-bold text-white"
                          />
                          <span className="text-slate-500">-</span>
                          <input
                            type="text"
                            maxLength={2}
                            value={editScoreB}
                            onChange={(e) => setEditScoreB(e.target.value)}
                            placeholder="?"
                            className="w-10 h-10 bg-slate-950 border border-blue-500/20 rounded text-center text-sm font-bold text-white"
                          />
                        </div>

                        {/* Status Select */}
                        <select
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value as any)}
                          className="bg-slate-950 border border-blue-500/20 text-xs px-2 py-2 rounded text-white"
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Live">Live</option>
                          <option value="Completed">Completed</option>
                        </select>

                        {/* Probability Rating Inputs */}
                        <div className="flex items-center gap-2 border-l border-blue-500/20 pl-3">
                          <div className="flex flex-col text-center">
                            <span className="text-[8px] text-blue-400 font-extrabold uppercase">Home %</span>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Home %"
                              value={editProbabilityHome}
                              onChange={(e) => setEditProbabilityHome(e.target.value)}
                              className="w-12 h-8 bg-slate-950 border border-blue-500/20 rounded text-center text-xs font-bold text-white font-mono"
                            />
                          </div>
                          <div className="flex flex-col text-center">
                            <span className="text-[8px] text-blue-400 font-extrabold uppercase">Draw %</span>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Draw %"
                              value={editProbabilityDraw}
                              onChange={(e) => setEditProbabilityDraw(e.target.value)}
                              className="w-12 h-8 bg-slate-950 border border-blue-500/20 rounded text-center text-xs font-bold text-white font-mono"
                            />
                          </div>
                          <div className="flex flex-col text-center">
                            <span className="text-[8px] text-blue-400 font-extrabold uppercase">Away %</span>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              placeholder="Away %"
                              value={editProbabilityAway}
                              onChange={(e) => setEditProbabilityAway(e.target.value)}
                              className="w-12 h-8 bg-slate-950 border border-blue-500/20 rounded text-center text-xs font-bold text-white font-mono"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Control Buttons */}
                    <div className="shrink-0">
                      {!isEditingThis ? (
                        <button
                          onClick={() => {
                            setEditingMatchId(match.id);
                            setEditScoreA(match.scoreA !== undefined ? String(match.scoreA) : '');
                            setEditScoreB(match.scoreB !== undefined ? String(match.scoreB) : '');
                            setEditStatus(match.status);
                            setEditProbabilityHome(match.probabilityHome !== undefined ? String(match.probabilityHome) : '');
                            setEditProbabilityDraw(match.probabilityDraw !== undefined ? String(match.probabilityDraw) : '');
                            setEditProbabilityAway(match.probabilityAway !== undefined ? String(match.probabilityAway) : '');
                          }}
                          className="px-3 py-1.5 bg-blue-950 border border-blue-500/10 text-blue-300 hover:bg-blue-900/30 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3 h-3" /> Post Result
                        </button>
                      ) : (
                        <div className="flex gap-2">
                          <button
                            onClick={() => setEditingMatchId(null)}
                            className="px-2.5 py-1.5 bg-slate-800 text-slate-300 hover:bg-slate-700 rounded-lg text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveScore(match.id)}
                            className="px-2.5 py-1.5 bg-green-600 text-white hover:bg-green-500 rounded-lg text-xs font-bold flex items-center gap-1"
                          >
                            <Save className="w-3 h-3" /> Save & Recalculate
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: Metrics & Analytics Insights */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-white">Tournament Analytics Dashboard</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Total Teams Registered</span>
                <p className="text-3xl font-bold font-mono text-white">{totalRegistered}</p>
              </div>

              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Approved Competitors</span>
                <p className="text-3xl font-bold font-mono text-green-400">{approvedCount}</p>
              </div>

              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Pending Registrants</span>
                <p className="text-3xl font-bold font-mono text-yellow-400">{pendingCount}</p>
              </div>

              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Active Match Count</span>
                <p className="text-3xl font-bold font-mono text-blue-300">{totalMatchCount}</p>
              </div>

              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Finished Results</span>
                <p className="text-3xl font-bold font-mono text-indigo-400">{completedMatchCount}</p>
              </div>

              <div className="p-5 bg-blue-950/40 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-xs text-slate-400">Predictions Submitted</span>
                <p className="text-3xl font-bold font-mono text-emerald-400">{activePredictionsCount}</p>
              </div>
            </div>

            <div className="glass-card p-5 rounded-2xl border border-blue-500/5 text-left text-slate-300 space-y-3">
              <h4 className="text-white font-bold text-sm">System Performance Log</h4>
              <p className="text-xs leading-relaxed text-slate-400">
                All tournament data is loaded via high-fidelity state arrays. Point calculations are executed synchronously upon each match result entry. Excel/CSV export dynamically scans registration arrays to compile standard comma-separated datasets.
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: Reset & Settings controls */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-blue-400" /> SYSTEM & TOURNAMENT BOARD
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Customize active tournament countdowns, prize allocations, registration gates, and external communication links.
              </p>
            </div>

            {settingsSuccessMessage && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-400 text-center animate-pulse">
                {settingsSuccessMessage}
              </div>
            )}

            <form onSubmit={handleSaveSettings} className="space-y-6">
              
              {/* Section 1: Gates and Dates */}
              <div className="p-5 bg-blue-950/20 border border-blue-500/10 rounded-2xl space-y-4 text-left">
                <h4 className="text-sm font-bold text-blue-300 flex items-center gap-1.5 uppercase tracking-wider">
                  ⏱️ Countdown & Registration Gate
                </h4>
                <p className="text-[11px] text-slate-400">
                  Toggle whether registration is active, set the display start date, and configure the real-time countdown clock target.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="flex items-center gap-2.5 h-full">
                    <label className="flex items-center gap-3 text-xs text-slate-300 font-bold cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={editIsRegistrationOngoing}
                        onChange={(e) => setEditIsRegistrationOngoing(e.target.checked)}
                        className="rounded border-blue-500/20 text-blue-500 focus:ring-blue-500 bg-slate-900 w-5 h-5 cursor-pointer"
                      />
                      Player Registration Gate Open
                    </label>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Start Date Display</label>
                    <input
                      type="text"
                      required
                      value={editStartDate}
                      onChange={(e) => setEditStartDate(e.target.value)}
                      placeholder="e.g. August 1st, 2026"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Countdown Target (ISO-8601)</label>
                    <input
                      type="text"
                      required
                      value={editCountdownTarget}
                      onChange={(e) => setEditCountdownTarget(e.target.value)}
                      placeholder="e.g. 2026-08-01T12:00:00"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-[9px] text-slate-500 mt-1 block">Format: YYYY-MM-DDTHH:MM:SS</span>
                  </div>
                </div>
              </div>

              {/* Section 2: Prizes Allocation */}
              <div className="p-5 bg-blue-950/20 border border-blue-500/10 rounded-2xl space-y-4 text-left">
                <h4 className="text-sm font-bold text-blue-300 flex items-center gap-1.5 uppercase tracking-wider">
                  🏆 Prize Allocation Customizer
                </h4>
                <p className="text-[11px] text-slate-400">
                  Update reward descriptions which appear on the lobby/home screen to motivate competitors.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">1st Place (Winner) Prize</label>
                    <input
                      type="text"
                      required
                      value={editPrize1st}
                      onChange={(e) => setEditPrize1st(e.target.value)}
                      placeholder="e.g. ₦50,000 Cash + Trophy"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">2nd Place (Runner-up) Prize</label>
                    <input
                      type="text"
                      required
                      value={editPrize2nd}
                      onChange={(e) => setEditPrize2nd(e.target.value)}
                      placeholder="e.g. ₦20,000 Cash"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">3rd Place Prize</label>
                    <input
                      type="text"
                      required
                      value={editPrize3rd}
                      onChange={(e) => setEditPrize3rd(e.target.value)}
                      placeholder="e.g. ₦15,000 Cash"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Consolation Prizes</label>
                    <input
                      type="text"
                      required
                      value={editPrizeConsolation}
                      onChange={(e) => setEditPrizeConsolation(e.target.value)}
                      placeholder="e.g. ₦3,000 each (4th-8th)"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2.5: Payment Gateway Setup */}
              <div className="p-5 bg-blue-950/20 border border-blue-500/10 rounded-2xl space-y-4 text-left">
                <h4 className="text-sm font-bold text-blue-300 flex items-center gap-1.5 uppercase tracking-wider">
                  💳 Payment Gateway & Registration Fees
                </h4>
                <p className="text-[11px] text-slate-400">
                  Control how players pay their registration fee. Switch between standard free entry, instant Paystack checkout, or manual bank transfer.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Registration Gateway Mode</label>
                    <select
                      value={editPaymentGateway}
                      onChange={(e) => setEditPaymentGateway(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    >
                      <option value="free">Free / Instant Registration (No Fee)</option>
                      <option value="paystack">Paystack Gateway Checkout (Automatic Online Payment)</option>
                      <option value="whatsapp">Manual Bank Transfer / WhatsApp Verification</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Registration Fee (NGN ₦)</label>
                    <input
                      type="number"
                      required
                      value={editRegistrationFee}
                      onChange={(e) => setEditRegistrationFee(Number(e.target.value))}
                      placeholder="e.g. 1000"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {editPaymentGateway === 'paystack' && (
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Paystack Public API Key (pk_live_... or pk_test_...)</label>
                      <input
                        type="text"
                        required={editPaymentGateway === 'paystack'}
                        value={editPaystackPublicKey}
                        onChange={(e) => setEditPaystackPublicKey(e.target.value)}
                        placeholder="pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                        className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs font-mono focus:outline-none focus:border-blue-500"
                      />
                      <span className="text-[9px] text-slate-400 mt-1 block leading-normal">
                        Create an account at <a href="https://paystack.com" target="_blank" rel="noreferrer" className="text-blue-400 underline">paystack.com</a> to retrieve your public credentials under Settings → API Keys & Webhooks. This allows instant, secure card, bank transfer, and USSD deposits.
                      </span>
                    </div>
                  )}

                  {editPaymentGateway === 'whatsapp' && (
                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Bank Transfer & Support Instructions</label>
                      <textarea
                        required={editPaymentGateway === 'whatsapp'}
                        value={editPaymentInstructions}
                        onChange={(e) => setEditPaymentInstructions(e.target.value)}
                        rows={3}
                        placeholder="e.g. Please transfer the fee to Opay Account: 8123456789 (Name: Adebayo) and upload your screenshot proof to our WhatsApp contact."
                        className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Section 3: Contact Details & Support Channels */}
              <div className="p-5 bg-blue-950/20 border border-blue-500/10 rounded-2xl space-y-4 text-left">
                <h4 className="text-sm font-bold text-blue-300 flex items-center gap-1.5 uppercase tracking-wider">
                  💬 Contact Channels & Social Handles
                </h4>
                <p className="text-[11px] text-slate-400">
                  Provide your actual support links, chatrooms, and social handles. These dynamically power the Contact Page and Direct WhatsApp Admin chat links.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">WhatsApp Support Number or API Link</label>
                    <input
                      type="text"
                      required
                      value={editWhatsappNumber}
                      onChange={(e) => setEditWhatsappNumber(e.target.value)}
                      placeholder="+2348123456789"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">WhatsApp Group Invite Link</label>
                    <input
                      type="url"
                      required
                      value={editWhatsappGroupLink}
                      onChange={(e) => setEditWhatsappGroupLink(e.target.value)}
                      placeholder="https://chat.whatsapp.com/..."
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">TikTok Account Username</label>
                    <input
                      type="text"
                      value={editTiktokUsername}
                      onChange={(e) => setEditTiktokUsername(e.target.value)}
                      placeholder="@goe_dls_championship"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">TikTok Account Full Link</label>
                    <input
                      type="url"
                      value={editTiktokLink}
                      onChange={(e) => setEditTiktokLink(e.target.value)}
                      placeholder="https://www.tiktok.com/@..."
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Telegram Invite Link</label>
                    <input
                      type="url"
                      value={editTelegramLink}
                      onChange={(e) => setEditTelegramLink(e.target.value)}
                      placeholder="https://t.me/..."
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Support Email Address</label>
                    <input
                      type="email"
                      required
                      value={editSupportEmail}
                      onChange={(e) => setEditSupportEmail(e.target.value)}
                      placeholder="support@goe.com"
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Twitter (X) Profile Link</label>
                    <input
                      type="url"
                      value={editTwitterLink}
                      onChange={(e) => setEditTwitterLink(e.target.value)}
                      placeholder="https://twitter.com/..."
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 cursor-pointer transition-all shadow-lg shadow-blue-500/10"
                >
                  <Save className="w-4 h-4" /> Save System & Contact Details
                </button>
              </div>
            </form>

            {/* Section 4: Admin Cleanups (Danger Zone) */}
            <div className="p-6 border-2 border-rose-500/20 bg-rose-500/5 rounded-3xl space-y-5 text-left">
              <div>
                <h4 className="text-sm font-bold text-rose-400 flex items-center gap-2 uppercase tracking-wider">
                  <ShieldAlert className="w-5 h-5" /> Danger Zone Actions
                </h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  Perform system-wide resets to launch new tournaments or wipe legacy forecasts.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-900/40 rounded-xl border border-rose-500/10 flex flex-col justify-between space-y-3">
                  <div>
                    <h5 className="text-xs font-bold text-white">Reset Score Forecasts</h5>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Erase all active competitor prediction slips and reset point boards back to 0. Keeps player registrations and match calendars intact.
                    </p>
                  </div>
                  <button
                    onClick={handleResetPredictions}
                    className="w-full py-2 bg-rose-600/10 hover:bg-rose-600 hover:text-white text-rose-400 rounded-lg font-bold text-xs transition-all cursor-pointer border border-rose-500/20"
                  >
                    Reset Point Leaderboards Only
                  </button>
                </div>

                <div className="p-4 bg-slate-900/40 rounded-xl border border-rose-500/10 flex flex-col justify-between space-y-3">
                  <div>
                    <h5 className="text-xs font-bold text-white">100% Clean Start (Clear Registered Players)</h5>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Wipe out all registered competitors, predictions, and scheduled matches. Preserves only your Admin accounts so you can prepare a completely blank site.
                    </p>
                  </div>
                  <button
                    onClick={handleClearAllPlayers}
                    className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-bold text-xs transition-all cursor-pointer shadow shadow-rose-500/20"
                  >
                    🧹 Delete All Players & Restart Site
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: Portal Advertisement Control Hub */}
        {activeTab === 'ads' && (
          <div className="space-y-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Megaphone className="text-blue-400 w-5 h-5" /> Portal Advertisement Control Hub
                </h3>
                <p className="text-xs text-slate-400">
                  Configure picture banner and video promotional Ads that pop up when player athletes browse the website (hidden inside the installed app).
                </p>
              </div>
              <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/10 px-2.5 py-1 rounded-full font-mono font-bold uppercase tracking-wider">
                Platform Monetization Active
              </span>
            </div>

            {/* Ads Revenue & Analytics Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Campaigns</span>
                <p className="text-2xl font-black text-white font-mono">{ads.length}</p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Active Rotation</span>
                <p className="text-2xl font-black text-emerald-400 font-mono">
                  {ads.filter(a => a.isActive).length}
                </p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Accumulated Views</span>
                <p className="text-2xl font-black text-blue-400 font-mono">
                  {ads.reduce((acc, a) => acc + (a.views || 0), 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-slate-900/60 p-4 rounded-2xl border border-blue-500/5 text-center space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Click-Throughs</span>
                <p className="text-2xl font-black text-amber-400 font-mono">
                  {ads.reduce((acc, a) => acc + (a.clicks || 0), 0).toLocaleString()}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Form to Launch Ad Campaign */}
              <div className="bg-slate-900/40 p-6 rounded-3xl border border-blue-500/10 space-y-5 lg:col-span-1 text-left">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
                    <Plus className="w-4 h-4 text-blue-400" /> Launch New Ad Campaign
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Charge advertisers to showcase their custom jerseys, betting tips, or gaming groups.
                  </p>
                </div>

                {adSuccessMessage && (
                  <p className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl">
                    {adSuccessMessage}
                  </p>
                )}

                <form onSubmit={handleCreateAd} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Ad Campaign Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Official DLS Coins Vendor"
                      value={newAdTitle}
                      onChange={(e) => setNewAdTitle(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Creative Ad Media Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setNewAdType('image')}
                        className={`py-2 text-xs font-bold rounded-lg cursor-pointer ${
                          newAdType === 'image'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-900 border border-blue-500/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        Image Banner
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewAdType('video')}
                        className={`py-2 text-xs font-bold rounded-lg cursor-pointer ${
                          newAdType === 'video'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-900 border border-blue-500/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        Video (MP4 Clip)
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Ad Media URL (Image or Video Link)</label>
                    <input
                      type="url"
                      required
                      placeholder={
                        newAdType === 'image' 
                          ? "e.g. https://images.unsplash.com/photo-..." 
                          : "e.g. https://assets.mixkit.co/videos/preview/..."
                      }
                      value={newAdMediaUrl}
                      onChange={(e) => setNewAdMediaUrl(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setNewAdMediaUrl(newAdType === 'image' ? 'https://images.unsplash.com/photo-1540747737956-3787217a9602?auto=format&fit=crop&w=800&q=80' : 'https://assets.mixkit.co/videos/preview/mixkit-soccer-player-kicking-ball-in-stadium-1563-large.mp4')}
                        className="text-[9px] text-blue-400 bg-blue-500/5 hover:bg-blue-500/15 border border-blue-500/10 px-1.5 py-0.5 rounded cursor-pointer"
                      >
                        ⚡ Suggest Demo URL
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">WhatsApp Call to Action Link</label>
                    <input
                      type="url"
                      required
                      placeholder="e.g. https://wa.me/2348123456789?text=..."
                      value={newAdWhatsappLink}
                      onChange={(e) => setNewAdWhatsappLink(e.target.value)}
                      className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                    />
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setNewAdWhatsappLink('https://wa.me/2348123456789?text=Hello%20Admin,%20I%20want%20to%20place%20an%20Ad%20on%20your%20site!')}
                        className="text-[9px] text-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/15 border border-emerald-500/10 px-1.5 py-0.5 rounded cursor-pointer"
                      >
                        💬 Sample Whatsapp URL
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md shadow-blue-500/15 transition-all"
                  >
                    🚀 Launch Campaign
                  </button>
                </form>
              </div>

              {/* List of Active Campaigns */}
              <div className="lg:col-span-2 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider text-left">Active Ads ({ads.length})</h4>
                  {ads.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm("⚠️ CLEAR ALL ADS?\n\nAre you sure you want to delete all current active ads on the platform? This will clear all existing promotions so you can easily input your own ads from scratch.")) {
                          onUpdateAds([]);
                          onAddNotification("📢 Ads Database Cleared", "All existing advertisement banners have been removed. You can now launch your custom ad campaigns.", "warning");
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl text-[10px] font-bold bg-rose-500/10 hover:bg-rose-600 hover:text-white text-rose-400 border border-rose-500/20 flex items-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Clear All Ads
                    </button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ads.map(ad => {
                    const ctr = ad.views > 0 ? ((ad.clicks / ad.views) * 100).toFixed(1) : '0.0';
                    return (
                      <div 
                        key={ad.id} 
                        className={`bg-slate-900/60 rounded-2xl border p-4 flex flex-col justify-between space-y-4 text-left transition-all ${
                          ad.isActive ? 'border-blue-500/10' : 'border-slate-800 opacity-60'
                        }`}
                      >
                        <div className="space-y-3">
                          {/* Creative Preview */}
                          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-slate-950 border border-blue-500/5 flex items-center justify-center">
                            {ad.type === 'image' ? (
                              <img 
                                src={ad.mediaUrl} 
                                alt={ad.title} 
                                className="object-cover w-full h-full"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <video 
                                src={ad.mediaUrl} 
                                className="object-cover w-full h-full"
                                muted 
                                autoPlay 
                                loop 
                                playsInline
                              />
                            )}
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 backdrop-blur border border-blue-500/20 text-[8px] font-black uppercase text-blue-300 tracking-wider">
                              {ad.type === 'video' ? '📽️ Video Clip' : '🖼️ Banner'}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <h5 className="font-extrabold text-white text-xs tracking-tight line-clamp-1">{ad.title}</h5>
                            <p className="text-[10px] text-slate-400 line-clamp-1 font-mono">{ad.whatsappLink}</p>
                          </div>
                        </div>

                        {/* Stats block */}
                        <div className="grid grid-cols-3 gap-2 border-t border-b border-blue-500/5 py-2 text-center text-[10px] font-mono">
                          <div>
                            <span className="text-slate-500 block">Views</span>
                            <strong className="text-slate-300 font-bold">{ad.views}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block">Clicks</span>
                            <strong className="text-slate-300 font-bold">{ad.clicks}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500 block">CTR</span>
                            <strong className="text-amber-400 font-bold">{ctr}%</strong>
                          </div>
                        </div>

                        {/* Action controllers */}
                        <div className="flex items-center justify-between pt-1">
                          <button
                            onClick={() => handleToggleAd(ad.id)}
                            className={`px-3 py-1.5 rounded-lg font-bold text-[9px] uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${
                              ad.isActive
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20'
                            }`}
                          >
                            {ad.isActive ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5" /> Pause Campaign
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5" /> Resume Campaign
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => handleDeleteAd(ad.id)}
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 hover:text-white cursor-pointer transition-all"
                            title="Delete Campaign"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {ads.length === 0 && (
                    <div className="py-12 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl col-span-2">
                      No advertisements active. Click "Launch New Ad Campaign" to place ads.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: Activate Earnings Dashboard */}
        {activeTab === 'earnings' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Coins className="text-blue-400 w-5 h-5" /> Calculated Earnings Activation Panel
                </h3>
                <p className="text-xs text-slate-400">
                  Review and manually activate players' auto-calculated referral bonuses and prediction winnings into their spendable wallet balances to prevent overpayment and discrepancies.
                </p>
              </div>
            </div>

            {/* Stats Overview Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900/40 p-4 rounded-2xl border border-blue-500/5">
                <div className="text-[10px] uppercase font-extrabold text-blue-400 tracking-wider">Pending Referral Bonuses</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₦{users.reduce((sum, u) => sum + (u.pendingReferralEarnings || 0), 0).toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Calculated 5% bonus from downlines' deposits.</p>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-2xl border border-blue-500/5">
                <div className="text-[10px] uppercase font-extrabold text-emerald-400 tracking-wider">Pending Bet Winnings</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₦{users.reduce((sum, u) => sum + (u.pendingBetWinnings || 0), 0).toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Auto-calculated share of winning prediction pools.</p>
              </div>
              <div className="bg-slate-900/40 p-4 rounded-2xl border border-blue-500/5">
                <div className="text-[10px] uppercase font-extrabold text-amber-400 tracking-wider">Total Unactivated Assets</div>
                <div className="text-2xl font-black text-white mt-1">
                  ₦{users.reduce((sum, u) => sum + (u.pendingReferralEarnings || 0) + (u.pendingBetWinnings || 0), 0).toLocaleString()}
                </div>
                <p className="text-[10px] text-slate-500 mt-1">Total calculated capital held on hold before activation.</p>
              </div>
            </div>

            {/* Players Table */}
            <div className="space-y-4">
              <h4 className="text-xs font-black text-white uppercase tracking-wider">Unactivated Player Ledger</h4>
              
              <div className="overflow-x-auto bg-slate-950/40 rounded-2xl border border-blue-500/5">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-blue-500/10 text-slate-400 font-extrabold text-[10px] uppercase tracking-wider bg-slate-900/40">
                      <th className="py-3 px-4">Player Details</th>
                      <th className="py-3 px-4 text-center">Referral Earnings</th>
                      <th className="py-3 px-4 text-center">Bet Winnings</th>
                      <th className="py-3 px-4 text-center">Total Unactivated</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-500/5 text-xs">
                    {users.filter(u => (u.pendingReferralEarnings || 0) > 0 || (u.pendingBetWinnings || 0) > 0).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-500 font-medium">
                          ✨ All player earnings are fully activated! No pending referral bonuses or prediction pool winnings are currently on hold.
                        </td>
                      </tr>
                    ) : (
                      users.filter(u => (u.pendingReferralEarnings || 0) > 0 || (u.pendingBetWinnings || 0) > 0).map(u => {
                        const refEarn = u.pendingReferralEarnings || 0;
                        const betEarn = u.pendingBetWinnings || 0;
                        const totalPending = refEarn + betEarn;

                        return (
                          <tr key={u.id} className="hover:bg-slate-900/30 transition-colors">
                            <td className="py-4 px-4">
                              <div className="font-bold text-white text-sm">{u.fullName}</div>
                              <div className="text-[10px] text-slate-400 font-mono mt-0.5">@{u.dlsUsername} • {u.whatsappNumber}</div>
                            </td>
                            <td className="py-4 px-4 text-center font-mono">
                              {refEarn > 0 ? (
                                <span className="text-blue-400 font-bold">₦{refEarn.toLocaleString()}</span>
                              ) : (
                                <span className="text-slate-600">—</span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center font-mono">
                              {betEarn > 0 ? (
                                <span className="text-emerald-400 font-bold">₦{betEarn.toLocaleString()}</span>
                              ) : (
                                <span className="text-slate-600">—</span>
                              )}
                            </td>
                            <td className="py-4 px-4 text-center font-mono font-black text-white bg-slate-900/20">
                              ₦{totalPending.toLocaleString()}
                            </td>
                            <td className="py-4 px-4 text-right space-x-2">
                              {refEarn > 0 && (
                                <button
                                  onClick={() => handleActivateReferralEarnings(u.id)}
                                  className="px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/20 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                                >
                                  Activate Referral
                                </button>
                              )}
                              {betEarn > 0 && (
                                <button
                                  onClick={() => handleActivateBetWinnings(u.id)}
                                  className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/20 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                                >
                                  Activate Winnings
                                </button>
                              )}
                              {refEarn > 0 && betEarn > 0 && (
                                <button
                                  onClick={() => handleActivateAllEarnings(u.id)}
                                  className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white rounded-lg text-[10px] font-bold cursor-pointer transition-all shadow-md shadow-blue-500/10"
                                >
                                  Activate All
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ArrowRightLeft className="text-amber-400 w-5 h-5" /> Transactions & Payouts Approval Hub
                </h3>
                <p className="text-xs text-slate-400">
                  Manage all player balance deposits and payout cashout requests. Confirm payments, decline fraudulent requests, and track financial flows.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-amber-400 font-black bg-amber-400/10 border border-amber-500/20 px-3 py-1 rounded-full animate-pulse">
                  ⏳ Pending Tasks: {allTransactions.filter(t => t.status === 'Pending').length}
                </span>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              <div className="glass-card p-5 rounded-2xl border border-blue-500/10 bg-slate-950/40 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Deposits</span>
                <p className="text-2xl font-black text-blue-400 font-mono">
                  ₦{allTransactions.filter(t => t.type === 'deposit' && t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-500 block">Requires manual confirmation</span>
              </div>
              <div className="glass-card p-5 rounded-2xl border border-emerald-500/10 bg-slate-950/40 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Withdrawals</span>
                <p className="text-2xl font-black text-emerald-400 font-mono">
                  ₦{allTransactions.filter(t => t.type === 'withdrawal' && t.status === 'Pending').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-500 block">Needs disbursement action</span>
              </div>
              <div className="glass-card p-5 rounded-2xl border border-blue-500/10 bg-slate-950/40 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Volumetrics (Completed)</span>
                <p className="text-2xl font-black text-yellow-400 font-mono">
                  ₦{allTransactions.filter(t => t.status === 'Completed').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                </p>
                <span className="text-[9px] text-slate-500 block">Sum of all successfully settled funding</span>
              </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-2 bg-slate-950/40 p-2 rounded-2xl border border-blue-500/5 max-w-lg">
              {(['Pending', 'Completed', 'Failed', 'all'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTxFilter(filter as any)}
                  className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer text-center ${
                    (filter === 'all' && txFilter === 'all') || (filter !== 'all' && txFilter === filter)
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>

            {/* Transactions List */}
            <div className="overflow-x-auto rounded-2xl border border-blue-500/10">
              <table className="w-full text-xs text-left text-slate-300">
                <thead>
                  <tr className="border-b border-blue-500/10 bg-slate-950/60 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Method / Channel</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Admin Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/5 bg-slate-950/20 font-mono">
                  {allTransactions
                    .filter(t => txFilter === 'all' ? true : t.status === txFilter)
                    .map((tx) => (
                      <tr key={tx.id} className="hover:bg-blue-950/25 transition-all">
                        <td className="py-4 px-4 font-sans text-left">
                          <p className="font-extrabold text-white text-xs">{tx.userFullName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{tx.userEmail}</p>
                        </td>
                        <td className="py-4 px-4">
                          {tx.type === 'deposit' ? (
                            <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-400/5 px-2.5 py-1 rounded-lg text-[9px] uppercase">
                              <ArrowUpRight className="w-3 h-3" /> DEPOSIT
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-400 font-bold bg-rose-400/5 px-2.5 py-1 rounded-lg text-[9px] uppercase">
                              <ArrowDownLeft className="w-3 h-3" /> WITHDRAWAL
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 font-sans text-left text-slate-200">
                          <p className="font-bold">{tx.method}</p>
                          {tx.details && (
                            <p className="text-[10px] text-slate-500 font-mono">{tx.details}</p>
                          )}
                        </td>
                        <td className={`py-4 px-4 font-bold text-xs ${tx.type === 'deposit' ? 'text-emerald-400' : 'text-rose-400'}`}>
                          ₦{tx.amount.toLocaleString()} NGN
                        </td>
                        <td className="py-4 px-4 text-slate-400">{tx.date}</td>
                        <td className="py-4 px-4">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                            tx.status === 'Completed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                            tx.status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse' : 
                            'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}>
                            ● {tx.status}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          {tx.status === 'Pending' ? (
                            <div className="flex items-center justify-center gap-2">
                              {tx.type === 'deposit' ? (
                                <>
                                  <button
                                    onClick={() => handleApproveDeposit(tx.id)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                                    title="Confirm Payment Received"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Confirm Payment
                                  </button>
                                  <button
                                    onClick={() => handleDeclineDeposit(tx.id)}
                                    className="px-3 py-1.5 bg-rose-900/30 hover:bg-rose-900/60 text-rose-400 border border-rose-500/20 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                                    title="Decline / Payment Not Received"
                                  >
                                    <X className="w-3.5 h-3.5" /> Decline
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    onClick={() => handleApproveWithdrawal(tx.id)}
                                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                                    title="Process & Dispense Payout"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Confirm Payout
                                  </button>
                                  <button
                                    onClick={() => handleDeclineWithdrawal(tx.id)}
                                    className="px-3 py-1.5 bg-rose-900/30 hover:bg-rose-900/60 text-rose-400 border border-rose-500/20 rounded-lg font-bold text-[10px] uppercase tracking-wider cursor-pointer flex items-center gap-1 transition-all"
                                    title="Decline Request & Refund Wallet Balance"
                                  >
                                    <X className="w-3.5 h-3.5" /> Decline & Refund
                                  </button>
                                </>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-500 italic text-[11px] font-sans">
                              Settled on {tx.date}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  {allTransactions.filter(t => txFilter === 'all' ? true : t.status === txFilter).length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500 font-sans text-xs">
                        No transactions found matching the filter "{txFilter}".
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Password Reset Modal Overlay */}
      <AnimatePresence>
        {resetPasswordUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-md p-6 md:p-8 rounded-3xl border border-blue-500/20 bg-slate-900/95 text-left space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-blue-500/10 pb-4">
                <div className="space-y-1">
                  <h4 className="text-base font-black text-white flex items-center gap-2">
                    <KeyRound className="text-blue-400 w-5 h-5" /> Reset Player Password
                  </h4>
                  <p className="text-xs text-slate-400">
                    Set a temporary one-time password for this player's account.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setResetPasswordUser(null)}
                  className="text-slate-400 hover:text-white font-extrabold text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              </div>

              <form onSubmit={handleResetPasswordSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Player's Name</label>
                  <input
                    type="text"
                    disabled
                    value={`${resetPasswordUser.fullName} (${resetPasswordUser.dlsUsername})`}
                    className="w-full bg-slate-950/50 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-400 text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">New Temporary Password</label>
                  <input
                    type="text"
                    required
                    value={newPasswordValue}
                    onChange={(e) => setNewPasswordValue(e.target.value)}
                    placeholder="e.g. password1"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed font-sans">
                    Instruct the player to log in with this temporary password. They can then change it to their own preferred password immediately in their user profile dashboard.
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setResetPasswordUser(null)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold text-xs transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all cursor-pointer shadow-lg shadow-blue-500/25"
                  >
                    Apply Password Reset
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
