import React from 'react';

export const SkeletonCard: React.FC = () => (
  <div className="surface-card animate-pulse rounded-2xl p-4">
    <div className="flex items-center justify-between gap-3">
      <div className="h-5 w-40 rounded-lg bg-slate-500/20" />
      <div className="h-5 w-14 rounded-full bg-slate-500/20" />
    </div>
    <div className="mt-3 flex gap-2">
      <div className="h-5 w-16 rounded-full bg-slate-500/15" />
      <div className="h-5 w-20 rounded-full bg-slate-500/15" />
      <div className="h-5 w-14 rounded-full bg-slate-500/15" />
    </div>
    <div className="mt-4 grid grid-cols-2 gap-2">
      <div className="h-9 rounded-xl bg-slate-500/15" />
      <div className="h-9 rounded-xl bg-slate-500/20" />
    </div>
  </div>
);
