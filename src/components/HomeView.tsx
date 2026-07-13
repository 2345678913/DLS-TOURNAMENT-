import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Calendar, Zap, Flame, ShieldAlert, Award, Star } from 'lucide-react';
import { TournamentSettings } from '../types';

interface HomeViewProps {
  settings: TournamentSettings;
  onNavigate: (tab: string) => void;
}

export default function HomeView({ settings, onNavigate }: HomeViewProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isOver: false
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(settings.countdownTarget) - +new Date();
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isOver: false
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [settings.countdownTarget]);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl glass-card border border-blue-500/10 p-8 md:p-12 text-center flex flex-col items-center justify-center space-y-6">
        <div className="absolute inset-0 bg-radial-gradient from-blue-900/30 via-transparent to-transparent pointer-events-none" />
        
        {/* Animated Custom Trophy Emblem */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="relative inline-flex items-center justify-center p-6 bg-gradient-to-br from-blue-500/20 to-indigo-500/20 rounded-full border border-blue-400/20 text-blue-400 shadow-lg shadow-blue-500/10"
        >
          <Trophy className="w-16 h-16 text-yellow-400 animate-pulse" />
          <div className="absolute -top-1 -right-1 bg-blue-500 text-xs text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
            <Star className="w-3 h-3 fill-white" /> 1.0
          </div>
        </motion.div>

        <div className="space-y-2 max-w-2xl">
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-white via-blue-200 to-blue-400 bg-clip-text text-transparent font-sans"
          >
            GOE DLS CHAMPIONSHIP 1.0
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-xl md:text-2xl text-blue-300 font-medium"
          >
            Nigeria's biggest Dream League Soccer tournament.
          </motion.p>
        </div>

        {/* Welcome Block */}
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="max-w-2xl text-slate-300 bg-blue-950/40 p-6 rounded-2xl border border-blue-500/5 leading-relaxed text-sm md:text-base space-y-4"
        >
          <p className="font-semibold text-white text-lg">
            Welcome to GOE DLS CHAMPIONSHIP 1.0!
          </p>
          <p>
            Get ready to compete against the best Dream League Soccer players in an exciting tournament built for champions. Register now, prove your skills on the pitch, and battle for amazing cash prizes.
          </p>
          <p className="text-blue-200 font-medium">
            Whether you're playing for glory or the prize money, this is your chance to make your mark. Become the next GOE Champion!
          </p>
        </motion.div>

        {/* Action Button */}
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="pt-2"
        >
          {settings.isRegistrationOngoing ? (
            <button
              onClick={() => onNavigate('register')}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-600 text-white rounded-xl font-bold text-lg hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 transform hover:-translate-y-0.5 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Zap className="w-5 h-5 fill-white" /> Register Now
            </button>
          ) : (
            <button
              onClick={() => onNavigate('fixtures')}
              className="px-8 py-4 bg-slate-800 text-slate-300 rounded-xl font-bold text-lg hover:bg-slate-700 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-5 h-5" /> View Fixtures
            </button>
          )}
        </motion.div>
      </div>

      {/* Tournament Status & Countdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between space-y-4 border border-blue-500/10">
          <div>
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest block mb-1">Status</span>
            <div className="flex items-center gap-3">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
              </span>
              <h3 className="text-2xl font-bold text-white">
                {settings.isRegistrationOngoing ? "🟢 Registration Ongoing" : "🔴 Registration Closed"}
              </h3>
            </div>
            <p className="text-slate-400 text-sm mt-2">
              {settings.isRegistrationOngoing 
                ? "Secure your spot now! Registered participants can predict matches to earn points and win extra prizes."
                : "The tournament bracket is locked. Check out the fixtures and live prediction leaderboard!"
              }
            </p>
          </div>
          <div className="bg-blue-950/30 p-4 rounded-xl border border-blue-500/5">
            <div className="flex justify-between text-sm text-slate-300">
              <span>Launch Date:</span>
              <span className="font-semibold text-white">{settings.startDate}</span>
            </div>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="glass-card p-6 rounded-2xl border border-blue-500/10 flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest block mb-1">Time to Kickoff</span>
            <h3 className="text-xl font-bold text-white mb-4">Tournament Starting Soon</h3>
          </div>

          {timeLeft.isOver ? (
            <div className="text-center py-4 bg-blue-900/20 rounded-xl border border-blue-500/10">
              <p className="text-green-400 font-semibold flex items-center justify-center gap-2">
                <Flame className="w-5 h-5" /> Tournament Has Started!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hrs', value: timeLeft.hours },
                { label: 'Mins', value: timeLeft.minutes },
                { label: 'Secs', value: timeLeft.seconds }
              ].map((item, idx) => (
                <div key={idx} className="bg-blue-950/60 p-3 rounded-xl border border-blue-500/10">
                  <span className="block text-2xl md:text-3xl font-bold font-mono text-white">
                    {String(item.value).padStart(2, '0')}
                  </span>
                  <span className="text-xs text-blue-300">{item.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Prize Pool */}
      <div className="space-y-6">
        <div className="text-center space-y-1">
          <h2 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
            <Award className="text-yellow-400" /> TOURNAMENT PRIZE POOL
          </h2>
          <p className="text-slate-400">Compete for glory and attractive cash rewards</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Second Place */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center relative overflow-hidden order-2 md:order-1 flex flex-col justify-between min-h-[220px]"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-slate-400" />
            <div className="space-y-2">
              <span className="text-3xl">🥈</span>
              <h3 className="text-lg font-bold text-slate-300">2nd Place</h3>
              <p className="text-4xl font-extrabold text-white font-mono">{settings.prize2nd}</p>
            </div>
            <p className="text-xs text-slate-400 mt-4">Cash prize, silver runner-up profile badge, and community honors.</p>
          </motion.div>

          {/* First Place */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-8 rounded-2xl border-2 border-yellow-500/40 text-center relative overflow-hidden order-1 md:order-2 flex flex-col justify-between min-h-[240px] shadow-lg shadow-yellow-500/5 bg-gradient-to-b from-blue-950/30 to-yellow-950/10"
          >
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-yellow-500 to-amber-400" />
            <div className="absolute top-4 right-4">
              <span className="inline-flex items-center gap-1 bg-yellow-400/20 text-yellow-300 text-xs px-2.5 py-0.5 rounded-full font-bold">
                CHAMPION
              </span>
            </div>
            <div className="space-y-2">
              <span className="text-4xl">🥇</span>
              <h3 className="text-xl font-bold text-yellow-300">1st Place</h3>
              <p className="text-5xl font-extrabold text-yellow-400 font-mono">{settings.prize1st}</p>
            </div>
            <p className="text-xs text-yellow-200/70 mt-4">Grand cash prize, permanent Champion status, official certificate & spotlight post.</p>
          </motion.div>

          {/* Third Place */}
          <motion.div 
            whileHover={{ y: -5 }}
            className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center relative overflow-hidden order-3 flex flex-col justify-between min-h-[220px]"
          >
            <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-700/60" />
            <div className="space-y-2">
              <span className="text-3xl">🥉</span>
              <h3 className="text-lg font-bold text-amber-500">3rd Place</h3>
              <p className="text-4xl font-extrabold text-white font-mono">{settings.prize3rd}</p>
            </div>
            <p className="text-xs text-slate-400 mt-4">Cash prize, bronze placement certificate, and local server ranking.</p>
          </motion.div>
        </div>

        {/* Consolation prizes */}
        <div className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center bg-blue-950/20">
          <div className="flex flex-col md:flex-row items-center justify-center gap-4">
            <span className="text-2xl">🏅</span>
            <div>
              <h4 className="text-lg font-bold text-white">Consolation Prizes (4th–8th Place)</h4>
              <p className="text-blue-300 font-extrabold text-2xl font-mono mt-1">{settings.prizeConsolation}</p>
            </div>
            <p className="text-slate-400 text-sm max-w-md md:text-left md:ml-4">
              Everyone has a chance to win! Players qualifying for the quarterfinals but failing to reach semifinals receive a cashback boost of ₦3,000.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
