import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Zap, History, CreditCard, User, LogOut, Menu, X, ChevronRight, Shield, ArrowLeft } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../shared/hooks/redux';
import { logout } from '../store/slices/authSlice';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../shared/components';
import { ThemeToggle } from '../shared/components/ThemeToggle';

const userNavItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/recharge', icon: Zap, label: 'Recharge' },
  { to: '/my-recharges', icon: History, label: 'My Recharges' },
  { to: '/my-transactions', icon: CreditCard, label: 'Transactions' },
  { to: '/profile', icon: User, label: 'Profile' },
];

const Logo: React.FC = () => (
  <div className="flex items-center gap-3 px-4 py-1">
    <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
      <Zap size={18} className="text-white" />
    </div>
    <span className="font-display font-bold text-lg text-white">OmniCharge</span>
  </div>
);

export const Sidebar: React.FC<{ mobile?: boolean; onClose?: () => void }> = ({ mobile, onClose }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const navItems = user?.role === 'ROLE_ADMIN'
    ? [...userNavItems, { to: '/admin', icon: Shield, label: 'Admin Dashboard' }]
    : userNavItems;

  const handleLogoutClick = () => {
    setIsLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    setIsLogoutConfirmOpen(false);
    dispatch(logout());
    toast.success('Logged out successfully');
    onClose?.();
    navigate('/login');
  };

  const displayName = user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
  const initials = displayName?.[0]?.toUpperCase() || 'U';

  return (
    <div className={`flex flex-col h-full ${mobile ? '' : ''}`}>
      <div className="px-4 py-6 flex items-center justify-between">
        <Logo />
        {mobile && (
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onClose}
            className={({ isActive }) =>
              isActive ? 'sidebar-item-active flex' : 'sidebar-item flex'
            }
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-30" />
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-surface-border">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-surface-elevated mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-sm font-bold text-white">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[44px_minmax(0,1fr)] gap-2">
          <ThemeToggle compact />
          <button
            onClick={handleLogoutClick}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-red-300/15 px-3 text-sm font-medium text-accent-red transition-colors hover:bg-accent-red/10 hover:text-red-400"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
      <ConfirmDialog
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
        cancelText="No"
        confirmText="Yes"
        backdropClassName="bg-surface"
        hideBackgroundContent
      />
    </div>
  );
};

export const MobileSidebarToggle: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button onClick={onClick} className="theme-sidebar-toggle rounded-2xl border border-white/10 p-2 text-slate-300 shadow-[0_18px_40px_rgba(2,6,23,0.25)] backdrop-blur transition-colors hover:border-sky-300/25 hover:text-white">
    <Menu size={20} />
  </button>
);

// ── Admin Sidebar ─────────────────────────────────────────────────────────────
const adminNavItems = [
  { to: '/admin', icon: LayoutDashboard, label: 'Overview', exact: true },
  { to: '/admin/users', icon: User, label: 'Users' },
  { to: '/admin/operators', icon: Zap, label: 'Operators' },
  { to: '/admin/plans', icon: CreditCard, label: 'Plans' },
  { to: '/admin/transactions', icon: CreditCard, label: 'Transactions' },
  { to: '/admin/recharges', icon: History, label: 'Recharges' },
];

export const AdminSidebar: React.FC<{ mobile?: boolean; onClose?: () => void }> = ({ mobile, onClose }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((s) => s.auth);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  const handleLogoutClick = () => {
    setIsLogoutConfirmOpen(true);
  };

  const handleConfirmLogout = () => {
    setIsLogoutConfirmOpen(false);
    dispatch(logout());
    toast.success('Logged out');
    onClose?.();
    navigate('/login');
  };

  const displayName = user?.fullName || `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
  const initials = displayName?.[0]?.toUpperCase() || 'A';

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-6 flex items-center justify-between">
        <Logo />
        {mobile && (
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X size={20} />
          </button>
        )}
      </div>
      <div className="px-3 mb-4">
        <span className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-widest">Admin Panel</span>
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {adminNavItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            onClick={onClose}
            className={({ isActive }) => isActive ? 'sidebar-item-active flex' : 'sidebar-item flex'}
          >
            <Icon size={18} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-30" />
          </NavLink>
        ))}
        <NavLink
          to="/dashboard"
          onClick={onClose}
          className={({ isActive }) => isActive ? 'sidebar-item-active flex' : 'sidebar-item flex'}
        >
          <ArrowLeft size={18} />
          <span className="flex-1">Back to Dashboard</span>
          <ChevronRight size={14} className="opacity-30" />
        </NavLink>
      </nav>
      <div className="p-4 border-t border-surface-border">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-surface-elevated mb-2">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-sm font-bold text-amber-400">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white truncate">{displayName}</p>
            <span className="text-xs text-amber-400 font-medium">Administrator</span>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-[44px_minmax(0,1fr)] gap-2">
          <ThemeToggle compact />
          <button
            onClick={handleLogoutClick}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-red-300/15 px-3 text-sm font-medium text-accent-red transition-colors hover:bg-accent-red/10 hover:text-red-400"
          >
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </div>
      <ConfirmDialog
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
        cancelText="No"
        confirmText="Yes"
        backdropClassName="bg-surface"
        hideBackgroundContent
      />
    </div>
  );
};

// ── Mobile drawer ─────────────────────────────────────────────────────────────
export const MobileDrawer: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  isAdmin?: boolean;
}> = ({ isOpen, onClose, isAdmin }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="theme-sidebar-shell absolute bottom-0 left-0 top-0 w-72 border-r border-white/10 animate-slide-in-right">
        {isAdmin ? <AdminSidebar mobile onClose={onClose} /> : <Sidebar mobile onClose={onClose} />}
      </div>
    </div>
  );
};

export const SidebarWrapper: React.FC<{ isAdmin?: boolean }> = ({ isAdmin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="theme-sidebar-shell fixed bottom-0 left-0 top-0 hidden w-64 min-h-screen flex-col border-r border-white/10 shadow-[0_24px_70px_rgba(2,6,23,0.28)] lg:flex">
        {isAdmin ? <AdminSidebar /> : <Sidebar />}
      </aside>

      {/* Mobile top bar toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-40">
        <MobileSidebarToggle onClick={() => setMobileOpen(true)} />
      </div>

      {/* Mobile drawer */}
      <MobileDrawer isOpen={mobileOpen} onClose={() => setMobileOpen(false)} isAdmin={isAdmin} />
    </>
  );
};
