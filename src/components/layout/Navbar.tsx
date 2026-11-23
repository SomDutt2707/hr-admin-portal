import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, LogOut, UserCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logout } from '../../store/slices/authSlice';

interface NavbarProps {
  onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const getRoleBadgeClass = () => {
    if (user?.role === 'MAKER') {
      return 'bg-blue-50 text-blue-700 border-blue-200';
    }
    if (user?.role === 'CHECKER') {
      return 'bg-purple-50 text-purple-700 border-purple-200';
    }
    return 'bg-teal-50 text-teal-700 border-teal-200';
  };

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-slate-200">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <h2 className="text-sm sm:text-base font-semibold text-slate-800">
          Human Resource Master Data Management
        </h2>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <div className="flex items-center gap-2">
          <UserCircle className="w-6 h-6 text-slate-400 hidden sm:block" />
          <div className="text-right">
            <p className="text-xs sm:text-sm font-semibold text-slate-800 leading-tight">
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
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors"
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
