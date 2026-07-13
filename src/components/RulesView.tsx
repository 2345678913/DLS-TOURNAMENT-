import React from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, CheckCircle, Clock, Ban, HeartHandshake, UserCheck } from 'lucide-react';

interface RulesViewProps {
  rules: string[];
}

export default function RulesView({ rules }: RulesViewProps) {
  const getIconForIdx = (idx: number) => {
    switch(idx) {
      case 0: return <Clock className="w-6 h-6 text-yellow-400" />;
      case 1: return <CheckCircle className="w-6 h-6 text-emerald-400" />;
      case 2: return <Ban className="w-6 h-6 text-red-400" />;
      case 3: return <HeartHandshake className="w-6 h-6 text-indigo-400" />;
      default: return <UserCheck className="w-6 h-6 text-blue-400" />;
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
          <ShieldAlert className="text-blue-400" /> TOURNAMENT RULES & ETHICS
        </h2>
        <p className="text-slate-400 text-sm">
          Strict rules ensure a professional, fair, and thrilling competitive environment for all DLS players. Please read them thoroughly.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {rules.map((rule, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="glass-card p-6 rounded-2xl flex gap-4 border border-blue-500/10 items-start hover:border-blue-500/20 transition-all bg-gradient-to-br from-blue-950/20 to-transparent"
          >
            <div className="p-3 bg-blue-900/40 rounded-xl border border-blue-500/10 shrink-0">
              {getIconForIdx(idx)}
            </div>
            <div className="space-y-1">
              <h4 className="text-white font-bold text-lg">Rule #{idx + 1}</h4>
              <p className="text-slate-300 text-sm leading-relaxed">{rule}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="glass-card p-6 rounded-2xl border border-blue-500/10 text-center space-y-3">
        <h3 className="text-white font-bold text-lg">Need Clarification?</h3>
        <p className="text-slate-400 text-sm max-w-lg mx-auto">
          If you are unsure about any game regulations, friendly match configurations, or score submissions, reach out to the tournament administrators immediately.
        </p>
      </div>
    </div>
  );
}
