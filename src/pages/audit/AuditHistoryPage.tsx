import React, { useEffect, useState } from 'react';
import { History, Search, Eye, AstryxPagination } from '../../components/astryx';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getRequests } from '../../store/slices/hrSlice';
import type { MakerCheckerRequest } from '../../types';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const AuditHistoryPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { requests, loading } = useAppSelector((state) => state.hr);

  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [inspectLog, setInspectLog] = useState<MakerCheckerRequest | null>(null);

  useEffect(() => {
    dispatch(getRequests());
  }, [dispatch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, moduleFilter, statusFilter]);

  const filteredLogs = (Array.isArray(requests) ? [...requests] : [])
    .reverse()
    .filter((log) => {
      const matchesModule = moduleFilter === 'ALL' || log.module === moduleFilter;
      const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
      const matchesSearch =
        log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.makerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.checkerName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.remarks || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesModule && matchesStatus && matchesSearch;
    });

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Audit History</h1>
            <p className="text-xs text-slate-500">
              Immutable compliance log of all Maker–Checker activities and decisions
            </p>
          </div>
        </div>

        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold self-start sm:self-auto">
          Total Logs: {filteredLogs.length}
        </span>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ID, Maker, Checker, remarks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
          />
        </div>

        <select
          value={moduleFilter}
          onChange={(e) => setModuleFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="ALL">All Modules</option>
          <option value="Employees">Employees</option>
          <option value="Employee Types">Employee Types</option>
          <option value="Departments">Departments</option>
          <option value="Designations">Designations</option>
          <option value="Attendance">Attendance</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED')
          }
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="ALL">All Outcomes</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="PENDING">Pending</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Log ID</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Maker</th>
                <th className="py-3 px-4">Checker</th>
                <th className="py-3 px-4">Outcome</th>
                <th className="py-3 px-4">Remarks</th>
                <th className="py-3 px-4 text-right">Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    Loading audit trail...
                  </td>
                </tr>
              ) : paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No audit logs match your filters.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{log.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">{log.module}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={log.action} />
                    </td>
                    <td className="py-3 px-4 text-slate-600">{log.makerName}</td>
                    <td className="py-3 px-4 text-slate-600">{log.checkerName || '—'}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={log.status} />
                    </td>
                    <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate">
                      {log.remarks || '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setInspectLog(log)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AstryxPagination
          currentPage={currentPage}
          totalItems={filteredLogs.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={Boolean(inspectLog)}
        onClose={() => setInspectLog(null)}
        title={`Audit Log Snapshot — ${inspectLog?.id || ''}`}
      >
        {inspectLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Module:</span>{' '}
                <strong className="text-slate-800">{inspectLog.module}</strong>
              </div>
              <div>
                <span className="text-slate-500">Target ID:</span>{' '}
                <strong className="text-slate-800">{inspectLog.targetId}</strong>
              </div>
              <div>
                <span className="text-slate-500">Maker:</span>{' '}
                <strong className="text-slate-800">{inspectLog.makerName}</strong>
              </div>
              <div>
                <span className="text-slate-500">Checker:</span>{' '}
                <strong className="text-slate-800">{inspectLog.checkerName || 'Pending'}</strong>
              </div>
              <div>
                <span className="text-slate-500">Created:</span>{' '}
                <span className="text-slate-700">
                  {new Date(inspectLog.createdAt).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Reviewed:</span>{' '}
                <span className="text-slate-700">
                  {inspectLog.reviewedAt
                    ? new Date(inspectLog.reviewedAt).toLocaleString('en-IN')
                    : 'Not yet reviewed'}
                </span>
              </div>
            </div>

            {inspectLog.remarks && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
                <strong>Checker Remarks:</strong> {inspectLog.remarks}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700">
                  Old Snapshot
                </div>
                <pre className="p-3 text-[11px] text-slate-700 bg-white overflow-x-auto max-h-48">
                  {inspectLog.oldData ? JSON.stringify(inspectLog.oldData, null, 2) : 'null'}
                </pre>
              </div>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-1.5 bg-slate-100 border-b border-slate-200 text-xs font-bold text-slate-700">
                  New Snapshot
                </div>
                <pre className="p-3 text-[11px] text-slate-700 bg-white overflow-x-auto max-h-48">
                  {inspectLog.newData ? JSON.stringify(inspectLog.newData, null, 2) : 'null'}
                </pre>
              </div>
            </div>

            <div className="pt-2 flex justify-end border-t border-slate-200">
              <button
                type="button"
                onClick={() => setInspectLog(null)}
                className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AuditHistoryPage;
