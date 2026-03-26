'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Modal, EmptyState, ConfirmDialog, Textarea, Select } from '@/components/ui';
import { getVendors, createVendor, updateVendor, deleteVendor } from '@/lib/api';
import { formatCurrency, cn } from '@/lib/utils';
import { Plus, Search, Store, Edit2, Trash2, Phone, Mail, Star } from 'lucide-react';
import toast from 'react-hot-toast';

interface Vendor {
  id: string;
  vendor_name: string;
  service_type: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  rate: number;
}

const SERVICE_TYPES = ['catering', 'decoration', 'photography', 'music', 'lighting', 'transport', 'other'];

const serviceColors: Record<string, string> = {
  catering: 'bg-orange-50 text-orange-600',
  decoration: 'bg-pink-50 text-pink-600',
  photography: 'bg-blue-50 text-blue-600',
  music: 'bg-violet-50 text-violet-600',
  lighting: 'bg-amber-50 text-amber-600',
  transport: 'bg-slate-100 text-slate-600',
  other: 'bg-slate-50 text-slate-500',
};

const serviceIcons: Record<string, string> = {
  catering: '🍽️', decoration: '🌸', photography: '📸',
  music: '🎵', lighting: '💡', transport: '🚐', other: '⚙️',
};

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editVendor, setEditVendor] = useState<Vendor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ vendor_name: '', service_type: '', phone: '', email: '', address: '', notes: '', rate: '' });

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getVendors({ service_type: serviceFilter || undefined, search: search || undefined });
      setVendors(data);
    } catch { toast.error('Failed to load vendors'); }
    finally { setLoading(false); }
  }, [serviceFilter, search]);

  useEffect(() => {
    const t = setTimeout(fetchVendors, 300);
    return () => clearTimeout(t);
  }, [fetchVendors]);

  const openCreate = () => {
    setForm({ vendor_name: '', service_type: '', phone: '', email: '', address: '', notes: '', rate: '' });
    setEditVendor(null);
    setShowForm(true);
  };

  const openEdit = (v: Vendor) => {
    setForm({ vendor_name: v.vendor_name, service_type: v.service_type, phone: v.phone || '', email: v.email || '', address: v.address || '', notes: v.notes || '', rate: v.rate?.toString() || '' });
    setEditVendor(v);
    setShowForm(true);
  };

  const handleSubmit = async () => {
    if (!form.vendor_name || !form.service_type) return toast.error('Vendor name and service type are required');
    setSubmitting(true);
    try {
      const payload = { ...form, rate: Number(form.rate) || undefined };
      if (editVendor) {
        await updateVendor(editVendor.id, payload);
        toast.success('Vendor updated');
      } else {
        await createVendor(payload);
        toast.success('Vendor added');
      }
      setShowForm(false);
      fetchVendors();
    } catch { toast.error('Failed to save vendor'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteVendor(id);
      toast.success('Vendor deleted');
      fetchVendors();
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <AppShell title="Vendors" subtitle="Manage your service providers">
      <PageHeader title="Vendors">
        <Button icon={Plus} onClick={openCreate}>Add Vendor</Button>
      </PageHeader>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1 max-w-xs">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vendors..." className="input-base pl-10 h-9 text-sm" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setServiceFilter('')}
            className={cn('px-3 py-1.5 rounded-full text-xs font-semibold transition-all', !serviceFilter ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
            All
          </button>
          {SERVICE_TYPES.map((t) => (
            <button key={t} onClick={() => setServiceFilter(t)}
              className={cn('px-3 py-1.5 rounded-full text-xs font-semibold capitalize transition-all', serviceFilter === t ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200')}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-44 bg-slate-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : vendors.length === 0 ? (
        <EmptyState title="No vendors found" description="Add vendors to coordinate services for your events" icon={Store}
          action={<Button icon={Plus} onClick={openCreate}>Add Vendor</Button>} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors.map((v) => (
            <div key={v.id} className="bg-white rounded-2xl border border-slate-100 p-5 card-interactive">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-xl">
                    {serviceIcons[v.service_type] || '⚙️'}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{v.vendor_name}</p>
                    <span className={cn('badge capitalize text-[10px]', serviceColors[v.service_type] || 'bg-slate-50 text-slate-500')}>
                      {v.service_type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 my-3">
                {v.phone && <p className="text-xs text-slate-500 flex items-center gap-1.5"><Phone size={11} className="text-slate-400" />{v.phone}</p>}
                {v.email && <p className="text-xs text-slate-500 flex items-center gap-1.5"><Mail size={11} className="text-slate-400" />{v.email}</p>}
                {v.rate && (
                  <p className="text-xs font-semibold text-brand-600 flex items-center gap-1.5">
                    <Star size={11} />{formatCurrency(v.rate)} rate
                  </p>
                )}
              </div>

              {v.notes && <p className="text-xs text-slate-400 line-clamp-2 mb-3">{v.notes}</p>}

              <div className="flex gap-2 pt-3 border-t border-slate-50">
                <button onClick={() => openEdit(v)} className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-600 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors">
                  <Edit2 size={12} />Edit
                </button>
                <button onClick={() => setDeleteId(v.id)} className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                  <Trash2 size={12} />Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editVendor ? 'Edit Vendor' : 'Add Vendor'}>
        <div className="space-y-4">
          <Input label="Vendor Name *" value={form.vendor_name} onChange={(e) => setForm({ ...form, vendor_name: e.target.value })} placeholder="Vendor's business name" />
          <Select label="Service Type *" value={form.service_type} onChange={(e) => setForm({ ...form, service_type: e.target.value })}>
            <option value="">Select service...</option>
            {SERVICE_TYPES.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
          </Select>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91..." />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@example.com" />
          </div>
          <Input label="Rate (₹)" type="number" value={form.rate} onChange={(e) => setForm({ ...form, rate: e.target.value })} placeholder="Service rate" />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Additional details..." />
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} loading={submitting} className="flex-1">{editVendor ? 'Update' : 'Add'} Vendor</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Delete Vendor" description="Remove this vendor from your hall's vendor list?"
        confirmLabel="Delete" danger />
    </AppShell>
  );
}
