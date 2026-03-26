'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Calendar, Users, CreditCard, Store,
  UserCog, Building2, Package, LogOut, ChevronRight,
  Settings, BarChart3,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { cn, getInitials } from '@/lib/utils';

const ownerNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bookings', label: 'Bookings', icon: Calendar },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/vendors', label: 'Vendors', icon: Store },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/staff', label: 'Staff', icon: UserCog },
];

const adminNav = [
  { href: '/admin', label: 'Overview', icon: BarChart3 },
  { href: '/admin/halls', label: 'Halls', icon: Building2 },
  { href: '/admin/packages', label: 'Packages', icon: Package },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: CreditCard },
];

const staffNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bookings', label: 'Bookings', icon: Calendar },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
];

const managerNav = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/bookings', label: 'Bookings', icon: Calendar },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/payments', label: 'Payments', icon: CreditCard },
  { href: '/vendors', label: 'Vendors', icon: Store },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
];

export default function Sidebar({ mobile = false, onClose }: { mobile?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const navItems = user?.role === 'super_admin' ? adminNav
    : user?.role === 'owner' ? ownerNav
    : user?.role === 'manager' ? managerNav
    : staffNav;

  return (
    <div className={cn(
      'flex flex-col h-full bg-white border-r border-slate-100',
      mobile ? 'w-full' : 'w-64'
    )}>
      {/* Logo */}
      <div className="p-5 border-b border-slate-100">
        <Link href={user?.role === 'super_admin' ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center shadow-sm">
            <Building2 size={16} className="text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-bold text-slate-900">HallFlow</span>
            {user?.role === 'super_admin' && (
              <span className="block text-[10px] font-medium text-brand-600 -mt-0.5">Super Admin</span>
            )}
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-3 pb-2">
          {user?.role === 'super_admin' ? 'Administration' : 'Navigation'}
        </p>
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== '/dashboard' && item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn('nav-item', active ? 'nav-item-active' : 'nav-item-inactive')}
            >
              <item.icon size={17} className={active ? 'text-white' : 'text-slate-500'} />
              <span>{item.label}</span>
              {active && <ChevronRight size={14} className="ml-auto text-white/70" />}
            </Link>
          );
        })}
      </nav>

      {/* User card */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
          <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-700 text-xs font-bold shrink-0">
            {getInitials(user?.name || 'U')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-all mt-1"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
