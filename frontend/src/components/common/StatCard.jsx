import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, change, isPositive, icon: Icon, color = 'blue', subtitle }) {
  const colorMap = {
    blue: 'from-blue-600/10 to-blue-500/5 text-blue-600 dark:text-blue-400 border-blue-500/20',
    cyan: 'from-cyan-600/10 to-cyan-500/5 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    emerald: 'from-emerald-600/10 to-emerald-500/5 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    amber: 'from-amber-600/10 to-amber-500/5 text-amber-600 dark:text-amber-400 border-amber-500/20',
    red: 'from-red-600/10 to-red-500/5 text-red-600 dark:text-red-400 border-red-500/20',
    purple: 'from-purple-600/10 to-purple-500/5 text-purple-600 dark:text-purple-400 border-purple-500/20'
  };

  const iconBgMap = {
    blue: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    cyan: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
    emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    amber: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    red: 'bg-red-500/15 text-red-600 dark:text-red-400',
    purple: 'bg-purple-500/15 text-purple-600 dark:text-purple-400'
  };

  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`p-5 rounded-2xl bg-white dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/30 dark:shadow-none flex flex-col justify-between relative overflow-hidden group`}
    >
      {/* Decorative ambient gradient */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${colorMap[color]} rounded-full blur-2xl pointer-events-none opacity-40 group-hover:opacity-70 transition-opacity`} />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1 tracking-tight">
            {value}
          </h3>
        </div>
        {Icon && (
          <div className={`p-3 rounded-2xl ${iconBgMap[color]} shadow-inner`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs relative z-10 pt-3 border-t border-slate-100 dark:border-slate-800">
        {change && (
          <div
            className={`flex items-center space-x-1 font-bold ${
              isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {isPositive ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            <span>{change}</span>
          </div>
        )}
        {subtitle && <span className="text-slate-400 font-medium truncate">{subtitle}</span>}
      </div>
    </motion.div>
  );
}
