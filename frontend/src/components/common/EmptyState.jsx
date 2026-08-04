import React from 'react';
import { Bot } from 'lucide-react';

export default function EmptyState({
  title = 'No Data Found',
  description = 'Try adjusting your filters or creating a new record.',
  icon: Icon = Bot,
  actionButton
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white/50 dark:bg-slate-900/50 backdrop-blur-xl border border-dashed border-slate-300 dark:border-slate-800 rounded-3xl my-6">
      <div className="w-16 h-16 rounded-3xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 border border-blue-500/20 shadow-inner">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm leading-relaxed">
        {description}
      </p>
      {actionButton && <div className="mt-5">{actionButton}</div>}
    </div>
  );
}
