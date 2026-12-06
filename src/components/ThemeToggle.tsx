import { Moon, Sun } from 'lucide-react';
import { LIGHT_THEME_ENABLED, useTheme } from '../lib/theme';

/** Switches between the dark (default) and light theme. Choice is stored in localStorage only. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  if (!LIGHT_THEME_ENABLED) return null;
  const isLight = theme === 'light';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:border-electric-sky hover:text-electric-sky focus:outline-none focus-visible:ring-2 focus-visible:ring-electric-sky ${className}`}
    >
      {isLight ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
    </button>
  );
}
