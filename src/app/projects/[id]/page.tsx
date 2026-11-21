'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  User,
  Plus,
  CheckCircle2,
  ExternalLink,
  Edit2,
  Trash2,
  FileText,
  CreditCard,
  ListTodo,
  CheckSquare,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface ProjectTask {
  _id: string;
  title: string;
  description?: string;
  deadline: string;
  priority: string;
  status: string;
}

interface ProjectDeliverable {
  _id: string;
  title: string;
  description?: string;
  submissionDate: string;
  fileUrl: string;
  status: string;
}

interface ProjectPayment {
  _id: string;
  amount: number;
  paymentDate: string;
  paymentType: string;
  paymentMethod: string;
  notes?: string;
}

interface ProjectDetailsData {
  project: {
    _id: string;
    title: string;
    description?: string;
    budget: number;
    startDate?: string;
    deadline: string;
    status: string;
    priority: string;
    progress: number;
    clientId?: {
      _id: string;
      name: string;
      email?: string;
      phone?: string;
      company?: string;
      address?: string;
    };
  };
  tasks: ProjectTask[];
  deliverables: ProjectDeliverable[];
  payments: ProjectPayment[];
  finances: {
    totalBudget: number;
    totalPaid: number;
    outstandingAmount: number;
  };
  taskStats: {
    totalTasks: number;
    completedTasks: number;
    calculatedProgress: number;
  };
}

interface PageProps {
  params: {
    id: string;
  };
}

