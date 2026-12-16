import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type {
  DashboardSummary,
  Employee,
  EmployeeType,
  Department,
  Designation,
  Attendance,
  MakerCheckerRequest,
  AuditRecord,
} from '../../types';
import {
  fetchDashboardSummary,
  fetchModuleRecords,
  type PaginationQuery,
} from '../../services/hrService';
import {
  fetchAllRequests,
  fetchAuditHistory,
} from '../../services/makerCheckerService';

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

const initialPagination: PaginationMeta = {
  page: 1,
  limit: 5,
  total: 0,
};

interface HrState {
  summary: DashboardSummary | null;
  employees: Employee[];
  employeesPagination: PaginationMeta;
  employeeTypes: EmployeeType[];
  employeeTypesPagination: PaginationMeta;
  departments: Department[];
  departmentsPagination: PaginationMeta;
  designations: Designation[];
  designationsPagination: PaginationMeta;
  attendance: Attendance[];
  attendancePagination: PaginationMeta;
  requests: MakerCheckerRequest[];
  auditLogs: AuditRecord[];
  loading: boolean;
  error: string | null;
}

const initialState: HrState = {
  summary: null,
  employees: [],
  employeesPagination: { ...initialPagination },
  employeeTypes: [],
  employeeTypesPagination: { ...initialPagination },
  departments: [],
  departmentsPagination: { ...initialPagination },
  designations: [],
  designationsPagination: { ...initialPagination },
  attendance: [],
  attendancePagination: { ...initialPagination },
  requests: [],
  auditLogs: [],
  loading: false,
  error: null,
};

export const getDashboardSummary = createAsyncThunk(
  'hr/getDashboardSummary',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchDashboardSummary();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load dashboard summary');
    }
  }
);

export const getEmployees = createAsyncThunk(
  'hr/getEmployees',
  async (query: PaginationQuery | undefined, { rejectWithValue }) => {
    try {
      return await fetchModuleRecords<Employee>('/employees', query);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load employees');
    }
  }
);

export const getEmployeeTypes = createAsyncThunk(
  'hr/getEmployeeTypes',
  async (query: PaginationQuery | undefined, { rejectWithValue }) => {
    try {
      return await fetchModuleRecords<EmployeeType>('/employee-types', query);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load employee types');
    }
  }
);

export const getDepartments = createAsyncThunk(
  'hr/getDepartments',
  async (query: PaginationQuery | undefined, { rejectWithValue }) => {
    try {
      return await fetchModuleRecords<Department>('/departments', query);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load departments');
    }
  }
);

export const getDesignations = createAsyncThunk(
  'hr/getDesignations',
  async (query: PaginationQuery | undefined, { rejectWithValue }) => {
    try {
      return await fetchModuleRecords<Designation>('/designations', query);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load designations');
    }
  }
);

export const getAttendance = createAsyncThunk(
  'hr/getAttendance',
  async (query: PaginationQuery | undefined, { rejectWithValue }) => {
    try {
      return await fetchModuleRecords<Attendance>('/attendance', query);
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load attendance');
    }
  }
);

export const getRequests = createAsyncThunk(
  'hr/getRequests',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAllRequests();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load pending requests');
    }
  }
);

export const getAuditLogs = createAsyncThunk(
  'hr/getAuditLogs',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchAuditHistory();
    } catch (err: any) {
      return rejectWithValue(err.message || 'Failed to load audit history');
    }
  }
);

const hrSlice = createSlice({
  name: 'hr',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getDashboardSummary.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getDashboardSummary.fulfilled, (state, action) => { state.loading = false; state.summary = action.payload; })
      .addCase(getDashboardSummary.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getEmployees.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getEmployees.fulfilled, (state, action) => {
        state.loading = false;
        state.employees = action.payload.items;
        state.employeesPagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
        };
      })
      .addCase(getEmployees.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getEmployeeTypes.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getEmployeeTypes.fulfilled, (state, action) => {
        state.loading = false;
        state.employeeTypes = action.payload.items;
        state.employeeTypesPagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
        };
      })
      .addCase(getEmployeeTypes.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getDepartments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = action.payload.items;
        state.departmentsPagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
        };
      })
      .addCase(getDepartments.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getDesignations.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getDesignations.fulfilled, (state, action) => {
        state.loading = false;
        state.designations = action.payload.items;
        state.designationsPagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
        };
      })
      .addCase(getDesignations.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getAttendance.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getAttendance.fulfilled, (state, action) => {
        state.loading = false;
        state.attendance = action.payload.items;
        state.attendancePagination = {
          page: action.payload.page,
          limit: action.payload.limit,
          total: action.payload.total,
        };
      })
      .addCase(getAttendance.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getRequests.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getRequests.fulfilled, (state, action) => {
        state.loading = false;
        state.requests = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(getRequests.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getAuditLogs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getAuditLogs.fulfilled, (state, action) => { state.loading = false; state.auditLogs = action.payload; })
      .addCase(getAuditLogs.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export default hrSlice.reducer;
