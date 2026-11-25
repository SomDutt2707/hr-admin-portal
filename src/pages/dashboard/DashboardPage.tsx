import React, { useEffect } from 'react';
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
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getDashboardSummary, getRequests } from '../../store/slices/hrSlice';
import StatusBadge from '../../components/common/StatusBadge';

const DashboardPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { summary, requests, loading } = useAppSelector((state) => state.hr);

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
      <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            Welcome, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {user?.role === 'MAKER' &&
              'You can create, edit, or delete HR records. Every change goes to a Checker for approval.'}
            {user?.role === 'CHECKER' &&
              'You can review pending Maker requests, approve or reject changes, and inspect Audit History.'}
            {user?.role === 'VIEWER' &&
              'You have read-only access to all HR Master Data modules and the complete Audit History.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {user?.role === 'MAKER' && (
            <>
              <Link
                to="/employees"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <FilePlus2 className="w-4 h-4" />
                Manage Employees
              </Link>
              <Link
                to="/maker-checker"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                My Requests
              </Link>
            </>
          )}

          {user?.role === 'CHECKER' && (
            <>
              <Link
                to="/maker-checker"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                Review Pending ({summary?.pendingRequests ?? 0})
              </Link>
              <Link
                to="/audit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Audit History
              </Link>
            </>
          )}

          {user?.role === 'VIEWER' && (
            <>
              <Link
                to="/employees"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                View Employees
              </Link>
              <Link
                to="/audit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Audit History
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <Link
            key={card.title}
            to={card.link}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-indigo-300 transition-all flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-slate-500">{card.title}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {loading && !summary ? '...' : card.value}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-xl ${card.bg} flex items-center justify-center`}>
              {card.icon}
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm sm:text-base font-bold text-slate-800">
            Recent Maker–Checker Activity
          </h2>
          {user?.role !== 'VIEWER' ? (
            <Link
              to="/maker-checker"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          ) : (
            <Link
              to="/audit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              View Audit Logs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Maker</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {recentRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 px-4 text-center text-slate-400">
                    No activity requests found yet.
                  </td>
                </tr>
              ) : (
                recentRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{req.id}</td>
                    <td className="py-3 px-4 text-slate-700">{req.module}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.action} />
                    </td>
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
    </div>
  );
};

export default DashboardPage;
