'use client';
import { useEffect, useState, useCallback } from 'react';
import AppShell from '@/components/layout/AppShell';
import { Card, Button, Modal, Input, EmptyState } from '@/components/ui';
import { getEvents, createEvent, deleteEvent } from '@/lib/api';
import { formatDate, cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

interface CalEvent {
  id: string;
  event_title: string;
  event_date: string;
  start_time: string;
  end_time: string;
  booking_id?: string;
  bookings?: {
    event_name: string;
    status: string;
    customers: { customer_name: string; phone: string };
  };
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

export default function CalendarPage() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [events, setEvents] = useState<CalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ event_title: '', event_date: '', start_time: '09:00', end_time: '21:00' });
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getEvents({ year: currentYear, month: currentMonth + 1 });
      setEvents(data);
    } catch { toast.error('Failed to load events'); }
    finally { setLoading(false); }
  }, [currentYear, currentMonth]);

  useEffect(() => { fetchEvents(); }, [fetchEvents]);

  const prevMonth = () => {
    if (currentMonth === 0) { setCurrentYear(y => y - 1); setCurrentMonth(11); }
    else setCurrentMonth(m => m - 1);
    setSelectedDay(null);
  };

  const nextMonth = () => {
    if (currentMonth === 11) { setCurrentYear(y => y + 1); setCurrentMonth(0); }
    else setCurrentMonth(m => m + 1);
    setSelectedDay(null);
  };

  const goToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDay(today.getDate());
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);

  const getEventsForDay = (day: number) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter((e) => e.event_date === dateStr);
  };

  const selectedDayEvents = selectedDay ? getEventsForDay(selectedDay) : [];
  const selectedDateStr = selectedDay
    ? `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : '';

  const handleCreate = async () => {
    if (!form.event_title || !form.event_date) return toast.error('Title and date are required');
    setSubmitting(true);
    try {
      await createEvent(form);
      toast.success('Event created');
      setShowCreate(false);
      setForm({ event_title: '', event_date: '', start_time: '09:00', end_time: '21:00' });
      fetchEvents();
    } catch { toast.error('Failed to create event'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      toast.success('Event removed');
      setDeleteId(null);
      fetchEvents();
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Cannot delete';
      toast.error(msg);
    }
  };

  const openCreate = (day?: number) => {
    const date = day
      ? `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      : '';
    setForm({ event_title: '', event_date: date, start_time: '09:00', end_time: '21:00' });
    setShowCreate(true);
  };

  const statusColors: Record<string, string> = {
    confirmed: 'bg-blue-100 text-blue-700',
    pending: 'bg-amber-100 text-amber-700',
    cancelled: 'bg-red-100 text-red-600',
    completed: 'bg-violet-100 text-violet-700',
  };

  return (
    <AppShell title="Calendar" subtitle="View and manage all events">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <button onClick={prevMonth} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors">
            <ChevronLeft size={18} />
          </button>
          <h2 className="text-lg font-display font-bold text-slate-900 min-w-[180px] text-center">
            {MONTHS[currentMonth]} {currentYear}
          </h2>
          <button onClick={nextMonth} className="p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition-colors">
            <ChevronRight size={18} />
          </button>
          <button onClick={goToday} className="text-xs font-semibold text-brand-600 bg-brand-50 hover:bg-brand-100 px-3 py-1.5 rounded-full transition-colors ml-2">
            Today
          </button>
        </div>
        <Button icon={Plus} size="sm" onClick={() => openCreate()}>Add Event</Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-5">
        {/* Calendar grid */}
        <div className="lg:col-span-3">
          <Card padding={false} className="overflow-hidden">
            {/* Day headers */}
            <div className="grid grid-cols-7 border-b border-slate-100">
              {DAYS.map((d) => (
                <div key={d} className="py-3 text-center text-xs font-semibold text-slate-400">{d}</div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7">
              {/* Empty cells before first day */}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="min-h-[90px] border-r border-b border-slate-50 bg-slate-50/30" />
              ))}

              {/* Day cells */}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const dayEvents = getEventsForDay(day);
                const isToday = day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear();
                const isSelected = day === selectedDay;
                const isLastCol = (firstDay + idx) % 7 === 6;
                const isLastRow = Math.floor((firstDay + idx) / 7) === Math.floor((firstDay + daysInMonth - 1) / 7);

                return (
                  <div
                    key={day}
                    onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                    className={cn(
                      'min-h-[90px] p-1.5 border-slate-100 cursor-pointer transition-colors relative',
                      !isLastCol && 'border-r',
                      !isLastRow && 'border-b',
                      isSelected ? 'bg-brand-50' : 'hover:bg-slate-50',
                      dayEvents.length > 0 && !isSelected && 'bg-blue-50/30',
                    )}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className={cn(
                        'text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full',
                        isToday ? 'bg-brand-600 text-white' : isSelected ? 'text-brand-700' : 'text-slate-600'
                      )}>
                        {day}
                      </span>
                      {dayEvents.length > 0 && !isToday && (
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                      )}
                    </div>
                    <div className="space-y-0.5">
                      {dayEvents.slice(0, 2).map((e) => (
                        <div key={e.id}
                          className={cn(
                            'text-[10px] font-medium px-1.5 py-0.5 rounded truncate',
                            e.booking_id
                              ? statusColors[e.bookings?.status || 'confirmed'] || 'bg-blue-100 text-blue-700'
                              : 'bg-slate-100 text-slate-600'
                          )}>
                          {e.event_title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[10px] text-slate-400 font-medium pl-1">+{dayEvents.length - 2} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Legend */}
          <div className="flex items-center gap-4 mt-3 px-1">
            <span className="text-xs text-slate-400 font-medium">Legend:</span>
            {[
              { color: 'bg-blue-100', label: 'Confirmed' },
              { color: 'bg-amber-100', label: 'Pending' },
              { color: 'bg-violet-100', label: 'Completed' },
              { color: 'bg-slate-100', label: 'Custom Event' },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <div className={cn('w-3 h-3 rounded', l.color)} />
                <span className="text-xs text-slate-500">{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar - selected day or upcoming */}
        <div>
          <Card padding={false}>
            <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {selectedDay ? formatDate(selectedDateStr) : 'Select a date'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedDay ? `${selectedDayEvents.length} event${selectedDayEvents.length !== 1 ? 's' : ''}` : 'Click a day to view events'}
                </p>
              </div>
              {selectedDay && (
                <button onClick={() => openCreate(selectedDay)} className="p-1.5 rounded-lg bg-brand-50 text-brand-600 hover:bg-brand-100 transition-colors">
                  <Plus size={14} />
                </button>
              )}
            </div>

            {selectedDay ? (
              selectedDayEvents.length === 0 ? (
                <div className="py-8 text-center">
                  <Calendar size={24} className="text-slate-300 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No events on this day</p>
                  <button onClick={() => openCreate(selectedDay)} className="text-xs font-semibold text-brand-600 mt-2 hover:underline">
                    + Add event
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-50">
                  {selectedDayEvents.map((e) => (
                    <div key={e.id} className="px-4 py-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">{e.event_title}</p>
                          {e.bookings?.customers && (
                            <p className="text-xs text-slate-500 mt-0.5">{e.bookings.customers.customer_name}</p>
                          )}
                          {(e.start_time || e.end_time) && (
                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                              <Clock size={10} />
                              {e.start_time?.slice(0, 5)} – {e.end_time?.slice(0, 5)}
                            </p>
                          )}
                          {e.booking_id && e.bookings?.status && (
                            <span className={cn('badge text-[10px] mt-1.5', statusColors[e.bookings.status] || 'bg-slate-100 text-slate-600')}>
                              {e.bookings.status}
                            </span>
                          )}
                        </div>
                        {!e.booking_id && (
                          <button onClick={() => setDeleteId(e.id)} className="p-1 rounded text-slate-300 hover:text-red-400 transition-colors shrink-0 mt-0.5">
                            <X size={13} />
                          </button>
                        )}
                        {e.booking_id && (
                          <AlertCircle size={13} className="text-slate-300 shrink-0 mt-1" title="Linked to booking" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="px-4 py-3">
                <p className="text-xs font-semibold text-slate-400 mb-3">This Month</p>
                {loading ? (
                  <div className="space-y-2">
                    {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-slate-100 rounded-xl animate-pulse" />)}
                  </div>
                ) : events.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-4">No events this month</p>
                ) : (
                  <div className="space-y-2">
                    {events.slice(0, 8).map((e) => (
                      <button key={e.id} onClick={() => {
                        const d = parseInt(e.event_date.split('-')[2]);
                        setSelectedDay(d);
                      }}
                        className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                        <p className="text-xs font-semibold text-slate-800 truncate">{e.event_title}</p>
                        <p className="text-[10px] text-slate-400">{formatDate(e.event_date, 'MMM dd')}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Create Event Modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Event">
        <div className="space-y-4">
          <Input label="Event Title *" value={form.event_title} onChange={(e) => setForm({ ...form, event_title: e.target.value })} placeholder="e.g. Decoration Setup" />
          <Input label="Event Date *" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Start Time" type="time" value={form.start_time} onChange={(e) => setForm({ ...form, start_time: e.target.value })} />
            <Input label="End Time" type="time" value={form.end_time} onChange={(e) => setForm({ ...form, end_time: e.target.value })} />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Cancel</Button>
          <Button onClick={handleCreate} loading={submitting} className="flex-1">Create Event</Button>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Remove Event" maxWidth="max-w-sm">
        <p className="text-sm text-slate-600 mb-5">Are you sure you want to remove this event from the calendar?</p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteId(null)} className="flex-1">Cancel</Button>
          <Button variant="danger" onClick={() => deleteId && handleDelete(deleteId)} className="flex-1">Remove</Button>
        </div>
      </Modal>
    </AppShell>
  );
}
