'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Modal, EmptyState, ConfirmDialog, Textarea, Select } from '@/components/ui';
import { getPackages, createPackage, updatePackage, deletePackage } from '@/lib/api';
import { formatCurrency, cn } from '@/lib/utils';
import { Plus, Package, Edit2, Trash2, Users, Calendar, Check } from 'lucide-react';
import toast from 'react-hot-toast';

interface Plan {
  id: string;
  name: string;
  price: number;
  billing_cycle: string;
  max_users: number | null;
  max_bookings: number | null;
  features: string[] | null;
}

const COLORS = [
  'border-slate-200',
  'border-brand-300',
  'border-emerald-300',
  'border-violet-300',
];

export default function AdminPackagesPage() {
  const [packages, setPackages] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editPkg, setEditPkg] = useState<Plan | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', price: '', billing_cycle: 'monthly', max_users: '', max_bookings: '', features: '' });

  const fetchPackages = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getPackages();
      setPackages(data);
    } catch { toast.error('Failed to load packages'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPackages(); }, [fetchPackages]);

  const openCreate = () => {
    setForm({ name: '', price: '', billing_cycle: 'monthly', max_users: '', max_bookings: '', features: '' });
    setEditPkg(null);
    setShowForm(true);
  };

  const openEdit = (p: Plan) => {
    setForm({
      name: p.name, price: p.price.toString(), billing_cycle: p.billing_cycle,
      max_users: p.max_users?.toString() || '', max_bookings: p.max_bookings?.toString() || '',
      features: p.features?.join('\n') || '',
    });
    setEditPkg(p);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!form.name || !form.price) return toast.error('Name and price are required');
    setSubmitting(true);
    try {
      const payload = {
        name: form.name, price: Number(form.price), billing_cycle: form.billing_cycle,
        max_users: form.max_users ? Number(form.max_users) : null,
        max_bookings: form.max_bookings ? Number(form.max_bookings) : null,
        features: form.features ? form.features.split('\n').filter(Boolean) : null,
      };
      if (editPkg) {
        await updatePackage(editPkg.id, payload);
        toast.success('Package updated');
      } else {
        await createPackage(payload);
        toast.success('Package created');
      }
      setShowForm(false);
      fetchPackages();
    } catch { toast.error('Failed to save package'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    try { await deletePackage(id); toast.success('Package deleted'); fetchPackages(); }
    catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      toast.error(msg);
    }
  };

  return (
    <AppShell title="Packages" subtitle="Manage subscription plans">
      <PageHeader title="Subscription Packages">
        <Button icon={Plus} onClick={openCreate}>Create Package</Button>
      </PageHeader>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => <div key={i} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : packages.length === 0 ? (
        <EmptyState title="No packages yet" description="Create subscription packages for your halls"
          icon={Package} action={<Button icon={Plus} onClick={openCreate}>Create Package</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((p, i) => (
            <div key={p.id} className={cn('bg-white rounded-2xl border-2 p-6 shadow-card relative', COLORS[i % COLORS.length])}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-lg font-display font-bold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-400 capitalize">{p.billing_cycle} billing</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div className="mb-5">
                <span className="text-3xl font-display font-bold text-slate-900">{formatCurrency(p.price)}</span>
                <span className="text-slate-400 text-sm">/{p.billing_cycle === 'monthly' ? 'mo' : 'yr'}</span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Users size={13} className="text-slate-400" />
                  <span>{p.max_users ? `Up to ${p.max_users} users` : 'Unlimited users'}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Calendar size={13} className="text-slate-400" />
                  <span>{p.max_bookings ? `Up to ${p.max_bookings} bookings` : 'Unlimited bookings'}</span>
                </div>
              </div>

              {p.features && p.features.length > 0 && (
                <div className="border-t border-slate-100 pt-4 space-y-2">
                  {p.features.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-xs text-slate-600">
                      <Check size={12} className="text-emerald-500 shrink-0" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editPkg ? 'Edit Package' : 'Create Package'}>
        <div className="space-y-4">
          <Input label="Package Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Starter, Professional..." />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Price (₹) *" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="2499" />
            <Select label="Billing Cycle" value={form.billing_cycle} onChange={(e) => setForm({ ...form, billing_cycle: e.target.value })}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Max Users (blank = unlimited)" type="number" value={form.max_users} onChange={(e) => setForm({ ...form, max_users: e.target.value })} placeholder="10" />
            <Input label="Max Bookings (blank = unlimited)" type="number" value={form.max_bookings} onChange={(e) => setForm({ ...form, max_bookings: e.target.value })} placeholder="100" />
          </div>
          <Textarea label="Features (one per line)" value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })}
            rows={4} placeholder={"Unlimited bookings\n10 staff users\nAdvanced analytics"} />
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} loading={submitting} className="flex-1">{editPkg ? 'Update' : 'Create'} Package</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Delete Package" description="This package will be removed. Active subscriptions using it won't be affected."
        confirmLabel="Delete" danger />
    </AppShell>
  );
}
