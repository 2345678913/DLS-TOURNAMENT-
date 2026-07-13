import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Shield, Users, Sparkles, ArrowRight, CheckCircle, CreditCard, ArrowLeft, Copy, Check } from 'lucide-react';
import { User as UserType, TournamentSettings } from '../types';

interface RegistrationViewProps {
  settings: TournamentSettings;
  onRegisterSuccess: (user: UserType) => void;
  onNavigate: (tab: string) => void;
}

export default function RegistrationView({ settings, onRegisterSuccess, onNavigate }: RegistrationViewProps) {
  // Form fields state
  const [role, setRole] = useState<'player' | 'spectator'>('player');
  const [fullName, setFullName] = useState('');
  const [dlsUsername, setDlsUsername] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [age, setAge] = useState('');
  const [favouriteClub, setFavouriteClub] = useState('');
  const [playingPosition, setPlayingPosition] = useState('FW');
  const [teamName, setTeamName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referredByCode, setReferredByCode] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('ref') || '';
  });

  // Errors & Navigation State
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [showCheckout, setShowCheckout] = useState<boolean>(false);
  
  // Payment specifics state
  const [manualRef, setManualRef] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [copied, setCopied] = useState(false);

  const registrationFee = settings.registrationFee !== undefined ? settings.registrationFee : 1000;
  const paymentGateway = settings.paymentGateway || 'free';
  const hasFee = registrationFee > 0 && paymentGateway !== 'free';

  // Helper to load Paystack script
  const loadPaystackScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).PaystackPop) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://js.paystack.co/v1/inline.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleCopyInstructions = () => {
    navigator.clipboard.writeText(settings.paymentInstructions || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitDetails = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    // Basic validation checks
    const isPlayer = role === 'player';
    const hasRequiredFields = isPlayer
      ? (fullName && dlsUsername && whatsappNumber && email && age && favouriteClub && teamName && password)
      : (fullName && dlsUsername && whatsappNumber && email && age && password);

    if (!hasRequiredFields) {
      setErr("Please fill in all registration fields.");
      return;
    }

    if (password !== confirmPassword) {
      setErr("Passwords do not match. Please verify.");
      return;
    }

    if (parseInt(age) < 13) {
      setErr("You must be 13 years or older to participate.");
      return;
    }

    // Direct registration (register freely without having to pay or deposit first)
    registerUser('free', role === 'spectator' ? 'None (Spectator Signup)' : 'None (Free Registration)');
  };

  const registerUser = (status: 'free' | 'pending' | 'paid', reference: string) => {
    setSuccess(true);
    
    setTimeout(() => {
      const newUser: UserType = {
        id: `${role === 'spectator' ? 'spec' : 'player'}-${Date.now()}`,
        fullName,
        dlsUsername,
        whatsappNumber,
        email,
        country,
        age: parseInt(age) || 18,
        favouriteClub: role === 'spectator' ? (favouriteClub || 'None') : favouriteClub,
        playingPosition: role === 'spectator' ? 'GK' : playingPosition,
        teamName: role === 'spectator' ? 'Spectator Fan' : teamName,
        role: role,
        profilePicture: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 500000)}?auto=format&fit=crop&w=150&q=80`,
        isApproved: role === 'spectator' ? true : false, // Spectators are approved immediately
        isBanned: false,
        points: 0,
        correctScoresCount: 0,
        correctWinnerCount: 0,
        predictionsCount: 0,
        createdAt: new Date().toISOString(),
        paymentStatus: status,
        paymentReference: reference,
        balance: 0,
        earnings: 0,
        referralCode: (dlsUsername || 'user').toLowerCase().replace(/[^a-z0-9]/g, '') + Math.floor(100 + Math.random() * 900),
        referredBy: referredByCode.trim().toLowerCase() || undefined,
        isFriendlyChallenger: false,
        password: password
      };
      
      onRegisterSuccess(newUser);
    }, 2000);
  };

  const handlePaystackPayment = async () => {
    setIsPaying(true);
    const loaded = await loadPaystackScript();
    if (!loaded) {
      alert("Unable to reach Paystack payment network. Please check your internet connection.");
      setIsPaying(false);
      return;
    }

    try {
      const handler = (window as any).PaystackPop.setup({
        key: settings.paystackPublicKey || 'pk_test_example567890abcdef1234567890',
        email: email,
        amount: registrationFee * 100, // Paystack amount is in Kobo
        currency: 'NGN',
        ref: `DLS-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        callback: function(response: any) {
          setIsPaying(false);
          registerUser('paid', response.reference);
        },
        onClose: function() {
          setIsPaying(false);
          alert("Payment window closed. Please complete the registration fee to register.");
        }
      });
      handler.openIframe();
    } catch (error) {
      console.error(error);
      setIsPaying(false);
      alert("An error occurred launching the Paystack portal. Verify your Public Key is configured correctly in Admin settings.");
    }
  };

  const handleManualPayment = () => {
    if (!manualRef.trim()) {
      alert("Please specify your account sender name or payment transaction reference.");
      return;
    }
    registerUser('pending', manualRef);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {success ? (
          /* SUCCESS STATE */
          <motion.div
            key="success-card"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card p-10 rounded-3xl border border-emerald-500/20 text-center space-y-6 max-w-md mx-auto"
          >
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 rounded-full inline-flex text-emerald-400 animate-bounce">
              <CheckCircle className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-white">Registration Submitted!</h3>
              <p className="text-slate-300 text-sm leading-relaxed">
                Your profile was created successfully. {hasFee && paymentGateway === 'whatsapp' ? "Once the admin verifies your manual transfer, your profile will be authorized." : "The tournament admin will approve your entry for active match fixtures."}
              </p>
              <div className="p-4 bg-blue-950/50 rounded-xl border border-blue-500/10 mt-4 text-xs text-blue-300 flex items-center gap-2 text-left leading-relaxed">
                <Sparkles className="w-6 h-6 text-yellow-400 shrink-0 animate-pulse" />
                <span>You can now log in and make predictions for active fixtures right away!</span>
              </div>
            </div>
            <div className="pt-4">
              <span className="text-xs text-slate-400 block animate-pulse">Redirecting to Dashboard...</span>
            </div>
          </motion.div>
        ) : showCheckout ? (
          /* CHECKOUT STATE */
          <motion.div
            key="checkout-card"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/15 space-y-6 text-left"
          >
            {/* Header */}
            <div className="flex items-center gap-4 border-b border-blue-500/10 pb-5">
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-2 hover:bg-blue-500/10 border border-blue-500/10 text-blue-400 rounded-xl transition-all cursor-pointer"
                title="Go Back"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h3 className="text-xl font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-400" /> SECURE TOURNAMENT CHECKOUT
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Complete your registration payment of <strong className="text-blue-300">₦{registrationFee.toLocaleString()} NGN</strong> to lock in your spot.
                </p>
              </div>
            </div>

            {/* Profile Summary Badge */}
            <div className="p-4 bg-blue-950/40 rounded-xl border border-blue-500/5 space-y-1">
              <div className="text-[10px] uppercase tracking-wider font-bold text-blue-400">Competitor Registration Slip</div>
              <div className="text-sm font-bold text-white">{fullName} <span className="text-slate-400 text-xs font-normal">({dlsUsername})</span></div>
              <div className="text-xs text-slate-400">Team: <span className="text-slate-300 font-semibold">{teamName}</span> | Position: <span className="text-slate-300 font-semibold">{playingPosition}</span></div>
            </div>

            {/* PAYSTACK METHOD */}
            {paymentGateway === 'paystack' && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/60 rounded-xl border border-blue-500/10 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    🚀 Pay Instantly Online
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-normal">
                    Secure checkout powered by Paystack. Pay via ATM card, direct bank transfer, USSD code, or Opay/Kuda. Payment is processed instantly and automatically.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isPaying}
                  onClick={handlePaystackPayment}
                  className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/15 cursor-pointer disabled:opacity-50"
                >
                  {isPaying ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Connecting to Paystack...
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" /> Pay Online (₦{registrationFee.toLocaleString()})
                    </>
                  )}
                </button>
              </div>
            )}

            {/* MANUAL / WHATSAPP METHOD */}
            {paymentGateway === 'whatsapp' && (
              <div className="space-y-4">
                <div className="p-4 bg-slate-900/60 rounded-xl border border-blue-500/10 space-y-3">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                    🏦 Bank Transfer Instructions
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-mono whitespace-pre-wrap bg-slate-950/40 p-3 rounded-lg border border-blue-500/5">
                    {settings.paymentInstructions || `Transfer ₦${registrationFee.toLocaleString()} to Account details provided by Admin.`}
                  </p>
                  <button
                    type="button"
                    onClick={handleCopyInstructions}
                    className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 font-bold uppercase transition-all"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied to clipboard!" : "Copy instructions"}
                  </button>
                </div>

                {/* Sender Reference Input */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider">Your Payment Reference / Sender Name</label>
                  <input
                    type="text"
                    required
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="e.g. Transfer from Adebayo Benson (Opay)"
                    className="w-full bg-slate-900 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-[10px] text-slate-500 leading-normal block">
                    Provide the name of the bank account that made the transfer so the admin can verify your payment on their dashboard.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleManualPayment}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-600/15 cursor-pointer"
                >
                  <CheckCircle className="w-5 h-5 text-blue-200" /> Confirm Manual Transfer
                </button>
              </div>
            )}
          </motion.div>
        ) : (
          /* STANDARD FORM */
          <motion.div
            key="registration-form"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="glass-card p-6 md:p-10 rounded-3xl border border-blue-500/10 space-y-8 bg-gradient-to-br from-blue-950/20 to-transparent"
          >
            {/* Account Type Toggle */}
            <div className="bg-slate-900/60 p-1.5 rounded-2xl border border-blue-500/10 grid grid-cols-2 gap-2 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => {
                  setRole('player');
                  setErr(null);
                }}
                className={`py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  role === 'player'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🏆 Tournament Competitor
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('spectator');
                  setErr(null);
                }}
                className={`py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  role === 'spectator'
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                🔥 Spectator & Predictor (Free)
              </button>
            </div>

            {/* Header info */}
            <div className="text-center space-y-2">
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-full inline-flex text-blue-400">
                <Users className="w-8 h-8" />
              </div>
              <h2 className="text-3xl font-extrabold text-white">
                {role === 'player' ? 'COMPETITOR REGISTRATION' : 'SPECTATOR REGISTRATION'}
              </h2>
              <p className="text-slate-400 text-sm max-w-md mx-auto">
                {role === 'player'
                  ? 'Fill in your Dream League Soccer profile credentials to reserve your tournament competitor slot.'
                  : 'Register free to access the prediction dashboards, fund your wallet, and bet on live match outcomes.'}
              </p>
              {role === 'player' && (
                <div className="inline-block bg-blue-500/10 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-bold text-blue-300">
                  Free Registration
                </div>
              )}
              {role === 'spectator' && (
                <div className="inline-block bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-xs font-bold text-emerald-300">
                  Free Spectator Signup
                </div>
              )}
            </div>

            {/* Error badge */}
            {err && (
              <div className="p-4 bg-red-500/10 border border-red-500/25 rounded-xl text-center text-red-400 text-sm font-semibold">
                ⚠️ {err}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmitDetails} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Full name */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Adebayo Benson"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* DLS Username */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">DLS Username</label>
                  <input
                    type="text"
                    required
                    value={dlsUsername}
                    onChange={(e) => setDlsUsername(e.target.value)}
                    placeholder="e.g. Benson_DLS_2026"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* WhatsApp */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">WhatsApp Number</label>
                  <input
                    type="tel"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="e.g. +234 812 345 6789"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. adebayo@email.com"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Country */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Country</label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full bg-blue-950/50 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  >
                    <option value="Nigeria">Nigeria 🇳🇬</option>
                    <option value="Ghana">Ghana 🇬🇭</option>
                    <option value="Kenya">Kenya 🇰🇪</option>
                    <option value="South Africa">South Africa 🇿🇦</option>
                    <option value="United Kingdom">United Kingdom 🇬🇧</option>
                    <option value="United States">United States 🇺🇸</option>
                  </select>
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Age</label>
                  <input
                    type="number"
                    required
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 19"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Team Name */}
                {role === 'player' && (
                  <div>
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">DLS Custom Team Name</label>
                    <input
                      type="text"
                      required={role === 'player'}
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g. Lagos Superstars FC"
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Favorite Club */}
                {role === 'player' && (
                  <div>
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Favourite Club</label>
                    <input
                      type="text"
                      required={role === 'player'}
                      value={favouriteClub}
                      onChange={(e) => setFavouriteClub(e.target.value)}
                      placeholder="e.g. Chelsea FC, Real Madrid"
                      className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Playing Position */}
                {role === 'player' && (
                  <div>
                    <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Favourite Position</label>
                    <select
                      value={playingPosition}
                      onChange={(e) => setPlayingPosition(e.target.value)}
                      className="w-full bg-blue-950/50 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                    >
                      <option value="FW">Forward (FW)</option>
                      <option value="MF">Midfielder (MF)</option>
                      <option value="DF">Defender (DF)</option>
                      <option value="GK">Goalkeeper (GK)</option>
                    </select>
                  </div>
                )}

                {/* Referral Code */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Referral Code (Optional)</label>
                  <input
                    type="text"
                    value={referredByCode}
                    onChange={(e) => setReferredByCode(e.target.value)}
                    placeholder="e.g. benson123"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-bold text-blue-300 uppercase tracking-wider mb-1.5">Confirm Password</label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Submit panel */}
              <div className="pt-6 border-t border-blue-500/5 flex flex-col md:flex-row items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onNavigate('login')}
                  className="text-xs text-blue-400 hover:text-blue-300 underline font-medium cursor-pointer"
                >
                  Already registered? Login to your account
                </button>
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-blue-500/20 w-full md:w-auto justify-center"
                >
                  Register Account <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
