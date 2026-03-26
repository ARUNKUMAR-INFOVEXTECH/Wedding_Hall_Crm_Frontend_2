'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Modal, EmptyState, TableSkeleton, ConfirmDialog, Textarea } from '@/components/ui';
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '@/lib/api';
import { formatDate, getInitials, cn } from '@/lib/utils';
import { Plus, Search, Users, Edit2, Trash2, Phone, Mail, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface Customer {
  id: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  created_at: string;
  bookings?: Array<{ id: string; status: string }>;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, total_pages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showCreate, setShowCreate] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ customer_name: '', phone: '', email: '', address: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getCustomers({ page, limit: 15, search: search || undefined });
      setCustomers(data.data);
      setMeta(data.meta);
    } catch { toast.error('Failed to load customers'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  const openCreate = () => {
    setForm({ customer_name: '', phone: '', email: '', address: '', notes: '' });
    setEditCustomer(null);
    setShowCreate(true);
  };

  const openEdit = (c: Customer) => {
    setForm({ customer_name: c.customer_name, phone: c.phone || '', email: c.email || '', address: c.address || '', notes: c.notes || '' });
    setEditCustomer(c);
    setShowCreate(true);
  };

  const handleSubmit = async () => {
    if (!form.customer_name) return toast.error('Customer name is required');
    setSubmitting(true);
    try {
      if (editCustomer) {
        await updateCustomer(editCustomer.id, form);
        toast.success('Customer updated');
      } else {
        await createCustomer(form);
        toast.success('Customer created');
      }
      setShowCreate(false);
      fetchCustomers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteCustomer(id);
      toast.success('Customer deleted');
      fetchCustomers();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to delete';
      toast.error(msg);
    }
  };

  return (
    <AppShell title="Customers" subtitle={`${meta.total} total customers`}>
      <PageHeader title="Customers">
        <Button icon={Plus} onClick={openCreate}>New Customer</Button>
      </PageHeader>

      <Card padding={false}>
        {/* Search */}
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search customers..." className="input-base pl-10 h-9 text-sm" />
          </div>
        </div>

        {/* Grid */}
        <div className="p-4">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-36 rounded-2xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : customers.length === 0 ? (
            <EmptyState title="No customers yet" description="Add your first customer to start creating bookings"
              icon={Users} action={<Button icon={Plus} onClick={openCreate}>Add Customer</Button>} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {customers.map((c) => {
                const activeBookings = c.bookings?.filter((b) => ['confirmed', 'pending'].includes(b.status)).length || 0;
                return (
                  <div key={c.id} className="bg-white border border-slate-100 rounded-2xl p-4 card-interactive">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-sm font-bold">
                          {getInitials(c.customer_name)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900">{c.customer_name}</p>
                          {activeBookings > 0 && (
                            <span className="text-xs font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
                              {activeBookings} active
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1.5 mb-3">
                      {c.phone && <p className="text-xs text-slate-500 flex items-center gap-1.5"><Phone size={11} />{c.phone}</p>}
                      {c.email && <p className="text-xs text-slate-500 flex items-center gap-1.5"><Mail size={11} />{c.email}</p>}
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-slate-50">
                      <p className="text-xs text-slate-400">Added {formatDate(c.created_at)}</p>
                      <div className="flex gap-1">
                        <Link href={`/customers/${c.id}`}>
                          <button className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"><Eye size={13} /></button>
                        </Link>
                        <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"><Edit2 size={13} /></button>
                        <button onClick={() => setDeleteId(c.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination */}
        {meta.total_pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">{meta.total} customers</p>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage(p => Math.min(meta.total_pages, p + 1))} disabled={page === meta.total_pages}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={editCustomer ? 'Edit Customer' : 'New Customer'}>
        <div className="space-y-4">
          <Input label="Full Name *" value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} placeholder="Customer's full name" />
          <Input label="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91 98765 43210" />
          <Input label="Email Address" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="customer@example.com" />
          <Textarea label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows={2} placeholder="Customer's address" />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={2} placeholder="Any additional notes" />
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} loading={submitting} className="flex-1">{editCustomer ? 'Update' : 'Create'} Customer</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Delete Customer" description="Are you sure you want to delete this customer? All related data may be affected."
        confirmLabel="Delete" danger />
    </AppShell>
  );
}
