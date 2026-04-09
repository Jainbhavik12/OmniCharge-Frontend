import React, { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { toggleThemeMode } from '../../store/slices/themeSlice';

export const ThemeToggle: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const dispatch = useAppDispatch();
  const theme = useAppSelector((s) => s.theme.mode);
  const [isSwitching, setIsSwitching] = useState(false);

  const toggleTheme = () => {
    setIsSwitching(true);
    dispatch(toggleThemeMode());
    window.setTimeout(() => setIsSwitching(false), 240);
  };

  const targetLabel = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
  const buttonLabel = isSwitching ? 'Switching...' : targetLabel;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className={`theme-sidebar-toggle inline-flex items-center rounded-2xl border border-white/10 text-slate-300 backdrop-blur transition-all duration-200 hover:border-sky-300/25 hover:text-white hover:shadow-[0_20px_44px_rgba(14,165,233,0.18)] ${
        compact
          ? 'h-11 w-11 justify-center shadow-[0_12px_28px_rgba(2,6,23,0.16)]'
          : 'gap-3 px-3 py-2 shadow-[0_18px_40px_rgba(2,6,23,0.18)]'
      }`}
    >
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </span>
      {!compact && <span className="text-sm font-semibold tracking-[0.08em] text-slate-200">{buttonLabel}</span>}
    </button>
  );
};
