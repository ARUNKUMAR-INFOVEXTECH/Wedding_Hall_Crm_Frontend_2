'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Modal, EmptyState, TableSkeleton, ConfirmDialog, Select } from '@/components/ui';
import { getAllHalls, createHall, suspendHall, activateHall, deleteHall, getPackages } from '@/lib/api';
import { formatDate, getStatusColor, cn } from '@/lib/utils';
import { Plus, Building2, PauseCircle, PlayCircle, Trash2, Eye, Search } from 'lucide-react';
import toast from 'react-hot-toast';

interface Hall {
  id: string;
  hall_name: string;
  owner_name: string;
  email: string;
  phone: string;
  city: string;
  status: string;
  created_at: string;
  hall_subscriptions?: Array<{ status: string; packages: { name: string; price: number } }>;
}

interface Package { id: string; name: string; price: number; }

export default function AdminHallsPage() {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ hall_name: '', owner_name: '', owner_email: '', password: '', phone: '', city: '', address: '', package_id: '' });

  const fetchHalls = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getAllHalls();
      setHalls(data);
    } catch { toast.error('Failed to load halls'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchHalls(); }, [fetchHalls]);
  useEffect(() => {
    getPackages().then(({ data }) => setPackages(data)).catch(() => {});
  }, []);

  const handleCreate = async () => {
    if (!form.hall_name || !form.owner_name || !form.owner_email || !form.password || !form.package_id)
      return toast.error('All required fields must be filled');
    setSubmitting(true);
    try {
      await createHall(form);
      toast.success('Hall created! Confirmation email sent to owner.');
      setShowCreate(false);
      setForm({ hall_name: '', owner_name: '', owner_email: '', password: '', phone: '', city: '', address: '', package_id: '' });
      fetchHalls();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleSuspend = async (id: string) => {
    try { await suspendHall(id); toast.success('Hall suspended'); fetchHalls(); }
    catch { toast.error('Failed'); }
  };

  const handleActivate = async (id: string) => {
    try { await activateHall(id); toast.success('Hall activated'); fetchHalls(); }
    catch { toast.error('Failed'); }
  };

  const handleDelete = async (id: string) => {
    try { await deleteHall(id); toast.success('Hall deleted'); fetchHalls(); }
    catch { toast.error('Failed to delete'); }
  };

  const filtered = halls.filter((h) => {
    const q = search.toLowerCase();
    return !search || h.hall_name.toLowerCase().includes(q) || h.owner_name.toLowerCase().includes(q) || h.city?.toLowerCase().includes(q);
  });

  return (
    <AppShell title="Halls Management">
      <PageHeader title="Marriage Halls">
        <Button icon={Plus} onClick={() => setShowCreate(true)}>Create Hall</Button>
      </PageHeader>

      <Card padding={false}>
        <div className="p-4 border-b border-slate-100">
          <div className="relative max-w-sm">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search halls..." className="input-base pl-10 h-9 text-sm" />
          </div>
        </div>

        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-5"><TableSkeleton rows={6} cols={6} /></div>
          ) : filtered.length === 0 ? (
            <EmptyState title="No halls found" description="Create your first hall to get started"
              icon={Building2} action={<Button icon={Plus} onClick={() => setShowCreate(true)}>Create Hall</Button>} />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  {['Hall', 'Owner', 'Location', 'Plan', 'Status', 'Created', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map((hall) => {
                  const sub = hall.hall_subscriptions?.[0];
                  return (
                    <tr key={hall.id} className="table-row-hover">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-brand-50 rounded-lg flex items-center justify-center">
                            <Building2 size={14} className="text-brand-600" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-900">{hall.hall_name}</p>
                            <p className="text-xs text-slate-400">{hall.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm text-slate-700">{hall.owner_name}</p>
                        <p className="text-xs text-slate-400">{hall.phone}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm text-slate-600">{hall.city || '—'}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        {sub ? (
                          <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2 py-0.5 rounded-full">
                            {sub.packages?.name}
                          </span>
                        ) : <span className="text-xs text-slate-400">No plan</span>}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={cn('badge', getStatusColor(hall.status))}>{hall.status}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-xs text-slate-400">{formatDate(hall.created_at, 'MMM dd, yyyy')}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {hall.status === 'active' ? (
                            <button onClick={() => handleSuspend(hall.id)} title="Suspend" className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors">
                              <PauseCircle size={14} />
                            </button>
                          ) : (
                            <button onClick={() => handleActivate(hall.id)} title="Activate" className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors">
                              <PlayCircle size={14} />
                            </button>
                          )}
                          <button onClick={() => setDeleteId(hall.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Create Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create New Hall" maxWidth="max-w-2xl">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input label="Hall Name *" value={form.hall_name} onChange={(e) => setForm({ ...form, hall_name: e.target.value })} placeholder="Grand Palace Marriage Hall" />
          </div>
          <Input label="Owner Name *" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} placeholder="Owner's full name" />
          <Input label="Owner Email *" type="email" value={form.owner_email} onChange={(e) => setForm({ ...form, owner_email: e.target.value })} placeholder="owner@example.com" />
          <Input label="Password *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Initial password" />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91..." />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="Chennai" />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Full address" />
          <div className="col-span-2">
            <Select label="Subscription Package *" value={form.package_id} onChange={(e) => setForm({ ...form, package_id: e.target.value })}>
              <option value="">Select a package...</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>{p.name} — ₹{p.price}/mo</option>
              ))}
            </Select>
          </div>
          <div className="col-span-2">
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
              <p className="text-xs font-medium text-amber-700">A confirmation email will be sent to the owner to verify their account.</p>
            </div>
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleCreate} loading={submitting} className="flex-1">Create Hall</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Delete Hall" description="This will permanently delete the hall and all associated data including users, bookings, and payments."
        confirmLabel="Delete Hall" danger />
    </AppShell>
  );
}
