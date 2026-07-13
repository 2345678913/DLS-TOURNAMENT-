import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Play, CheckCircle2, ShieldAlert, Award, Grid, Swords, Trophy, Star } from 'lucide-react';
import { Match, MatchStage, MatchStatus } from '../types';

interface FixturesViewProps {
  matches: Match[];
}

export default function FixturesView({ matches }: FixturesViewProps) {
  const [activeTournament, setActiveTournament] = useState<'championship' | 'premier-league'>('championship');
  const [selectedStage, setSelectedStage] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');

  // Filter based on selected tournament
  const tournamentMatches = matches.filter(m => {
    if (activeTournament === 'premier-league') {
      return m.tournamentType === 'premier-league';
    } else {
      return !m.tournamentType || m.tournamentType === 'championship';
    }
  });

  const stages: (MatchStage | 'All')[] = ['All', 'Group Stage', 'Round of 16', 'Quarter Finals', 'Semi Finals', 'Final'];
  const statuses = ['All', 'Scheduled', 'Live', 'Completed'];

  const filteredMatches = activeTournament === 'championship'
    ? (selectedStage === 'All' ? tournamentMatches : tournamentMatches.filter(m => m.stage === selectedStage))
    : (selectedStatus === 'All' ? tournamentMatches : tournamentMatches.filter(m => m.status === selectedStatus));

  return (
    <div className="space-y-8">
      {/* Tournament Selector Tabs */}
      <div className="max-w-md mx-auto bg-slate-900/80 p-1.5 rounded-2xl border border-blue-500/10 flex gap-2">
        <button
          onClick={() => {
            setActiveTournament('championship');
            setSelectedStage('All');
          }}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTournament === 'championship'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Trophy className="w-4 h-4 text-yellow-300" /> DLS Championship
        </button>
        <button
          onClick={() => {
            setActiveTournament('premier-league');
            setSelectedStatus('All');
          }}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTournament === 'premier-league'
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Star className="w-4 h-4 text-sky-300 fill-sky-300/20 animate-pulse" /> Premier League
        </button>
      </div>

      {/* Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
          <Swords className="text-blue-400" /> {activeTournament === 'championship' ? 'GOE DLS CHAMPIONSHIP FIXTURES' : 'GOE PREMIER LEAGUE FIXTURES'}
        </h2>
        <p className="text-slate-400 text-sm">
          {activeTournament === 'championship' 
            ? 'Track tournament schedules, live matches, and final pitch results across all stages of GOE DLS CHAMPIONSHIP 1.0.'
            : 'Follow the regular league season schedule, active live matches, and official league outcomes.'}
        </p>
      </div>

      {/* Stage / Status Filters */}
      <div className="flex flex-wrap justify-center gap-2 pb-2">
        {activeTournament === 'championship' ? (
          stages.map((stg) => (
            <button
              key={stg}
              onClick={() => setSelectedStage(stg)}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer border ${
                selectedStage === stg
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/15'
                  : 'bg-blue-950/40 border-blue-500/5 text-slate-300 hover:bg-blue-900/20'
              }`}
            >
              {stg}
            </button>
          ))
        ) : (
          statuses.map((stat) => (
            <button
              key={stat}
              onClick={() => setSelectedStatus(stat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer border ${
                selectedStatus === stat
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/15'
                  : 'bg-blue-950/40 border-blue-500/5 text-slate-300 hover:bg-blue-900/20'
              }`}
            >
              {stat === 'All' ? 'All Matches' : stat}
            </button>
          ))
        )}
      </div>

      {/* Fixtures List */}
      <div className="max-w-3xl mx-auto space-y-4">
        {filteredMatches.map((match) => {
          const isA_Winner = match.status === 'Completed' && (match.scoreA ?? 0) > (match.scoreB ?? 0);
          const isB_Winner = match.status === 'Completed' && (match.scoreB ?? 0) > (match.scoreA ?? 0);

          return (
            <motion.div
              key={match.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-5 rounded-2xl border border-blue-500/10 flex flex-col md:flex-row items-center justify-between gap-4 relative overflow-hidden bg-gradient-to-r from-blue-950/15 to-transparent hover:border-blue-500/20 transition-all duration-300"
            >
              {/* Stage and Group Tag */}
              <div className="absolute top-0 left-0 bg-blue-950 px-3 py-1 rounded-br-xl text-[10px] font-bold text-blue-400 border-r border-b border-blue-500/10 tracking-widest uppercase">
                {match.stage} {match.group ? `• ${match.group}` : ''}
              </div>

              {/* Match Date and Kickoff block */}
              <div className="flex flex-col items-center md:items-start shrink-0 min-w-[120px] pt-4 md:pt-0">
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-blue-400" /> {match.date}
                </span>
                <span className="text-lg font-bold font-mono text-white mt-0.5">
                  {match.kickoffTime} <span className="text-xs text-slate-400 font-sans font-medium">WAT</span>
                </span>
              </div>

              {/* Team Matchup block */}
              <div className="flex-1 flex items-center justify-center gap-4 md:gap-8 w-full">
                {/* Player A */}
                <div className="flex-1 text-right">
                  <h4 className={`text-sm md:text-base font-extrabold line-clamp-1 ${isA_Winner ? 'text-yellow-400 font-black' : isB_Winner ? 'text-slate-400' : 'text-white'}`}>
                    {match.playerAName}
                  </h4>
                  <span className="text-[10px] text-slate-400">Home Player</span>
                </div>

                {/* Scoreboard display */}
                <div className="flex items-center gap-3 px-4 py-2 bg-blue-950/60 border border-blue-500/10 rounded-xl font-mono shrink-0">
                  {match.status === 'Scheduled' ? (
                    <span className="text-xs text-blue-400 font-bold uppercase tracking-wider px-2">VS</span>
                  ) : (
                    <>
                      <span className={`text-xl font-black ${isA_Winner ? 'text-yellow-400' : 'text-white'}`}>
                        {match.scoreA}
                      </span>
                      <span className="text-slate-600 font-bold">-</span>
                      <span className={`text-xl font-black ${isB_Winner ? 'text-yellow-400' : 'text-white'}`}>
                        {match.scoreB}
                      </span>
                    </>
                  )}
                </div>

                {/* Player B */}
                <div className="flex-1 text-left">
                  <h4 className={`text-sm md:text-base font-extrabold line-clamp-1 ${isB_Winner ? 'text-yellow-400 font-black' : isA_Winner ? 'text-slate-400' : 'text-white'}`}>
                    {match.playerBName}
                  </h4>
                  <span className="text-[10px] text-slate-400">Away Player</span>
                </div>
              </div>

              {/* Status and Action block */}
              <div className="shrink-0 min-w-[120px] flex justify-center md:justify-end">
                {match.status === 'Completed' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-bold rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" /> FT Result
                  </span>
                ) : match.status === 'Live' ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-bold rounded-full animate-pulse">
                    <Play className="w-3.5 h-3.5 fill-red-400" /> LIVE IN PLAY
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-bold rounded-full">
                    Upcoming
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}

        {filteredMatches.length === 0 && (
          <div className="glass-card p-12 text-center rounded-2xl border border-blue-500/10">
            <Calendar className="w-12 h-12 text-slate-500 mx-auto mb-2" />
            <p className="text-slate-400 text-sm">No matches scheduled for this selection.</p>
          </div>
        )}
      </div>
    </div>
  );
}
