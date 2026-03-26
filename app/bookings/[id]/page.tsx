'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import AppShell from '@/components/layout/AppShell';
import { Card, Button, Badge, Modal, Input, Select, ConfirmDialog } from '@/components/ui';
import { getBookingById, createPayment, cancelBooking } from '@/lib/api';
import { formatCurrency, formatDate, getStatusColor, cn } from '@/lib/utils';
import { ArrowLeft, CreditCard, User, Calendar, Phone, XCircle, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [booking, setBooking] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [payForm, setPayForm] = useState({ amount: '', payment_method: 'cash', notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchBooking = async () => {
    setLoading(true);
    try {
      const { data } = await getBookingById(id);
      setBooking(data);
    } catch { toast.error('Booking not found'); router.push('/bookings'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchBooking(); }, [id]);

  const handlePayment = async () => {
    if (!payForm.amount) return toast.error('Amount is required');
    setSubmitting(true);
    try {
      await createPayment({ booking_id: id, amount: Number(payForm.amount), payment_method: payForm.payment_method, notes: payForm.notes });
      toast.success('Payment recorded');
      setShowPayment(false);
      setPayForm({ amount: '', payment_method: 'cash', notes: '' });
      fetchBooking();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      toast.error(msg);
    } finally { setSubmitting(false); }
  };

  const handleCancel = async () => {
    try {
      await cancelBooking(id);
      toast.success('Booking cancelled');
      fetchBooking();
    } catch { toast.error('Failed to cancel'); }
  };

  if (loading) {
    return (
      <AppShell title="Booking Details">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-100 rounded-xl w-48" />
          <div className="h-48 bg-slate-100 rounded-2xl" />
          <div className="h-64 bg-slate-100 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  if (!booking) return null;

  const customer = booking.customers as Record<string, unknown>;
  const payments = booking.payments as Array<Record<string, unknown>> || [];
  const status = booking.status as string;

  return (
    <AppShell title="Booking Details">
      <div className="mb-5 flex items-center gap-4">
        <Link href="/bookings">
          <Button variant="ghost" icon={ArrowLeft} size="sm">Back</Button>
        </Link>
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-display font-bold text-slate-900">{booking.event_name as string || 'Booking'}</h1>
          <span className={cn('badge', getStatusColor(status))}>{status}</span>
        </div>
        <div className="ml-auto flex gap-2">
          {status !== 'cancelled' && status !== 'completed' && (
            <>
              <Button variant="secondary" icon={CreditCard} size="sm" onClick={() => setShowPayment(true)}>Record Payment</Button>
              <Button variant="danger" icon={XCircle} size="sm" onClick={() => setShowCancel(true)}>Cancel Booking</Button>
            </>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4">Event Details</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Event Name', value: booking.event_name as string || '—' },
                { label: 'Event Type', value: booking.event_type as string || '—' },
                { label: 'Start Date', value: formatDate(booking.start_date as string) },
                { label: 'End Date', value: formatDate(booking.end_date as string) },
              ].map((item) => (
                <div key={item.label} className="bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-400 font-medium">{item.label}</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.value}</p>
                </div>
              ))}
              {booking.notes && (
                <div className="col-span-2 bg-slate-50 rounded-xl p-3">
                  <p className="text-xs text-slate-400 font-medium">Notes</p>
                  <p className="text-sm text-slate-700 mt-0.5">{booking.notes as string}</p>
                </div>
              )}
            </div>
          </Card>

          {/* Payment history */}
          <Card padding={false}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Payment History</h3>
              {status !== 'cancelled' && (
                <Button icon={Plus} size="sm" onClick={() => setShowPayment(true)}>Add Payment</Button>
              )}
            </div>
            {payments.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-slate-400">No payments recorded yet</div>
            ) : (
              <div className="divide-y divide-slate-50">
                {payments.map((p) => (
                  <div key={p.id as string} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="w-9 h-9 bg-emerald-50 rounded-xl flex items-center justify-center">
                      <CreditCard size={15} className="text-emerald-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-900">{formatCurrency(p.amount as number)}</p>
                      <p className="text-xs text-slate-400">{p.payment_method as string} · {formatDate(p.payment_date as string)}</p>
                    </div>
                    {p.notes && <p className="text-xs text-slate-400">{p.notes as string}</p>}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          {/* Customer */}
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <User size={15} className="text-slate-400" /> Customer
            </h3>
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-slate-900">{customer?.customer_name as string}</p>
              {customer?.phone && <p className="text-sm text-slate-500 flex items-center gap-1.5"><Phone size={13} />{customer.phone as string}</p>}
              {customer?.email && <p className="text-sm text-slate-500">{customer.email as string}</p>}
              {customer?.address && <p className="text-xs text-slate-400">{customer.address as string}</p>}
            </div>
          </Card>

          {/* Payment summary */}
          <Card>
            <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
              <CreditCard size={15} className="text-slate-400" /> Payment Summary
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Total Amount', value: formatCurrency(booking.total_amount as number || 0), bold: true },
                { label: 'Amount Paid', value: formatCurrency(booking.paid_amount as number || 0), color: 'text-emerald-600' },
                { label: 'Pending', value: formatCurrency(booking.pending_amount as number || 0), color: (booking.pending_amount as number) > 0 ? 'text-amber-600' : 'text-slate-400' },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center">
                  <span className="text-xs text-slate-500">{item.label}</span>
                  <span className={cn('text-sm font-semibold', item.color || 'text-slate-900')}>{item.value}</span>
                </div>
              ))}
              <div className="pt-3 border-t border-slate-100">
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${booking.total_amount ? ((booking.paid_amount as number || 0) / (booking.total_amount as number)) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {booking.total_amount ? Math.round(((booking.paid_amount as number || 0) / (booking.total_amount as number)) * 100) : 0}% paid
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={showPayment} onClose={() => setShowPayment(false)} title="Record Payment">
        <div className="space-y-4">
          <Input label="Amount (₹) *" type="number" value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })} placeholder="Enter amount" />
          <Select label="Payment Method" value={payForm.payment_method} onChange={(e) => setPayForm({ ...payForm, payment_method: e.target.value })}>
            {['cash', 'upi', 'bank_transfer', 'cheque', 'card'].map((m) => <option key={m} value={m}>{m.replace('_', ' ').toUpperCase()}</option>)}
          </Select>
          <Input label="Notes" value={payForm.notes} onChange={(e) => setPayForm({ ...payForm, notes: e.target.value })} placeholder="Optional notes" />
          {booking.pending_amount && (booking.pending_amount as number) > 0 && (
            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
              <p className="text-xs font-medium text-amber-700">Remaining balance: {formatCurrency(booking.pending_amount as number)}</p>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowPayment(false)} className="flex-1">Cancel</Button>
          <Button onClick={handlePayment} loading={submitting} className="flex-1">Record Payment</Button>
        </div>
      </Modal>

      <ConfirmDialog open={showCancel} onClose={() => setShowCancel(false)} onConfirm={handleCancel}
        title="Cancel Booking" description="This will permanently cancel the booking and free up the dates."
        confirmLabel="Yes, Cancel" danger />
    </AppShell>
  );
}
