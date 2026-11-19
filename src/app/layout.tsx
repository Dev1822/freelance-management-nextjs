import './globals.css';
import React from 'react';
import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';
import { ToastProvider } from '@/components/Toast';

export const metadata = {
  title: 'SoloDesk - Freelance Project & Client Management',
  description: 'Manage clients, projects, tasks, deliverables, and payments seamlessly.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900">
        <ToastProvider>
          <div className="flex min-h-screen">
            {/* Sidebar navigation */}
            <Sidebar />

            {/* Main Application Area */}
            <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
              <Navbar />
              <main className="flex-1 p-4 sm:p-6 lg:p-8 pt-16 lg:pt-6 max-w-7xl w-full mx-auto">
                {children}
              </main>
            </div>
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
