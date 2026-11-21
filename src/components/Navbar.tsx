'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Calendar } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const getPageInfo = () => {
    if (pathname === '/') return { title: 'Dashboard', desc: 'Real-time overview of your freelance business.' };
    if (pathname.startsWith('/clients')) return { title: 'Client Directory', desc: 'Manage your client relationships and contact records.' };
    if (pathname.startsWith('/projects')) return { title: 'Projects', desc: 'Track project milestones, budgets, and deadlines.' };
    if (pathname.startsWith('/tasks')) return { title: 'Tasks & Milestones', desc: 'Organize deliverables and manage your daily todo list.' };
    if (pathname.startsWith('/deliverables')) return { title: 'Deliverables', desc: 'Manage submissions, approvals, and shared links.' };
    if (pathname.startsWith('/payments')) return { title: 'Payment Tracking', desc: 'Monitor revenue, invoices, and outstanding amounts.' };
    return { title: 'Overview', desc: 'Freelance Project & Client Management' };
  };

  const { title, desc } = getPageInfo();

  return (
    <header className="hidden lg:flex items-center justify-between px-8 py-5 bg-white border-b border-slate-200/80 sticky top-0 z-30">
      <div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
      </div>
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 text-xs font-medium text-slate-600 bg-slate-50 px-3.5 py-1.5 rounded-full border border-slate-200/60">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      </div>
    </header>
  );
}
