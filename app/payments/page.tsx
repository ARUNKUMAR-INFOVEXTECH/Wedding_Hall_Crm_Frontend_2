'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { PageHeader, Card, Button, Input, EmptyState, TableSkeleton, ConfirmDialog } from '@/components/ui';
import { getPayments, deletePayment, getPaymentStats } from '@/lib/api';
import { formatCurrency, formatDate, cn } from '@/lib/utils';
import { Search, CreditCard, Trash2, ChevronLeft, ChevronRight, TrendingUp, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface Payment {
  id: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  notes: string;
  bookings: {
    id: string;
    event_name: string;
    start_date: string;
    status: string;
    customers: { customer_name: string; phone: string };
  };
}

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState({ total: 0, total_amount: 0, page: 1, total_pages: 1 });
  const [page, setPage] = useState(1);
  const [method, setMethod] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [payRes, statsRes] = await Promise.all([
        getPayments({ page, limit: 15, payment_method: method || undefined }),
        getPaymentStats({ year: new Date().getFullYear() }),
      ]);
      setPayments(payRes.data.data);
      setMeta({ ...payRes.data.meta, total_amount: payRes.data.summary?.total_amount || 0 });
      setStats(statsRes.data);
    } catch { toast.error('Failed to load payments'); }
    finally { setLoading(false); }
  }, [page, method]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = async (id: string) => {
    try {
      await deletePayment(id);
      toast.success('Payment deleted');
      fetchData();
    } catch { toast.error('Failed to delete payment'); }
  };

  const byMonth = stats?.by_month as Record<string, number> | undefined;
  const chartData = byMonth
    ? Object.entries(byMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, amount]) => ({
          month: new Date(month + '-01').toLocaleString('default', { month: 'short' }),
          amount,
        }))
    : [];

  const methodColors: Record<string, string> = {
    cash: 'bg-emerald-50 text-emerald-600',
    upi: 'bg-blue-50 text-blue-600',
    bank_transfer: 'bg-violet-50 text-violet-600',
    cheque: 'bg-amber-50 text-amber-600',
    card: 'bg-rose-50 text-rose-600',
    advance: 'bg-slate-50 text-slate-600',
  };

  return (
    <AppShell title="Payments" subtitle="Track all incoming payments">
      <PageHeader title="Payments">
        <div className="flex items-center gap-2">
          <select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }}
            className="input-base h-9 text-sm w-40">
            <option value="">All Methods</option>
            {['cash', 'upi', 'bank_transfer', 'cheque', 'card'].map((m) => (
              <option key={m} value={m}>{m.replace('_', ' ').toUpperCase()}</option>
            ))}
          </select>
        </div>
      </PageHeader>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card">
          <p className="text-xs text-slate-400 font-medium">Total Collected</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(stats?.total_revenue as number || 0)}</p>
          <p className="text-xs text-slate-400 mt-0.5">{stats?.total_transactions as number || 0} transactions</p>
        </div>
        {Object.entries(stats?.by_payment_method as Record<string, number> || {}).slice(0, 3).map(([m, amt]) => (
          <div key={m} className="bg-white rounded-2xl p-4 border border-slate-100 shadow-card">
            <p className="text-xs text-slate-400 font-medium capitalize">{m.replace('_', ' ')}</p>
            <p className="text-xl font-bold text-slate-900 mt-1">{formatCurrency(amt)}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        {/* Chart */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4">Monthly Revenue</h3>
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                  <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(v: number) => [formatCurrency(v), 'Revenue']} />
                  <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-44 flex items-center justify-center text-sm text-slate-400">No data</div>
            )}
          </Card>
        </div>
        {/* By Method */}
        <Card>
          <h3 className="text-sm font-bold text-slate-900 mb-4">By Payment Method</h3>
          <div className="space-y-3">
            {Object.entries(stats?.by_payment_method as Record<string, number> || {}).map(([m, amt]) => (
              <div key={m} className="flex items-center justify-between">
                <span className={cn('text-xs font-medium px-2.5 py-1 rounded-full capitalize', methodColors[m] || 'bg-slate-50 text-slate-600')}>
                  {m.replace('_', ' ')}
                </span>
                <span className="text-sm font-semibold text-slate-900">{formatCurrency(amt)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Table */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Payment Records</h3>
          <p className="text-xs text-slate-400">{meta.total} payments</p>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-5"><TableSkeleton rows={6} cols={5} /></div>
          ) : payments.length === 0 ? (
            <EmptyState title="No payments" description="Payments will appear here when you record them" icon={CreditCard} />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  {['Date', 'Event', 'Customer', 'Method', 'Amount', ''].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {payments.map((p) => (
                  <tr key={p.id} className="table-row-hover">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <Calendar size={13} className="text-slate-400" />
                        <span className="text-sm text-slate-700">{formatDate(p.payment_date)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-medium text-slate-900">{p.bookings?.event_name || '—'}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm text-slate-700">{p.bookings?.customers?.customer_name}</p>
                      <p className="text-xs text-slate-400">{p.bookings?.customers?.phone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={cn('badge capitalize', methodColors[p.payment_method] || 'bg-slate-50 text-slate-600')}>
                        {p.payment_method?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-sm font-bold text-emerald-600">{formatCurrency(p.amount)}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {meta.total_pages > 1 && (
          <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between">
            <p className="text-xs text-slate-500">Page {meta.page} of {meta.total_pages}</p>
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

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && handleDelete(deleteId)}
        title="Delete Payment" description="This will remove the payment record and may revert the booking status."
        confirmLabel="Delete" danger />
    </AppShell>
  );
}
