'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, Modal, EmptyState, ConfirmDialog, Select } from '@/components/ui';
import { getStaff, createStaff, updateStaff, deleteStaff } from '@/lib/api';
import { formatDate, getInitials, getStatusColor, cn } from '@/lib/utils';
import { Plus, UserCog, Edit2, Trash2, Mail, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

interface Staff {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [editStaff, setEditStaff] = useState<Staff | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'staff' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getStaff();
      setStaff(data);
    } catch { toast.error('Failed to load staff'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchStaff(); }, [fetchStaff]);

  const openCreate = () => {
    setForm({ name: '', email: '', password: '', role: 'staff' });
    setEditStaff(null);
    setShowCreate(true);
  };

  const openEdit = (s: Staff) => {
    setEditStaff(s);
    setShowCreate(true);
  };

  const handleSubmit = async () => {
    if (editStaff) {
      setSubmitting(true);
      try {
        await updateStaff(editStaff.id, { role: form.role });
        toast.success('Staff role updated');
        setShowCreate(false);
        fetchStaff();
      } catch { toast.error('Failed to update staff'); }
      finally { setSubmitting(false); }
    } else {
      if (!form.name || !form.email || !form.password) return toast.error('Name, email and password are required');
      setSubmitting(true);
      try {
        await createStaff(form);
        toast.success('Staff member invited! Confirmation email sent.');
        setShowCreate(false);
        fetchStaff();
      } catch (err: unknown) {
        const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
        toast.error(msg);
      } finally { setSubmitting(false); }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteStaff(id);
      toast.success('Staff removed');
      fetchStaff();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to delete';
      toast.error(msg);
    }
  };

  const roleConfig: Record<string, { label: string; icon: string; desc: string }> = {
    owner: { label: 'Owner', icon: '👑', desc: 'Full access to all features' },
    manager: { label: 'Manager', icon: '🛡️', desc: 'Can manage bookings, payments, and staff' },
    staff: { label: 'Staff', icon: '👤', desc: 'Can view bookings and customers' },
  };

  return (
    <AppShell title="Staff" subtitle="Manage your team members">
      <PageHeader title="Staff Management">
        <Button icon={Plus} onClick={openCreate}>Invite Staff</Button>
      </PageHeader>

      {/* Role legend */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {Object.entries(roleConfig).map(([role, config]) => (
          <div key={role} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-card">
            <div className="flex items-center gap-2 mb-1">
              <span>{config.icon}</span>
              <span className="text-sm font-bold text-slate-900">{config.label}</span>
            </div>
            <p className="text-xs text-slate-400">{config.desc}</p>
          </div>
        ))}
      </div>

      <Card padding={false}>
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : staff.length === 0 ? (
          <EmptyState title="No staff members yet" description="Invite team members to help manage your hall"
            icon={UserCog} action={<Button icon={Plus} onClick={openCreate}>Invite Staff</Button>} />
        ) : (
          <div>
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 grid grid-cols-12 gap-4">
              <span className="col-span-4 text-xs font-semibold text-slate-500">Member</span>
              <span className="col-span-4 text-xs font-semibold text-slate-500">Email</span>
              <span className="col-span-2 text-xs font-semibold text-slate-500">Role</span>
              <span className="col-span-1 text-xs font-semibold text-slate-500">Joined</span>
              <span className="col-span-1 text-xs font-semibold text-slate-500 text-right">Actions</span>
            </div>
            <div className="divide-y divide-slate-50">
              {staff.map((s) => (
                <div key={s.id} className="px-5 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50 transition-colors">
                  <div className="col-span-4 flex items-center gap-3">
                    <div className="w-9 h-9 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-sm font-bold shrink-0">
                      {getInitials(s.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-400">{roleConfig[s.role]?.icon} {roleConfig[s.role]?.label}</p>
                    </div>
                  </div>
                  <div className="col-span-4">
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <Mail size={12} className="text-slate-400" />{s.email}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <span className={cn('badge capitalize', getStatusColor(s.role))}>{s.role}</span>
                  </div>
                  <div className="col-span-1">
                    <p className="text-xs text-slate-400">{formatDate(s.created_at, 'MMM dd')}</p>
                  </div>
                  <div className="col-span-1 flex justify-end gap-1">
                    {s.role !== 'owner' && (
                      <>
                        <button onClick={() => { setForm({ ...form, role: s.role }); openEdit(s); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                          <Edit2 size={13} />
                        </button>
                        <button onClick={() => setDeleteId(s.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}
                    {s.role === 'owner' && (
                      <Shield size={14} className="text-brand-400 mx-1.5" title="Hall owner" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Form Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={editStaff ? 'Update Role' : 'Invite Staff Member'}>
        <div className="space-y-4">
          {!editStaff && (
            <>
              <Input label="Full Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Staff member's name" />
              <Input label="Email Address *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="staff@example.com" />
              <Input label="Password *" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Temporary password" />
            </>
          )}
          <Select label="Role *" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="staff">Staff — View only access</option>
            <option value="manager">Manager — Full management access</option>
          </Select>
          {!editStaff && (
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
              <p className="text-xs font-medium text-blue-700">
                A confirmation email will be sent to the staff member to verify their account.
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleSubmit} loading={submitting} className="flex-1">{editStaff ? 'Update Role' : 'Send Invitation'}</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Remove Staff Member" description="This will remove the staff member's access to HallFlow."
        confirmLabel="Remove" danger />
    </AppShell>
  );
}
