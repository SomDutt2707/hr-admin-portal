import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from '../../components/astryx';
import { useAppSelector } from '../../store/store';

const UnauthorizedPage: React.FC = () => {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-6 sm:p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-rose-600">
          403 — Access Denied
        </p>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">
          Unauthorized Route
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
          Your current role (<strong className="text-slate-800">{user?.role || 'Guest'}</strong>) does
          not have permission to view this page.
        </p>

        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
