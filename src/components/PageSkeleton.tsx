import React from 'react';

export const PageSkeleton: React.FC = () => {
  return (
    <div className="p-6 space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-64 rounded-lg bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-96 rounded-md bg-slate-200/70 dark:bg-slate-800/70" />
        </div>
        <div className="h-9 w-36 rounded-lg bg-slate-200 dark:bg-slate-800" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 rounded-2xl bg-slate-200/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-72 rounded-2xl bg-slate-200/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800" />
        <div className="h-72 rounded-2xl bg-slate-200/80 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800" />
      </div>
    </div>
  );
};
