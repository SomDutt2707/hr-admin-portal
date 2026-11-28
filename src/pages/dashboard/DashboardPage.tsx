import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Building2,
  Briefcase,
  Clock,
  ArrowRight,
  CheckCircle2,
  Eye,
  FilePlus2,
  AstryxBanner,
  AstryxCalendar,
  AstryxAvatar,
} from '../../components/astryx';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getDashboardSummary, getRequests } from '../../store/slices/hrSlice';
import StatusBadge from '../../components/common/StatusBadge';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { summary, requests, loading } = useAppSelector((state) => state.hr);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    dispatch(getDashboardSummary());
    dispatch(getRequests());
  }, [dispatch]);

  const statCards = [
    {
      title: 'Total Employees',
      value: summary?.totalEmployees ?? 0,
      icon: <Users className="w-6 h-6 text-blue-600" />,
      bg: 'bg-blue-50',
      link: '/employees',
    },
    {
      title: 'Departments',
      value: summary?.totalDepartments ?? 0,
      icon: <Building2 className="w-6 h-6 text-indigo-600" />,
      bg: 'bg-indigo-50',
      link: '/departments',
    },
    {
      title: 'Designations',
      value: summary?.totalDesignations ?? 0,
      icon: <Briefcase className="w-6 h-6 text-emerald-600" />,
      bg: 'bg-emerald-50',
      link: '/designations',
    },
    {
      title: 'Pending Requests',
      value: summary?.pendingRequests ?? 0,
      icon: <Clock className="w-6 h-6 text-amber-600" />,
      bg: 'bg-amber-50',
      link: user?.role === 'VIEWER' ? '/audit' : '/maker-checker',
    },
  ];

  const recentRequests = (Array.isArray(requests) ? [...requests] : []).slice(-5).reverse();

  return (
    <div className="space-y-6">
      <AstryxBanner
        badge={`${user?.role || 'USER'} WORKSPACE`}
        title={`Welcome back, ${user?.name || 'Admin'}`}
        subtitle={
          user?.role === 'MAKER'
            ? 'Submit Create, Update, or Delete requests across HR master modules. Every change is queued for Checker verification.'
            : 'Review pending Maker submissions, verify field-level changes, and maintain compliant audit trails.'
        }
        variant={user?.role === 'CHECKER' ? 'success' : 'info'}
      />

      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <AstryxAvatar name={user?.name} role={user?.role} size="lg" />
          <div>
            <h2 className="text-base font-bold text-slate-900">{user?.name}</h2>
            <p className="text-xs text-slate-500">
              Active Role: <span className="font-semibold text-indigo-600">{user?.role}</span> • Selected Date: {selectedDate}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user?.role === 'MAKER' && (
            <>
              <Link
                to="/employees"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                Manage Employees
              </Link>
              <Link
                to="/maker-checker"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                View My Requests
                <ArrowRight className="w-4 h-4" />
              </Link>
            </>
          )}
          {user?.role === 'CHECKER' && (
            <Link
              to="/maker-checker"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-lg transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              Review Pending Queue
            </Link>
          )}
          <Link
            to="/audit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            Audit Trail
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{card.title}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {loading ? '...' : card.value}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${card.bg}`}>{card.icon}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              Recent Maker–Checker Activity
            </h3>
            <Link
              to="/maker-checker"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <th className="py-3 px-4 font-semibold">Request ID</th>
                  <th className="py-3 px-4 font-semibold">Module</th>
                  <th className="py-3 px-4 font-semibold">Action</th>
                  <th className="py-3 px-4 font-semibold">Maker</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-400">
                      No Maker–Checker requests recorded yet.
                    </td>
                  </tr>
                ) : (
                  recentRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-indigo-600">
                        {req.id}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">{req.module}</td>
                      <td className="py-3 px-4 text-slate-600">{req.action}</td>
                      <td className="py-3 px-4 text-slate-600">{req.makerName}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={req.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <AstryxCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
