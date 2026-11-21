'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckSquare,
  Plus,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Edit2,
  Trash2,
  FolderKanban,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface TaskItem {
  _id: string;
  title: string;
  description?: string;
  projectId?: {
    _id: string;
    title: string;
  };
  deadline: string;
  priority: string;
  status: string;
}

interface ProjectOption {
  _id: string;
  title: string;
}

export default function TasksPage() {
  const toast = useToast();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedPriority, setSelectedPriority] = useState('All');
  const [tabFilter, setTabFilter] = useState<'all' | 'upcoming' | 'overdue' | 'completed'>('all');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    projectId: '',
    deadline: new Date().toISOString().split('T')[0],
    priority: 'Medium',
    status: 'To Do',
  });
  const [deleteTarget, setDeleteTarget] = useState<TaskItem | null>(null);

  const fetchProjects = async () => {
    try {
      const res = await fetch('/api/projects');
      const data = await res.json();
      if (data.success) {
        setProjects(data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedProject !== 'All') params.set('projectId', selectedProject);
      if (selectedStatus !== 'All') params.set('status', selectedStatus);
      if (selectedPriority !== 'All') params.set('priority', selectedPriority);

      const res = await fetch(`/api/tasks?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setTasks(data.data);
      } else {
        toast.error(data.message || 'Failed to fetch tasks');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [selectedProject, selectedStatus, selectedPriority]);

  const handleOpenAdd = () => {
    setEditingTask(null);
    setTaskForm({
      title: '',
      description: '',
      projectId: projects[0]?._id || '',
      deadline: new Date().toISOString().split('T')[0],
      priority: 'Medium',
      status: 'To Do',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: TaskItem) => {
    setEditingTask(task);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      projectId: task.projectId?._id || '',
      deadline: task.deadline ? new Date(task.deadline).toISOString().split('T')[0] : '',
      priority: task.priority || 'Medium',
      status: task.status || 'To Do',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskForm.title || !taskForm.projectId || !taskForm.deadline) {
      toast.error('Please fill in title, project, and deadline');
      return;
    }

    try {
      const method = editingTask ? 'PUT' : 'POST';
      const endpoint = editingTask ? `/api/tasks/${editingTask._id}` : '/api/tasks';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskForm),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editingTask ? 'Task updated' : 'Task added');
        setIsModalOpen(false);
        fetchTasks();
      } else {
        toast.error(data.message || 'Error saving task');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error saving task');
    }
  };

  const handleToggleStatus = async (task: TaskItem) => {
    const nextStatus = task.status === 'Completed' ? 'To Do' : 'Completed';
    try {
      const res = await fetch(`/api/tasks/${task._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`Task moved to ${nextStatus}`);
        fetchTasks();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/tasks/${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Task deleted');
        setDeleteTarget(null);
        fetchTasks();
      } else {
        toast.error(data.message || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error deleting task');
    }
  };

  // Filter tasks by tabs: all, upcoming, overdue, completed
  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const filteredTasks = tasks.filter((task) => {
    const taskDate = new Date(task.deadline);
    if (tabFilter === 'completed') return task.status === 'Completed';
    if (tabFilter === 'overdue') return task.status !== 'Completed' && taskDate.getTime() < now.getTime();
    if (tabFilter === 'upcoming') return task.status !== 'Completed' && taskDate.getTime() >= now.getTime();
    return true;
  });

  const overdueCount = tasks.filter((t) => t.status !== 'Completed' && new Date(t.deadline).getTime() < now.getTime()).length;
  const upcomingCount = tasks.filter((t) => t.status !== 'Completed' && new Date(t.deadline).getTime() >= now.getTime()).length;
  const completedCount = tasks.filter((t) => t.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Tasks & Milestones</h2>
          <p className="text-sm text-slate-500 mt-1">
            Organize project deliverables, track overdue items, and maintain task momentum.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Add Task
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200">
        <button
          onClick={() => setTabFilter('all')}
          className={`flex items-center px-4 py-3 text-xs font-semibold border-b-2 transition ${
            tabFilter === 'all'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          All Tasks ({tasks.length})
        </button>
        <button
          onClick={() => setTabFilter('upcoming')}
          className={`flex items-center px-4 py-3 text-xs font-semibold border-b-2 transition ${
            tabFilter === 'upcoming'
              ? 'border-slate-900 text-slate-900'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5 mr-1.5 text-blue-500" /> Upcoming ({upcomingCount})
        </button>
        <button
          onClick={() => setTabFilter('overdue')}
          className={`flex items-center px-4 py-3 text-xs font-semibold border-b-2 transition ${
            tabFilter === 'overdue'
              ? 'border-rose-600 text-rose-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 mr-1.5 text-rose-500" /> Overdue ({overdueCount})
        </button>
        <button
          onClick={() => setTabFilter('completed')}
          className={`flex items-center px-4 py-3 text-xs font-semibold border-b-2 transition ${
            tabFilter === 'completed'
              ? 'border-emerald-600 text-emerald-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-500" /> Completed ({completedCount})
        </button>
      </div>

      {/* Filter bar */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-xs flex flex-wrap items-center gap-3">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500">Project:</span>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500">Status:</span>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500">Priority:</span>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="text-xs py-1.5 px-2.5 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>
      </div>

      {/* Tasks List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-xl border border-slate-200"></div>
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <CheckSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No tasks found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            There are no tasks matching your selected filters or tabs.
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Create Task
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 shadow-xs overflow-hidden">
          {filteredTasks.map((t) => {
            const isOverdue =
              t.status !== 'Completed' && new Date(t.deadline).getTime() < now.getTime();

            return (
              <div
                key={t._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-start sm:items-center space-x-3 min-w-0">
                  <button
                    onClick={() => handleToggleStatus(t)}
                    className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-md border shrink-0 flex items-center justify-center transition ${
                      t.status === 'Completed'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 text-transparent hover:border-slate-400'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <span
                      className={`text-sm font-semibold block truncate ${
                        t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {t.title}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-0.5">
                      <Link
                        href={`/projects/${t.projectId?._id}`}
                        className="font-medium text-slate-600 hover:text-emerald-600 transition flex items-center"
                      >
                        <FolderKanban className="w-3 h-3 mr-1 text-slate-400" />
                        {t.projectId?.title || 'Unassigned Project'}
                      </Link>
                      {t.description && (
                        <>
                          <span>•</span>
                          <span className="truncate max-w-xs">{t.description}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 shrink-0 self-end sm:self-auto pl-8 sm:pl-0">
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
                      onClick={() => handleOpenEdit(t)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(t)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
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

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Add New Task'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Task Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Implement payment gateway"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Project *
            </label>
            {projects.length === 0 ? (
              <p className="text-xs text-rose-600">Please create a project first</p>
            ) : (
              <select
                required
                value={taskForm.projectId}
                onChange={(e) => setTaskForm({ ...taskForm, projectId: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.title}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Details or deliverables..."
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
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm text-white bg-slate-900 hover:bg-slate-800 rounded-xl font-medium"
            >
              {editingTask ? 'Update Task' : 'Create Task'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Task Deletion"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete task <strong className="text-slate-900">{deleteTarget?.title}</strong>?
          </p>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              onClick={() => setDeleteTarget(null)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              className="px-5 py-2 text-sm text-white bg-rose-600 hover:bg-rose-700 rounded-xl font-medium"
            >
              Delete Task
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
