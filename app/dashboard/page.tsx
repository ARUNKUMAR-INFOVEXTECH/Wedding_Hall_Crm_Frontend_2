'use client';
import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { StatCard, Card, Skeleton, EmptyState } from '@/components/ui';
import { getDashboard, getBookingStats, getPaymentStats, getUpcomingEvents } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor } from '@/lib/utils';
import {
  Calendar, Users, CreditCard, TrendingUp, Clock,
  CheckCircle2, AlertCircle, Building2
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import Link from 'next/link';

export default function DashboardPage() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [payStats, setPayStats] = useState<Record<string, unknown> | null>(null);
  const [upcoming, setUpcoming] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getBookingStats(),
      getPaymentStats({ year: new Date().getFullYear() }),
      getUpcomingEvents({ days: 14 }),
    ])
      .then(([bookRes, payRes, upRes]) => {
        setStats(bookRes.data);
        setPayStats(payRes.data);
        setUpcoming((upRes.data as { data?: unknown[] }).data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const byMonth = payStats?.by_month as Record<string, number> | undefined;
  const chartData = byMonth
    ? Object.entries(byMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(-6)
        .map(([month, amount]) => ({
          month: new Date(month + '-01').toLocaleString('default', { month: 'short' }),
          amount,
        }))
    : [];

  const bookingMethodData = payStats?.by_payment_method as Record<string, number> | undefined;
  const methodChart = bookingMethodData
    ? Object.entries(bookingMethodData).map(([method, amount]) => ({ method, amount }))
    : [];

  return (
    <AppShell title="Dashboard" subtitle="Your hall performance at a glance">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))
        ) : (
          <>
            <StatCard
              title="Total Bookings"
              value={stats?.total as number || 0}
              subtitle={`${stats?.confirmed as number || 0} confirmed`}
              icon={Calendar}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              title="Total Revenue"
              value={formatCurrency(stats?.total_revenue as number || 0)}
              subtitle="All time"
              icon={TrendingUp}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
            <StatCard
              title="Amount Collected"
              value={formatCurrency(stats?.total_paid as number || 0)}
              subtitle="Payments received"
              icon={CreditCard}
              iconBg="bg-violet-50"
              iconColor="text-violet-600"
            />
            <StatCard
              title="Pending Amount"
              value={formatCurrency(stats?.total_pending as number || 0)}
              subtitle="Yet to be collected"
              icon={AlertCircle}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-4 mb-6">
        {/* Revenue chart */}
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Revenue Trend</h3>
                <p className="text-xs text-slate-400 mt-0.5">Last 6 months</p>
              </div>
              <span className="text-xs font-medium text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">Monthly</span>
            </div>
            {loading ? (
              <Skeleton className="h-48" />
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false}
                    tickFormatter={(v) => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`} />
                  <Tooltip
                    contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px' }}
                    formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2} fill="url(#colorAmount)" dot={{ fill: '#4f46e5', r: 3 }} activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-400 text-sm">No data yet</div>
            )}
          </Card>
        </div>

        {/* Booking status */}
        <Card>
          <h3 className="text-sm font-bold text-slate-900 mb-5">Booking Status</h3>
          {loading ? (
            <Skeleton className="h-48" />
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Confirmed', value: stats?.confirmed as number || 0, color: 'bg-blue-500', total: stats?.total as number || 1 },
                { label: 'Pending', value: stats?.pending as number || 0, color: 'bg-amber-400', total: stats?.total as number || 1 },
                { label: 'Cancelled', value: stats?.cancelled as number || 0, color: 'bg-red-400', total: stats?.total as number || 1 },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-medium text-slate-600">{item.label}</span>
                    <span className="text-xs font-bold text-slate-900">{item.value}</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color} rounded-full transition-all duration-700`}
                      style={{ width: `${item.total > 0 ? (item.value / item.total) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              ))}

              <div className="pt-4 border-t border-slate-100 mt-4">
                <div className="flex justify-between">
                  <span className="text-xs text-slate-500">Total Bookings</span>
                  <span className="text-xs font-bold text-slate-900">{stats?.total as number || 0}</span>
                </div>
              </div>

              {methodChart.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-600 mb-3">Payment Methods</p>
                  <ResponsiveContainer width="100%" height={100}>
                    <BarChart data={methodChart} barSize={28}>
                      <XAxis dataKey="method" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', fontSize: '11px' }}
                        formatter={(v: number) => [formatCurrency(v), 'Amount']} />
                      <Bar dataKey="amount" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Upcoming Events */}
      <Card padding={false}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Upcoming Events</h3>
            <p className="text-xs text-slate-400 mt-0.5">Next 14 days</p>
          </div>
          <Link href="/calendar" className="text-xs font-semibold text-brand-600 hover:text-brand-700 transition-colors">
            View Calendar →
          </Link>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : upcoming.length === 0 ? (
          <EmptyState
            title="No upcoming events"
            description="Events for the next 14 days will appear here"
            icon={Calendar}
          />
        ) : (
          <div className="divide-y divide-slate-50">
            {(upcoming as Array<Record<string, unknown>>).slice(0, 6).map((event) => {
              const booking = event.bookings as Record<string, unknown> | null;
              const customer = booking?.customers as Record<string, unknown> | null;
              const daysUntil = Math.ceil(
                (new Date(event.event_date as string).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              return (
                <div key={event.id as string} className="flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                    <Calendar size={16} className="text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{event.event_title as string}</p>
                    <p className="text-xs text-slate-400">{customer?.customer_name as string || 'No customer'} · {formatDate(event.event_date as string)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${daysUntil <= 3 ? 'bg-red-50 text-red-600' : daysUntil <= 7 ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'}`}>
                      {daysUntil === 0 ? 'Today' : daysUntil === 1 ? 'Tomorrow' : `${daysUntil}d`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </AppShell>
  );
}
