import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Bot, ArrowRight } from 'lucide-react';

const ROLES = [
  {
    id: 'admin',
    label: 'Admin',
    emoji: '👑',
    route: '/register/admin',
    desc: 'Full system access. Manage users, campaigns, and platform settings.',
    gradient: 'from-purple-600 to-indigo-600',
    glow: 'shadow-purple-600/30',
    border: 'border-purple-500/30',
    hoverBorder: 'hover:border-purple-400/60',
    tag: 'Administrative',
  },
  {
    id: 'campaign_manager',
    label: 'Campaign Manager',
    emoji: '📢',
    route: '/register/campaign-manager',
    desc: 'Create, manage, and publish awareness campaigns across districts.',
    gradient: 'from-blue-600 to-cyan-600',
    glow: 'shadow-blue-600/30',
    border: 'border-blue-500/30',
    hoverBorder: 'hover:border-blue-400/60',
    tag: 'Operations',
  },
  {
    id: 'communication_officer',
    label: 'Communication Officer',
    emoji: '📡',
    route: '/register/communication-officer',
    desc: 'Handle broadcasts, notifications, and public communication channels.',
    gradient: 'from-emerald-600 to-teal-600',
    glow: 'shadow-emerald-600/30',
    border: 'border-emerald-500/30',
    hoverBorder: 'hover:border-emerald-400/60',
    tag: 'Communications',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.45, ease: 'easeOut' },
  }),
};

export default function RoleSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative overflow-hidden bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 font-sans">
      {/* Background grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:32px_32px] opacity-20" />
      {/* Glow orbs */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[300px] bg-purple-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-4xl relative z-10 my-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-3xl bg-gradient-to-tr from-blue-600 via-cyan-500 to-blue-400 p-0.5 shadow-2xl shadow-blue-500/30 mb-4">
            <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center text-cyan-400">
              <Bot className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            JanSamvad<span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-slate-400 font-medium mt-2 text-sm">
            Select your role to create your officer account
          </p>
          <div className="mt-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/60 border border-slate-700/50 text-[11px] text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
            Real backend registration — POST /register
          </div>
        </motion.div>

        {/* Role Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {ROLES.map((role, i) => (
            <motion.button
              key={role.id}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              whileHover={{ y: -6, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(role.route)}
              className={`group relative flex flex-col text-left p-6 rounded-3xl bg-slate-900/80 border ${role.border} ${role.hoverBorder} backdrop-blur-xl shadow-xl transition-all duration-300 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
            >
              {/* Tag */}
              <div className="absolute top-4 right-4">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-400 border border-slate-700/50">
                  {role.tag}
                </span>
              </div>

              {/* Icon */}
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${role.gradient} flex items-center justify-center text-3xl shadow-lg ${role.glow} mb-5 transition-transform duration-300 group-hover:scale-110`}
              >
                {role.emoji}
              </div>

              {/* Label */}
              <h3 className="text-lg font-black text-white leading-tight mb-2">{role.label}</h3>

              {/* Description */}
              <p className="text-xs text-slate-400 leading-relaxed flex-1">{role.desc}</p>

              {/* CTA */}
              <div
                className={`mt-5 flex items-center gap-2 text-xs font-bold bg-gradient-to-r ${role.gradient} bg-clip-text text-transparent`}
              >
                <span>Register as {role.label}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 text-blue-400" />
              </div>

              {/* Bottom gradient border on hover */}
              <div
                className={`absolute inset-x-0 bottom-0 h-0.5 rounded-b-3xl bg-gradient-to-r ${role.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
              />
            </motion.button>
          ))}
        </div>

        {/* Already have account */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-slate-500">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
            >
              Sign In →
            </button>
          </p>
        </motion.div>
      </div>
    </div>
  );
}