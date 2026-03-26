import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, formatDistanceToNow } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'INR') {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, fmt = 'MMM dd, yyyy') {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return format(d, fmt);
  } catch {
    return String(date);
  }
}

export function formatRelative(date: string | Date) {
  try {
    const d = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(d, { addSuffix: true });
  } catch {
    return String(date);
  }
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    confirmed: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    pending: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
    cancelled: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    completed: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200',
    suspended: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    inactive: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
    paid: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
    unpaid: 'bg-red-50 text-red-700 ring-1 ring-red-200',
    owner: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200',
    manager: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',
    staff: 'bg-slate-50 text-slate-700 ring-1 ring-slate-200',
  };
  return map[status?.toLowerCase()] || 'bg-slate-50 text-slate-700 ring-1 ring-slate-200';
}

export function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncate(str: string, n: number) {
  return str?.length > n ? str.slice(0, n - 1) + '…' : str;
}