export default function ProjectDetailPage({ params }: PageProps) {
  const { id } = params;
  const router = useRouter();
  const toast = useToast();

  const [projectData, setProjectData] = useState<ProjectDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tasks' | 'deliverables' | 'payments'>('tasks');

  // Edit Project state
  const [isEditProjectOpen, setIsEditProjectOpen] = useState(false);
  const [projectForm, setProjectForm] = useState<any>({});

  // Task Modal state
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<ProjectTask | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'Medium',
    status: 'To Do',
  });

  // Deliverable Modal state
  const [isDeliverableModalOpen, setIsDeliverableModalOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState<ProjectDeliverable | null>(null);
  const [deliverableForm, setDeliverableForm] = useState({
    title: '',
    description: '',
    submissionDate: new Date().toISOString().split('T')[0],
    fileUrl: '',
    status: 'Pending',
  });

  // Payment Modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<ProjectPayment | null>(null);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentType: 'Milestone',
    paymentMethod: 'Bank Transfer',
    notes: '',
  });

  // Deletion modal
  const [deleteTarget, setDeleteTarget] = useState<{
    type: 'task' | 'deliverable' | 'payment';
    id: string;
    name: string;
  } | null>(null);

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/projects/${id}`);
      const result = await res.json();
      if (result.success) {
        setProjectData(result.data);
        const p = result.data.project;
        setProjectForm({
          title: p.title,
          description: p.description || '',
          budget: p.budget,
          startDate: p.startDate ? new Date(p.startDate).toISOString().split('T')[0] : '',
          deadline: p.deadline ? new Date(p.deadline).toISOString().split('T')[0] : '',
          status: p.status,
          priority: p.priority,
        });
      } else {
        toast.error(result.message || 'Project not found');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load project details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
  }, [id]);

  // Update Project Info
  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectForm),
      });
      const result = await res.json();
      if (result.success) {
        toast.success('Project details updated');
        setIsEditProjectOpen(false);
        fetchProjectDetails();
      } else {
        toast.error(result.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error updating project');
    }
  };

  // --- Task Handlers ---
  const handleOpenTaskModal = (task: ProjectTask | null = null) => {
    if (task) {
      setEditingTask(task);
      setTaskForm({
        title: task.title,
        description: task.description || '',
        deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
        priority: task.priority || 'Medium',
        status: task.status || 'To Do',
      });
    } else {
      setEditingTask(null);
      setTaskForm({
        title: '',
        description: '',
        deadline: new Date().toISOString().split('T')[0],
        priority: 'Medium',
        status: 'To Do',
      });
    }
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.deadline) {
      toast.error('Title and deadline are required');
      return;
    }
    try {
      const method = editingTask ? 'PUT' : 'POST';
      const endpoint = editingTask ? `/api/tasks/${editingTask._id}` : '/api/tasks';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...taskForm, projectId: id }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(editingTask ? 'Task updated' : 'Task added');
        setIsTaskModalOpen(false);
        fetchProjectDetails();
      } else {
        toast.error(result.message || 'Failed to save task');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error saving task');
    }
  };

  const handleToggleTaskStatus = async (task: ProjectTask) => {
    const nextStatus = task.status === 'Completed' ? 'To Do' : 'Completed';
    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(`Task marked as ${nextStatus}`);
        fetchProjectDetails();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --- Deliverable Handlers ---
  const handleOpenDeliverableModal = (deliv: ProjectDeliverable | null = null) => {
    if (deliv) {
      setEditingDeliverable(deliv);
      setDeliverableForm({
        title: deliv.title,
        description: deliv.description || '',
        submissionDate: deliv.submissionDate ? new Date(deliv.submissionDate).toISOString().split('T')[0] : '',
        fileUrl: deliv.fileUrl || '',
        status: deliv.status || 'Pending',
      });
    } else {
      setEditingDeliverable(null);
      setDeliverableForm({
        title: '',
        description: '',
        submissionDate: new Date().toISOString().split('T')[0],
        fileUrl: '',
        status: 'Pending',
      });
    }
    setIsDeliverableModalOpen(true);
  };

  const handleSaveDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliverableForm.title || !deliverableForm.fileUrl) {
      toast.error('Title and file URL/link are required');
      return;
    }
    try {
      const method = editingDeliverable ? 'PUT' : 'POST';
      const endpoint = editingDeliverable ? `/api/deliverables/${editingDeliverable._id}` : '/api/deliverables';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...deliverableForm, projectId: id }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(editingDeliverable ? 'Deliverable updated' : 'Deliverable added');
        setIsDeliverableModalOpen(false);
        fetchProjectDetails();
      } else {
        toast.error(result.message || 'Failed to save deliverable');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error saving deliverable');
    }
  };

  // --- Payment Handlers ---
  const handleOpenPaymentModal = (pmt: ProjectPayment | null = null) => {
    if (pmt) {
      setEditingPayment(pmt);
      setPaymentForm({
        amount: String(pmt.amount),
        paymentDate: pmt.paymentDate ? new Date(pmt.paymentDate).toISOString().split('T')[0] : '',
        paymentType: pmt.paymentType || 'Milestone',
        paymentMethod: pmt.paymentMethod || 'Bank Transfer',
        notes: pmt.notes || '',
      });
    } else {
      setEditingPayment(null);
      setPaymentForm({
        amount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentType: 'Milestone',
        paymentMethod: 'Bank Transfer',
        notes: '',
      });
    }
    setIsPaymentModalOpen(true);
  };

  const handleSavePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paymentForm.amount === '' || Number(paymentForm.amount) < 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    try {
      const method = editingPayment ? 'PUT' : 'POST';
      const endpoint = editingPayment ? `/api/payments/${editingPayment._id}` : '/api/payments';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...paymentForm, projectId: id }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success(editingPayment ? 'Payment updated' : 'Payment recorded');
        setIsPaymentModalOpen(false);
        fetchProjectDetails();
      } else {
        toast.error(result.message || 'Failed to record payment');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error recording payment');
    }
  };

  // --- Deletion Execution ---
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      let endpoint = '';
      if (deleteTarget.type === 'task') endpoint = `/api/tasks/${deleteTarget.id}`;
      if (deleteTarget.type === 'deliverable') endpoint = `/api/deliverables/${deleteTarget.id}`;
      if (deleteTarget.type === 'payment') endpoint = `/api/payments/${deleteTarget.id}`;

      const res = await fetch(endpoint, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        toast.success(`${deleteTarget.type} deleted successfully`);
        setDeleteTarget(null);
        fetchProjectDetails();
      } else {
        toast.error(result.message || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error during deletion');
    }
  };

  const formatCurrency = (val?: number) => `$${Number(val || 0).toLocaleString()}`;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-6 w-32 bg-slate-200 rounded"></div>
        <div className="h-44 bg-white rounded-2xl border border-slate-200"></div>
        <div className="h-64 bg-white rounded-2xl border border-slate-200"></div>
      </div>
    );
  }

  if (!projectData) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800">Project Not Found</h3>
        <Link
          href="/projects"
          className="inline-flex items-center px-4 py-2 mt-4 rounded-xl bg-slate-900 text-white text-xs font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
        </Link>
      </div>
    );
  }

  const { project, tasks, deliverables, payments, finances, taskStats } = projectData;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Projects
        </Link>
      </div>

      {/* Main Project Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <StatusBadge status={project.status} />
              <StatusBadge status={project.priority} type="priority" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">{project.title}</h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mt-2">
              <Link
                href={`/clients/${project.clientId?._id}`}
                className="flex items-center font-medium text-slate-700 hover:text-emerald-600 transition"
              >
                <User className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Client: {project.clientId?.name || 'Unassigned'}
              </Link>
              <div className="flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                Deadline: {new Date(project.deadline).toLocaleDateString()}
              </div>
            </div>
            {project.description && (
              <p className="text-xs text-slate-600 mt-3 max-w-3xl leading-relaxed">
                {project.description}
              </p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsEditProjectOpen(true)}
              className="inline-flex items-center px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
            >
              <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit Project
            </button>
          </div>
        </div>

        {/* Progress bar calculated based on completed tasks */}
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
            <span>Overall Progress ({taskStats.completedTasks} of {taskStats.totalTasks} tasks completed)</span>
            <span>{taskStats.calculatedProgress}%</span>
          </div>
          <ProgressBar value={taskStats.calculatedProgress} size="lg" showLabel={false} />
        </div>

        {/* Financial Overview Formula Cards */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-100">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Project Budget
            </span>
            <span className="text-xl font-bold text-slate-900 mt-1 block">
              {formatCurrency(finances.totalBudget)}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-100">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
              Total Payments Received
            </span>
            <span className="text-xl font-bold text-emerald-600 mt-1 block">
              {formatCurrency(finances.totalPaid)}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-100">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-rose-800">
              Outstanding Amount
            </span>
            <span className="text-xl font-bold text-rose-600 mt-1 block">
              {formatCurrency(finances.outstandingAmount)}
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5 block">
              Budget - Total Payments
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs for Project Components */}
      <div className="flex items-center space-x-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'tasks'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ListTodo className="w-4 h-4 mr-2" /> Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setActiveTab('deliverables')}
          className={`flex items-center px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'deliverables'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4 mr-2" /> Deliverables ({deliverables.length})
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`flex items-center px-4 py-3 text-sm font-semibold border-b-2 transition ${
            activeTab === 'payments'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CreditCard className="w-4 h-4 mr-2" /> Payments ({payments.length})
        </button>
      </div>

      {/* --- TAB 1: TASKS --- */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Project Tasks</h3>
            <button
              onClick={() => handleOpenTaskModal()}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Add Task
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
              <CheckSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No tasks created yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Add tasks to break down milestones and auto-calculate project progress.
              </p>
              <button
                onClick={() => handleOpenTaskModal()}
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Task
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
              {tasks.map((t) => {
                const isOverdue =
                  t.status !== 'Completed' && new Date(t.deadline).getTime() < new Date().setHours(0, 0, 0, 0);

                return (
                  <div
                    key={t._id}
                    className="p-4 flex items-center justify-between hover:bg-slate-50/70 transition"
                  >
                    <div className="flex items-center space-x-3 min-w-0 pr-4">
                      <button
                        onClick={() => handleToggleTaskStatus(t)}
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          t.status === 'Completed'
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 text-transparent hover:border-slate-400'
                        }`}
                        title="Toggle completed"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <div className="min-w-0">
                        <span
                          className={`text-sm font-medium block truncate ${
                            t.status === 'Completed'
                              ? 'line-through text-slate-400'
                              : 'text-slate-800'
                          }`}
                        >
                          {t.title}
                        </span>
                        {t.description && (
                          <span className="text-xs text-slate-500 block truncate mt-0.5">
                            {t.description}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 shrink-0">
                      <StatusBadge status={t.priority} type="priority" />
                      <StatusBadge status={t.status} />
                      <div
                        className={`text-xs font-medium ${
                          isOverdue ? 'text-rose-600 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {isOverdue && '⚠️ '}Due {new Date(t.deadline).toLocaleDateString()}
                      </div>
                      <div className="flex items-center space-x-1 pl-2">
                        <button
                          onClick={() => handleOpenTaskModal(t)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded"
                          title="Edit task"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteTarget({ type: 'task', id: t._id, name: t.title })
                          }
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* --- TAB 2: DELIVERABLES --- */}
      {activeTab === 'deliverables' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Project Deliverables</h3>
            <button
              onClick={() => handleOpenDeliverableModal()}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Add Deliverable
            </button>
          </div>

          {deliverables.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
              <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No deliverables recorded</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Attach external design links (Figma, GitHub, Google Drive) and manage approvals.
              </p>
              <button
                onClick={() => handleOpenDeliverableModal()}
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Deliverable
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {deliverables.map((deliv) => (
                <div
                  key={deliv._id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <StatusBadge status={deliv.status} />
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => handleOpenDeliverableModal(deliv)}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded"
                          title="Edit deliverable"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteTarget({
                              type: 'deliverable',
                              id: deliv._id,
                              name: deliv.title,
                            })
                          }
                          className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete deliverable"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">{deliv.title}</h4>
                    {deliv.description && (
                      <p className="text-xs text-slate-500 mt-1">{deliv.description}</p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">
                      Date: {new Date(deliv.submissionDate).toLocaleDateString()}
                    </span>
                    <a
                      href={deliv.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 transition"
                    >
                      Open Link <ExternalLink className="w-3.5 h-3.5 ml-1" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* --- TAB 3: PAYMENTS --- */}
      {activeTab === 'payments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Payment History</h3>
            <button
              onClick={() => handleOpenPaymentModal()}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1 text-emerald-400" /> Record Payment
            </button>
          </div>

          {payments.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
              <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700">No payments recorded</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Log advances, milestone disbursements, and final invoices.
              </p>
              <button
                onClick={() => handleOpenPaymentModal()}
                className="inline-flex items-center px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Record First Payment
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                  <tr>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">Notes</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {payments.map((pmt) => (
                    <tr key={pmt._id} className="hover:bg-slate-50/70 transition">
                      <td className="px-5 py-3 font-bold text-emerald-600 text-sm">
                        {formatCurrency(pmt.amount)}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {new Date(pmt.paymentDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={pmt.paymentType} />
                      </td>
                      <td className="px-4 py-3 text-slate-600">{pmt.paymentMethod}</td>
                      <td className="px-4 py-3 text-slate-500 italic max-w-xs truncate">
                        {pmt.notes || '—'}
                      </td>
                      <td className="px-5 py-3 text-right space-x-1">
                        <button
                          onClick={() => handleOpenPaymentModal(pmt)}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded"
                          title="Edit payment"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteTarget({
                              type: 'payment',
                              id: pmt._id,
                              name: `${formatCurrency(pmt.amount)} payment`,
                            })
                          }
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded"
                          title="Delete payment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Edit Project Details Modal */}
      <Modal
        isOpen={isEditProjectOpen}
        onClose={() => setIsEditProjectOpen(false)}
        title="Edit Project Details"
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={projectForm.title || ''}
              onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={projectForm.description || ''}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Budget (USD) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                value={projectForm.budget || ''}
                onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Deadline *
              </label>
              <input
                type="date"
                required
                value={projectForm.deadline || ''}
                onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={projectForm.status || 'Planning'}
                onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Priority
              </label>
              <select
                value={projectForm.priority || 'Medium'}
                onChange={(e) => setProjectForm({ ...projectForm, priority: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsEditProjectOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm text-white bg-slate-900 hover:bg-slate-800 rounded-xl font-medium"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Task Modal (Add/Edit) */}
      <Modal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Add New Task'}
      >
        <form onSubmit={handleSaveTask} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Design wireframes for homepage"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Task details and acceptance criteria..."
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Deadline *
              </label>
              <input
                type="date"
                required
                value={taskForm.deadline}
                onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Priority
              </label>
              <select
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsTaskModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm text-white bg-slate-900 hover:bg-slate-800 rounded-xl font-medium"
            >
              {editingTask ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Deliverable Modal (Add/Edit) */}
      <Modal
        isOpen={isDeliverableModalOpen}
        onClose={() => setIsDeliverableModalOpen(false)}
        title={editingDeliverable ? 'Edit Deliverable' : 'Add Deliverable'}
      >
        <form onSubmit={handleSaveDeliverable} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. High-fidelity Figma Prototype"
              value={deliverableForm.title}
              onChange={(e) =>
                setDeliverableForm({ ...deliverableForm, title: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              File URL or External Link *
            </label>
            <input
              type="url"
              required
              placeholder="https://figma.com/file/... or https://github.com/..."
              value={deliverableForm.fileUrl}
              onChange={(e) =>
                setDeliverableForm({ ...deliverableForm, fileUrl: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Submission Date
              </label>
              <input
                type="date"
                value={deliverableForm.submissionDate}
                onChange={(e) =>
                  setDeliverableForm({ ...deliverableForm, submissionDate: e.target.value })
                }
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={deliverableForm.status}
                onChange={(e) =>
                  setDeliverableForm({ ...deliverableForm, status: e.target.value })
                }
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Pending">Pending</option>
                <option value="Submitted">Submitted</option>
                <option value="Approved">Approved</option>
                <option value="Revision Required">Revision Required</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Notes on version, revision requirements..."
              value={deliverableForm.description}
              onChange={(e) =>
                setDeliverableForm({ ...deliverableForm, description: e.target.value })
              }
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsDeliverableModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm text-white bg-slate-900 hover:bg-slate-800 rounded-xl font-medium"
            >
              {editingDeliverable ? 'Update Deliverable' : 'Add Deliverable'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Payment Modal (Add/Edit) */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        title={editingPayment ? 'Edit Payment Record' : 'Record New Payment'}
      >
        <form onSubmit={handleSavePayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Amount (USD) *
              </label>
              <input
                type="number"
                min="0"
                step="any"
                required
                placeholder="1000"
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={paymentForm.paymentDate}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, paymentDate: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Payment Type
              </label>
              <select
                value={paymentForm.paymentType}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, paymentType: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Advance">Advance</option>
                <option value="Milestone">Milestone</option>
                <option value="Final">Final</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Payment Method
              </label>
              <select
                value={paymentForm.paymentMethod}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })
                }
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200"
              >
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Credit Card">Credit Card</option>
                <option value="PayPal">PayPal</option>
                <option value="Stripe">Stripe</option>
                <option value="Cash">Cash</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              placeholder="Invoice reference #, milestone notes..."
              value={paymentForm.notes}
              onChange={(e) => setPaymentForm({ ...paymentForm, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsPaymentModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm text-white bg-slate-900 hover:bg-slate-800 rounded-xl font-medium"
            >
              {editingPayment ? 'Update Payment' : 'Record Payment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* General Deletion Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Confirm ${deleteTarget?.type} deletion`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete <strong className="text-slate-900">{deleteTarget?.name}</strong>?
            This action cannot be undone.
          </p>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              className="px-5 py-2 text-sm text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-medium"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
