'use client';
import { useEffect, useState } from 'react';
import AppShell from '@/components/layout/AppShell';
import { Card, StatCard, Button } from '@/components/ui';
import { getHallStats, getAllHalls } from '@/lib/api';
import { formatDate, getStatusColor, cn } from '@/lib/utils';
import { Building2, Users, Package, CreditCard, TrendingUp, Plus, Eye, PauseCircle, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function AdminPage() {
  const [stats, setStats] = useState<Record<string, unknown> | null>(null);
  const [halls, setHalls] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getHallStats(), getAllHalls()])
      .then(([statsRes, hallsRes]) => {
        setStats(statsRes.data);
        setHalls(hallsRes.data.slice(0, 5));
      })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell title="Admin Overview" subtitle="Super administrator dashboard">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Halls" value={stats?.total as number || 0} icon={Building2} iconBg="bg-blue-50" iconColor="text-blue-600" />
        <StatCard title="Active Halls" value={stats?.active as number || 0} icon={TrendingUp} iconBg="bg-emerald-50" iconColor="text-emerald-600" />
        <StatCard title="Suspended" value={stats?.suspended as number || 0} icon={PauseCircle} iconBg="bg-amber-50" iconColor="text-amber-600" />
        <StatCard title="Total Users" value={(stats?.active as number || 0) * 3} icon={Users} iconBg="bg-violet-50" iconColor="text-violet-600" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Create Hall', icon: Building2, href: '/admin/halls', color: 'bg-brand-50 text-brand-600 hover:bg-brand-100' },
          { label: 'Manage Packages', icon: Package, href: '/admin/packages', color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' },
          { label: 'Subscriptions', icon: CreditCard, href: '/admin/subscriptions', color: 'bg-violet-50 text-violet-600 hover:bg-violet-100' },
          { label: 'View All Halls', icon: Users, href: '/admin/halls', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
        ].map((item) => (
          <Link key={item.label} href={item.href}>
            <div className={cn('rounded-2xl p-5 cursor-pointer transition-colors border border-slate-100', item.color)}>
              <item.icon size={22} className="mb-3" />
              <p className="text-sm font-bold">{item.label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Halls */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Recent Halls</h3>
          <Link href="/admin/halls">
            <Button variant="ghost" size="sm">View All</Button>
          </Link>
        </div>
        {loading ? (
          <div className="p-5 space-y-3">
            {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-slate-100 rounded-xl animate-pulse" />)}
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {halls.map((h) => {
              const sub = (h.hall_subscriptions as Array<Record<string, unknown>>)?.[0];
              return (
                <div key={h.id as string} className="px-5 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center">
                    <Building2 size={16} className="text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900">{h.hall_name as string}</p>
                    <p className="text-xs text-slate-400">{h.owner_name as string} · {h.city as string || 'N/A'}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {sub && (
                      <span className="text-xs text-slate-400">
                        {(sub.packages as Record<string, unknown>)?.name as string}
                      </span>
                    )}
                    <span className={cn('badge', getStatusColor(h.status as string))}>{h.status as string}</span>
                    <Link href={`/admin/halls`}>
                      <button className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors">
                        <Eye size={13} />
                      </button>
                    </Link>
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
