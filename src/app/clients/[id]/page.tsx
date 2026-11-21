'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  FolderPlus,
  Edit2,
  DollarSign,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import ProgressBar from '@/components/ProgressBar';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface ClientDetail {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  address?: string;
  notes?: string;
  createdAt: string;
}

interface ProjectSummary {
  _id: string;
  title: string;
  description?: string;
  budget: number;
  deadline: string;
  status: string;
  priority: string;
  progress: number;
}

interface PageProps {
  params: {
    id: string;
  };
}

export default function ClientDetailPage({ params }: PageProps) {
  const { id } = params;
  const router = useRouter();
  const toast = useToast();

  const [client, setClient] = useState<ClientDetail | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit Client Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    address: '',
    notes: '',
  });

  // New Project for this Client Modal State
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [projectForm, setProjectForm] = useState({
    title: '',
    description: '',
    budget: '',
    startDate: new Date().toISOString().split('T')[0],
    deadline: '',
    status: 'Planning',
    priority: 'Medium',
  });

  const fetchClientDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/clients/${id}`);
      const result = await res.json();
      if (result.success) {
        setClient(result.data.client);
        setProjects(result.data.projects);
        setFormData({
          name: result.data.client.name,
          email: result.data.client.email,
          phone: result.data.client.phone || '',
          company: result.data.client.company || '',
          address: result.data.client.address || '',
          notes: result.data.client.notes || '',
        });
      } else {
        toast.error(result.message || 'Client not found');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load client');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientDetails();
  }, [id]);

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/clients/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (result.success) {
        toast.success('Client updated successfully');
        setIsEditModalOpen(false);
        fetchClientDetails();
      } else {
        toast.error(result.message || 'Update failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error updating client');
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title || !projectForm.budget || !projectForm.deadline) {
      toast.error('Title, budget, and deadline are required');
      return;
    }

    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...projectForm,
          clientId: id,
        }),
      });
      const result = await res.json();
      if (result.success) {
        toast.success('Project created successfully');
        setIsProjectModalOpen(false);
        setProjectForm({
          title: '',
          description: '',
          budget: '',
          startDate: new Date().toISOString().split('T')[0],
          deadline: '',
          status: 'Planning',
          priority: 'Medium',
        });
        fetchClientDetails();
      } else {
        toast.error(result.message || 'Failed to create project');
      }
    } catch (err) {
      console.error(err);
      toast.error('Error creating project');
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

  if (!client) {
    return (
      <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800">Client Not Found</h3>
        <p className="text-sm text-slate-500 mt-2 mb-4">The client record could not be located.</p>
        <Link
          href="/clients"
          className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Clients
        </Link>
      </div>
    );
  }

  const totalClientBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/clients"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Clients
        </Link>
      </div>

      {/* Client Overview Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-slate-900 to-slate-700 text-white font-bold text-xl flex items-center justify-center shadow-sm">
              {client.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center space-x-3">
                <h2 className="text-2xl font-bold text-slate-900">{client.name}</h2>
                {client.company && (
                  <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium border border-slate-200">
                    {client.company}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Client Profile created on {new Date(client.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="inline-flex items-center px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
            >
              <Edit2 className="w-3.5 h-3.5 mr-1.5" /> Edit Profile
            </button>
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="inline-flex items-center px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition shadow-sm"
            >
              <FolderPlus className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> New Project
            </button>
          </div>
        </div>

        {/* Contact info grid */}
        <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-600">
          <div>
            <span className="block text-slate-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              Email Address
            </span>
            <div className="flex items-center font-medium text-slate-800">
              <Mail className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              <span>{client.email}</span>
            </div>
          </div>

          <div>
            <span className="block text-slate-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              Phone Number
            </span>
            <div className="flex items-center font-medium text-slate-800">
              <Phone className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              <span>{client.phone || 'Not provided'}</span>
            </div>
          </div>

          <div>
            <span className="block text-slate-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              Address
            </span>
            <div className="flex items-center font-medium text-slate-800">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
              <span>{client.address || 'Not provided'}</span>
            </div>
          </div>

          <div>
            <span className="block text-slate-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              Total Budget
            </span>
            <div className="flex items-center font-bold text-emerald-600 text-sm">
              <DollarSign className="w-4 h-4 mr-0.5 text-emerald-500" />
              <span>{formatCurrency(totalClientBudget)}</span>
            </div>
          </div>
        </div>

        {client.notes && (
          <div className="mt-4 pt-4 border-t border-slate-100">
            <span className="block text-slate-400 uppercase tracking-wider text-[10px] font-semibold mb-1">
              Notes
            </span>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              {client.notes}
            </p>
          </div>
        )}
      </div>

      {/* Associated Projects Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Associated Projects ({projects.length})
            </h3>
            <p className="text-xs text-slate-500">All contracts and deliverables for {client.name}</p>
          </div>
          <button
            onClick={() => setIsProjectModalOpen(true)}
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center"
          >
            <FolderPlus className="w-3.5 h-3.5 mr-1" /> Add Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-slate-700">No projects yet</h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 mb-4">
              There are currently no projects assigned to this client.
            </p>
            <button
              onClick={() => setIsProjectModalOpen(true)}
              className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition"
            >
              <FolderPlus className="w-3.5 h-3.5 mr-1.5 text-emerald-400" /> Create First Project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {projects.map((proj) => (
              <div
                key={proj._id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <StatusBadge status={proj.status} />
                    <StatusBadge status={proj.priority} type="priority" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base leading-snug hover:text-emerald-600 transition">
                    <Link href={`/projects/${proj._id}`}>{proj.title}</Link>
                  </h4>
                  {proj.description && (
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1">{proj.description}</p>
                  )}
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Budget:</span>
                    <span className="font-bold text-slate-900">{formatCurrency(proj.budget)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Deadline:</span>
                    <span className="font-semibold text-slate-700">
                      {new Date(proj.deadline).toLocaleDateString()}
                    </span>
                  </div>
                  <ProgressBar value={proj.progress || 0} size="sm" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Client Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Edit Client Details"
      >
        <form onSubmit={handleUpdateClient} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Phone
              </label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Company
              </label>
              <input
                type="text"
                value={formData.company}
                onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Address
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Notes
            </label>
            <textarea
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
            />
          </div>
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition"
            >
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Project Modal */}
      <Modal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        title={`New Project for ${client.name}`}
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Project Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Website Redesign & SEO"
              value={projectForm.title}
              onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
              Description
            </label>
            <textarea
              rows={2}
              placeholder="Scope of work and milestones..."
              value={projectForm.description}
              onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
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
                placeholder="2500"
                value={projectForm.budget}
                onChange={(e) => setProjectForm({ ...projectForm, budget: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Deadline *
              </label>
              <input
                type="date"
                required
                value={projectForm.deadline}
                onChange={(e) => setProjectForm({ ...projectForm, deadline: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                Status
              </label>
              <select
                value={projectForm.status}
                onChange={(e) => setProjectForm({ ...projectForm, status: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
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
                value={projectForm.priority}
                onChange={(e) => setProjectForm({ ...projectForm, priority: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-500 transition"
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
              onClick={() => setIsProjectModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition"
            >
              Create Project
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
