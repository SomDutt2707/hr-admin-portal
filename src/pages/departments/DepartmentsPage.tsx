import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Plus, Pencil, Trash2, Search, Building2, AstryxPagination } from '../../components/astryx';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { getDepartments, getRequests } from '../../store/slices/hrSlice';
import { submitMakerRequest } from '../../services/hrService';
import type { Department } from '../../types';
import Modal from '../../components/common/Modal';

const departmentValidationSchema = Yup.object({
  code: Yup.string().trim().required('Department code is required (e.g. DEPT-04)'),
  name: Yup.string().trim().required('Department name is required'),
  headOfDepartment: Yup.string().trim().required('Head of Department is required'),
  budget: Yup.number()
    .typeError('Budget must be a number')
    .positive('Budget must be greater than 0')
    .required('Budget is required'),
});

const DepartmentsPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { departments, departmentsPagination, loading } = useAppSelector((state) => state.hr);

  const isMaker = user?.role === 'MAKER';

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Department | null>(null);
  const [deletingItem, setDeletingItem] = useState<Department | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(getDepartments({ page: currentPage, limit: pageSize, search: searchTerm }));
  }, [dispatch, currentPage, pageSize, searchTerm]);

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      code: editingItem?.code || '',
      name: editingItem?.name || '',
      headOfDepartment: editingItem?.headOfDepartment || '',
      budget: editingItem?.budget || 1000000,
    },
    validationSchema: departmentValidationSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!user) return;
      setSubmitting(true);
      try {
        if (editingItem) {
          const updatedPayload: Department = {
            ...editingItem,
            ...values,
            budget: Number(values.budget),
          };
          await submitMakerRequest({
            module: 'Departments',
            action: 'UPDATE',
            targetId: editingItem.id,
            makerName: user.name,
            oldData: editingItem,
            newData: updatedPayload,
          });
          toast.success('Department update request submitted for approval!');
        } else {
          const newId = `dept-${Date.now()}`;
          const createPayload: Department = {
            id: newId,
            ...values,
            budget: Number(values.budget),
          };
          await submitMakerRequest({
            module: 'Departments',
            action: 'CREATE',
            targetId: newId,
            makerName: user.name,
            oldData: null,
            newData: createPayload,
          });
          toast.success('New Department request submitted for approval!');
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

  const handleOpenEdit = (item: Department) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem || !user) return;
    setSubmitting(true);
    try {
      await submitMakerRequest({
        module: 'Departments',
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

  const items = Array.isArray(departments) ? departments : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Departments</h1>
            <p className="text-xs text-slate-500">
              Manage organizational departments, heads, and annual budgets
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
            Add Department
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by code, department name, or head..."
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Department Name</th>
                <th className="py-3 px-4">Head of Department</th>
                <th className="py-3 px-4">Annual Budget</th>
                {isMaker && <th className="py-3 px-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
              {loading ? (
                <tr>
                  <td colSpan={isMaker ? 5 : 4} className="py-8 text-center text-slate-400">
                    Loading departments...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={isMaker ? 5 : 4} className="py-8 text-center text-slate-400">
                    No departments found.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-800">{item.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">{item.name}</td>
                    <td className="py-3 px-4 text-slate-600">{item.headOfDepartment}</td>
                    <td className="py-3 px-4 font-medium text-slate-800">
                      ₹{item.budget.toLocaleString('en-IN')}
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
          totalItems={departmentsPagination.total}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingItem ? 'Request Department Update' : 'Request New Department'}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department Code</label>
              <input
                name="code"
                type="text"
                placeholder="DEPT-04"
                value={formik.values.code}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.code && formik.errors.code && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.code}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department Name</label>
              <input
                name="name"
                type="text"
                placeholder="Marketing"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
              {formik.touched.name && formik.errors.name && (
                <p className="mt-1 text-xs text-rose-600">{formik.errors.name}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Head of Department
            </label>
            <input
              name="headOfDepartment"
              type="text"
              placeholder="Neha Kapoor"
              value={formik.values.headOfDepartment}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            {formik.touched.headOfDepartment && formik.errors.headOfDepartment && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.headOfDepartment}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Annual Budget (₹)
            </label>
            <input
              name="budget"
              type="number"
              value={formik.values.budget}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
            {formik.touched.budget && formik.errors.budget && (
              <p className="mt-1 text-xs text-rose-600">{formik.errors.budget}</p>
            )}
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
            <strong className="text-slate-900">{deletingItem?.name}</strong> ({deletingItem?.code})?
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

export default DepartmentsPage;
