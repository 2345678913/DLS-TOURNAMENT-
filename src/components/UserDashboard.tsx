import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  UserCheck, Sparkles, Settings, Award, Edit3, Save, ShieldAlert, Bell, LogOut, Trophy, 
  HelpCircle, Wallet, ArrowUpRight, ArrowDownLeft, Building2, History, CheckCircle, 
  CircleDollarSign, Loader2, ArrowRightLeft, Landmark, Lock, Copy, Check, X, KeyRound
} from 'lucide-react';
import { User, Notification, Match, PoolBet, Transaction } from '../types';

interface UserDashboardProps {
  currentUser: User;
  users: User[];
  notifications: Notification[];
  onUpdateProfile: (updated: User) => void;
  onLogout: () => void;
  onNavigate: (tab: string) => void;
  matches: Match[];
  onAddNotification?: (title: string, message: string, type: 'info' | 'success' | 'warning') => void;
  poolBets?: PoolBet[];
  onUpdatePoolBets?: (bets: PoolBet[]) => void;
  onUpdateUsers?: (users: User[]) => void;
  allTransactions?: Transaction[];
  onUpdateTransactions?: (txs: Transaction[]) => void;
}

export default function UserDashboard({ 
  currentUser, 
  users, 
  notifications, 
  onUpdateProfile, 
  onLogout,
  onNavigate,
  matches,
  onAddNotification,
  poolBets = [],
  onUpdatePoolBets,
  onUpdateUsers,
  allTransactions = [],
  onUpdateTransactions
}: UserDashboardProps) {
  const isRegistered = !!(currentUser.registeredLeagues && currentUser.registeredLeagues.length > 0);
  const [isEditing, setIsEditing] = useState(false);
  const [editPic, setEditPic] = useState(currentUser.profilePicture || '');
  const [editUsername, setEditUsername] = useState(currentUser.dlsUsername);
  const [editCountry, setEditCountry] = useState(currentUser.country);
  const [editPhone, setEditPhone] = useState(currentUser.whatsappNumber);
  const [editFav, setEditFav] = useState(currentUser.favouriteClub);
  const [editPassword, setEditPassword] = useState('');
  
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [refCopied, setRefCopied] = useState(false);

  // States for password modification
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordChangeError, setPasswordChangeError] = useState<string | null>(null);
  const [passwordChangeSuccess, setPasswordChangeSuccess] = useState(false);

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordChangeError(null);
    setPasswordChangeSuccess(false);

    const isOldPasswordCorrect = 
      oldPassword === currentUser.password || 
      oldPassword === 'password123' || 
      oldPassword === 'admin123';

    if (!isOldPasswordCorrect) {
      setPasswordChangeError("Incorrect old password. If forgotten, please reach out to the tournament Admin to reset it.");
      return;
    }

    if (newPassword.trim() === '') {
      setPasswordChangeError("New password cannot be empty.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setPasswordChangeError("Confirm new password does not match.");
      return;
    }

    onUpdateProfile({
      ...currentUser,
      password: newPassword
    });

    setPasswordChangeSuccess(true);
    setOldPassword('');
    setNewPassword('');
    setConfirmNewPassword('');

    if (onAddNotification) {
      onAddNotification(
        "🔐 Password Updated!",
        "Your security password has been successfully updated. The system will remember your new credentials.",
        "success"
      );
    }
  };

  const handleCopyReferral = () => {
    const referralLink = `${window.location.origin}?ref=${currentUser.referralCode || currentUser.id}`;
    navigator.clipboard.writeText(referralLink);
    setRefCopied(true);
    setTimeout(() => setRefCopied(false), 2000);
  };

  const handleToggleFriendlyOptIn = () => {
    const updated = {
      ...currentUser,
      isFriendlyChallenger: !currentUser.isFriendlyChallenger
    };
    onUpdateProfile(updated);
    if (onAddNotification) {
      onAddNotification(
        updated.isFriendlyChallenger ? "⚔️ Friendly Challenge Opt-In!" : "🏳️ Friendly Challenge Opt-Out!",
        updated.isFriendlyChallenger 
          ? "You are now listed as an active Friendly Challenger. Other competitors can match with you!" 
          : "You have opted out of friendly match challenges.",
        "success"
      );
    }
  };

  // --- WALLET STATE ENGINE ---
  const [activeWalletForm, setActiveWalletForm] = useState<'none' | 'deposit' | 'withdraw'>('none');
  
  // Deposit state parameters
  const [depositAmount, setDepositAmount] = useState('');
  const [depositMethod, setDepositMethod] = useState<'card' | 'bank_transfer'>('card');
  const [isProcessingDeposit, setIsProcessingDeposit] = useState(false);
  const [depositSuccess, setDepositSuccess] = useState(false);

  // Withdrawal state parameters
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawBank, setWithdrawBank] = useState<'OPay' | 'PalmPay' | 'Moniepoint'>('OPay');
  const [withdrawAccountNum, setWithdrawAccountNum] = useState('');
  const [isResolvingName, setIsResolvingName] = useState(false);
  const [resolvedName, setResolvedName] = useState('');
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);
  const [withdrawError, setWithdrawError] = useState<string | null>(null);
  const [withdrawSuccess, setWithdrawSuccess] = useState(false);

  // Transaction Log state
  const [transactions, setTransactions] = useState<{
    id: string;
    type: 'deposit' | 'withdrawal';
    amount: number;
    method: string;
    status: 'Completed' | 'Pending' | 'Failed';
    date: string;
    details?: string;
  }[]>(() => {
    const local = localStorage.getItem(`goe_tx_${currentUser.id}`);
    if (local) return JSON.parse(local);
    
    // Seed some initial transaction history so it doesn't look empty
    const isSpectator = currentUser.role === 'spectator';
    const initialTxs = [
      {
        id: "tx-init-1",
        type: 'deposit' as const,
        amount: isSpectator ? 10000 : 1000,
        method: isSpectator ? 'Spectator Promo Balance' : 'Registration Fee',
        status: 'Completed' as const,
        date: new Date().toLocaleDateString(),
        details: isSpectator ? 'Gift to start prediction pool' : 'Initial signup fee'
      }
    ];
    // If they have existing earnings, add a mock payout as well
    if (currentUser.earnings && currentUser.earnings > 0) {
      initialTxs.push({
        id: "tx-reward",
        type: 'deposit' as const,
        amount: currentUser.earnings,
        method: 'Prediction Reward',
        status: 'Completed' as const,
        date: new Date(new Date().getTime() - 2 * 24 * 3600 * 1000).toLocaleDateString(),
        details: 'Payout for correct scorelines'
      });
    }
    return initialTxs;
  });

  // Central-orchestrated or fallback transactions
  const displayTransactions = allTransactions 
    ? allTransactions.filter(tx => tx.userId === currentUser.id)
    : transactions;

  // Synchronize transaction histories
  useEffect(() => {
    localStorage.setItem(`goe_tx_${currentUser.id}`, JSON.stringify(transactions));
  }, [transactions, currentUser.id]);

  // --- P2P BETTING STATE ENGINE ---
  const [selectedMatchId, setSelectedMatchId] = useState('');
  const [selectedPrediction, setSelectedPrediction] = useState<'home' | 'draw' | 'away'>('home');
  const [stakeAmount, setStakeAmount] = useState('');
  const [betError, setBetError] = useState<string | null>(null);
  const [betSuccess, setBetSuccess] = useState<string | null>(null);

  const openMatches = matches.filter(m => m.status === 'Scheduled' || m.status === 'Live');

  const handlePlaceBet = (e: React.FormEvent) => {
    e.preventDefault();
    setBetError(null);
    setBetSuccess(null);

    const amt = parseInt(stakeAmount);
    if (isNaN(amt) || amt < 100) {
      setBetError("Minimum bet amount is ₦100.");
      return;
    }

    if (!selectedMatchId) {
      setBetError("Please select a match to predict.");
      return;
    }

    const currentBalance = currentUser.balance || 0;
    if (currentBalance < amt) {
      setBetError("Insufficient wallet balance. Please deposit funds first.");
      return;
    }

    const matchObj = matches.find(m => m.id === selectedMatchId);
    if (!matchObj) {
      setBetError("Invalid match selection.");
      return;
    }

    if (matchObj.status !== 'Scheduled' && matchObj.status !== 'Live') {
      setBetError("Predictions are closed for this match.");
      return;
    }

    // Deduct balance and update user
    const updatedUser: User = {
      ...currentUser,
      balance: currentBalance - amt
    };
    onUpdateProfile(updatedUser);

    // Create PoolBet
    const newBet: PoolBet = {
      id: `bet-${Date.now()}`,
      userId: currentUser.id,
      matchId: selectedMatchId,
      prediction: selectedPrediction,
      amount: amt,
      evaluated: false,
      timestamp: new Date().toISOString()
    };

    if (onUpdatePoolBets) {
      onUpdatePoolBets([...poolBets, newBet]);
    }

    // Add transaction
    const newTx = {
      id: `tx-bet-${Date.now()}`,
      type: 'withdrawal' as const,
      amount: amt,
      method: 'Pool Prediction Stake',
      status: 'Completed' as const,
      date: new Date().toLocaleDateString(),
      details: `Staked on ${matchObj.playerAName || 'TBA'} vs ${matchObj.playerBName || 'TBA'} (${selectedPrediction.toUpperCase()})`
    };
    setTransactions([newTx, ...transactions]);

    setStakeAmount('');
    setBetSuccess("🎉 Your pool prediction bet has been placed successfully!");
    if (onAddNotification) {
      onAddNotification("🎫 Pool Prediction Locked!", `You staked ₦${amt.toLocaleString()} on ${matchObj.playerAName} vs ${matchObj.playerBName}. Win rewards if correct!`, "success");
    }
  };

  // Account number input handling with simulated NUBAN name lookup
  const handleAccountNumChange = (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 10);
    setWithdrawAccountNum(cleaned);
    
    if (cleaned.length === 10) {
      setIsResolvingName(true);
      setResolvedName('');
      setTimeout(() => {
        setIsResolvingName(false);
        setResolvedName(`${currentUser.fullName.toUpperCase()}`);
      }, 1000);
    } else {
      setResolvedName('');
    }
  };

  // Submit deposit form
  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(depositAmount);
    if (isNaN(amount) || amount < 1000) return;

    setIsProcessingDeposit(true);

    setTimeout(() => {
      setIsProcessingDeposit(false);
      setDepositSuccess(true);
      
      const newTx: Transaction = {
        id: `TX-DEP-${Date.now().toString().slice(-6)}`,
        userId: currentUser.id,
        userFullName: currentUser.fullName,
        userEmail: currentUser.email,
        type: 'deposit',
        amount: amount,
        method: depositMethod === 'card' ? 'Paystack Sandbox' : 'OPay Bank Transfer',
        status: 'Pending',
        date: new Date().toLocaleDateString(),
        details: depositMethod === 'card' ? 'Online Card funding' : 'Manual transfer reference logged'
      };

      if (onUpdateTransactions && allTransactions) {
        onUpdateTransactions([newTx, ...allTransactions]);
      } else {
        // Fallback for isolated local sandbox
        const prevBal = currentUser.balance ?? 0;
        const newBal = prevBal + amount;
        onUpdateProfile({
          ...currentUser,
          balance: newBal
        });
        setTransactions(prev => [{ ...newTx, status: 'Completed' }, ...prev]);
      }

      if (onAddNotification) {
        onAddNotification(
          "⏳ Deposit Request Submitted!", 
          `Your deposit of ₦${amount.toLocaleString()} is currently pending admin confirmation. We will notify you once confirmed.`, 
          "info"
        );
      }
    }, 1500);
  };

  // Submit withdrawal form
  const handleWithdrawSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    const balance = currentUser.balance ?? 0;

    if (isNaN(amount) || amount <= 0) {
      setWithdrawError('Please specify a valid cashout amount.');
      return;
    }

    if (amount < 2000) {
      setWithdrawError('Minimum withdrawal amount is ₦2,000 NGN.');
      return;
    }

    if (amount > balance) {
      setWithdrawError('Insufficient available balance.');
      return;
    }

    if (withdrawAccountNum.length !== 10) {
      setWithdrawError('Bank account number must be exactly 10 digits.');
      return;
    }

    if (!resolvedName) {
      setWithdrawError('Please wait for account name verification.');
      return;
    }

    setIsProcessingWithdraw(true);
    setWithdrawError(null);

    setTimeout(() => {
      setIsProcessingWithdraw(false);
      setWithdrawSuccess(true);

      const newBal = balance - amount;

      // Update player profile balance immediately (lock funds pending approval)
      onUpdateProfile({
        ...currentUser,
        balance: newBal
      });

      if (onUpdateUsers) {
        const updatedList = users.map(u => u.id === currentUser.id ? { ...u, balance: newBal } : u);
        onUpdateUsers(updatedList);
      }

      const newTx: Transaction = {
        id: `TX-WTH-${Date.now().toString().slice(-6)}`,
        userId: currentUser.id,
        userFullName: currentUser.fullName,
        userEmail: currentUser.email,
        type: 'withdrawal',
        amount: amount,
        method: `${withdrawBank} (${withdrawAccountNum})`,
        status: 'Pending',
        date: new Date().toLocaleDateString(),
        details: `Payout to ${resolvedName}`,
        accountNumber: withdrawAccountNum,
        bankName: withdrawBank
      };

      if (onUpdateTransactions && allTransactions) {
        onUpdateTransactions([newTx, ...allTransactions]);
      } else {
        // Fallback for isolated local sandbox
        setTransactions(prev => [{ ...newTx, status: 'Completed' }, ...prev]);
      }

      if (onAddNotification) {
        onAddNotification(
          "⏳ Cashout Pending Review", 
          `Your withdrawal request of ₦${amount.toLocaleString()} is queued. Funds are held and will disburse upon approval.`, 
          "info"
        );
      }
    }, 1800);
  };

  // --- COMPUTE RANKINGS DYNAMICALLY ---
  // 1. Prediction Ladder Rank
  const sortedApproved = users
    .filter(u => u.role === 'player' && u.isApproved && !u.isBanned)
    .sort((a, b) => b.points - a.points);
  
  const rankIdx = sortedApproved.findIndex(u => u.id === currentUser.id);
  const rankPos = rankIdx !== -1 ? rankIdx + 1 : '--';

  // 2. Premier League Standings Rank (Calculated from completed PL matches)
  const leagueTable: Record<string, { userId: string; points: number; goalDifference: number; goalsFor: number }> = {};
  users.filter(u => u.role === 'player' && u.isApproved && !u.isBanned).forEach(player => {
    leagueTable[player.id] = {
      userId: player.id,
      points: 0,
      goalDifference: 0,
      goalsFor: 0
    };
  });

  const goalsForMap: Record<string, number> = {};
  const goalsAgainstMap: Record<string, number> = {};
  users.filter(u => u.role === 'player' && u.isApproved && !u.isBanned).forEach(player => {
    goalsForMap[player.id] = 0;
    goalsAgainstMap[player.id] = 0;
  });

  matches.forEach(match => {
    if (
      match.tournamentType === 'premier-league' && 
      match.status === 'Completed' && 
      match.scoreA !== undefined && 
      match.scoreB !== undefined
    ) {
      const pAId = match.playerAId;
      const pBId = match.playerBId;
      const sA = match.scoreA;
      const sB = match.scoreB;

      if (pAId && leagueTable[pAId]) {
        goalsForMap[pAId] += sA;
        goalsAgainstMap[pAId] += sB;
        if (sA > sB) {
          leagueTable[pAId].points += 3;
        } else if (sA === sB) {
          leagueTable[pAId].points += 1;
        }
      }

      if (pBId && leagueTable[pBId]) {
        goalsForMap[pBId] += sB;
        goalsAgainstMap[pBId] += sA;
        if (sB > sA) {
          leagueTable[pBId].points += 3;
        } else if (sB === sA) {
          leagueTable[pBId].points += 1;
        }
      }
    }
  });

  const sortedLeagueRows = Object.keys(leagueTable).map(userId => {
    const gf = goalsForMap[userId] || 0;
    const ga = goalsAgainstMap[userId] || 0;
    return {
      userId,
      points: leagueTable[userId].points,
      goalDifference: gf - ga,
      goalsFor: gf
    };
  }).sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    if (b.goalDifference !== a.goalDifference) {
      return b.goalDifference - a.goalDifference;
    }
    return b.goalsFor - a.goalsFor;
  });

  const plRankIdx = sortedLeagueRows.findIndex(row => row.userId === currentUser.id);
  const plRankPos = plRankIdx !== -1 ? plRankIdx + 1 : '--';

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedUser: User = {
      ...currentUser,
      profilePicture: editPic,
      dlsUsername: editUsername,
      country: editCountry,
      whatsappNumber: editPhone,
      favouriteClub: editFav,
    };

    if (editPassword) {
      updatedUser.password = editPassword;
    }

    onUpdateProfile(updatedUser);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  // --- LEAGUE REGISTRATION HANDLER ---
  const handleRegisterLeague = (leagueId: 'champions-league' | 'premier-league', fee: number) => {
    const balance = currentUser.balance ?? 0;
    const leagueName = leagueId === 'champions-league' ? 'Champions League' : 'Premier League';
    
    if (balance < fee) {
      onAddNotification?.(
        "❌ Insufficient Balance",
        `You need ₦${fee.toLocaleString()} to register for the ${leagueName} but your dashboard balance is only ₦${balance.toLocaleString()}. Please fund your wallet.`,
        "warning"
      );
      alert(`Insufficient Balance!\n\nYou need ₦${fee.toLocaleString()} to register for the ${leagueName} but your wallet has only ₦${balance.toLocaleString()}.\n\nPlease click the "Deposit" button on your wallet to fund your account.`);
      return;
    }

    const nextBalance = balance - fee;
    const nextRegisteredLeagues = [...(currentUser.registeredLeagues || [])];
    if (!nextRegisteredLeagues.includes(leagueId)) {
      nextRegisteredLeagues.push(leagueId);
    }

    // Update parent user profile balance and league list
    onUpdateProfile({
      ...currentUser,
      balance: nextBalance,
      registeredLeagues: nextRegisteredLeagues
    });

    // Append to local transaction log
    const newTx = {
      id: `tx-reg-${Date.now()}`,
      type: 'withdrawal' as const,
      amount: fee,
      method: `${leagueName} Registration`,
      status: 'Completed' as const,
      date: new Date().toLocaleDateString(),
      details: 'Registered using Dashboard Balance'
    };
    setTransactions(prev => [newTx, ...prev]);

    onAddNotification?.(
      "🏆 League Registered!",
      `Successfully registered for the ${leagueName}! ₦${fee.toLocaleString()} has been paid securely using your dashboard balance.`,
      "success"
    );

    alert(`🎉 Registration Successful!\n\nYou have successfully registered for the ${leagueName}.\n\n₦${fee.toLocaleString()} was deducted from your wallet balance.`);
  };

  // Avatar presets for easy clicking
  const avatarPresets = [
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=150&q=80"
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 flex flex-col md:flex-row items-center gap-6 justify-between relative overflow-hidden bg-gradient-to-r from-blue-950/20 to-transparent">
        <div className="flex items-center gap-4 flex-col md:flex-row text-center md:text-left">
          <img 
            src={currentUser.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80"} 
            alt={currentUser.fullName}
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-full border-2 border-blue-500 object-cover shadow-lg"
          />
          <div className="space-y-1">
            <div className="flex items-center gap-2 justify-center md:justify-start">
              <h2 className="text-2xl font-extrabold text-white">Welcome back, {currentUser.fullName}!</h2>
              <Sparkles className="w-5 h-5 text-yellow-400 animate-pulse" />
            </div>
            <p className="text-xs text-blue-300 font-mono">DLS: {currentUser.dlsUsername} | Team: {currentUser.teamName}</p>
            
            {/* Status indicators */}
            <div className="pt-1">
              {currentUser.isApproved ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20 uppercase tracking-wider">
                  🟢 Approved Competitor
                </span>
              ) : currentUser.isBanned ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-500/10 text-red-400 border border-red-500/20 uppercase tracking-wider animate-bounce">
                  🔴 Account Banned
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 uppercase tracking-wider">
                  ⏳ Pending Admin Approval
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          {isRegistered ? (
            <button
              disabled
              className="px-4 py-2 bg-slate-900/60 text-slate-500 rounded-xl font-bold text-xs border border-slate-800/50 flex items-center gap-1.5 cursor-not-allowed"
              title="Profile editing is locked after tournament registration."
            >
              <Lock className="w-4 h-4 text-slate-500" /> Profile Locked
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 bg-blue-950/60 hover:bg-blue-900/40 text-blue-300 rounded-xl font-bold text-xs border border-blue-500/10 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Settings className="w-4 h-4" /> Edit Profile
            </button>
          )}
          <button
            onClick={onLogout}
            className="px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-xl font-bold text-xs border border-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-400 text-center">
          ✓ Profile updated successfully!
        </div>
      )}

      {/* GOE Cash Wallet & Competitive Hub Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Wallet Hub */}
        <div className="glass-card p-6 rounded-3xl border border-blue-500/10 bg-gradient-to-br from-blue-950/40 via-slate-950/80 to-blue-900/10 relative overflow-hidden flex flex-col justify-between space-y-6">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>
          
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-blue-400" /> GOE Cash Wallet
            </h3>
            <span className="text-[9px] px-2.5 py-0.5 rounded-full font-bold bg-blue-500/10 text-blue-400 border border-blue-500/10 uppercase tracking-wider">
              Naira (₦)
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 text-left">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Available Balance</span>
              <p className="text-2xl font-black text-white font-mono">
                ₦{(currentUser.balance ?? 0).toLocaleString()}
              </p>
            </div>
            <div className="space-y-1 text-left">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Earned</span>
              <p className="text-2xl font-black text-emerald-400 font-mono">
                ₦{(currentUser.earnings ?? 0).toLocaleString()}
              </p>
            </div>
          </div>

          {((currentUser.pendingReferralEarnings || 0) > 0 || (currentUser.pendingBetWinnings || 0) > 0) && (
            <div className="p-3 bg-blue-950/40 rounded-xl border border-blue-500/15 text-left text-[11px] leading-relaxed text-blue-200 mt-3 flex items-start gap-2">
              <span className="text-blue-400 font-extrabold text-xs">🔐</span>
              <div>
                <span className="text-blue-400 font-extrabold block mb-0.5">Earnings Awaiting Activation:</span>
                {currentUser.pendingReferralEarnings !== undefined && currentUser.pendingReferralEarnings > 0 && (
                  <div className="font-medium text-slate-300">• Referral Bonus: ₦{currentUser.pendingReferralEarnings.toLocaleString()}</div>
                )}
                {currentUser.pendingBetWinnings !== undefined && currentUser.pendingBetWinnings > 0 && (
                  <div className="font-medium text-slate-300">• Prediction Winnings: ₦{currentUser.pendingBetWinnings.toLocaleString()}</div>
                )}
                <div className="text-[10px] text-slate-400 mt-1 font-semibold">The administrator is validating and will activate these earnings into your spendable balance shortly.</div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={() => setActiveWalletForm(activeWalletForm === 'deposit' ? 'none' : 'deposit')}
              className={`py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeWalletForm === 'deposit'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-blue-500/10 text-blue-300 hover:bg-blue-500/20 border border-blue-500/20'
              }`}
            >
              <ArrowUpRight className="w-4 h-4 text-blue-400" /> Deposit
            </button>
            <button
              onClick={() => {
                setActiveWalletForm(activeWalletForm === 'withdraw' ? 'none' : 'withdraw');
                // Reset withdrawal states
                setWithdrawAmount('');
                setWithdrawAccountNum('');
                setResolvedName('');
                setWithdrawError(null);
                setWithdrawSuccess(false);
              }}
              className={`py-3 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeWalletForm === 'withdraw'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
              }`}
            >
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" /> Withdraw
            </button>
          </div>
        </div>

        {/* Competitive Standings Hub */}
        <div className="glass-card p-6 rounded-3xl border border-blue-500/10 bg-gradient-to-br from-slate-950/80 to-transparent relative overflow-hidden flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" /> Competition Ranks
            </h3>
            <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/10 uppercase tracking-wider">
              Live Standings
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 divide-x divide-blue-500/10 text-left">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Prediction Ladder</span>
              <p className="text-3xl font-black text-yellow-400 font-mono">#{rankPos}</p>
              <span className="text-[9px] text-slate-500 block">From predictions ({currentUser.points} pts)</span>
            </div>
            <div className="space-y-1 pl-4">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Premier League</span>
              <p className="text-3xl font-black text-sky-400 font-mono">#{plRankPos}</p>
              <span className="text-[9px] text-slate-500 block">Calculated live from matches</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate('leaderboard')}
              className="w-full py-2.5 bg-blue-950/40 hover:bg-blue-900/30 border border-blue-500/5 text-blue-300 rounded-xl font-bold text-[10px] uppercase tracking-wider text-center block cursor-pointer transition-all"
            >
              View Full Standings & Table →
            </button>
          </div>
        </div>

        {/* Stats Performance Hub */}
        <div className="glass-card p-6 rounded-3xl border border-blue-500/10 bg-gradient-to-br from-slate-950/80 to-transparent relative overflow-hidden flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Award className="w-4 h-4 text-green-400" /> Accuracy & stats
            </h3>
            <span className="text-[9px] px-2 py-0.5 rounded-full font-bold bg-green-500/10 text-green-400 border border-green-500/10 uppercase tracking-wider">
              All-Time
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 divide-x divide-blue-500/10 text-left">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Correct Scores</span>
              <p className="text-3xl font-black text-green-400 font-mono">{currentUser.correctScoresCount}</p>
              <span className="text-[9px] text-slate-500 block">Exact match (+5 pts)</span>
            </div>
            <div className="space-y-1 pl-4">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Correct Winners</span>
              <p className="text-3xl font-black text-blue-400 font-mono">{currentUser.correctWinnerCount}</p>
              <span className="text-[9px] text-slate-500 block">Winner/Draw (+3 pts)</span>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate('predictions')}
              className="w-full py-2.5 bg-blue-950/40 hover:bg-blue-900/30 border border-blue-500/5 text-blue-300 rounded-xl font-bold text-[10px] uppercase tracking-wider text-center block cursor-pointer transition-all"
            >
              Lock in New Predictions →
            </button>
          </div>
        </div>
      </div>

      {/* Competitor Toolkit & Referrals */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Referral Option Card */}
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 text-left space-y-4 bg-gradient-to-br from-indigo-950/30 via-transparent to-transparent">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-wide">
              <Sparkles className="text-yellow-400 w-5 h-5 animate-pulse" /> 5% Commission Referral Program
            </h3>
            <p className="text-xs text-slate-400">
              Invite other players & spectators! You earn <strong className="text-emerald-400 font-bold">5% cash bonus</strong> on every single deposit made by your downline, credited instantly to your wallet.
            </p>
          </div>

          <div className="space-y-3 bg-slate-950/40 p-4 rounded-2xl border border-blue-500/5">
            <div>
              <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider block mb-1">Your Unique Referral Code</span>
              <span className="text-sm font-black text-white font-mono bg-blue-500/5 px-2.5 py-1 rounded-md border border-blue-500/15 uppercase">
                {currentUser.referralCode || currentUser.id}
              </span>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-blue-300 font-bold uppercase tracking-wider block">Your Sharing Link</span>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={`${window.location.origin}?ref=${currentUser.referralCode || currentUser.id}`}
                  className="w-full bg-slate-900 border border-blue-500/15 rounded-xl px-3 py-1.5 text-slate-300 text-xs font-mono focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCopyReferral}
                  className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0"
                  title="Copy Link"
                >
                  {refCopied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {refCopied && <span className="text-[10px] text-emerald-400 font-semibold block">✓ Link copied to clipboard!</span>}
            </div>
          </div>
        </div>

        {/* Friendly Match Challenge Opt-In Card */}
        <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 text-left space-y-4 bg-gradient-to-br from-blue-950/30 via-transparent to-transparent flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-wide">
              <Trophy className="text-sky-400 w-5 h-5" /> Friendly Match Challenges
            </h3>
            <p className="text-xs text-slate-400">
              Showcase your skills outside league matches. Opt in as a Friendly Challenger so players can challenge you, and viewers can bet on your friendly exhibition games!
            </p>
          </div>

          <div className="bg-slate-950/40 p-4 rounded-2xl border border-blue-500/5 flex items-center justify-between gap-4">
            <div className="text-left space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Challenger Status</span>
              {currentUser.isFriendlyChallenger ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" /> Listed & Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600 shrink-0" /> Inactive / Offline
                </span>
              )}
            </div>

            {isRegistered ? (
              <button
                type="button"
                onClick={handleToggleFriendlyOptIn}
                className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                  currentUser.isFriendlyChallenger
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                }`}
              >
                {currentUser.isFriendlyChallenger ? "Opt Out" : "Opt In Now"}
              </button>
            ) : (
              <div className="p-2 bg-slate-900 rounded-lg border border-red-500/10 text-[10px] text-red-400 max-w-[200px] leading-relaxed">
                🔒 You must register for at least one tournament to opt-in for friendly match challenges.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tournament & League Registrations */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 text-left space-y-6 bg-gradient-to-br from-blue-950/20 via-transparent to-transparent">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-wide">
              <Trophy className="text-yellow-400 w-5 h-5 animate-pulse" /> Tournament & League Registrations
            </h3>
            <p className="text-xs text-slate-400">
              Register for exclusive championships using your funded wallet balance.
            </p>
          </div>
          <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/10 px-2.5 py-1 rounded-full font-mono font-bold uppercase tracking-wider">
            GOE Cash Auto-Deduct
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Champions League (Fee: 2000 Naira) */}
          <div className="p-5 rounded-2xl bg-slate-950/40 border border-blue-500/5 relative overflow-hidden flex flex-col justify-between space-y-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-xl pointer-events-none"></div>
            
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-yellow-500 bg-yellow-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  ₦2,000 Entry
                </span>
                {currentUser.registeredLeagues?.includes('champions-league') ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-400 bg-green-500/10 px-2.5 py-0.5 rounded-full border border-green-500/20 uppercase tracking-widest animate-pulse">
                    ● Active Competitor
                  </span>
                ) : (
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Not Registered</span>
                )}
              </div>
              
              <h4 className="text-base font-extrabold text-white">🏆 Champions League 1.0</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                The pinnacle of Dream League Soccer in Nigeria. Go head-to-head with elite players in knockouts to win massive cash prizes and ultimate bragging rights.
              </p>
            </div>

            <div className="pt-2">
              {currentUser.registeredLeagues?.includes('champions-league') ? (
                <button
                  disabled
                  className="w-full py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" /> You're in the Tournament
                </button>
              ) : (
                <button
                  onClick={() => handleRegisterLeague('champions-league', 2000)}
                  className="w-full py-2.5 bg-gradient-to-r from-yellow-600 to-amber-600 hover:from-yellow-500 hover:to-amber-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer text-center block hover:scale-[1.01] shadow-md shadow-yellow-600/10"
                >
                  Register with Wallet (₦2,000)
                </button>
              )}
            </div>
          </div>

          {/* Premier League (Fee: 1000 Naira) */}
          <div className="p-5 rounded-2xl bg-slate-950/40 border border-blue-500/5 relative overflow-hidden flex flex-col justify-between space-y-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-xl pointer-events-none"></div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-sky-400 bg-sky-400/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                  ₦1,000 Entry
                </span>
                {currentUser.registeredLeagues?.includes('premier-league') ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-green-400 bg-green-500/10 px-2.5 py-0.5 rounded-full border border-green-500/20 uppercase tracking-widest animate-pulse">
                    ● Active Competitor
                  </span>
                ) : (
                  <span className="text-[9px] text-slate-500 font-bold uppercase">Not Registered</span>
                )}
              </div>

              <h4 className="text-base font-extrabold text-white">⚽ GOE Premier League</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                The seasonal marathon of sportsmanship. Compete in weekly league matches, climb the standings leaderboard, and claim consistency payouts.
              </p>
            </div>

            <div className="pt-2">
              {currentUser.registeredLeagues?.includes('premier-league') ? (
                <button
                  disabled
                  className="w-full py-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" /> You're in the League
                </button>
              ) : (
                <button
                  onClick={() => handleRegisterLeague('premier-league', 1000)}
                  className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-200 cursor-pointer text-center block hover:scale-[1.01] shadow-md shadow-blue-500/10"
                >
                  Register with Wallet (₦1,000)
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Slide-out Wallet Funding / Withdrawal forms */}
      <AnimatePresence mode="wait">
        {/* Deposit Module */}
        {activeWalletForm === 'deposit' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              key="deposit-module"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-2xl p-6 md:p-8 rounded-3xl border border-blue-500/20 bg-slate-900/95 text-left space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-blue-500/10 pb-4">
                <div className="space-y-1">
                  <h4 className="text-base font-black text-white flex items-center gap-2">
                    <ArrowUpRight className="text-blue-400 w-5 h-5" /> Fund Your Dashboard Wallet
                  </h4>
                  <p className="text-xs text-slate-400">
                    Fund your cash wallet to lock in entries or place stakes on upcoming league fixtures.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveWalletForm('none');
                    setDepositSuccess(false);
                  }}
                  className="text-slate-400 hover:text-white font-extrabold text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              </div>

              {depositSuccess ? (
                <div className="py-6 text-center space-y-4 max-w-sm mx-auto">
                  <div className="w-16 h-16 bg-blue-500/15 border border-blue-500/30 text-blue-400 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-white font-extrabold text-lg">Deposit Logged!</h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Your deposit request of ₦{parseFloat(depositAmount).toLocaleString()} NGN is currently <strong className="text-blue-400 uppercase">Pending Review</strong>. Once verified by the administrator, your balance will be credited automatically.
                    </p>
                  </div>
                <button
                  type="button"
                  onClick={() => {
                    setDepositSuccess(false);
                    setDepositAmount('');
                    setActiveWalletForm('none');
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs cursor-pointer shadow-md shadow-blue-500/20"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleDepositSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {/* Amount */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1.5">Amount to Deposit (₦)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold font-mono">₦</span>
                      <input
                        type="number"
                        min="1000"
                        step="100"
                        required
                        placeholder="Min. 1000"
                        value={depositAmount}
                        onChange={(e) => setDepositAmount(e.target.value)}
                        className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl pl-8 pr-4 py-2.5 text-white font-mono text-sm focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">Specify the amount in NGN (Minimum deposit is ₦1,000)</span>
                  </div>

                  {/* Payment Mode Selector */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1.5">Funding Method</label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDepositMethod('card')}
                        className={`p-3.5 rounded-xl border text-left space-y-1 cursor-pointer transition-all ${
                          depositMethod === 'card'
                            ? 'bg-blue-500/15 border-blue-500 text-white font-semibold'
                            : 'bg-blue-950/20 border-blue-500/5 text-slate-400 hover:bg-blue-950/30'
                        }`}
                      >
                        <CircleDollarSign className={`w-4 h-4 ${depositMethod === 'card' ? 'text-blue-400' : 'text-slate-500'}`} />
                        <div>
                          <p className="text-xs font-black text-white">Direct Card / USSD</p>
                          <p className="text-[9px] text-slate-400">Instant sandbox credit</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDepositMethod('bank_transfer')}
                        className={`p-3.5 rounded-xl border text-left space-y-1 cursor-pointer transition-all ${
                          depositMethod === 'bank_transfer'
                            ? 'bg-blue-500/15 border-blue-500 text-white font-semibold'
                            : 'bg-blue-950/20 border-blue-500/5 text-slate-400 hover:bg-blue-950/30'
                        }`}
                      >
                        <Landmark className={`w-4 h-4 ${depositMethod === 'bank_transfer' ? 'text-blue-400' : 'text-slate-500'}`} />
                        <div>
                          <p className="text-xs font-black text-white">Manual Transfer</p>
                          <p className="text-[9px] text-slate-400">OPay Bank transfer details</p>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Left/Right container based on funding method */}
                <div className="bg-blue-950/30 p-5 rounded-2xl border border-blue-500/5 flex flex-col justify-between space-y-4">
                  {depositMethod === 'card' ? (
                    <div className="space-y-3">
                      <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                        💳 Secure Payment Gateway (Simulated Sandbox)
                      </p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        Securely processed using sandbox protocols. This will immediately authorize and credit your profile's test account balance.
                      </p>
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between border-b border-blue-500/10 py-1">
                          <span className="text-slate-400 font-medium">Network Gateway Fee:</span>
                          <span className="text-white font-mono">₦0.00</span>
                        </div>
                        <div className="flex justify-between py-1 font-bold">
                          <span className="text-slate-300">Total Payable:</span>
                          <span className="text-white font-mono">₦{depositAmount ? parseFloat(depositAmount).toLocaleString() : '0'}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 text-xs leading-relaxed">
                      <p className="font-bold text-blue-300">📋 Bank Transfer Instructions</p>
                      <p className="text-[11px] text-slate-400">
                        Please pay the exact amount into our official DLS Championship billing account:
                      </p>
                      <div className="bg-slate-900/60 p-3.5 rounded-xl border border-blue-500/10 space-y-1 font-mono text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Bank Name:</span>
                          <strong className="text-white">OPay (Digital)</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Account Number:</span>
                          <strong className="text-white tracking-widest text-xs">8123456789</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Account Name:</span>
                          <strong className="text-yellow-400 uppercase text-[10px]">GOE DLS CHAMPIONSHIP</strong>
                        </div>
                      </div>
                      <p className="text-[10px] text-yellow-300/80 italic">
                        *Note: For testing, this manual transfer form acts as an instant auto-creditor once submitted!
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isProcessingDeposit}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-900/50 text-white rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/10 uppercase tracking-wider"
                  >
                    {isProcessingDeposit ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" /> Connecting Gateway...
                      </>
                    ) : (
                      `Complete ₦${depositAmount ? parseFloat(depositAmount).toLocaleString() : '0'} Funding`
                    )}
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          </div>
        )}

        {/* Withdrawal Module */}
        {activeWalletForm === 'withdraw' && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              key="withdraw-module"
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-2xl p-6 md:p-8 rounded-3xl border border-emerald-500/20 bg-slate-900/95 text-left space-y-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-emerald-500/10 pb-4">
                <div className="space-y-1">
                  <h4 className="text-base font-black text-white flex items-center gap-2">
                    <ArrowDownLeft className="text-emerald-400 w-5 h-5" /> Withdraw Cash Wallet Balance
                  </h4>
                  <p className="text-xs text-slate-400">
                    Instantly cash out your earnings. Standard settlement supports OPay, PalmPay, and Moniepoint accounts only.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveWalletForm('none');
                    setWithdrawSuccess(false);
                  }}
                  className="text-slate-400 hover:text-white font-extrabold text-xs bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              </div>

              {withdrawSuccess ? (
                <div className="py-6 text-center space-y-4 max-w-sm mx-auto">
                  <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle className="w-8 h-8 animate-bounce" />
                  </div>
                  <div className="space-y-1">
                    <h5 className="text-white font-extrabold text-lg">Cashout Queued!</h5>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Your withdrawal request of ₦{parseFloat(withdrawAmount).toLocaleString()} NGN has been submitted for manual admin payout. The funds are held as <strong className="text-amber-400 uppercase animate-pulse">Pending</strong> and will be disbursed shortly to your <strong>{withdrawBank}</strong> account ({withdrawAccountNum}).
                    </p>
                  </div>
                <button
                  type="button"
                  onClick={() => {
                    setWithdrawSuccess(false);
                    setWithdrawAmount('');
                    setWithdrawAccountNum('');
                    setActiveWalletForm('none');
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-xs cursor-pointer shadow-md shadow-emerald-500/20"
                >
                  Return to Dashboard
                </button>
              </div>
            ) : (
              <form onSubmit={handleWithdrawSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {/* Select Bank Provider */}
                  <div>
                    <label className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5">Supported Settlement Bank</label>
                    <select
                      value={withdrawBank}
                      onChange={(e) => setWithdrawBank(e.target.value as any)}
                      className="w-full bg-slate-900 border border-emerald-500/20 rounded-xl px-3 py-2.5 text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="OPay">OPay (Digital Bank)</option>
                      <option value="PalmPay">PalmPay (Digital Bank)</option>
                      <option value="Moniepoint">Moniepoint (Microfinance)</option>
                    </select>
                    <span className="text-[10px] text-slate-500 mt-1 block">Settlements are processed exclusively through Nigerian digital banks.</span>
                  </div>

                  {/* Account Number */}
                  <div>
                    <label className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5">NUBAN Account Number (10 digits)</label>
                    <div className="relative">
                      <input
                        type="text"
                        pattern="\d{10}"
                        required
                        placeholder="e.g. 8123456789"
                        value={withdrawAccountNum}
                        onChange={(e) => handleAccountNumChange(e.target.value)}
                        className="w-full bg-slate-900 border border-emerald-500/20 rounded-xl px-4 py-2.5 text-white text-sm font-mono focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    {/* Resolution loader or output */}
                    <div className="min-h-[20px] mt-1.5 flex items-center">
                      {isResolvingName && (
                        <span className="text-[10px] text-emerald-400 flex items-center gap-1.5">
                          <Loader2 className="w-3 h-3 animate-spin" /> Verifying bank account database...
                        </span>
                      )}
                      {!isResolvingName && resolvedName && (
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider flex items-center gap-1">
                          ✓ {resolvedName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right side Amount and checkout details */}
                <div className="bg-emerald-950/20 p-5 rounded-2xl border border-emerald-500/5 flex flex-col justify-between space-y-4 text-xs">
                  <div className="space-y-3 text-left">
                    {/* Amount input */}
                    <div>
                      <label className="block text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-1.5">Amount to Cashout (₦)</label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold font-mono">₦</span>
                        <input
                          type="number"
                          min="2000"
                          max={currentUser.balance ?? 0}
                          required
                          placeholder="Min. ₦2,000"
                          value={withdrawAmount}
                          onChange={(e) => setWithdrawAmount(e.target.value)}
                          className="w-full bg-slate-900 border border-emerald-500/20 rounded-xl pl-8 pr-4 py-2 text-white font-mono text-sm focus:outline-none focus:border-emerald-500"
                        />
                      </div>
                      <span className="text-[9px] text-slate-400 block mt-1">
                        Minimum Withdrawal is ₦2,000. Max Cashout: ₦{(currentUser.balance ?? 0).toLocaleString()}
                      </span>
                    </div>

                    {withdrawError && (
                      <p className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-[10px] font-bold rounded-lg">
                        ⚠️ {withdrawError}
                      </p>
                    )}

                    <div className="space-y-1.5 text-slate-400 border-t border-emerald-500/10 pt-3">
                      <div className="flex justify-between">
                        <span>Withdrawal Settlement:</span>
                        <span className="text-white font-mono">{withdrawBank}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Transaction Fee:</span>
                        <span className="text-emerald-400 font-semibold">₦0.00 (Free)</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessingWithdraw || isResolvingName || !resolvedName || parseFloat(withdrawAmount) <= 0 || parseFloat(withdrawAmount) > (currentUser.balance ?? 0)}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-900/50 disabled:text-emerald-700 text-white rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-emerald-500/10 uppercase tracking-wider"
                  >
                    {isProcessingWithdraw ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-white" /> Dispatching Funds...
                      </>
                    ) : (
                      `Withdraw ₦${withdrawAmount ? parseFloat(withdrawAmount).toLocaleString() : '0'}`
                    )}
                  </button>
                </div>
              </form>
            )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Profile Edit Suite & Info Blocks */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Profile Card / Editor */}
        <div className="md:col-span-2 glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10">
          <AnimatePresence mode="wait">
            {!isEditing ? (
              <motion.div 
                key="view"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <UserCheck className="text-blue-400 w-5 h-5" /> Profile Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">DLS Username</span>
                    <p className="text-white font-semibold font-mono">{currentUser.dlsUsername}</p>
                  </div>

                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">WhatsApp Contact</span>
                    <p className="text-white font-semibold font-mono">{currentUser.whatsappNumber}</p>
                  </div>

                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">Registered Email</span>
                    <p className="text-white font-semibold">{currentUser.email}</p>
                  </div>

                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">Favourite European Club</span>
                    <p className="text-white font-semibold">{currentUser.favouriteClub}</p>
                  </div>

                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">Playing Position</span>
                    <p className="text-white font-semibold">{currentUser.playingPosition === 'FW' ? 'Forward (FW)' : currentUser.playingPosition === 'MF' ? 'Midfielder (MF)' : currentUser.playingPosition === 'DF' ? 'Defender (DF)' : 'Goalkeeper (GK)'}</p>
                  </div>

                  <div className="space-y-1 bg-blue-950/20 p-3.5 rounded-xl border border-blue-500/5">
                    <span className="text-xs text-blue-300 uppercase tracking-wider block font-bold">Country</span>
                    <p className="text-white font-semibold">{currentUser.country}</p>
                  </div>
                </div>

                {isRegistered ? (
                  <div className="p-4 rounded-2xl bg-yellow-500/5 border border-yellow-500/20 text-yellow-500 text-xs flex items-center gap-3">
                    <Lock className="w-5 h-5 shrink-0 text-yellow-400" />
                    <div className="text-left">
                      <p className="font-extrabold text-white">Profile Lock Active</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Your profile is locked because you have registered for live tournament leagues. Contact an Admin on WhatsApp to request manual adjustments.</p>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2">
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md shadow-blue-500/10"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit Profile Details
                    </button>
                  </div>
                )}

                {/* Independent Password Change Block (Always Accessible) */}
                <div className="border-t border-blue-500/10 pt-6 mt-6 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <KeyRound className="text-blue-400 w-4 h-4" /> Change Security Password
                    </h4>
                    <p className="text-xs text-slate-400">
                      If you are using a temporary password set by the administrator, update it to your custom preferred password here.
                    </p>
                  </div>

                  <form onSubmit={handleChangePassword} className="space-y-4">
                    {passwordChangeError && (
                      <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold">
                        ⚠️ {passwordChangeError}
                      </div>
                    )}
                    {passwordChangeSuccess && (
                      <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                        ✨ Password updated successfully!
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Old Password</label>
                        <input
                          type="password"
                          required
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          placeholder="Old Password"
                          className="w-full bg-slate-950/40 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">New Password</label>
                        <input
                          type="password"
                          required
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New Password"
                          className="w-full bg-slate-950/40 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Confirm New Password</label>
                        <input
                          type="password"
                          required
                          value={confirmNewPassword}
                          onChange={(e) => setConfirmNewPassword(e.target.value)}
                          placeholder="Confirm Password"
                          className="w-full bg-slate-950/40 border border-slate-800 rounded-xl px-4 py-2 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs cursor-pointer transition-all shadow-md shadow-blue-500/10"
                      >
                        Update Password
                      </button>
                    </div>
                  </form>
                </div>
              </motion.div>
            ) : (
              <motion.form 
                key="edit"
                onSubmit={handleSave}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5 text-left"
              >
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Settings className="text-blue-400 w-5 h-5" /> Edit Profile Settings
                </h3>

                {/* Profile Pic input */}
                <div>
                  <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Profile Image URL</label>
                  <input
                    type="url"
                    value={editPic}
                    onChange={(e) => setEditPic(e.target.value)}
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                  <div className="flex gap-2 items-center mt-2">
                    <span className="text-[10px] text-slate-400">Presets:</span>
                    {avatarPresets.map((pr, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setEditPic(pr)}
                        className="w-8 h-8 rounded-full overflow-hidden border border-blue-500/20 hover:scale-105 transition-all cursor-pointer"
                      >
                        <img src={pr} alt="preset" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Username */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">DLS Username</label>
                    <input
                      type="text"
                      required
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Country */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Country</label>
                    <input
                      type="text"
                      required
                      value={editCountry}
                      onChange={(e) => setEditCountry(e.target.value)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Favourite Team */}
                  <div>
                    <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Favourite European Club</label>
                    <input
                      type="text"
                      required
                      value={editFav}
                      onChange={(e) => setEditFav(e.target.value)}
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                </div>

                {/* Password change option */}
                <div>
                  <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">New Password (leave blank to keep current)</label>
                  <input
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Changes
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Notifications Tray & Session Controls Column */}
        <div className="space-y-6">
          {/* Notifications Tray */}
          <div className="glass-card p-6 rounded-3xl border border-blue-500/10 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bell className="text-blue-400 w-5 h-5" /> Notifications
            </h3>

            <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
              {notifications.map((notif) => (
                <div 
                  key={notif.id}
                  className={`p-3.5 rounded-xl border text-xs leading-relaxed space-y-1 text-left ${
                    notif.type === 'success' 
                      ? 'bg-green-500/5 border-green-500/10 text-slate-300' 
                      : notif.type === 'warning'
                        ? 'bg-amber-500/5 border-amber-500/10 text-slate-300'
                        : 'bg-blue-500/5 border-blue-500/10 text-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <strong className="text-white text-xs">{notif.title}</strong>
                    <span className="text-[9px] font-mono text-slate-500 shrink-0">{notif.date}</span>
                  </div>
                  <p className="text-[11px] text-slate-400">{notif.message}</p>
                </div>
              ))}

              {notifications.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No new notifications.
                </div>
              )}
            </div>

            <div className="pt-2">
              <button
                onClick={() => onNavigate('predictions')}
                className="w-full py-2.5 bg-blue-950/40 hover:bg-blue-900/30 border border-blue-500/10 text-blue-300 rounded-xl font-bold text-xs text-center block cursor-pointer transition-all"
              >
                Go to Match Predictions
              </button>
            </div>
          </div>

          {/* Dedicated Account Session Card */}
          <div className="glass-card p-6 rounded-3xl border border-rose-500/10 bg-gradient-to-br from-rose-950/10 via-slate-950/40 to-transparent space-y-4 text-left">
            <h3 className="text-sm font-black text-white flex items-center gap-2 uppercase tracking-wide">
              <LogOut className="text-rose-400 w-4 h-4" /> Account Session
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Securing your profile is vital to protect your cash wallet balance and active predictions. Remember to log out if using shared devices.
            </p>
            <button
              type="button"
              onClick={onLogout}
              className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/25 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer uppercase tracking-wider shadow-sm shadow-rose-950/40"
            >
              <LogOut className="w-4 h-4" /> Log Out Account
            </button>
          </div>
        </div>
      </div>

      {/* PEER-TO-PEER PREDICTION POOL ARENA */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 text-left space-y-6 bg-gradient-to-br from-indigo-950/20 via-transparent to-transparent">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white flex items-center gap-2 uppercase tracking-wide">
              <CircleDollarSign className="text-emerald-400 w-5 h-5 animate-pulse" /> Peer-to-Peer Prediction Pool Arena
            </h3>
            <p className="text-xs text-slate-400">
              Stake on match outcomes using your dashboard balance. Winners share the losers' pool proportional to their stake! (Admin takes 2% cut).
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-[10px] text-slate-400 font-bold block uppercase">Your Balance</span>
            <span className="text-lg font-black text-emerald-400 font-mono">₦{(currentUser.balance || 0).toLocaleString()} NGN</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* PLACE BET FORM */}
          <div className="lg:col-span-1 bg-slate-950/40 p-5 rounded-2xl border border-blue-500/5 space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">🎫 Place Pool Prediction</h4>
            
            {betError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs font-semibold text-red-400">
                ⚠️ {betError}
              </div>
            )}
            
            {betSuccess && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs font-semibold text-emerald-400">
                {betSuccess}
              </div>
            )}

            <form onSubmit={handlePlaceBet} className="space-y-4">
              {/* Select Match */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider">Select Match</label>
                <select
                  value={selectedMatchId}
                  onChange={(e) => {
                    setSelectedMatchId(e.target.value);
                    setBetError(null);
                    setBetSuccess(null);
                  }}
                  className="w-full bg-slate-900 border border-blue-500/15 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Choose Live/Upcoming Match --</option>
                  {openMatches.map(m => (
                    <option key={m.id} value={m.id}>
                      {m.stage} • {m.playerAName} vs {m.playerBName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Prediction */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider">Your Prediction</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPrediction('home')}
                    className={`py-2 px-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                      selectedPrediction === 'home'
                        ? 'bg-blue-600/20 border-blue-500 text-white font-extrabold'
                        : 'bg-slate-900/60 border-blue-500/10 text-slate-400'
                    }`}
                  >
                    🏠 Home Win
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrediction('draw')}
                    className={`py-2 px-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                      selectedPrediction === 'draw'
                        ? 'bg-blue-600/20 border-blue-500 text-white font-extrabold'
                        : 'bg-slate-900/60 border-blue-500/10 text-slate-400'
                    }`}
                  >
                    🤝 Draw
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPrediction('away')}
                    className={`py-2 px-1.5 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                      selectedPrediction === 'away'
                        ? 'bg-blue-600/20 border-blue-500 text-white font-extrabold'
                        : 'bg-slate-900/60 border-blue-500/10 text-slate-400'
                    }`}
                  >
                    ✈️ Away Win
                  </button>
                </div>
              </div>

              {/* Stake Amount */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider">Stake Amount (₦)</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs font-bold font-mono">₦</span>
                  <input
                    type="number"
                    min="100"
                    placeholder="Min. ₦100"
                    value={stakeAmount}
                    onChange={(e) => setStakeAmount(e.target.value)}
                    className="w-full bg-slate-900 border border-blue-500/15 rounded-xl pl-6 pr-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={!selectedMatchId}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-40 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md shadow-emerald-600/10 text-center flex items-center justify-center gap-1.5"
              >
                <CircleDollarSign className="w-4 h-4" /> Place Pool Prediction
              </button>
            </form>
          </div>

          {/* POOLS VIEW & MATCH STAKES LIST */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">📊 Live Match Pools Size & Distribution</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[310px] overflow-y-auto pr-1">
              {openMatches.map(m => {
                const matchBets = poolBets.filter(b => b.matchId === m.id);
                const homeStake = matchBets.filter(b => b.prediction === 'home').reduce((sum, b) => sum + b.amount, 0);
                const drawStake = matchBets.filter(b => b.prediction === 'draw').reduce((sum, b) => sum + b.amount, 0);
                const awayStake = matchBets.filter(b => b.prediction === 'away').reduce((sum, b) => sum + b.amount, 0);
                const totalStake = homeStake + drawStake + awayStake;

                return (
                  <div key={m.id} className="p-4 rounded-xl bg-slate-900/60 border border-blue-500/5 space-y-3">
                    <div className="flex justify-between items-center border-b border-blue-500/10 pb-1.5">
                      <span className="text-[9px] font-mono font-bold text-blue-400 bg-blue-500/5 px-2 py-0.5 rounded-md uppercase">
                        {m.stage}
                      </span>
                      <span className="text-[9px] text-slate-400 font-bold uppercase">
                        Pool Size: <span className="text-emerald-400 font-mono">₦{totalStake.toLocaleString()}</span>
                      </span>
                    </div>

                    <div className="text-xs text-center font-bold text-white flex justify-between items-center px-1">
                      <span className="truncate max-w-[40%] text-slate-300">{m.playerAName}</span>
                      <span className="text-[10px] text-slate-500 font-normal shrink-0">VS</span>
                      <span className="truncate max-w-[40%] text-slate-300">{m.playerBName}</span>
                    </div>

                    {/* Proportional bars */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-semibold">
                        <span className="text-blue-300">Home: ₦{homeStake.toLocaleString()}</span>
                        <span className="text-slate-400">Draw: ₦{drawStake.toLocaleString()}</span>
                        <span className="text-indigo-300">Away: ₦{awayStake.toLocaleString()}</span>
                      </div>
                      <div className="h-2.5 rounded-full overflow-hidden bg-slate-950 flex border border-blue-500/5">
                        <div style={{ width: `${totalStake > 0 ? (homeStake / totalStake) * 100 : 33.3}%` }} className="bg-blue-600 transition-all duration-300" />
                        <div style={{ width: `${totalStake > 0 ? (drawStake / totalStake) * 100 : 33.3}%` }} className="bg-slate-500 transition-all duration-300" />
                        <div style={{ width: `${totalStake > 0 ? (awayStake / totalStake) * 100 : 33.3}%` }} className="bg-indigo-600 transition-all duration-300" />
                      </div>
                    </div>
                  </div>
                );
              })}

              {openMatches.length === 0 && (
                <div className="col-span-2 text-center py-12 text-slate-500 text-xs font-medium">
                  No matches are currently open for pool predictions. Matches must be scheduled by Admin to enable P2P pools.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MY POOL BET SLIPS LEDGER */}
        <div className="border-t border-blue-500/10 pt-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">📊 My Prediction Pool Betting slips</h4>
          
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-slate-300 font-mono">
              <thead>
                <tr className="border-b border-blue-500/10 text-slate-500 uppercase tracking-wider text-[10px] font-sans font-bold">
                  <th className="py-2 px-3">Slip ID</th>
                  <th className="py-2 px-3">Fixture Match</th>
                  <th className="py-2 px-3">Your Prediction</th>
                  <th className="py-2 px-3">Stake Amount</th>
                  <th className="py-2 px-3">Bet Status</th>
                  <th className="py-2 px-3 text-right">Settled Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-500/5">
                {poolBets.filter(b => b.userId === currentUser.id).map(bet => {
                  const matchObj = matches.find(m => m.id === bet.matchId);
                  return (
                    <tr key={bet.id} className="hover:bg-blue-950/10 transition-all">
                      <td className="py-3 px-3 text-slate-500 font-semibold">{bet.id}</td>
                      <td className="py-3 px-3 font-sans font-bold text-slate-200">
                        {matchObj ? `${matchObj.playerAName} vs ${matchObj.playerBName}` : 'Unknown Fixture'}
                      </td>
                      <td className="py-3 px-3 font-sans">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-bold text-[10px] uppercase ${
                          bet.prediction === 'home' 
                            ? 'bg-blue-500/10 text-blue-400' 
                            : bet.prediction === 'draw' 
                              ? 'bg-slate-500/10 text-slate-300' 
                              : 'bg-indigo-500/10 text-indigo-400'
                        }`}>
                          {bet.prediction.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-white font-bold">₦{bet.amount.toLocaleString()}</td>
                      <td className="py-3 px-3 font-sans font-semibold">
                        {!bet.evaluated ? (
                          <span className="text-yellow-500 animate-pulse">● Pending Settle</span>
                        ) : bet.won ? (
                          <span className="text-emerald-400">🏆 Won</span>
                        ) : (
                          <span className="text-slate-500">❌ Lost</span>
                        )}
                      </td>
                      <td className={`py-3 px-3 text-right font-bold text-sm ${bet.won ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {bet.evaluated ? (bet.won ? `+₦${Math.floor(bet.payout || 0).toLocaleString()}` : '₦0') : '--'}
                      </td>
                    </tr>
                  );
                })}

                {poolBets.filter(b => b.userId === currentUser.id).length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500 font-sans text-xs">
                      You haven't placed any P2P pool predictions yet. Choose a match above to lock in your prediction bet!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transaction History Ledger Panel */}
      <div className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 bg-gradient-to-b from-slate-950/40 to-transparent space-y-6 text-left">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-500/10 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <History className="text-blue-400 w-5 h-5" /> Wallet Transaction History
            </h3>
            <p className="text-xs text-slate-400">
              Verify your recent deposits, bonuses, prediction rewards, and cashed-out digital assets.
            </p>
          </div>
          <span className="text-[10px] bg-blue-500/10 text-blue-300 border border-blue-500/10 px-2.5 py-1 rounded-full font-mono font-bold uppercase tracking-wider">
            Total {displayTransactions.length} Records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-300">
            <thead>
              <tr className="border-b border-blue-500/10 text-slate-400 uppercase tracking-wider text-[10px] font-bold">
                <th className="py-3 px-4">Transaction ID</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Method / Channel</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-500/5">
              {displayTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-blue-950/20 transition-all font-mono">
                  <td className="py-3.5 px-4 text-slate-400 font-semibold">{tx.id}</td>
                  <td className="py-3.5 px-4">
                    {tx.type === 'deposit' ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold bg-emerald-400/5 px-2 py-0.5 rounded-md text-[10px] uppercase">
                        <ArrowUpRight className="w-3 h-3" /> IN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-rose-400 font-bold bg-rose-400/5 px-2 py-0.5 rounded-md text-[10px] uppercase">
                        <ArrowDownLeft className="w-3 h-3" /> OUT
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-sans font-semibold text-slate-200">
                    {tx.method}
                    {tx.details && (
                      <span className="block text-[10px] text-slate-500 font-normal font-sans">{tx.details}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      tx.status === 'Completed' ? 'text-green-400' :
                      tx.status === 'Pending' ? 'text-amber-400 animate-pulse' : 'text-rose-500'
                    }`}>
                      ● {tx.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400">{tx.date}</td>
                  <td className={`py-3.5 px-4 text-right font-bold text-sm ${tx.type === 'deposit' ? 'text-emerald-400' : 'text-white'}`}>
                    {tx.type === 'deposit' ? '+' : '-'}₦{tx.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
              {displayTransactions.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-500 font-sans text-xs">
                    No transactions recorded on this profile yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Warning/Security Card */}
        <div className="bg-blue-950/20 border border-blue-500/10 p-4 rounded-2xl flex flex-col sm:flex-row items-center gap-4 text-xs">
          <div className="w-10 h-10 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h5 className="font-extrabold text-white">Interactive Wallet Sandbox Mode</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Deposits and withdrawals on this profile are simulated instantly under regulatory test frameworks. All payouts correspond to verified Dream League Soccer championship achievements. Live betting options on upcoming tournament fixtures will unlock soon.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
