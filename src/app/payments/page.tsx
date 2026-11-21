'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  Plus,
  DollarSign,
  AlertCircle,
  FolderKanban,
  Edit2,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import StatCard from '@/components/StatCard';
import Modal from '@/components/Modal';
import { useToast } from '@/components/Toast';

interface PaymentItem {
  _id: string;
  projectId?: {
    _id: string;
    title: string;
    budget: number;
  };
  amount: number;
  paymentDate: string;
  paymentType: string;
  paymentMethod: string;
  notes?: string;
}

interface ProjectOption {
  _id: string;
  title: string;
  budget: number;
}

export default function PaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProject, setSelectedProject] = useState('All');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<PaymentItem | null>(null);
  const [form, setForm] = useState({
    projectId: '',
    amount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentType: 'Milestone',
    paymentMethod: 'Bank Transfer',
    notes: '',
  });
  const [deleteTarget, setDeleteTarget] = useState<PaymentItem | null>(null);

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

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const url =
        selectedProject !== 'All'
          ? `/api/payments?projectId=${selectedProject}`
          : '/api/payments';

      const res = await fetch(url);
      const data = await res.json();
      if (data.success) {
        setPayments(data.data);
      } else {
        toast.error(data.message || 'Failed to fetch payments');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [selectedProject]);

  const handleOpenAdd = () => {
    setEditingPayment(null);
    setForm({
      projectId: selectedProject !== 'All' ? selectedProject : projects[0]?._id || '',
      amount: '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentType: 'Milestone',
      paymentMethod: 'Bank Transfer',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pmt: PaymentItem) => {
    setEditingPayment(pmt);
    setForm({
      projectId: pmt.projectId?._id || '',
      amount: String(pmt.amount),
      paymentDate: pmt.paymentDate ? new Date(pmt.paymentDate).toISOString().split('T')[0] : '',
      paymentType: pmt.paymentType || 'Milestone',
      paymentMethod: pmt.paymentMethod || 'Bank Transfer',
      notes: pmt.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectId || form.amount === '' || Number(form.amount) < 0) {
      toast.error('Valid project and non-negative amount are required');
      return;
    }

    try {
      const method = editingPayment ? 'PUT' : 'POST';
      const endpoint = editingPayment ? `/api/payments/${editingPayment._id}` : '/api/payments';
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(editingPayment ? 'Payment updated' : 'Payment recorded');
        setIsModalOpen(false);
        fetchPayments();
      } else {
        toast.error(data.message || 'Failed to save payment');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save payment');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/payments/${deleteTarget._id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        toast.success('Payment deleted');
        setDeleteTarget(null);
        fetchPayments();
      } else {
        toast.error(data.message || 'Delete failed');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete payment');
    }
  };

  const formatCurrency = (val?: number) => `$${Number(val || 0).toLocaleString()}`;

  // Financial calculations
  let targetProjects = projects;
  if (selectedProject !== 'All') {
    targetProjects = projects.filter((p) => p._id === selectedProject);
  }

  const totalBudget = targetProjects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const totalPaid = payments.reduce((sum, p) => sum + (p.amount || 0), 0);
  // Formula: Outstanding Amount = Project Budget - Total Payments Received
  const outstandingAmount = Math.max(0, totalBudget - totalPaid);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">Payment Tracking</h2>
          <p className="text-sm text-slate-500 mt-1">
            Track invoices, record incoming disbursements, and monitor outstanding amounts.
          </p>
        </div>
        <button
          onClick={handleOpenAdd}
          className="inline-flex items-center px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Record Payment
        </button>
      </div>

      {/* Project selector filter */}
      <div className="bg-white rounded-xl border border-slate-200/80 p-3 shadow-xs flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-medium">Filter by Project:</span>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="text-xs py-1.5 px-3 rounded-lg bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none"
          >
            <option value="All">All Projects</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.title} (${p.budget})
              </option>
            ))}
          </select>
        </div>
        <span className="text-xs text-slate-400">
          Showing {payments.length} payment record{payments.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Financial Summary Cards using Required Formula */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Project Budget"
          value={formatCurrency(totalBudget)}
          subtitle={selectedProject === 'All' ? 'Sum across all projects' : 'Selected project budget'}
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Total Payments Received"
          value={formatCurrency(totalPaid)}
          subtitle="Collected payments"
          icon={DollarSign}
          color="emerald"
        />
        <StatCard
          title="Outstanding Amount"
          value={formatCurrency(outstandingAmount)}
          subtitle="Formula: Budget - Total Payments"
          icon={AlertCircle}
          color="rose"
        />
      </div>

      {/* Payments History Table */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-xl border border-slate-200"></div>
          ))}
        </div>
      ) : payments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center shadow-xs">
          <CreditCard className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800">No payment logs found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            Record advances, partial milestones, or final payments to calculate revenue.
          </p>
          <button
            onClick={handleOpenAdd}
            className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            <Plus className="w-4 h-4 mr-2 text-emerald-400" /> Record First Payment
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Amount</th>
                  <th className="px-4 py-3.5">Project</th>
                  <th className="px-4 py-3.5">Payment Date</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Method</th>
                  <th className="px-4 py-3.5">Notes</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {payments.map((pmt) => (
                  <tr key={pmt._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-5 py-3.5 font-bold text-emerald-600 text-sm">
                      {formatCurrency(pmt.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/projects/${pmt.projectId?._id}`}
                        className="font-semibold text-slate-800 hover:text-emerald-600 flex items-center"
                      >
                        <FolderKanban className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {pmt.projectId?.title || 'Unknown Project'}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {new Date(pmt.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={pmt.paymentType} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600 font-medium">
                      {pmt.paymentMethod}
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 italic max-w-xs truncate">
                      {pmt.notes || '—'}
                    </td>
                    <td className="px-5 py-3.5 text-right space-x-1">
                      <button
                        onClick={() => handleOpenEdit(pmt)}
                        className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                        title="Edit payment"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(pmt)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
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
        </div>
      )}

      {/* Record / Edit Payment Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPayment ? 'Edit Payment Record' : 'Record New Payment'}
      >
        <form onSubmit={handleSave} className="space-y-4">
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
                    {p.title} (Budget: ${p.budget})
                  </option>
                ))}
              </select>
            )}
          </div>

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
                placeholder="1500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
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
                value={form.paymentDate}
                onChange={(e) => setForm({ ...form, paymentDate: e.target.value })}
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
                value={form.paymentType}
                onChange={(e) => setForm({ ...form, paymentType: e.target.value })}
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
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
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
              placeholder="Invoice #1042, Milestone 2 completion..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
              {editingPayment ? 'Update Payment' : 'Save Payment'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Payment Deletion"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to delete this payment record of{' '}
            <strong className="text-slate-900">{formatCurrency(deleteTarget?.amount)}</strong>?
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
              Delete Payment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
