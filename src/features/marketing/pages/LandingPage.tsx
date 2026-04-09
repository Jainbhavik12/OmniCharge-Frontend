import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  UserCog,
  Zap,
} from 'lucide-react';
import { useAppSelector } from '../../../shared/hooks/redux';
import { getInitialTheme, setTheme, type Theme } from '../../../shared/theme';

type FeatureItem = {
  id: string;
  title: string;
  subtitle: string;
  points: string[];
  icon: React.ReactNode;
};

const featureItems: FeatureItem[] = [
  {
    id: 'recharge',
    title: 'Smart Recharge Flow',
    subtitle: 'Pick operator, compare plans, and pay in one smooth flow.',
    points: [
      'Operator-wise plan listing with quick search',
      'Fast checkout with payment verification',
      'Clear recharge success/failure feedback',
    ],
    icon: <Zap size={18} className="text-brand" />,
  },
  {
    id: 'tracking',
    title: 'Live Tracking and History',
    subtitle: 'Stay in control with transparent status and transaction history.',
    points: [
      'My Recharges with real-time status labels',
      'My Transactions with amount and payment method details',
      'Simple filters and searchable admin records',
    ],
    icon: <CreditCard size={18} className="text-brand" />,
  },
  {
    id: 'admin',
    title: 'Admin Control Center',
    subtitle: 'Manage users, plans, operators, recharges, and transactions.',
    points: [
      'Admin dashboard for platform-level visibility',
      'Role management and moderation actions',
      'Debounced search across admin management pages',
    ],
    icon: <UserCog size={18} className="text-brand" />,
  },
];

const faqs = [
  {
    q: 'Can I recharge from any operator in one account?',
    a: 'Yes. OmniCharge is designed for multi-operator plan discovery and recharge from a single account.',
  },
  {
    q: 'How do I track recharge and payment status?',
    a: 'Use My Recharges and My Transactions pages. You can see status, amount, and payment metadata clearly.',
  },
  {
    q: 'Is there a separate experience for admins?',
    a: 'Yes. Admins get dedicated pages for users, operators, plans, transactions, and recharge operations.',
  },
];

const LandingPage: React.FC = () => {
  const { isAuthenticated, user } = useAppSelector((s) => s.auth);
  const [activeFeature, setActiveFeature] = useState<FeatureItem>(featureItems[0]);
  const [openFaq, setOpenFaq] = useState(0);
  const [theme, setCurrentTheme] = useState<Theme>(getInitialTheme);

  const ctaPath = isAuthenticated ? (user?.role === 'ROLE_ADMIN' ? '/admin' : '/dashboard') : '/signup';
  const ctaLabel = isAuthenticated ? 'Open Dashboard' : 'Create Account';
  const handleThemeToggle = () => {
    const nextTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    setCurrentTheme(nextTheme);
  };

  return (
    <div className="min-h-screen animate-fade-in">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.18),_transparent_26%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.14),_transparent_24%),linear-gradient(135deg,_rgba(7,12,28,0.98),_rgba(15,23,42,0.96))]" />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/55 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
              <Zap size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-lg sm:text-xl text-white">OmniCharge</span>
          </Link>
          <div className="w-full sm:w-auto grid grid-cols-3 sm:flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={handleThemeToggle}
              className="btn-ghost text-sm flex items-center justify-center gap-2 px-2 sm:px-4"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            <Link to="/login" className="btn-ghost text-sm text-center">Login</Link>
            <Link to={ctaPath} className="btn-primary text-xs sm:text-sm px-3 sm:px-4 py-2 flex items-center justify-center gap-2 whitespace-nowrap">
              {ctaLabel} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-10">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <div className="section-kicker mb-5">
                <Sparkles size={14} /> Recharge Platform for Users and Admins
              </div>
              <h1 className="font-display text-3xl sm:text-5xl leading-tight font-bold text-white">
                Manage recharges, payments, and history without friction.
              </h1>
              <p className="text-slate-400 mt-5 text-base sm:text-lg max-w-xl">
                OmniCharge combines quick operator plan discovery, secure payment flow, and complete transaction
                visibility in one modern dashboard.
              </p>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 mt-8">
                <Link to={ctaPath} className="btn-primary px-6 py-3 inline-flex items-center justify-center gap-2">
                  {ctaLabel} <ArrowRight size={16} />
                </Link>
                <Link to="/login/otp" className="btn-ghost px-5 py-3 inline-flex items-center justify-center gap-2">
                  Try OTP Login
                </Link>
              </div>
            </div>

            <div className="card overflow-hidden p-0">
              <div className="border-b border-white/10 bg-slate-950/30 p-5">
                <p className="text-xs uppercase tracking-widest text-slate-500 mb-1">Platform Highlights</p>
                <p className="text-white font-semibold">Built for speed, clarity, and control</p>
              </div>
              <div className="p-5 space-y-3">
                {[
                  { icon: <ShieldCheck size={16} className="text-accent-green" />, text: 'Secure checkout and verification flow' },
                  { icon: <LayoutDashboard size={16} className="text-brand" />, text: 'User dashboard with recharge and spend insights' },
                  { icon: <UserCog size={16} className="text-accent-amber" />, text: 'Admin controls for plans, users, and operations' },
                ].map((item) => (
                  <div key={item.text} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-slate-950/30 p-3">
                    <div className="mt-0.5">{item.icon}</div>
                    <p className="text-sm text-slate-300">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">Explore Features</p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-5">Interactive product overview</h2>
              <div className="space-y-3">
                {featureItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveFeature(item)}
                    className={`w-full text-left rounded-2xl border p-4 transition-all ${
                      activeFeature.id === item.id
                        ? 'border-brand/50 bg-brand/10'
                        : 'border-surface-border bg-surface-card hover:border-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center">{item.icon}</div>
                      <div>
                        <p className="text-white font-semibold">{item.title}</p>
                        <p className="text-sm text-slate-400">{item.subtitle}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="card">
              <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">Selected Module</p>
              <h3 className="font-display text-2xl text-white font-bold mb-4">{activeFeature.title}</h3>
              <ul className="space-y-3">
                {activeFeature.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CheckCircle2 size={17} className="text-accent-green mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300 text-sm">{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-5 border-t border-surface-border">
                <Link to={ctaPath} className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5">
                  Start with OmniCharge <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="card">
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">How It Works</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-6">From sign-in to successful recharge</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { title: '1. Sign in securely', desc: 'Use password or OTP login flow to access your account.' },
                { title: '2. Select plan and pay', desc: 'Choose an operator plan, review details, and complete checkout.' },
                { title: '3. Track everything', desc: 'See recharge outcome and payment history in dedicated pages.' },
              ].map((step) => (
                <div key={step.title} className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
                  <p className="text-white font-semibold mb-2">{step.title}</p>
                  <p className="text-slate-400 text-sm">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 pb-16">
          <div className="card">
            <p className="text-xs uppercase tracking-widest text-slate-500 mb-2">FAQ</p>
            <h2 className="font-display text-2xl font-bold text-white mb-4">Common questions</h2>
            <div className="space-y-2">
              {faqs.map((item, idx) => (
                <div key={item.q} className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/30">
                  <button
                    onClick={() => setOpenFaq((prev) => (prev === idx ? -1 : idx))}
                    className="w-full px-4 py-3 flex items-center justify-between text-left"
                  >
                    <span className="text-sm font-semibold text-white pr-3">{item.q}</span>
                    <ChevronDown
                      size={16}
                      className={`text-slate-400 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-4 text-sm text-slate-400">
                      {item.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
