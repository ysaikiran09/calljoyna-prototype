import { Link, useLocation } from 'react-router-dom';
import { Phone, LayoutDashboard, Sun, Moon, Zap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      <header
        className="sticky top-0 z-20 border-b backdrop-blur-xl"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border)', opacity: 0.97 }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow-blue">
              <Zap size={16} className="text-white" fill="white" />
            </div>
            <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--text-1)' }}>
              Call<span className="text-brand-500">Joyna</span>
            </span>
          </Link>

          {/* Nav */}
          <nav className="flex items-center gap-1">
            <NavLink to="/" active={pathname === '/'} icon={<LayoutDashboard size={15} />} label="Dashboard" />
            <NavLink to="/call/active" active={pathname === '/call/active'} icon={<Phone size={15} />} label="Live Call" />
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggle}
              className="btn-ghost w-9 h-9 flex items-center justify-center rounded-xl"
              title="Toggle theme"
            >
              {theme === 'dark'
                ? <Sun size={16} className="text-amber-400" />
                : <Moon size={16} className="text-brand-500" />
              }
            </button>
            <Link to="/call/active" className="btn-primary flex items-center gap-2 text-sm">
              <Phone size={14} /> New Call
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 animate-fade-in">
        {children}
      </main>
    </div>
  );
}

function NavLink({ to, active, icon, label }: { to: string; active: boolean; icon: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
        active
          ? 'bg-brand-500/15 text-brand-500 dark:text-brand-400'
          : 'hover:bg-[var(--bg-secondary)] text-[var(--text-2)] hover:text-[var(--text-1)]'
      }`}
    >
      {icon}{label}
    </Link>
  );
}
