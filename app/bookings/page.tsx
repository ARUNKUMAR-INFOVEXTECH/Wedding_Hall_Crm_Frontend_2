'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Select, Modal, Badge, EmptyState, TableSkeleton, ConfirmDialog, Textarea } from '@/components/ui';
import { getBookings, createBooking, cancelBooking, getCustomers } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, cn } from '@/lib/utils';
import { Plus, Search, Filter, Calendar, Eye, XCircle, ChevronLeft, ChevronRight, User } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

interface Booking {
  id: string;
  event_name: string;
  event_type: string;
  start_date: string;
  end_date: string;
  status: string;
  total_amount: number;
  paid_amount: number;
  pending_amount: number;
  customers: { id: string; customer_name: string; phone: string; email: string };
}

interface Customer { id: string; customer_name: string; phone: string; }

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, page: 1, total_pages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState({ customer_id: '', event_name: '', event_type: '', start_date: '', end_date: '', total_amount: '', advance_amount: '', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [page, setPage] = useState(1);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getBookings({ page, limit: 15, status: status || undefined });
      setBookings(data.data);
      setMeta(data.meta);
    } catch { toast.error('Failed to load bookings'); }
    finally { setLoading(false); }
  }, [page, status]);

  useEffect(() => { fetchBookings(); }, [fetchBookings]);

  useEffect(() => {
    getCustomers({ limit: 100 }).then(({ data }) => setCustomers(data.data)).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!form.customer_id || !form.start_date || !form.end_date) return toast.error('Customer, start and end dates are required');
    setSubmitting(true);
    try {
      await createBooking({ ...form, total_amount: Number(form.total_amount) || 0, advance_amount: Number(form.advance_amount) || 0 });
      toast.success('Booking created successfully');
      setShowCreate(false);
      setForm({ customer_id: '', event_name: '', event_type: '', start_date: '', end_date: '', total_amount: '', advance_amount: '', notes: '' });
      fetchBookings();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create booking';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleCancel = async (id: string) => {
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch { toast.error('Failed to cancel booking'); }
  };

  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();
    return !search || b.event_name?.toLowerCase().includes(q) || b.customers?.customer_name?.toLowerCase().includes(q);
  });

  const eventTypes = ['Wedding', 'Reception', 'Engagement', 'Birthday', 'Anniversary', 'Corporate', 'Other'];

  return (
    <AppShell title="Bookings" subtitle={`${meta.total} total bookings`}>
      <PageHeader title="Bookings">
        <Button icon={Plus} onClick={() => setShowCreate(true)}>New Booking</Button>
      </PageHeader>

      <Card padding={false}>
        {/* Filters */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by event or customer..." className="input-base pl-10 h-9 text-sm" />
          </div>
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="input-base h-9 text-sm w-full sm:w-40">
            <option value="">All Status</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-5"><TableSkeleton rows={6} cols={6} /></div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No bookings found" description="Create your first booking to get started" icon={Calendar}
              action={<Button icon={Plus} onClick={() => setShowCreate(true)}>Create Booking</Button>} />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  {['Event', 'Customer', 'Dates', 'Amount', 'Paid', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((b) => (
                  <tr key={b.id} className="table-row-hover">
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">{b.event_name || 'Unnamed Event'}</p>
                      <p className="text-xs text-slate-400">{b.event_type || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center">
                          <User size={12} className="text-slate-500" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{b.customers?.customer_name}</p>
                          <p className="text-xs text-slate-400">{b.customers?.phone}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm text-slate-700">{formatDate(b.start_date)}</p>
                      <p className="text-xs text-slate-400">to {formatDate(b.end_date)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-semibold text-slate-900">{formatCurrency(b.total_amount)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm text-emerald-600 font-medium">{formatCurrency(b.paid_amount || 0)}</p>
                      {(b.pending_amount || 0) > 0 && (
                        <p className="text-xs text-amber-500">{formatCurrency(b.pending_amount)} pending</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn('badge', getStatusColor(b.status))}>{b.status}</span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <Link href={`/bookings/${b.id}`}>
                          <button className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                            <Eye size={14} />
                          </button>
                        </Link>
                        {b.status !== 'cancelled' && b.status !== 'completed' && (
                          <button onClick={() => setCancelId(b.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                            <XCircle size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {meta.total_pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {meta.page} of {meta.total_pages} · {meta.total} total</p>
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

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="New Booking" maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Select label="Customer *" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
              <option value="">Select customer...</option>
              {customers.map((c) => <option key={c.id} value={c.id}>{c.customer_name} · {c.phone}</option>)}
            </Select>
          </div>
          <Input label="Event Name" value={form.event_name} onChange={(e) => setForm({ ...form, event_name: e.target.value })} placeholder="Wedding, Reception..." />
          <Select label="Event Type" value={form.event_type} onChange={(e) => setForm({ ...form, event_type: e.target.value })}>
            <option value="">Select type...</option>
            {eventTypes.map((t) => <option key={t} value={t.toLowerCase()}>{t}</option>)}
          </Select>
          <Input label="Start Date *" type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
          <Input label="End Date *" type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
          <Input label="Total Amount (₹)" type="number" value={form.total_amount} onChange={(e) => setForm({ ...form, total_amount: e.target.value })} placeholder="0" />
          <Input label="Advance Amount (₹)" type="number" value={form.advance_amount} onChange={(e) => setForm({ ...form, advance_amount: e.target.value })} placeholder="0" />
          <div className="col-span-2">
            <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} placeholder="Any special instructions..." />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleCreate} loading={submitting} className="flex-1">Create Booking</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!cancelId} onClose={() => setCancelId(null)}
        onConfirm={() => cancelId && handleCancel(cancelId)}
        title="Cancel Booking" description="This will cancel the booking and free up the dates. This action cannot be undone."
        confirmLabel="Cancel Booking" danger />
    </AppShell>
  );
}
