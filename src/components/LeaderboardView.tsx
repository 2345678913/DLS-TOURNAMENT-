import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Trophy, Star, Award, Search, Sparkles, ChevronUp, AlertCircle, Grid } from 'lucide-react';
import { User, Match } from '../types';

interface LeaderboardViewProps {
  users: User[];
  currentUser: User | null;
  matches: Match[];
}

interface LeagueRow {
  userId: string;
  fullName: string;
  dlsUsername: string;
  teamName: string;
  profilePicture?: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

export default function LeaderboardView({ users, currentUser, matches }: LeaderboardViewProps) {
  const [leaderboardTab, setLeaderboardTab] = useState<'predictions' | 'premier-league'>('predictions');

  // 1. Prediction Leaderboard (Ladder) calculation
  const activePlayers = users
    .filter(u => u.role === 'player' && u.isApproved && !u.isBanned)
    .sort((a, b) => {
      if (b.points !== a.points) {
        return b.points - a.points;
      }
      return b.correctScoresCount - a.correctScoresCount; // Tie-breaker: Correct scores count
    });

  // 2. GOE Premier League Standings calculation
  const leagueTable: Record<string, LeagueRow> = {};

  // Initialize with all approved players
  users.filter(u => u.role === 'player' && u.isApproved && !u.isBanned).forEach(player => {
    leagueTable[player.id] = {
      userId: player.id,
      fullName: player.fullName,
      dlsUsername: player.dlsUsername,
      teamName: player.teamName,
      profilePicture: player.profilePicture,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0
    };
  });

  // Calculate stats from completed premier league matches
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

      // Update Player A stats (Home)
      if (pAId && leagueTable[pAId]) {
        const stats = leagueTable[pAId];
        stats.played += 1;
        stats.goalsFor += sA;
        stats.goalsAgainst += sB;
        if (sA > sB) {
          stats.won += 1;
          stats.points += 3; // 3 points for a win
        } else if (sA === sB) {
          stats.drawn += 1;
          stats.points += 1; // 1 point for a draw
        } else {
          stats.lost += 1;
        }
      }

      // Update Player B stats (Away)
      if (pBId && leagueTable[pBId]) {
        const stats = leagueTable[pBId];
        stats.played += 1;
        stats.goalsFor += sB;
        stats.goalsAgainst += sA;
        if (sB > sA) {
          stats.won += 1;
          stats.points += 3;
        } else if (sB === sA) {
          stats.drawn += 1;
          stats.points += 1;
        } else {
          stats.lost += 1;
        }
      }
    }
  });

  const sortedLeagueRows = Object.values(leagueTable).map(row => {
    return {
      ...row,
      goalDifference: row.goalsFor - row.goalsAgainst
    };
  }).sort((a, b) => {
    if (b.points !== a.points) {
      return b.points - a.points;
    }
    if (b.goalDifference !== a.goalDifference) {
      return b.goalDifference - a.goalDifference;
    }
    return b.goalsFor - a.goalsFor; // Tie-breaker: goals scored
  });

  return (
    <div className="space-y-8">
      {/* Sub-tab Selector */}
      <div className="max-w-md mx-auto bg-slate-900/80 p-1.5 rounded-2xl border border-blue-500/10 flex gap-2">
        <button
          onClick={() => setLeaderboardTab('predictions')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            leaderboardTab === 'predictions'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-transparent border-transparent text-slate-400 hover:text-white'
          }`}
        >
          🎯 Prediction Ladder
        </button>
        <button
          onClick={() => setLeaderboardTab('premier-league')}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer border ${
            leaderboardTab === 'premier-league'
              ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
              : 'bg-transparent border-transparent text-slate-400 hover:text-white'
          }`}
        >
          🏆 League Table
        </button>
      </div>

      {/* Header section */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
          {leaderboardTab === 'predictions' ? (
            <>
              <Trophy className="text-yellow-400" /> LEADERBOARD STANDINGS
            </>
          ) : (
            <>
              <Star className="text-sky-400 fill-sky-400/20" /> GOE PREMIER LEAGUE STANDINGS
            </>
          )}
        </h2>
        <p className="text-slate-400 text-sm">
          {leaderboardTab === 'predictions' ? (
            "Compete with players from across Nigeria! Lock in correct scorelines to scale up the live ladder and secure premium cash prizes."
          ) : (
            "Track the official regular season ladder! Real competitor stats are calculated live from completed matches played on the pitch."
          )}
        </p>
      </div>

      {leaderboardTab === 'predictions' ? (
        <>
          {/* Podium for top 3 (Prediction Ladder) */}
          {activePlayers.length >= 3 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto items-end pt-6">
              {/* Second Place Podium */}
              <div className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center relative order-2 md:order-1 flex flex-col justify-between min-h-[200px] bg-gradient-to-t from-slate-900/40 via-transparent to-transparent">
                <span className="absolute top-4 right-4 text-2xl font-black font-mono text-slate-500">2nd</span>
                <div className="space-y-2 flex flex-col items-center">
                  <div className="relative">
                    <img 
                      src={activePlayers[1].profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
                      alt={activePlayers[1].fullName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full border-2 border-slate-400 object-cover"
                    />
                    <span className="absolute -bottom-1 -right-1 bg-slate-400 text-slate-900 p-1 rounded-full text-[10px] font-black w-5 h-5 flex items-center justify-center">🥈</span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{activePlayers[1].dlsUsername}</h4>
                    <p className="text-xs text-slate-400">{activePlayers[1].teamName}</p>
                  </div>
                </div>
                <div className="mt-4 font-mono">
                  <span className="text-2xl font-black text-slate-300">{activePlayers[1].points}</span>
                  <span className="text-xs text-slate-400"> Pts</span>
                </div>
              </div>

              {/* First Place Podium (Center) */}
              <div className="glass-card p-8 rounded-3xl border-2 border-yellow-500/30 text-center relative order-1 md:order-2 flex flex-col justify-between min-h-[240px] shadow-lg shadow-yellow-500/5 bg-gradient-to-t from-yellow-950/20 via-transparent to-transparent">
                <div className="absolute top-4 left-1/2 -translate-x-1/2 -translate-y-7">
                  <Trophy className="w-8 h-8 text-yellow-400 animate-bounce" />
                </div>
                <span className="absolute top-4 right-4 text-2xl font-black font-mono text-yellow-400">1st</span>
                <div className="space-y-2 flex flex-col items-center">
                  <div className="relative">
                    <img 
                      src={activePlayers[0].profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
                      alt={activePlayers[0].fullName}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-full border-4 border-yellow-400 object-cover"
                    />
                    <span className="absolute -bottom-1 -right-1 bg-yellow-400 text-yellow-950 p-1 rounded-full text-[10px] font-black w-6 h-6 flex items-center justify-center">👑</span>
                  </div>
                  <div>
                    <h4 className="text-yellow-300 text-lg font-black flex items-center gap-1 justify-center">
                      {activePlayers[0].dlsUsername} <Sparkles className="w-4 h-4 text-yellow-300" />
                    </h4>
                    <p className="text-xs text-blue-200">{activePlayers[0].teamName}</p>
                  </div>
                </div>
                <div className="mt-4 font-mono">
                  <span className="text-3xl font-black text-yellow-400">{activePlayers[0].points}</span>
                  <span className="text-xs text-slate-400"> Pts</span>
                </div>
              </div>

              {/* Third Place Podium */}
              <div className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center relative order-3 flex flex-col justify-between min-h-[200px] bg-gradient-to-t from-slate-900/40 via-transparent to-transparent">
                <span className="absolute top-4 right-4 text-2xl font-black font-mono text-amber-700">3rd</span>
                <div className="space-y-2 flex flex-col items-center">
                  <div className="relative">
                    <img 
                      src={activePlayers[2].profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"} 
                      alt={activePlayers[2].fullName}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-full border-2 border-amber-600 object-cover"
                    />
                    <span className="absolute -bottom-1 -right-1 bg-amber-600 text-amber-950 p-1 rounded-full text-[10px] font-black w-5 h-5 flex items-center justify-center">🥉</span>
                  </div>
                  <div>
                    <h4 className="text-white font-bold">{activePlayers[2].dlsUsername}</h4>
                    <p className="text-xs text-slate-400">{activePlayers[2].teamName}</p>
                  </div>
                </div>
                <div className="mt-4 font-mono">
                  <span className="text-2xl font-black text-amber-500">{activePlayers[2].points}</span>
                  <span className="text-xs text-slate-400"> Pts</span>
                </div>
              </div>
            </div>
          )}

          {/* Main Prediction Standings Table */}
          <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-blue-500/10 bg-slate-950/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-blue-950/70 border-b border-blue-500/10 text-xs font-bold text-blue-300 uppercase tracking-widest">
                    <th className="py-4 px-5 text-center w-16">Rank</th>
                    <th className="py-4 px-5">Player / Username</th>
                    <th className="py-4 px-5 text-center">Predicted</th>
                    <th className="py-4 px-5 text-center">Correct Scores</th>
                    <th className="py-4 px-5 text-center">Correct Winners</th>
                    <th className="py-4 px-5 text-right font-mono">Points</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-blue-500/5">
                  {activePlayers.map((player, index) => {
                    const isCurrentUser = player.id === currentUser?.id;
                    const isTopPredictor = index === 0;

                    return (
                      <tr 
                        key={player.id}
                        className={`transition-all ${
                          isCurrentUser 
                            ? 'bg-blue-500/10 border-l-4 border-l-blue-500 font-medium' 
                            : 'hover:bg-blue-900/5'
                        }`}
                      >
                        <td className="py-4 px-5 text-center font-mono font-bold text-white text-sm">
                          {index + 1}
                        </td>
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <img 
                              src={player.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80"} 
                              alt={player.fullName}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-full border border-blue-500/20 object-cover"
                            />
                            <div>
                              <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                                {player.dlsUsername}
                                {isTopPredictor && (
                                  <span className="bg-yellow-400/10 text-yellow-300 text-[9px] px-2 py-0.5 rounded-full font-extrabold border border-yellow-400/20 flex items-center gap-0.5 uppercase tracking-wider">
                                    <Star className="w-2.5 h-2.5 fill-yellow-300" /> Leader
                                  </span>
                                )}
                                {isCurrentUser && (
                                  <span className="bg-blue-500/10 text-blue-300 text-[9px] px-2 py-0.5 rounded-full font-extrabold border border-blue-500/20 uppercase tracking-wider">
                                    You
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-slate-400 block">{player.teamName} ({player.favouriteClub})</span>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-5 text-center font-mono text-xs text-slate-300">
                          {player.predictionsCount}
                        </td>
                        <td className="py-4 px-5 text-center font-mono text-xs text-green-400 font-bold">
                          {player.correctScoresCount}
                        </td>
                        <td className="py-4 px-5 text-center font-mono text-xs text-blue-300">
                          {player.correctWinnerCount}
                        </td>
                        <td className="py-4 px-5 text-right font-mono text-white font-bold text-base">
                          {player.points} <span className="text-xs text-slate-500 font-sans font-normal">pts</span>
                        </td>
                      </tr>
                    );
                  })}
                  {activePlayers.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-12 text-center text-slate-500 text-sm">
                        No registered players have earned points yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* GOE Premier League Standings Table */
        <div className="max-w-4xl mx-auto overflow-hidden rounded-2xl border border-blue-500/10 bg-slate-950/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-blue-950/70 border-b border-blue-500/10 text-xs font-bold text-blue-300 uppercase tracking-widest">
                  <th className="py-4 px-4 text-center w-12">Pos</th>
                  <th className="py-4 px-4">Club / Manager</th>
                  <th className="py-4 px-4 text-center w-14">P</th>
                  <th className="py-4 px-4 text-center w-14">W</th>
                  <th className="py-4 px-4 text-center w-14">D</th>
                  <th className="py-4 px-4 text-center w-14">L</th>
                  <th className="py-4 px-4 text-center w-16">GF</th>
                  <th className="py-4 px-4 text-center w-16">GA</th>
                  <th className="py-4 px-4 text-center w-16 font-bold text-slate-300">GD</th>
                  <th className="py-4 px-4 text-center w-20 font-bold text-sky-400">Pts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-500/5 text-sm">
                {sortedLeagueRows.map((row, index) => {
                  const isCurrentUser = row.userId === currentUser?.id;

                  return (
                    <tr 
                      key={row.userId}
                      className={`transition-all ${
                        isCurrentUser 
                          ? 'bg-blue-500/10 border-l-4 border-l-blue-500 font-medium' 
                          : 'hover:bg-blue-900/5'
                      }`}
                    >
                      <td className="py-4 px-4 text-center font-mono font-bold text-white">
                        {index + 1}
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <img 
                            src={row.profilePicture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=80"} 
                            alt={row.fullName}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-full border border-blue-500/20 object-cover"
                          />
                          <div>
                            <div className="flex items-center gap-1.5 text-white font-bold text-sm">
                              {row.teamName}
                              {isCurrentUser && (
                                <span className="bg-blue-500/10 text-blue-300 text-[9px] px-2 py-0.5 rounded-full font-extrabold border border-blue-500/20 uppercase tracking-wider">
                                  You
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-slate-400 block">Manager: {row.dlsUsername}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-center font-mono text-slate-300">{row.played}</td>
                      <td className="py-4 px-4 text-center font-mono text-emerald-400">{row.won}</td>
                      <td className="py-4 px-4 text-center font-mono text-slate-400">{row.drawn}</td>
                      <td className="py-4 px-4 text-center font-mono text-red-400">{row.lost}</td>
                      <td className="py-4 px-4 text-center font-mono text-slate-400">{row.goalsFor}</td>
                      <td className="py-4 px-4 text-center font-mono text-slate-400">{row.goalsAgainst}</td>
                      <td className={`py-4 px-4 text-center font-mono font-bold ${row.goalDifference > 0 ? 'text-emerald-400' : row.goalDifference < 0 ? 'text-red-400' : 'text-slate-400'}`}>
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </td>
                      <td className="py-4 px-4 text-center font-mono font-black text-sky-400 text-base">{row.points}</td>
                    </tr>
                  );
                })}
                {sortedLeagueRows.length === 0 && (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-slate-500 text-sm">
                      No approved league players available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
