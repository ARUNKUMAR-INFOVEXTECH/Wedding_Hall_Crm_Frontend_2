'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Modal, Input, EmptyState, TableSkeleton, Select } from '@/components/ui';
import { getAllHalls, getHallSubscription, renewSubscription, changePackage, getPackages } from '@/lib/api';
import { formatDate, getStatusColor, cn } from '@/lib/utils';
import { CreditCard, RefreshCw, Package, Search, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

interface Hall { id: string; hall_name: string; owner_name: string; status: string; }
interface Package { id: string; name: string; price: number; }
interface Subscription {
  id: string;
  status: string;
  start_date: string;
  end_date: string;
  payment_status: string;
  packages: { name: string; price: number };
}

export default function AdminSubscriptionsPage() {
  const [halls, setHalls] = useState<Hall[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedHall, setSelectedHall] = useState<Hall | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [packages, setPackages] = useState<Package[]>([]);
  const [showRenew, setShowRenew] = useState(false);
  const [showChange, setShowChange] = useState(false);
  const [months, setMonths] = useState('1');
  const [newPackageId, setNewPackageId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([getAllHalls(), getPackages()])
      .then(([hallsRes, pkgsRes]) => {
        setHalls(hallsRes.data);
        setPackages(pkgsRes.data);
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const selectHall = async (hall: Hall) => {
    setSelectedHall(hall);
    setSubscription(null);
    try {
      const { data } = await getHallSubscription(hall.id);
      setSubscription(data);
    } catch { setSubscription(null); }
  };

  const handleRenew = async () => {
    if (!selectedHall) return;
    setSubmitting(true);
    try {
      await renewSubscription(selectedHall.id, Number(months));
      toast.success(`Subscription renewed for ${months} month(s)`);
      setShowRenew(false);
      selectHall(selectedHall);
    } catch { toast.error('Failed to renew'); }
    finally { setSubmitting(false); }
  };

  const handleChangePackage = async () => {
    if (!selectedHall || !newPackageId) return;
    setSubmitting(true);
    try {
      await changePackage(selectedHall.id, newPackageId);
      toast.success('Package changed successfully');
      setShowChange(false);
      selectHall(selectedHall);
    } catch { toast.error('Failed to change package'); }
    finally { setSubmitting(false); }
  };

  const filtered = halls.filter((h) => {
    const q = search.toLowerCase();
    return !search || h.hall_name.toLowerCase().includes(q) || h.owner_name.toLowerCase().includes(q);
  });

  const subIsActive = subscription?.status === 'active';
  const subEndDate = subscription?.end_date ? new Date(subscription.end_date) : null;
  const daysLeft = subEndDate ? Math.ceil((subEndDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <AppShell title="Subscriptions" subtitle="Manage hall subscriptions and billing">
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Hall list */}
        <Card padding={false}>
          <div className="p-4 border-b border-slate-100">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search halls..." className="input-base pl-10 h-9 text-sm" />
            </div>
          </div>
          <div className="overflow-y-auto max-h-[calc(100vh-220px)]">
            {loading ? (
              <div className="p-4 space-y-2">
                {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState title="No halls" description="No halls found" icon={CreditCard} />
            ) : (
              filtered.map((hall) => (
                <button key={hall.id} onClick={() => selectHall(hall)}
                  className={cn('w-full text-left px-4 py-3.5 border-b border-slate-50 hover:bg-slate-50 transition-colors', selectedHall?.id === hall.id && 'bg-brand-50')}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{hall.hall_name}</p>
                      <p className="text-xs text-slate-400">{hall.owner_name}</p>
                    </div>
                    <span className={cn('badge text-[10px]', getStatusColor(hall.status))}>{hall.status}</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </Card>

        {/* Subscription details */}
        <div className="lg:col-span-2">
          {!selectedHall ? (
            <Card>
              <EmptyState title="Select a hall" description="Click a hall on the left to view its subscription details" icon={CreditCard} />
            </Card>
          ) : (
            <div className="space-y-5">
              <Card>
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h2 className="text-lg font-display font-bold text-slate-900">{selectedHall.hall_name}</h2>
                    <p className="text-sm text-slate-400">{selectedHall.owner_name}</p>
                  </div>
                  <span className={cn('badge', getStatusColor(selectedHall.status))}>{selectedHall.status}</span>
                </div>

                {subscription ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { label: 'Current Plan', value: subscription.packages?.name || '—' },
                        { label: 'Status', value: subscription.status },
                        { label: 'Start Date', value: formatDate(subscription.start_date) },
                        { label: 'End Date', value: formatDate(subscription.end_date) },
                        { label: 'Payment', value: subscription.payment_status },
                        { label: 'Days Remaining', value: daysLeft !== null ? `${daysLeft} days` : '—' },
                      ].map((item) => (
                        <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                          <p className="text-xs text-slate-400 font-medium">{item.label}</p>
                          <p className={cn('text-sm font-bold mt-0.5',
                            item.label === 'Status' ? (subIsActive ? 'text-emerald-600' : 'text-red-600') :
                            item.label === 'Days Remaining' && daysLeft !== null && daysLeft < 7 ? 'text-amber-600' : 'text-slate-900'
                          )}>
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>

                    {daysLeft !== null && daysLeft < 7 && daysLeft >= 0 && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                        <p className="text-xs font-medium text-amber-700">⚠️ Subscription expires in {daysLeft} days. Consider renewing.</p>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button icon={RefreshCw} onClick={() => setShowRenew(true)} className="flex-1">Renew Subscription</Button>
                      <Button icon={Package} variant="secondary" onClick={() => { setNewPackageId(subscription.packages?.name || ''); setShowChange(true); }} className="flex-1">Change Package</Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <p className="text-sm text-slate-400">No subscription found for this hall</p>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      {/* Renew Modal */}
      <Modal open={showRenew} onClose={() => setShowRenew(false)} title="Renew Subscription">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Renew subscription for <strong>{selectedHall?.hall_name}</strong></p>
          <Select label="Renewal Period" value={months} onChange={(e) => setMonths(e.target.value)}>
            {[1, 2, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''}</option>)}
          </Select>
          {subscription && (
            <div className="bg-slate-50 rounded-xl p-3">
              <p className="text-xs text-slate-500">Current end date: {formatDate(subscription.end_date)}</p>
              <p className="text-xs font-medium text-brand-600 mt-1">
                New end date: {(() => {
                  const d = new Date(subscription.end_date);
                  d.setMonth(d.getMonth() + Number(months));
                  return formatDate(d.toISOString());
                })()}
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowRenew(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleRenew} loading={submitting} className="flex-1">Confirm Renewal</Button>
        </div>
      </Modal>

      {/* Change Package Modal */}
      <Modal open={showChange} onClose={() => setShowChange(false)} title="Change Package">
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Change package for <strong>{selectedHall?.hall_name}</strong></p>
          <Select label="New Package" value={newPackageId} onChange={(e) => setNewPackageId(e.target.value)}>
            <option value="">Select package...</option>
            {packages.map((p) => <option key={p.id} value={p.id}>{p.name} — ₹{p.price}/mo</option>)}
          </Select>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowChange(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleChangePackage} loading={submitting} className="flex-1">Change Package</Button>
        </div>
      </Modal>
    </AppShell>
  );
}
