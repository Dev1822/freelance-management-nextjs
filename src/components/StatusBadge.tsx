'use client';

import React from 'react';

interface StatusBadgeProps {
  status?: string;
  type?: 'status' | 'priority';
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  if (!status) return null;

  // Color mapping based on status and priority names
  const colors: Record<string, string> = {
    // Project & Task Statuses
    'Planning': 'bg-sky-50 text-sky-700 border-sky-200',
    'In Progress': 'bg-amber-50 text-amber-700 border-amber-200',
    'On Hold': 'bg-purple-50 text-purple-700 border-purple-200',
    'Completed': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Cancelled': 'bg-rose-50 text-rose-700 border-rose-200',
    'To Do': 'bg-slate-100 text-slate-700 border-slate-200',

    // Deliverable Statuses
    'Pending': 'bg-slate-100 text-slate-700 border-slate-200',
    'Submitted': 'bg-blue-50 text-blue-700 border-blue-200',
    'Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Revision Required': 'bg-amber-50 text-amber-800 border-amber-200',

    // Priorities
    'Low': 'bg-teal-50 text-teal-700 border-teal-200',
    'Medium': 'bg-amber-50 text-amber-700 border-amber-200',
    'High': 'bg-rose-50 text-rose-700 border-rose-200',

    // Payment Types
    'Advance': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    'Milestone': 'bg-blue-50 text-blue-700 border-blue-200',
    'Final': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };

  const style = colors[status] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}
    >
      <span className="w-1.5 h-1.5 mr-1.5 rounded-full bg-current opacity-70" />
      {status}
    </span>
  );
}
