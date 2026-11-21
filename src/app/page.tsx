'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Briefcase,
  Activity,
  CheckCircle,
  DollarSign,
  AlertCircle,
  Calendar,
  ArrowRight,
  RefreshCw,
  FolderPlus,
} from 'lucide-react';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';
import { ProjectStatusChart, MonthlyEarningsChart, ProjectStatusItem, MonthlyEarningsItem } from '@/components/Charts';

interface DashboardStats {
  totalClients: number;
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalEarnings: number;
  outstandingPayments: number;
}

interface UpcomingProject {
  _id: string;
  title: string;
  deadline: string;
  clientId?: {
    name: string;
  };
}

interface UpcomingTask {
  _id: string;
  title: string;
  deadline: string;
  projectId?: {
    title: string;
  };
}

interface RecentProject {
  _id: string;
  title: string;
  status: string;
  budget: number;
  progress: number;
  clientId?: {
    name: string;
  };
}

interface DashboardData {
  stats: DashboardStats;
  charts: {
    projectsByStatus: ProjectStatusItem[];
    monthlyEarnings: MonthlyEarningsItem[];
  };
  upcomingDeadlines: {
    projects: UpcomingProject[];
    tasks: UpcomingTask[];
  };
  recentProjects: RecentProject[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/dashboard');
      const result = await res.json();
      if (result.success) {
        setData(result.data);
      } else {
        setError(result.message || 'Failed to load dashboard data');
      }
    } catch (err: any) {
      console.error(err);
      setError('Could not connect to database. Please check MONGODB_URI in .env.local');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatCurrency = (amount?: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 rounded"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-xl border border-slate-200 p-5"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 bg-white rounded-xl border border-slate-200"></div>
          <div className="h-72 bg-white rounded-xl border border-slate-200"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 shadow-sm max-w-lg mx-auto mt-12">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center mb-4">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Connection Notice</h3>
        <p className="text-sm text-slate-600 mt-2 mb-6">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
        >
          <RefreshCw className="w-4 h-4 mr-2" /> Retry Connection
        </button>
      </div>
    );
  }

  const { stats, charts, upcomingDeadlines, recentProjects } = data || {
    stats: {
      totalClients: 0,
      totalProjects: 0,
      activeProjects: 0,
      completedProjects: 0,
      totalEarnings: 0,
      outstandingPayments: 0,
    },
    charts: { projectsByStatus: [], monthlyEarnings: [] },
    upcomingDeadlines: { projects: [], tasks: [] },
    recentProjects: [],
  };

  return (
    <div className="space-y-8">
      {/* Header section with quick action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Freelance Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">
            Real-time business performance and upcoming deadlines computed directly from MongoDB.
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchDashboardData}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl border border-slate-200/80 bg-white transition"
            title="Refresh statistics"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <Link
            href="/projects"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition shadow-sm"
          >
            <FolderPlus className="w-4 h-4 mr-2 text-emerald-400" /> New Project
          </Link>
        </div>
      </div>

      {/* 7 Key Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Clients"
          value={stats.totalClients || 0}
          subtitle="Registered client profiles"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Total Projects"
          value={stats.totalProjects || 0}
          subtitle="All recorded contracts"
          icon={Briefcase}
          color="purple"
        />
        <StatCard
          title="Active Projects"
          value={stats.activeProjects || 0}
          subtitle="Currently in progress"
          icon={Activity}
          color="amber"
        />
        <StatCard
          title="Completed Projects"
          value={stats.completedProjects || 0}
          subtitle="Successfully delivered"
          icon={CheckCircle}
          color="emerald"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Earnings"
          value={formatCurrency(stats.totalEarnings)}
          subtitle="Payments received to date"
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Outstanding Payments"
          value={formatCurrency(stats.outstandingPayments)}
          subtitle="Pending uncollected budget"
          icon={AlertCircle}
          color="rose"
        />
        <StatCard
          title="Upcoming Deadlines"
          value={
            (upcomingDeadlines.projects?.length || 0) +
            (upcomingDeadlines.tasks?.length || 0)
          }
          subtitle="Projects & tasks due soon"
          icon={Calendar}
          color="indigo"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Status Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-base">Projects by Status</h3>
              <p className="text-xs text-slate-500">Distribution of your active & closed projects</p>
            </div>
            <Link href="/projects" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
              View all
            </Link>
          </div>
          <ProjectStatusChart data={charts.projectsByStatus} />
        </div>

        {/* Monthly Earnings Chart */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-base">Monthly Earnings</h3>
              <p className="text-xs text-slate-500">Revenue collected per month (USD)</p>
            </div>
            <Link href="/payments" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
              Payment history
            </Link>
          </div>
          <MonthlyEarningsChart data={charts.monthlyEarnings} />
        </div>
      </div>

      {/* Upcoming Deadlines & Recent Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Deadlines */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 text-base">Upcoming Deadlines</h3>
              <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
                Next 30 Days
              </span>
            </div>

            {upcomingDeadlines.projects.length === 0 && upcomingDeadlines.tasks.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No upcoming deadlines approaching. Great job!
              </div>
            ) : (
              <div className="space-y-3">
                {/* Upcoming Projects */}
                {upcomingDeadlines.projects.map((proj) => (
                  <div
                    key={proj._id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 font-medium border border-purple-200">
                          Project
                        </span>
                        <Link
                          href={`/projects/${proj._id}`}
                          className="font-medium text-slate-800 text-sm hover:text-emerald-600 truncate block"
                        >
                          {proj.title}
                        </Link>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Client: {proj.clientId?.name || 'Unassigned'}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-slate-700">
                        {new Date(proj.deadline).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Upcoming Tasks */}
                {upcomingDeadlines.tasks.map((task) => (
                  <div
                    key={task._id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center space-x-2">
                        <span className="text-xs px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-medium border border-blue-200">
                          Task
                        </span>
                        <span className="font-medium text-slate-800 text-sm truncate">{task.title}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Project: {task.projectId?.title || 'Unknown'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-semibold text-slate-700">
                        {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link
              href="/tasks"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center"
            >
              Manage all tasks & deadlines <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>

        {/* Recent Projects Overview */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900 text-base">Recent Projects</h3>
              <Link href="/projects" className="text-xs text-emerald-600 hover:text-emerald-700 font-medium">
                View All
              </Link>
            </div>

            {recentProjects.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">
                No projects created yet. Start by creating your first client and project!
              </div>
            ) : (
              <div className="space-y-4">
                {recentProjects.map((proj) => (
                  <div
                    key={proj._id}
                    className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-slate-50 transition"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <Link
                        href={`/projects/${proj._id}`}
                        className="font-semibold text-slate-800 text-sm hover:text-emerald-600 truncate"
                      >
                        {proj.title}
                      </Link>
                      <StatusBadge status={proj.status} />
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>Client: {proj.clientId?.name || 'N/A'}</span>
                      <span className="font-semibold text-slate-700">{formatCurrency(proj.budget)}</span>
                    </div>
                    <ProgressBar value={proj.progress || 0} size="sm" showLabel={false} />
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <Link
              href="/projects"
              className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center"
            >
              Browse all project timelines <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
