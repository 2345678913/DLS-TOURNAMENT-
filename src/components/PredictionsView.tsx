import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Target, Lock, AlertCircle, TrendingUp, HelpCircle, CheckCircle, Award } from 'lucide-react';
import { Match, Prediction, User } from '../types';

interface PredictionsViewProps {
  matches: Match[];
  predictions: Prediction[];
  currentUser: User | null;
  onSavePrediction: (matchId: string, scoreA: number, scoreB: number) => void;
  onNavigate: (tab: string) => void;
}

export default function PredictionsView({ 
  matches, 
  predictions, 
  currentUser, 
  onSavePrediction,
  onNavigate
}: PredictionsViewProps) {
  const [activeTournament, setActiveTournament] = useState<'championship' | 'premier-league'>('championship');
  const [editedScores, setEditedScores] = useState<Record<string, { scoreA: string; scoreB: string }>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Filter based on selected tournament
  const tournamentMatches = matches.filter(m => {
    if (activeTournament === 'premier-league') {
      return m.tournamentType === 'premier-league';
    } else {
      return !m.tournamentType || m.tournamentType === 'championship';
    }
  });

  const upcomingMatches = tournamentMatches.filter(m => m.status === 'Scheduled');
  const pastMatches = tournamentMatches.filter(m => m.status === 'Completed' || m.status === 'Live');

  // Load existing user prediction helper
  const getPrediction = (matchId: string) => {
    return predictions.find(p => p.matchId === matchId && p.userId === currentUser?.id);
  };

  const handleScoreChange = (matchId: string, team: 'A' | 'B', val: string) => {
    // Only permit digits
    if (val !== '' && !/^\d+$/.test(val)) return;

    const current = editedScores[matchId] || {
      scoreA: String(getPrediction(matchId)?.scoreA ?? '0'),
      scoreB: String(getPrediction(matchId)?.scoreB ?? '0')
    };

    setEditedScores({
      ...editedScores,
      [matchId]: {
        ...current,
        [team === 'A' ? 'scoreA' : 'scoreB']: val
      }
    });
  };

  const handleSave = (matchId: string) => {
    if (!currentUser) return;

    const scores = editedScores[matchId] || {
      scoreA: String(getPrediction(matchId)?.scoreA ?? '0'),
      scoreB: String(getPrediction(matchId)?.scoreB ?? '0')
    };

    const sa = parseInt(scores.scoreA) || 0;
    const sb = parseInt(scores.scoreB) || 0;

    onSavePrediction(matchId, sa, sb);
    
    // Quick success toast
    setSuccessMsg("Prediction submitted successfully!");
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  if (!currentUser) {
    return (
      <div className="max-w-md mx-auto text-center glass-card p-8 rounded-3xl border border-blue-500/15 space-y-6">
        <div className="p-4 bg-blue-900/30 rounded-full inline-flex border border-blue-500/10">
          <Lock className="w-10 h-10 text-blue-400" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-extrabold text-white">Predictions Are Secured</h3>
          <p className="text-slate-400 text-sm leading-relaxed">
            Predict match scores, earn leaderboard points, and claim the **Top Predictor Badge**. You must register or log in to submit forecasts.
          </p>
        </div>
        <div className="flex gap-4 pt-2">
          <button
            onClick={() => onNavigate('login')}
            className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-sm transition-all cursor-pointer"
          >
            Log In
          </button>
          <button
            onClick={() => onNavigate('register')}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-sm transition-all cursor-pointer shadow-lg shadow-blue-500/20"
          >
            Register Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Tournament Selector Tabs */}
      <div className="max-w-md mx-auto bg-slate-900/80 p-1.5 rounded-2xl border border-blue-500/10 flex gap-2">
        <button
          onClick={() => setActiveTournament('championship')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            activeTournament === 'championship'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-transparent border-transparent text-slate-400 hover:text-white'
          }`}
        >
          🏆 Championship
        </button>
        <button
          onClick={() => setActiveTournament('premier-league')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            activeTournament === 'premier-league'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-transparent border-transparent text-slate-400 hover:text-white'
          }`}
        >
          ⭐ Premier League
        </button>
      </div>

      {/* Rules & Rewards panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 glass-card p-6 rounded-2xl border border-blue-500/10 space-y-4">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="text-blue-400 w-5 h-5" /> Prediction Points System
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="bg-blue-950/40 p-3 rounded-xl border border-blue-500/5">
              <span className="block text-2xl font-extrabold text-emerald-400 font-mono">+5</span>
              <span className="text-[10px] text-slate-400">Correct Score</span>
            </div>
            <div className="bg-blue-950/40 p-3 rounded-xl border border-blue-500/5">
              <span className="block text-2xl font-extrabold text-blue-400 font-mono">+3</span>
              <span className="text-[10px] text-slate-400">Correct Winner</span>
            </div>
            <div className="bg-blue-950/40 p-3 rounded-xl border border-blue-500/5">
              <span className="block text-2xl font-extrabold text-blue-400 font-mono">+3</span>
              <span className="text-[10px] text-slate-400">Correct Draw</span>
            </div>
            <div className="bg-blue-950/40 p-3 rounded-xl border border-blue-500/5">
              <span className="block text-2xl font-extrabold text-slate-500 font-mono">0</span>
              <span className="text-[10px] text-slate-400">Wrong Score</span>
            </div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-blue-500/10 flex flex-col justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest block">Your Balance</span>
            <h4 className="text-3xl font-extrabold text-white font-mono">{currentUser.points} <span className="text-sm text-slate-400 font-sans">Pts</span></h4>
          </div>
          <div className="text-xs text-slate-400 mt-2 flex items-center gap-1">
            <Award className="w-3.5 h-3.5 text-yellow-400" /> Rank Position: {currentUser.correctScoresCount > 3 ? "Top Predictor" : "Contender"}
          </div>
        </div>
      </div>

      {/* Success Alert */}
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center text-emerald-400 text-sm font-semibold max-w-md mx-auto"
          >
            ✓ {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Predictions Section */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Target className="text-blue-400 w-5 h-5" /> Predict Upcoming Matches
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {upcomingMatches.map((match) => {
            const pred = getPrediction(match.id);
            const draft = editedScores[match.id] || {
              scoreA: String(pred?.scoreA ?? ''),
              scoreB: String(pred?.scoreB ?? '')
            };

            return (
              <div 
                key={match.id}
                className="glass-card p-5 rounded-2xl border border-blue-500/10 flex flex-col justify-between space-y-4 hover:border-blue-500/20 transition-all duration-300 relative overflow-hidden"
              >
                {/* Stage Tag */}
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="bg-blue-950/80 px-2.5 py-0.5 rounded border border-blue-500/5 font-mono text-[10px] uppercase tracking-wider">
                    {match.stage}
                  </span>
                  <span>Kickoff: {match.date} {match.kickoffTime}</span>
                </div>

                {/* Score inputs */}
                <div className="flex items-center justify-between gap-4 py-2">
                  <div className="flex-1 text-right space-y-1">
                    <p className="font-extrabold text-sm md:text-base text-white line-clamp-1">{match.playerAName.split(' (')[0]}</p>
                    <span className="text-[10px] text-slate-400 font-mono">Home</span>
                  </div>

                  {/* Input Boxes */}
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="text"
                      maxLength={2}
                      value={draft.scoreA}
                      onChange={(e) => handleScoreChange(match.id, 'A', e.target.value)}
                      placeholder="?"
                      className="w-12 h-12 bg-blue-950/50 border border-blue-500/20 rounded-xl text-center text-xl font-black text-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                    <span className="text-slate-500 font-bold font-mono">-</span>
                    <input
                      type="text"
                      maxLength={2}
                      value={draft.scoreB}
                      onChange={(e) => handleScoreChange(match.id, 'B', e.target.value)}
                      placeholder="?"
                      className="w-12 h-12 bg-blue-950/50 border border-blue-500/20 rounded-xl text-center text-xl font-black text-white focus:outline-none focus:border-blue-500 font-mono"
                    />
                  </div>

                  <div className="flex-1 text-left space-y-1">
                    <p className="font-extrabold text-sm md:text-base text-white line-clamp-1">{match.playerBName.split(' (')[0]}</p>
                    <span className="text-[10px] text-slate-400 font-mono">Away</span>
                  </div>
                </div>

                {/* Submit button block */}
                <div className="flex justify-between items-center pt-2 border-t border-blue-500/5">
                  <span className="text-[10px] text-slate-400 italic">
                    {pred ? "Prediction locked in" : "No prediction yet"}
                  </span>
                  <button
                    onClick={() => handleSave(match.id)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-xs transition-all cursor-pointer shadow-md"
                  >
                    {pred ? "Update Forecast" : "Lock Prediction"}
                  </button>
                </div>
              </div>
            );
          })}

          {upcomingMatches.length === 0 && (
            <div className="md:col-span-2 glass-card p-12 text-center rounded-2xl border border-blue-500/10">
              <Lock className="w-12 h-12 text-slate-500 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">All upcoming fixtures are currently locked or finished.</p>
            </div>
          )}
        </div>
      </div>

      {/* Evaluated Past Predictions Section */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <CheckCircle className="text-green-400 w-5 h-5" /> Evaluated & Closed Predictions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pastMatches.map((match) => {
            const pred = getPrediction(match.id);
            if (!pred) return null; // No prediction was made

            const isCorrectScore = pred.pointsEarned === 5;
            const isCorrectWinner = pred.pointsEarned === 3;

            return (
              <div 
                key={match.id}
                className="glass-card p-5 rounded-2xl border border-blue-500/10 flex flex-col justify-between space-y-4 bg-gradient-to-r from-blue-950/10 to-transparent relative overflow-hidden"
              >
                {/* Stage tag */}
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="bg-blue-950/80 px-2 py-0.5 rounded text-[10px] uppercase font-mono tracking-widest text-blue-300">
                    {match.stage}
                  </span>
                  <span className="flex items-center gap-1">
                    <Lock className="w-3 h-3 text-slate-500" /> Locked Match
                  </span>
                </div>

                {/* Score Comparison Display */}
                <div className="grid grid-cols-3 items-center py-2 text-center">
                  <div>
                    <h4 className="text-sm font-bold text-white line-clamp-1">{match.playerAName.split(' (')[0]}</h4>
                    <span className="text-[10px] text-slate-400">Forecast: {pred.scoreA}</span>
                  </div>

                  {/* Middle match score comparison */}
                  <div className="flex flex-col items-center">
                    <div className="px-3 py-1.5 bg-blue-950/80 border border-blue-500/10 rounded-lg text-xs font-mono">
                      <span className="text-slate-400">Result: </span>
                      <span className="text-white font-bold">{match.scoreA} - {match.scoreB}</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white line-clamp-1">{match.playerBName.split(' (')[0]}</h4>
                    <span className="text-[10px] text-slate-400">Forecast: {pred.scoreB}</span>
                  </div>
                </div>

                {/* Points Award Badge */}
                <div className="flex justify-between items-center pt-2 border-t border-blue-500/5">
                  <span className="text-xs text-slate-400">
                    Your prediction: <strong className="text-white font-mono">{pred.scoreA} - {pred.scoreB}</strong>
                  </span>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg border ${
                    isCorrectScore 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                      : isCorrectWinner 
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {pred.pointsEarned !== undefined ? `+${pred.pointsEarned} Pts` : 'Locked'}
                  </span>
                </div>
              </div>
            );
          })}

          {pastMatches.filter(m => getPrediction(m.id)).length === 0 && (
            <div className="md:col-span-2 glass-card p-8 text-center rounded-2xl border border-blue-500/10 text-slate-400 text-sm">
              You haven't predicted any completed matches yet. Submit predictions above to see them evaluated!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
