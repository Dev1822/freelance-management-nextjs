'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileCheck,
  Plus,
  ExternalLink,
  Edit2,
  Trash2,
  FolderKanban,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface DeliverableItem {
  _id: string;
  title: string;
  description?: string;
  projectId?: {
    _id: string;
    title: string;
  };
  submissionDate: string;
  fileUrl: string;
  status: string;
}

interface ProjectOption {
  _id: string;
  title: string;
}

export default function DeliverablesPage() {
  const toast = useToast();
  const [deliverables, setDeliverables] = useState<DeliverableItem[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProject, setSelectedProject] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDeliverable, setEditingDeliverable] = useState<DeliverableItem | null>(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    projectId: '',
    submissionDate: new Date().toISOString().split('T')[0],
    fileUrl: '',
    status: 'Pending',
  });
  const [deleteTarget, setDeleteTarget] = useState<DeliverableItem | null>(null);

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

  const fetchDeliverables = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedProject !== 'All') params.set('projectId', selectedProject);
      if (selectedStatus !== 'All') params.set('status', selectedStatus);

      const res = await fetch(`/api/deliverables?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setDeliverables(data.data);
      } else {
        toast.error(data.message || 'Failed to fetch deliverables');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load deliverables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchDeliverables();
  }, [selectedProject, selectedStatus]);

  const handleOpenAdd = () => {
    setEditingDeliverable(null);
    setForm({
      title: '',
      description: '',
      projectId: projects[0]?._id || '',
      submissionDate: new Date().toISOString().split('T')[0],
      fileUrl: '',
      status: 'Pending',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (deliv: DeliverableItem) => {
    setEditingDeliverable(deliv);
    setForm({
      title: deliv.title,
      description: deliv.description || '',
      projectId: deliv.projectId?._id || '',
      submissionDate: deliv.submissionDate ? new Date(deliv.submissionDate).toISOString().split('T')[0] : '',
      fileUrl: deliv.fileUrl || '',
      status: deliv.status || 'Pending',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.projectId || !form.fileUrl) {
      toast.error('Title, project, and file URL are required');
      return;
    }

    try {
      const method = editingDeliverable ? 'PUT' : 'POST';
      const endpoint = editingDeliverable ? `/api/deliverables/${editingDeliverable._id}` : '/api/deliverables';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editingDeliverable ? 'Deliverable updated' : 'Deliverable created');
        setIsModalOpen(false);
        fetchDeliverables();
      } else {
        toast.error(data.message || 'Error saving deliverable');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save deliverable');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/deliverables/${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Deliverable deleted');
        setDeleteTarget(null);
        fetchDeliverables();
      } else {
        toast.error(data.message || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete deliverable');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Deliverables</h2>
          <p className="text-sm text-slate-500 mt-1">
            Store asset links, external deliverables (Figma, GitHub, Drive), and client sign-offs.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Add Deliverable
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
            <option value="Pending">Pending</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Revision Required">Revision Required</option>
          </select>
        </div>
      </div>

      {/* Deliverables Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-44 bg-white rounded-2xl border border-slate-200"></div>
          ))}
        </div>
      ) : deliverables.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <FileCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No deliverables found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            Attach work items, mockups, code links, or design handoffs to keep client submissions organized.
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Add First Deliverable
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {deliverables.map((deliv) => (
            <div
              key={deliv._id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <StatusBadge status={deliv.status} />
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleOpenEdit(deliv)}
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(deliv)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h4 className="font-bold text-slate-900 text-base leading-snug">{deliv.title}</h4>

                <Link
                  href={`/projects/${deliv.projectId?._id}`}
                  className="text-xs text-slate-500 font-medium flex items-center mt-1 hover:text-emerald-600 transition"
                >
                  <FolderKanban className="w-3 h-3 mr-1 text-slate-400" />
                  {deliv.projectId?.title || 'Unknown Project'}
                </Link>

                {deliv.description && (
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {deliv.description}
                  </p>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">
                  {new Date(deliv.submissionDate).toLocaleDateString()}
                </span>
                <a
                  href={deliv.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 transition"
                >
                  Open Link <ExternalLink className="w-3.5 h-3.5 ml-1" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDeliverable ? 'Edit Deliverable' : 'Add New Deliverable'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Deliverable Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Completed Landing Page Code"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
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
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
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
              File URL or External Link *
            </label>
            <input
              type="url"
              required
              placeholder="https://github.com/myrepo or https://drive.google.com/..."
              value={form.fileUrl}
              onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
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
                value={form.submissionDate}
                onChange={(e) => setForm({ ...form, submissionDate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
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
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Notes on revisions, versions..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
            />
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
              {editingDeliverable ? 'Update Deliverable' : 'Create Deliverable'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Deliverable Deletion"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete deliverable <strong className="text-slate-900">{deleteTarget?.title}</strong>?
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
              Delete Deliverable
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
