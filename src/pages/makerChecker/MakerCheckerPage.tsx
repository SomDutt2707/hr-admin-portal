import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  AstryxPagination,
} from '../../components/astryx';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getRequests, getDashboardSummary, getEmployees, getEmployeeTypes, getDepartments, getDesignations, getAttendance } from '../../store/slices/hrSlice';
import { reviewMakerRequest } from '../../services/makerCheckerService';
import type { MakerCheckerRequest } from '../../types';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const MakerCheckerPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { requests, loading } = useAppSelector((state) => state.hr);

  const isChecker = user?.role === 'CHECKER';

  const [statusTab, setStatusTab] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('PENDING');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [selectedRequest, setSelectedRequest] = useState<MakerCheckerRequest | null>(null);
  const [remarks, setRemarks] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    dispatch(getRequests());
  }, [dispatch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusTab, searchTerm]);

  const handleOpenReview = (req: MakerCheckerRequest) => {
    setSelectedRequest(req);
    setRemarks(req.remarks || '');
  };

  const handleDecision = async (decision: 'APPROVED' | 'REJECTED') => {
    if (!selectedRequest || !user) return;

    if (decision === 'REJECTED' && !remarks.trim()) {
      toast.error('Please enter rejection remarks before rejecting a request.');
      return;
    }

    setProcessing(true);
    try {
      await reviewMakerRequest(selectedRequest, {
        decision,
        checkerName: user.name,
        remarks: remarks.trim() || (decision === 'APPROVED' ? 'Approved by Checker' : ''),
      });
      toast.success(
        decision === 'APPROVED'
          ? `Request ${selectedRequest.id} approved and master data updated!`
          : `Request ${selectedRequest.id} rejected.`
      );
      dispatch(getRequests());
      dispatch(getDashboardSummary());
      dispatch(getEmployees({ page: 1, limit: 5 }));
      dispatch(getEmployeeTypes({ page: 1, limit: 5 }));
      dispatch(getDepartments({ page: 1, limit: 5 }));
      dispatch(getDesignations({ page: 1, limit: 5 }));
      dispatch(getAttendance({ page: 1, limit: 5 }));
      setSelectedRequest(null);
      setRemarks('');
    } catch {
      toast.error('Failed to process Maker–Checker decision.');
    } finally {
      setProcessing(false);
    }
  };

  const filteredRequests = (Array.isArray(requests) ? [...requests] : [])
    .reverse()
    .filter((req) => {
      const matchesTab = statusTab === 'ALL' || req.status === statusTab;
      const matchesSearch =
        req.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.module.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.makerName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesTab && matchesSearch;
    });

  const paginatedRequests = filteredRequests.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const pendingCount = (Array.isArray(requests) ? requests : []).filter((r) => r.status === 'PENDING').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              {isChecker ? 'Pending Approvals Queue' : 'My Submitted Requests'}
            </h1>
            <p className="text-xs text-slate-500">
              {isChecker
                ? 'Inspect Old vs New data snapshots and approve or reject Maker requests'
                : 'Track the approval status of all changes you submitted'}
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold self-start sm:self-auto">
          <Clock className="w-4 h-4" />
          <span>{pendingCount} Pending</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                statusTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search ID, module, maker..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Request ID</th>
                <th className="py-3 px-4">Module</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Submitted By</th>
                <th className="py-3 px-4">Submitted At</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Loading Maker–Checker requests...
                  </td>
                </tr>
              ) : paginatedRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No requests found under "{statusTab}" filter.
                  </td>
                </tr>
              ) : (
                paginatedRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{req.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-700">{req.module}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.action} />
                    </td>
                    <td className="py-3 px-4 text-slate-600">{req.makerName}</td>
                    <td className="py-3 px-4 text-slate-500 text-xs">
                      {new Date(req.createdAt).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={req.status} />
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleOpenReview(req)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {isChecker && req.status === 'PENDING' ? 'Review' : 'Details'}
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
          totalItems={filteredRequests.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={Boolean(selectedRequest)}
        onClose={() => setSelectedRequest(null)}
        title={`Request Review — ${selectedRequest?.id || ''}`}
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500">Module:</span>{' '}
                <strong className="text-slate-800">{selectedRequest.module}</strong>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Action:</span>
                <StatusBadge status={selectedRequest.action} />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">Status:</span>
                <StatusBadge status={selectedRequest.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-1.5 bg-rose-50 border-b border-slate-200 text-xs font-bold text-rose-700">
                  Old Data (Before)
                </div>
                <pre className="p-3 text-[11px] text-slate-700 bg-white overflow-x-auto max-h-48">
                  {selectedRequest.oldData
                    ? JSON.stringify(selectedRequest.oldData, null, 2)
                    : 'No previous record (New Create)'}
                </pre>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-3 py-1.5 bg-emerald-50 border-b border-slate-200 text-xs font-bold text-emerald-700">
                  New Data (After)
                </div>
                <pre className="p-3 text-[11px] text-slate-700 bg-white overflow-x-auto max-h-48">
                  {selectedRequest.newData
                    ? JSON.stringify(selectedRequest.newData, null, 2)
                    : 'Record will be deleted'}
                </pre>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Checker Remarks {isChecker && selectedRequest.status === 'PENDING' && '(Required for Reject)'}
              </label>
              <textarea
                rows={2}
                disabled={!(isChecker && selectedRequest.status === 'PENDING')}
                placeholder={
                  isChecker && selectedRequest.status === 'PENDING'
                    ? 'Enter approval note or reason for rejection...'
                    : 'No remarks recorded'
                }
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>

            {isChecker && selectedRequest.status === 'PENDING' ? (
              <div className="pt-3 flex justify-end gap-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleDecision('REJECTED')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 rounded-lg"
                >
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => handleDecision('APPROVED')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 rounded-lg"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {processing ? 'Processing...' : 'Approve & Apply'}
                </button>
              </div>
            ) : (
              <div className="pt-3 flex justify-end border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MakerCheckerPage;
