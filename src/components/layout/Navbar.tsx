import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, Sun, Moon, AstryxAvatar } from '../astryx';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logout } from '../../store/slices/authSlice';

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('hr_portal_theme') === 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('hr_portal_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('hr_portal_theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getRoleBadgeClass = () => {
    if (user?.role === 'MAKER') {
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800';
    }
    if (user?.role === 'CHECKER') {
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800';
    }
    return 'bg-teal-50 text-teal-700 border-teal-200';
  };

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 sm:px-6 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 transition-colors">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-100">
          Human Resource Master Data Management
        </h2>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-4">
        <button
          type="button"
          onClick={() => setDarkMode((prev) => !prev)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-600 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle theme"
        >
          {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          <span className="hidden md:inline">{darkMode ? 'Light' : 'Dark'}</span>
        </button>

        <div className="flex items-center gap-2.5">
          <AstryxAvatar name={user?.name} role={user?.role} size="sm" />
          <div className="text-right">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-tight">
              {user?.name}
            </p>
            <span
              className={`inline-block mt-0.5 px-2 py-0.2 text-[10px] font-bold uppercase tracking-wider rounded border ${getRoleBadgeClass()}`}
            >
              {user?.role}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-rose-600 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 rounded-lg transition-colors"
          title="Logout"
        >
          <LogOut className="w-4 h-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
