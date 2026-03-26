'use client';
import Link from 'next/link';
import { useState } from 'react';
import {
  Calendar, Users, CreditCard, BarChart3, CheckCircle2, ChevronRight,
  Building2, Star, Shield, Zap, Menu, X, ArrowRight, TrendingUp,
  Clock, Globe, HeadphonesIcon
} from 'lucide-react';

const features = [
  {
    icon: Calendar,
    title: 'Smart Calendar',
    desc: 'Visual booking calendar with conflict detection and real-time availability.',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Users,
    title: 'Customer CRM',
    desc: 'Manage customer profiles, booking history, and communication in one place.',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    icon: CreditCard,
    title: 'Payment Tracking',
    desc: 'Track advances, pending amounts, and generate payment receipts instantly.',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: BarChart3,
    title: 'Revenue Analytics',
    desc: 'Detailed reports on bookings, revenue trends, and business performance.',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Globe,
    title: 'Vendor Management',
    desc: 'Coordinate caterers, decorators, photographers, and other vendors seamlessly.',
    color: 'bg-rose-50 text-rose-600',
  },
  {
    icon: Shield,
    title: 'Role-based Access',
    desc: 'Granular permissions for owners, managers, and staff members.',
    color: 'bg-indigo-50 text-indigo-600',
  },
];

const plans = [
  {
    name: 'Starter',
    price: '₹999',
    period: '/mo',
    desc: 'Perfect for small halls getting started',
    features: ['Up to 50 bookings', '2 staff users', 'Basic reports', 'Email support'],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Professional',
    price: '₹2,499',
    period: '/mo',
    desc: 'For growing marriage halls',
    features: ['Unlimited bookings', '10 staff users', 'Advanced analytics', 'Vendor management', 'Priority support'],
    cta: 'Start Free Trial',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large hall groups & chains',
    features: ['Multi-hall support', 'Unlimited users', 'Custom reports', 'API access', 'Dedicated support'],
    cta: 'Contact Sales',
    highlight: false,
  },
];

