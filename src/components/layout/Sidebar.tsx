import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserCog,
  Building2,
  Briefcase,
  CalendarCheck,
  CheckSquare,
  History,
  X,
  ShieldCheck,
} from '../astryx';
import { useAppSelector } from '../../store/store';
import type { UserRole } from '../../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAppSelector((state) => state.auth);
  const role = user?.role;

  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: 'Employees',
      path: '/employees',
      icon: <Users className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: 'Employee Types',
      path: '/employee-types',
      icon: <UserCog className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: 'Departments',
      path: '/departments',
      icon: <Building2 className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: 'Designations',
      path: '/designations',
      icon: <Briefcase className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: 'Attendance',
      path: '/attendance',
      icon: <CalendarCheck className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
    {
      label: role === 'CHECKER' ? 'Pending Approvals' : 'My Requests',
      path: '/maker-checker',
      icon: <CheckSquare className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER'],
    },
    {
      label: 'Audit History',
      path: '/audit',
      icon: <History className="w-5 h-5" />,
      roles: ['MAKER', 'CHECKER', 'VIEWER'],
    },
  ];

  const allowedItems = navItems.filter((item) =>
    role ? item.roles.includes(role) : false
  );

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/50 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-100 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-5 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-7 h-7 text-indigo-400" />
            <div>
              <h1 className="text-base font-bold tracking-wide text-white leading-none">
                HR Admin
              </h1>
              <span className="text-[11px] text-slate-400">
                Maker–Checker Portal
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {allowedItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 text-xs text-slate-400">
          <p className="font-medium text-slate-300">Role Access Mode</p>
          <p className="mt-0.5">
            Logged in as <span className="text-indigo-400 font-semibold">{role}</span>
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
