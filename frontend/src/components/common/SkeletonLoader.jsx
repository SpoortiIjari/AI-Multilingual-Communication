import React from 'react';

export default function SkeletonLoader({ type = 'card', count = 3 }) {
  if (type === 'table') {
    return (
      <div className="w-full space-y-3 animate-pulse">
        <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        {[...Array(count)].map((_, i) => (
          <div key={i} className="h-14 bg-slate-100 dark:bg-slate-850 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="p-6 bg-slate-100 dark:bg-slate-800/60 rounded-2xl h-36 animate-pulse border border-slate-200/50 dark:border-slate-800"
        />
      ))}
    </div>
  );
}
