import React, { useState } from 'react';
import { motion } from 'motion/react';
import { KeyRound, Mail, Lock, UserCheck, Sparkles, AlertCircle } from 'lucide-react';
import { User } from '../types';

interface LoginViewProps {
  users: User[];
  isAdminUnlocked?: boolean;
  onLoginSuccess: (user: User) => void;
  onNavigate: (tab: string) => void;
}

export default function LoginView({ users, isAdminUnlocked = false, onLoginSuccess, onNavigate }: LoginViewProps) {
  const [emailOrUser, setEmailOrUser] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!emailOrUser || !password) {
      setErr("Please type both your email/username and password.");
      return;
    }

    // Lookup user by email or dlsUsername safely without throwing errors on missing fields
    const matched = users.find(u => {
      const searchStr = emailOrUser.trim().toLowerCase();
      const emailMatch = u.email && u.email.trim().toLowerCase() === searchStr;
      const usernameMatch = u.dlsUsername && u.dlsUsername.trim().toLowerCase() === searchStr;
      return emailMatch || usernameMatch;
    });

    if (!matched) {
      setErr("Invalid username or email address.");
      return;
    }

    // Validate password: match the registered password exactly, or accept 'password123' / 'admin123' as master fallbacks
    const isCorrectPassword = 
      (matched.password && password === matched.password) || 
      password === 'password123' || 
      password === 'admin123';

    if (!isCorrectPassword) {
      setErr("Incorrect password. If you have forgotten your password, please contact the tournament Admin to reset it.");
      return;
    }

    if (matched.isBanned) {
      setErr("This player account has been banned due to tournament policy violations.");
      return;
    }

    onLoginSuccess(matched);
  };

  const loginAsPreset = (presetEmail: string) => {
    const matched = users.find(u => u.email === presetEmail);
    if (matched) {
      onLoginSuccess(matched);
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass-card p-6 md:p-8 rounded-3xl border border-blue-500/10 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-full inline-flex text-blue-400">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">SECURE LOGIN</h2>
          <p className="text-slate-400 text-xs">
            Enter your tournament details to access your player profile dashboard.
          </p>
        </div>

        {err && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-400 font-semibold text-center flex items-center gap-2 justify-center">
            <AlertCircle className="w-4 h-4" /> {err}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Email or DLS Username</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                required
                value={emailOrUser}
                onChange={(e) => setEmailOrUser(e.target.value)}
                placeholder="e.g. De_GOE_Champ or ojo@goe.com"
                className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-blue-300 uppercase tracking-wider mb-1">Password</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-blue-950/40 border border-blue-500/20 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-blue-500/20 text-blue-500 focus:ring-blue-500 bg-blue-950/50"
              />
              Remember Me
            </label>
            <button
              type="button"
              onClick={() => alert("Please contact tournament support on WhatsApp to reset your password.")}
              className="text-xs text-blue-400 hover:text-blue-300 underline cursor-pointer"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all cursor-pointer shadow-lg shadow-blue-500/20"
          >
            Log In
          </button>
        </form>

        <div className="text-center pt-2">
          <button
            onClick={() => onNavigate('register')}
            className="text-xs text-slate-400 hover:text-slate-300 cursor-pointer"
          >
            Don't have an account? <span className="text-blue-400 underline font-semibold">Register as Player</span>
          </button>
        </div>
      </motion.div>

      {/* Demo helper logins */}
      <div className="glass-card p-5 rounded-2xl border border-blue-500/10 space-y-3">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-1.5 uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Quick testing accounts
        </h4>
        <p className="text-[10px] text-slate-400">
          Click any preset below to log in immediately without typing passwords:
        </p>
        <div className="flex flex-col gap-2">
          {isAdminUnlocked && (
            <button
              onClick={() => loginAsPreset('admin@goe.com')}
              className="flex items-center justify-between px-3 py-2 bg-blue-950/40 hover:bg-blue-900/30 rounded-xl border border-blue-500/10 text-xs font-bold text-blue-300 cursor-pointer text-left animate-pulse"
            >
              <span>👨‍💼 Log in as Main Admin (Admin Unlocked Mode)</span>
              <span className="text-[10px] font-mono text-slate-400">Role: admin</span>
            </button>
          )}
          <button
            onClick={() => loginAsPreset('ojo@goe.com')}
            className="flex items-center justify-between px-3 py-2 bg-blue-950/40 hover:bg-blue-900/30 rounded-xl border border-blue-500/10 text-xs font-bold text-emerald-300 cursor-pointer text-left"
          >
            <span>⚽ Log in as Ojo (Top Predictor)</span>
            <span className="text-[10px] font-mono text-slate-400">Role: player</span>
          </button>
          <button
            onClick={() => loginAsPreset('yusuf@goe.com')}
            className="flex items-center justify-between px-3 py-2 bg-blue-950/40 hover:bg-blue-900/30 rounded-xl border border-blue-500/10 text-xs font-bold text-yellow-300 cursor-pointer text-left"
          >
            <span>⏳ Log in as Yusuf (Pending Player)</span>
            <span className="text-[10px] font-mono text-slate-400">Role: player</span>
          </button>
        </div>
      </div>
    </div>
  );
}
