'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { Card, Button } from '@/components/ui';
import { getCustomerById } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, getInitials, cn } from '@/lib/utils';
import { ArrowLeft, Phone, Mail, MapPin, Calendar, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [customer, setCustomer] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCustomerById(id)
      .then(({ data }) => setCustomer(data))
      .catch(() => { toast.error('Customer not found'); router.push('/customers'); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <AppShell title="Customer">
      <div className="animate-pulse space-y-4">
        <div className="h-32 bg-slate-100 rounded-2xl" />
        <div className="h-64 bg-slate-100 rounded-2xl" />
      </div>
    </AppShell>
  );

  if (!customer) return null;
  const bookings = customer.bookings as Array<Record<string, unknown>> || [];
  const totalRevenue = bookings.reduce((s, b) => s + ((b.total_amount as number) || 0), 0);

  return (
    <AppShell title="Customer Details">
      <div className="mb-5">
        <Link href="/customers">
          <Button variant="ghost" icon={ArrowLeft} size="sm">Back to Customers</Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Profile card */}
        <Card>
          <div className="text-center">
            <div className="w-16 h-16 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-xl font-bold mx-auto mb-4">
              {getInitials(customer.customer_name as string)}
            </div>
            <h2 className="text-lg font-bold text-slate-900">{customer.customer_name as string}</h2>
            <p className="text-xs text-slate-400 mt-1">Customer since {formatDate(customer.created_at as string)}</p>
          </div>
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-5">
            {customer.phone && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Phone size={14} className="text-slate-400" />{customer.phone as string}
              </div>
            )}
            {customer.email && (
              <div className="flex items-center gap-2.5 text-sm text-slate-600">
                <Mail size={14} className="text-slate-400" />{customer.email as string}
              </div>
            )}
            {customer.address && (
              <div className="flex items-start gap-2.5 text-sm text-slate-600">
                <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />{customer.address as string}
              </div>
            )}
          </div>
          {customer.notes && (
            <div className="mt-4 bg-slate-50 rounded-xl p-3">
              <p className="text-xs font-medium text-slate-400 mb-1">Notes</p>
              <p className="text-sm text-slate-600">{customer.notes as string}</p>
            </div>
          )}
        </Card>

        {/* Bookings */}
        <div className="lg:col-span-2 space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-blue-50 rounded-2xl p-4">
              <p className="text-xs font-medium text-blue-500">Total Bookings</p>
              <p className="text-2xl font-bold text-blue-700 mt-1">{bookings.length}</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4">
              <p className="text-xs font-medium text-emerald-500">Total Revenue</p>
              <p className="text-lg font-bold text-emerald-700 mt-1">{formatCurrency(totalRevenue)}</p>
            </div>
            <div className="bg-violet-50 rounded-2xl p-4">
              <p className="text-xs font-medium text-violet-500">Active</p>
              <p className="text-2xl font-bold text-violet-700 mt-1">
                {bookings.filter((b) => ['confirmed', 'pending'].includes(b.status as string)).length}
              </p>
            </div>
          </div>

          <Card padding={false}>
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Booking History</h3>
            </div>
            {bookings.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-400">No bookings yet</div>
            ) : (
              <div className="divide-y divide-slate-50">
                {bookings.map((b) => {
                  const payments = b.payments as Array<{ amount: number }> || [];
                  const paid = payments.reduce((s, p) => s + p.amount, 0);
                  return (
                    <div key={b.id as string} className="px-5 py-4 hover:bg-slate-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-slate-900">{b.event_name as string || 'Booking'}</span>
                            <span className={cn('badge text-[10px]', getStatusColor(b.status as string))}>{b.status as string}</span>
                          </div>
                          <p className="text-xs text-slate-400 flex items-center gap-1">
                            <Calendar size={11} />{formatDate(b.start_date as string)} – {formatDate(b.end_date as string)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-slate-900">{formatCurrency(b.total_amount as number || 0)}</p>
                          <p className="text-xs text-emerald-600">{formatCurrency(paid)} paid</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
