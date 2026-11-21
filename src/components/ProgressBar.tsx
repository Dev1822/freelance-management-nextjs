'use client';

import React from 'react';

interface ProgressBarProps {
  value?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function ProgressBar({ value = 0, size = 'md', showLabel = true }: ProgressBarProps) {
  const percent = Math.min(100, Math.max(0, Number(value) || 0));

  let barColor = 'bg-blue-600';
  if (percent >= 100) {
    barColor = 'bg-emerald-500';
  } else if (percent >= 60) {
    barColor = 'bg-indigo-600';
  } else if (percent >= 30) {
    barColor = 'bg-sky-500';
  } else {
    barColor = 'bg-amber-500';
  }

  const heightClass = size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';

  return (
    <div className="w-full">
      <div className="w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <div
          className={`${heightClass} ${barColor} rounded-full transition-all duration-300 ease-out`}
          style={{ width: `${percent}%` }}
        />
      </div>
      {showLabel && (
        <div className="mt-1 flex justify-between items-center text-xs text-slate-500 font-medium">
          <span>Progress</span>
          <span className="font-semibold text-slate-700">{percent}%</span>
        </div>
      )}
    </div>
  );
}
