import React from 'react';
import { motion } from 'motion/react';
import { MessageSquare, MessageCircle, Send, Mail, Twitter, Video } from 'lucide-react';
import { TournamentSettings } from '../types';

interface ContactViewProps {
  settings: TournamentSettings;
}

export default function ContactView({ settings }: ContactViewProps) {
  const contacts = [
    {
      name: "WhatsApp Tournament Hub",
      username: "GOE Championship Group",
      description: "Join our official community group for matching, scheduling, and live chatter.",
      icon: <MessageCircle className="w-8 h-8 text-green-400" />,
      colorClass: "hover:border-green-500/40 hover:bg-green-500/5",
      buttonColor: "bg-green-600 hover:bg-green-500 text-white",
      link: settings.whatsappGroupLink || "https://wa.me/2348123456789"
    },
    {
      name: "TikTok Arena",
      username: settings.tiktokUsername || "@goe_dls_championship",
      description: "Watch epic match highlights, spectacular goals, and celebration clips.",
      icon: <Video className="w-8 h-8 text-pink-400" />,
      colorClass: "hover:border-pink-500/40 hover:bg-pink-500/5",
      buttonColor: "bg-zinc-800 hover:bg-zinc-700 text-white",
      link: settings.tiktokLink || "#"
    },
    {
      name: "Telegram Channel",
      username: "GOE_DLS_Tournament",
      description: "Get immediate notification updates on fixtures, points, and standings.",
      icon: <Send className="w-8 h-8 text-sky-400" />,
      colorClass: "hover:border-sky-500/40 hover:bg-sky-500/5",
      buttonColor: "bg-sky-600 hover:bg-sky-500 text-white",
      link: settings.telegramLink || "#"
    },
    {
      name: "Email Support",
      username: settings.supportEmail || "support@goe.com",
      description: "Send official queries regarding sponsorships, bans, or payment issues.",
      icon: <Mail className="w-8 h-8 text-rose-400" />,
      colorClass: "hover:border-rose-500/40 hover:bg-rose-500/5",
      buttonColor: "bg-rose-600 hover:bg-rose-500 text-white",
      link: settings.supportEmail ? `mailto:${settings.supportEmail}` : "mailto:support@goe.com"
    },
    {
      name: "Twitter (X) Updates",
      username: "@GOE_DLS",
      description: "Follow the buzz, tag us in your game clips, and win giveaway prizes.",
      icon: <Twitter className="w-8 h-8 text-blue-400" />,
      colorClass: "hover:border-blue-500/40 hover:bg-blue-500/5",
      buttonColor: "bg-blue-600 hover:bg-blue-500 text-white",
      link: settings.twitterLink || "#"
    }
  ];

  const cleanWhatsappNumber = (settings.whatsappNumber || "+2348123456789").replace(/[^0-9+]/g, '');

  return (
    <div className="space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="text-3xl font-extrabold text-white flex items-center justify-center gap-2">
          <MessageSquare className="text-blue-400" /> CONTACT & CHANNELS
        </h2>
        <p className="text-slate-400 text-sm">
          Got questions? Want to share clips or speak to the admins? Connect with us via our official active links below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contacts.map((contact, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className={`glass-card p-6 rounded-2xl border border-blue-500/10 flex flex-col justify-between transition-all duration-300 ${contact.colorClass}`}
          >
            <div className="space-y-4">
              <div className="p-3 bg-blue-950/60 rounded-xl border border-blue-500/10 inline-flex">
                {contact.icon}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{contact.name}</h3>
                <span className="text-xs font-mono text-blue-300">{contact.username}</span>
                <p className="text-slate-300 text-xs mt-2 leading-relaxed">
                  {contact.description}
                </p>
              </div>
            </div>

            <div className="pt-6">
              <a
                href={contact.link}
                target="_blank"
                rel="noreferrer"
                className={`w-full py-2.5 rounded-xl text-center font-bold text-sm block transition-all ${contact.buttonColor}`}
              >
                Connect Now
              </a>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Admin Message Desk */}
      <div className="glass-card p-8 rounded-2xl border border-blue-500/10 text-center max-w-2xl mx-auto space-y-4">
        <h3 className="text-xl font-bold text-white">Direct Admin Desk</h3>
        <p className="text-slate-300 text-sm">
          For quick emergency match issues (e.g. opponent no-show or disconnection during play), please message the WhatsApp Tournament Hub or DM the Admins directly in the group. We are active 24/7 during game days.
        </p>
        <div className="pt-2">
          <a
            href={cleanWhatsappNumber.startsWith('http') ? cleanWhatsappNumber : `https://wa.me/${cleanWhatsappNumber.replace('+', '')}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-green-600/10"
          >
            <MessageCircle className="w-5 h-5 fill-white" /> Open Direct WhatsApp Chat
          </a>
        </div>
      </div>
    </div>
  );
}
