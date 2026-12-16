import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Plus, Pencil, Trash2, Search, CalendarCheck, AstryxPagination } from '../../components/astryx';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getAttendance, getRequests } from '../../store/slices/hrSlice';
import { submitMakerRequest } from '../../services/hrService';
import type { Attendance } from '../../types';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const attendanceValidationSchema = Yup.object({
  employeeId: Yup.string().trim().required('Employee ID is required (e.g. EMP-101)'),
  employeeName: Yup.string().trim().required('Employee name is required'),
  date: Yup.string().trim().required('Date is required'),
  checkIn: Yup.string().trim().required('Check-in time is required (e.g. 09:30 AM or -)'),
  checkOut: Yup.string().trim().required('Check-out time is required (e.g. 06:30 PM or -)'),
  status: Yup.string()
    .oneOf(['Present', 'Absent', 'Half-Day'])
    .required('Attendance status is required'),
});

const AttendancePage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { attendance, attendancePagination, loading } = useAppSelector((state) => state.hr);

  const isMaker = user?.role === 'MAKER';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Present' | 'Absent' | 'Half-Day'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Attendance | null>(null);
  const [deletingItem, setDeletingItem] = useState<Attendance | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(getAttendance({ page: currentPage, limit: pageSize, search: searchTerm }));
  }, [dispatch, currentPage, pageSize, searchTerm]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      employeeId: editingItem?.employeeId || '',
      employeeName: editingItem?.employeeName || '',
      date: editingItem?.date || new Date().toISOString().split('T')[0],
      checkIn: editingItem?.checkIn || '09:30 AM',
      checkOut: editingItem?.checkOut || '06:30 PM',
      status: editingItem?.status || ('Present' as 'Present' | 'Absent' | 'Half-Day'),
    },
    validationSchema: attendanceValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!user) return;
      setSubmitting(true);
      try {
        if (editingItem) {
          const updatedPayload: Attendance = {
            ...editingItem,
            ...values,
          };
          await submitMakerRequest({
            module: 'Attendance',
            action: 'UPDATE',
            targetId: editingItem.id,
            makerName: user.name,
            oldData: editingItem,
            newData: updatedPayload,
          });
          toast.success('Attendance update request submitted for approval!');
        } else {
          const newId = `att-${Date.now()}`;
          const createPayload: Attendance = {
            id: newId,
            ...values,
          };
          await submitMakerRequest({
            module: 'Attendance',
            action: 'CREATE',
            targetId: newId,
            makerName: user.name,
            oldData: null,
            newData: createPayload,
          });
          toast.success('New Attendance request submitted for approval!');
        }
        dispatch(getRequests());
        resetForm();
        setIsFormOpen(false);
        setEditingItem(null);
      } catch {
        toast.error('Failed to submit Maker request');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleOpenAdd = () => {
    setEditingItem(null);
    formik.resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: Attendance) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || !user) return;
    setSubmitting(true);
    try {
      await submitMakerRequest({
        module: 'Attendance',
        action: 'DELETE',
        targetId: deletingItem.id,
        makerName: user.name,
        oldData: deletingItem,
        newData: null,
      });
      toast.success('Delete request submitted for Checker approval!');
      dispatch(getRequests());
      setDeletingItem(null);
    } catch {
      toast.error('Failed to submit delete request');
    } finally {
      setSubmitting(false);
    }
  };

  const items = (Array.isArray(attendance) ? attendance : []).filter(
    (item) => statusFilter === 'ALL' || item.status === statusFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Attendance</h1>
            <p className="text-xs text-slate-500">
              Track daily employee check-in, check-out, and presence records
            </p>
          </div>
        </div>

        {isMaker && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            Add Attendance
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by employee name, ID, or date (YYYY-MM-DD)..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | 'Present' | 'Absent' | 'Half-Day')
          }
          className="px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="ALL">All Statuses</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Half-Day">Half-Day</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Emp ID</th>
                <th className="py-3 px-4">Employee Name</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Check In</th>
                <th className="py-3 px-4">Check Out</th>
                <th className="py-3 px-4">Status</th>
                {isMaker && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isMaker ? 7 : 6} className="py-8 text-center text-slate-400">
                    Loading attendance logs...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={isMaker ? 7 : 6} className="py-8 text-center text-slate-400">
                    No attendance records found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{item.employeeId}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.employeeName}</td>
                    <td className="py-3 px-4 text-slate-600">{item.date}</td>
                    <td className="py-3 px-4 text-slate-600">{item.checkIn}</td>
                    <td className="py-3 px-4 text-slate-600">{item.checkOut}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    {isMaker && (
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Request Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Request Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <AstryxPagination
          currentPage={currentPage}
          totalItems={attendancePagination.total}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingItem ? 'Request Attendance Update' : 'Request New Attendance Entry'}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Employee ID</label>
              <input
                name="employeeId"
                type="text"
                placeholder="EMP-101"
                value={formik.values.employeeId}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.employeeId && formik.errors.employeeId && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.employeeId}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Employee Name</label>
              <input
                name="employeeName"
                type="text"
                placeholder="Aarav Sharma"
                value={formik.values.employeeName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.employeeName && formik.errors.employeeName && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.employeeName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
              <input
                name="date"
                type="date"
                value={formik.values.date}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.date && formik.errors.date && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.date}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <select
                name="status"
                value={formik.values.status}
                onChange={formik.handleChange}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Present">Present</option>
                <option value="Absent">Absent</option>
                <option value="Half-Day">Half-Day</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Check In</label>
              <input
                name="checkIn"
                type="text"
                placeholder="09:30 AM"
                value={formik.values.checkIn}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.checkIn && formik.errors.checkIn && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.checkIn}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Check Out</label>
              <input
                name="checkOut"
                type="text"
                placeholder="06:30 PM"
                value={formik.values.checkOut}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.checkOut && formik.errors.checkOut && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.checkOut}</p>
              )}
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg"
            >
              {submitting ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Confirm Delete Request"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Submit a <strong className="text-rose-600">DELETE</strong> request for{' '}
            <strong className="text-slate-900">{deletingItem?.employeeName}</strong> ({deletingItem?.date})?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingItem(null)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
            >
              {submitting ? 'Submitting...' : 'Submit Delete Request'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AttendancePage;
