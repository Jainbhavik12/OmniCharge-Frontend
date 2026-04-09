import React from 'react';

import { Zap } from 'lucide-react';

const AuthLayout: React.FC<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
}> = ({ title, subtitle, children }) => (
  <div className="min-h-screen flex bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.14),_transparent_24%),radial-gradient(circle_at_bottom_right,_rgba(251,191,36,0.1),_transparent_22%)]">
    {/* Left panel - decorative */}
    <div className="auth-showcase relative hidden overflow-hidden border-r border-white/10 p-12 lg:flex lg:w-1/2 lg:flex-col lg:items-center lg:justify-center">
      {/* Glowing orbs */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-brand/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-48 w-48 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand/5 rounded-full blur-3xl" />

      <div className="relative z-10 text-center">
        <div className="w-20 h-20 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-glow-lg mx-auto mb-8">
          <Zap size={36} className="text-white" />
        </div>
        <h1 className="font-display text-4xl font-bold text-white mb-4">OmniCharge</h1>
        <p className="text-slate-400 text-lg max-w-sm">
          The smartest way to manage mobile recharges. Fast, secure, and effortless.
        </p>

        <div className="mt-12 grid grid-cols-3 gap-4">
          {[
            { label: 'Operators', value: '50+' },
            { label: 'Plans', value: '200+' },
            { label: 'Users', value: '10K+' },
          ].map((s) => (
            <div key={s.label} className="auth-metric-card rounded-2xl border border-white/10 p-4 backdrop-blur">
              <div className="font-display text-2xl font-bold gradient-text">{s.value}</div>
              <div className="text-xs text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Right panel - form */}
    <div className="flex flex-1 flex-col items-center justify-center p-6 lg:p-12">
      {/* Mobile logo */}
      <div className="flex items-center gap-3 mb-8 lg:hidden">
        <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
          <Zap size={20} className="text-white" />
        </div>
        <span className="font-display font-bold text-xl text-white">OmniCharge</span>
      </div>

      <div className="page-shell w-full max-w-md animate-slide-up">
        <div className="relative z-10 p-6 sm:p-8">
          <div className="section-kicker mb-6">Secure Access</div>
          <div className="mb-8">
          <h2 className="font-display text-3xl font-bold text-white">{title}</h2>
          <p className="text-slate-400 mt-2">{subtitle}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  </div>
);

export default AuthLayout;
