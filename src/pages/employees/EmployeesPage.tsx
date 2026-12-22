import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Plus, Pencil, Trash2, Search, Users, AstryxPagination } from '../../components/astryx';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getEmployees, getRequests } from '../../store/slices/hrSlice';
import { submitMakerRequest } from '../../services/hrService';
import type { Employee } from '../../types';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

const STRICT_EMAIL_REGEX = /^(?!\.)(?!.*\.\.)[a-zA-Z0-9._%+-]+(?<!\.)@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

const EmployeesPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { employees, employeesPagination, loading } = useAppSelector((state) => state.hr);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Active' | 'Inactive'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [deletingEmployee, setDeletingEmployee] = useState<Employee | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isMaker = user?.role === 'MAKER';

  useEffect(() => {
    dispatch(getEmployees({ page: currentPage, limit: pageSize, search: searchTerm }));
  }, [dispatch, currentPage, pageSize, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const employeeValidationSchema = Yup.object({
    employeeId: Yup.string()
      .trim()
      .required('Employee ID is required (e.g. EMP-105)')
      .test('unique-emp-id', 'Employee ID already exists', (val) => {
        if (!val) return true;
        return !(employees || []).some(
          (e) =>
            (e?.employeeId || '').toLowerCase() === val.trim().toLowerCase() &&
            e?.id !== editingEmployee?.id
        );
      }),
    fullName: Yup.string()
      .trim()
      .min(2, 'Minimum 2 characters required')
      .required('Full name is required'),
    email: Yup.string()
      .trim()
      .required('Email is required')
      .matches(STRICT_EMAIL_REGEX, 'Enter a valid email with domain (e.g. amit@company.com)')
      .test('unique-email', 'This email is already registered to another employee', (val) => {
        if (!val) return true;
        return !(employees || []).some(
          (e) =>
            (e?.email || '').toLowerCase() === val.trim().toLowerCase() &&
            e?.id !== editingEmployee?.id
        );
      }),
    department: Yup.string().trim().required('Department is required'),
    designation: Yup.string().trim().required('Designation is required'),
    employeeType: Yup.string().trim().required('Employee type is required'),
    salary: Yup.number()
      .typeError('Salary must be a number')
      .positive('Salary must be greater than 0')
      .required('Salary is required'),
    status: Yup.string().oneOf(['Active', 'Inactive']).required('Status is required'),
  });

  const formik = useFormik({
    enableReinitialize: true,
    validateOnChange: true,
    validateOnBlur: true,
    initialValues: {
      employeeId: editingEmployee?.employeeId || '',
      fullName: editingEmployee?.fullName || '',
      email: editingEmployee?.email || '',
      department: editingEmployee?.department || 'Engineering',
      designation: editingEmployee?.designation || 'Software Engineer',
      employeeType: editingEmployee?.employeeType || 'Full-Time',
      salary: editingEmployee?.salary || 50000,
      status: editingEmployee?.status || ('Active' as 'Active' | 'Inactive'),
    },
    validationSchema: employeeValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!user) return;
      setSubmitting(true);
      try {
        if (editingEmployee) {
          const updatedPayload: Employee = {
            ...editingEmployee,
            ...values,
            email: values.email.trim().toLowerCase(),
          };
          const req = await submitMakerRequest({
            module: 'Employees',
            action: 'UPDATE',
            targetId: editingEmployee.id,
            oldData: editingEmployee,
            newData: updatedPayload,
            makerName: user.name,
          });
          toast.success(`Update request submitted for approval (ID: ${req.id})`);
        } else {
          const newPayload: Employee = {
            id: `emp-${Date.now()}`,
            ...values,
            email: values.email.trim().toLowerCase(),
          };
          const req = await submitMakerRequest({
            module: 'Employees',
            action: 'CREATE',
            targetId: newPayload.id,
            oldData: null,
            newData: newPayload,
            makerName: user.name,
          });
          toast.success(`Create request submitted for approval (ID: ${req.id})`);
        }
        dispatch(getRequests());
        resetForm();
        setIsFormOpen(false);
        setEditingEmployee(null);
      } catch {
        toast.error('Failed to submit employee request');
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEmployee(null);
    formik.resetForm();
  };

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    formik.resetForm();
    setIsFormOpen(true);
  };

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee || !user) return;
    setSubmitting(true);
    try {
      const req = await submitMakerRequest({
        module: 'Employees',
        action: 'DELETE',
        targetId: deletingEmployee.id,
        oldData: deletingEmployee,
        newData: null,
        makerName: user.name,
      });
      toast.success(`Delete request submitted for approval (ID: ${req.id})`);
      dispatch(getRequests());
      setDeletingEmployee(null);
    } catch {
      toast.error('Failed to submit delete request');
    } finally {
      setSubmitting(false);
    }
  };

  const paginatedEmployees =
    statusFilter === 'ALL'
      ? employees || []
      : (employees || []).filter((emp) => emp.status === statusFilter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Employees</h1>
            <p className="text-xs text-slate-500">
              Manage employee master profiles and salaries
            </p>
          </div>
        </div>

        {isMaker && (
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Employee
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, ID, email, or department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | 'Active' | 'Inactive')}
          className="px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="ALL">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <th className="py-3 px-4 font-semibold">Emp ID</th>
                <th className="py-3 px-4 font-semibold">Employee</th>
                <th className="py-3 px-4 font-semibold">Department</th>
                <th className="py-3 px-4 font-semibold">Designation</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Salary</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                {isMaker && <th className="py-3 px-4 font-semibold text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={isMaker ? 8 : 7} className="py-8 text-center text-slate-400">
                    Loading employees...
                  </td>
                </tr>
              ) : paginatedEmployees.length === 0 ? (
                <tr>
                  <td colSpan={isMaker ? 8 : 7} className="py-8 text-center text-slate-400">
                    No employee records match your search.
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{emp.employeeId}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium text-slate-800">{emp.fullName}</p>
                      <p className="text-xs text-slate-400">{emp.email}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{emp.department}</td>
                    <td className="py-3 px-4 text-slate-700">{emp.designation}</td>
                    <td className="py-3 px-4 text-slate-600">{emp.employeeType}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      ₹{Number(emp.salary || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={emp.status} />
                    </td>
                    {isMaker && (
                      <td className="py-3 px-4 text-right space-x-1">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(emp)}
                          className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"
                          title="Request Update"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingEmployee(emp)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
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
          totalItems={
            statusFilter === 'ALL' ? employeesPagination.total : paginatedEmployees.length
          }
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingEmployee ? 'Request Employee Update' : 'Request New Employee'}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Employee ID</label>
              <input
                name="employeeId"
                type="text"
                placeholder="EMP-105"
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
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                name="fullName"
                type="text"
                placeholder="Amit Verma"
                value={formik.values.fullName}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.fullName && formik.errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.fullName}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Work Email</label>
            <input
              name="email"
              type="text"
              placeholder="amit@company.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            {formik.touched.email && formik.errors.email && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.email}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input
                name="department"
                type="text"
                value={formik.values.department}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.department && formik.errors.department && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.department}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
              <input
                name="designation"
                type="text"
                value={formik.values.designation}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.designation && formik.errors.designation && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.designation}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Employee Type</label>
              <input
                name="employeeType"
                type="text"
                value={formik.values.employeeType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.employeeType && formik.errors.employeeType && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.employeeType}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Salary (₹)</label>
              <input
                name="salary"
                type="number"
                value={formik.values.salary}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.salary && formik.errors.salary && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.salary}</p>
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
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={handleCloseForm}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit for Approval'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        title="Confirm Delete Request"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to submit a deletion request for{' '}
            <strong className="text-slate-900">{deletingEmployee?.fullName}</strong> (
            {deletingEmployee?.employeeId})?
          </p>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeletingEmployee(null)}
              className="px-4 py-2 text-xs sm:text-sm font-medium text-slate-600 bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Delete Request'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default EmployeesPage;