const stats = [
  { label: 'Halls Managed', value: '500+' },
  { label: 'Bookings Processed', value: '50K+' },
  { label: 'Revenue Tracked', value: '₹12Cr+' },
  { label: 'Happy Customers', value: '98%' },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-4.5 h-4.5 text-white" size={18} />
              </div>
              <span className="font-display text-xl font-semibold text-slate-900">HallFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Features</a>
              <a href="#pricing" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">Pricing</a>
              <a href="#stats" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">About</a>
            </div>
            <div className="hidden md:flex items-center gap-3">
              <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-slate-900 px-4 py-2 rounded-xl hover:bg-slate-100 transition-all">
                Sign In
              </Link>
              <Link href="/login" className="text-sm font-semibold bg-brand-600 text-white px-5 py-2.5 rounded-xl hover:bg-brand-700 transition-all shadow-sm hover:shadow-md">
                Get Started Free
              </Link>
            </div>
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-slate-600">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
            <a href="#features" className="block text-sm font-medium text-slate-700 py-2">Features</a>
            <a href="#pricing" className="block text-sm font-medium text-slate-700 py-2">Pricing</a>
            <Link href="/login" className="block text-sm font-semibold text-center bg-brand-600 text-white px-4 py-3 rounded-xl mt-2">
              Sign In
            </Link>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="pt-28 pb-20 hero-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 text-xs font-semibold px-4 py-2 rounded-full border border-brand-100 mb-8">
              <Zap size={12} className="fill-current" />
              <span>Trusted by 500+ marriage halls across India</span>
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-slate-900 leading-[1.1] mb-6">
              Manage Your Hall
              <span className="block text-brand-600">Like a Pro</span>
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto">
              The complete CRM built specifically for marriage halls. Handle bookings, payments, staff, and vendors — all from one elegant dashboard.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login" className="flex items-center gap-2 bg-brand-600 text-white text-base font-semibold px-8 py-4 rounded-2xl hover:bg-brand-700 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 w-full sm:w-auto justify-center">
                Start Free Trial
                <ArrowRight size={18} />
              </Link>
              <a href="#features" className="flex items-center gap-2 bg-white text-slate-700 text-base font-semibold px-8 py-4 rounded-2xl hover:bg-slate-50 transition-all border border-slate-200 shadow-sm w-full sm:w-auto justify-center">
                See Features
                <ChevronRight size={18} />
              </a>
            </div>
            <p className="text-sm text-slate-400 mt-5">No credit card required · 14-day free trial</p>
          </div>

          {/* Dashboard Preview */}
          <div className="mt-16 relative">
            <div className="bg-white rounded-2xl shadow-modal border border-slate-100 overflow-hidden max-w-5xl mx-auto">
              <div className="bg-slate-50 border-b border-slate-100 px-4 py-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <div className="ml-4 bg-white rounded-md px-6 py-1 text-xs text-slate-400 border border-slate-200">hallflow.app/dashboard</div>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4">
                {[
                  { label: 'Total Bookings', value: '248', change: '+12%', color: 'bg-blue-50', accent: 'text-blue-600' },
                  { label: 'Revenue', value: '₹8.4L', change: '+18%', color: 'bg-emerald-50', accent: 'text-emerald-600' },
                  { label: 'Pending', value: '₹1.2L', change: '-5%', color: 'bg-amber-50', accent: 'text-amber-600' },
                  { label: 'Customers', value: '194', change: '+8%', color: 'bg-violet-50', accent: 'text-violet-600' },
                ].map((s) => (
                  <div key={s.label} className={`${s.color} rounded-xl p-4`}>
                    <p className="text-xs text-slate-500 font-medium">{s.label}</p>
                    <p className={`text-2xl font-bold ${s.accent} mt-1`}>{s.value}</p>
                    <p className="text-xs text-slate-400 mt-1">{s.change} this month</p>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6">
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-slate-700">Recent Bookings</span>
                    <span className="text-xs text-brand-600 font-medium">View all</span>
                  </div>
                  {[
                    { name: 'Priya & Rahul Wedding', date: 'Dec 15, 2025', status: 'Confirmed', amount: '₹85,000' },
                    { name: 'Ananya\'s Reception', date: 'Dec 18, 2025', status: 'Pending', amount: '₹42,000' },
                    { name: 'Karthik & Divya', date: 'Dec 22, 2025', status: 'Confirmed', amount: '₹1,20,000' },
                  ].map((b) => (
                    <div key={b.name} className="flex items-center justify-between py-2.5 border-b border-slate-100 last:border-0">
                      <div>
                        <p className="text-sm font-medium text-slate-800">{b.name}</p>
                        <p className="text-xs text-slate-400">{b.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-800">{b.amount}</p>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${b.status === 'Confirmed' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                          {b.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="py-16 bg-brand-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-4xl font-display font-bold text-white">{s.value}</p>
                <p className="text-brand-200 text-sm font-medium mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">
              Everything you need to run your hall
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              From booking management to vendor coordination, HallFlow has every feature a professional marriage hall needs.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div key={f.title} className="feature-card group">
                <div className={`w-12 h-12 ${f.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon size={22} />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why HallFlow */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-display font-bold text-slate-900 mb-6">
                Built specifically for the Indian wedding industry
              </h2>
              <p className="text-slate-500 text-lg leading-relaxed mb-8">
                We understand the unique challenges of managing a marriage hall — multiple day bookings, advance payments, last-minute changes, vendor coordination. HallFlow is built to handle all of it.
              </p>
              <div className="space-y-4">
                {[
                  'Double-booking prevention with smart conflict detection',
                  'Multi-day event support with per-day pricing',
                  'Automatic payment tracking and receipts',
                  'INR currency with GST-ready invoicing',
                  'Works offline — syncs when back online',
                ].map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="text-brand-600 mt-0.5 shrink-0" size={18} />
                    <span className="text-slate-700 text-sm font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <Link href="/login" className="inline-flex items-center gap-2 bg-brand-600 text-white font-semibold px-6 py-3.5 rounded-xl mt-8 hover:bg-brand-700 transition-all shadow-sm hover:shadow-md">
                Try HallFlow Free
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: TrendingUp, title: 'Revenue Growth', value: '32%', desc: 'Average revenue increase in 3 months', color: 'bg-emerald-600' },
                { icon: Clock, title: 'Time Saved', value: '15hrs', desc: 'Per week on admin tasks', color: 'bg-blue-600' },
                { icon: Star, title: 'Satisfaction', value: '4.9/5', desc: 'Average rating from hall owners', color: 'bg-amber-500' },
                { icon: HeadphonesIcon, title: 'Support', value: '24/7', desc: 'Customer support availability', color: 'bg-violet-600' },
              ].map((item) => (
                <div key={item.title} className="bg-white rounded-2xl p-6 shadow-card border border-slate-100">
                  <div className={`w-10 h-10 ${item.color} rounded-xl flex items-center justify-center mb-4`}>
                    <item.icon size={18} className="text-white" />
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{item.value}</p>
                  <p className="text-sm font-semibold text-slate-700 mt-1">{item.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-display font-bold text-slate-900 mb-4">Simple, transparent pricing</h2>
            <p className="text-lg text-slate-500">Choose the plan that fits your hall's needs</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan) => (
              <div key={plan.name} className={`rounded-2xl p-8 border-2 relative ${plan.highlight ? 'border-brand-500 shadow-elevated' : 'border-slate-100 shadow-card'}`}>
                {plan.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-600 text-white text-xs font-semibold px-4 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
                <p className="text-sm text-slate-500 mt-1 mb-6">{plan.desc}</p>
                <div className="flex items-end gap-1 mb-8">
                  <span className="text-4xl font-display font-bold text-slate-900">{plan.price}</span>
                  <span className="text-slate-400 text-sm mb-1">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 size={15} className="text-brand-600 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/login" className={`block text-center py-3 rounded-xl text-sm font-semibold transition-all ${plan.highlight ? 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-brand-600">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-display font-bold text-white mb-4">
            Ready to transform your hall management?
          </h2>
          <p className="text-brand-200 text-lg mb-10">
            Join 500+ hall owners who've streamlined their operations with HallFlow.
          </p>
          <Link href="/login" className="inline-flex items-center gap-2 bg-white text-brand-700 font-semibold text-base px-8 py-4 rounded-2xl hover:bg-brand-50 transition-all shadow-lg hover:-translate-y-0.5">
            Get Started Today
            <ArrowRight size={18} />
          </Link>
          <p className="text-brand-300 text-sm mt-4">Free 14-day trial · No credit card required</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
                <Building2 size={14} className="text-white" />
              </div>
              <span className="font-display text-white font-semibold">HallFlow</span>
            </div>
            <p className="text-sm">© {new Date().getFullYear()} HallFlow. Built for Indian marriage halls.</p>
            <div className="flex gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy</a>
              <a href="#" className="hover:text-white transition-colors">Terms</a>
              <a href="#" className="hover:text-white transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
