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
import { fetchDashboardSummary, fetchModuleRecords } from '../../services/hrService';
import { fetchAllRequests, fetchAuditHistory } from '../../services/makerCheckerService';

interface HrState {
  summary: DashboardSummary | null;
  employees: Employee[];
  employeeTypes: EmployeeType[];
  departments: Department[];
  designations: Designation[];
  attendance: Attendance[];
  requests: MakerCheckerRequest[];
  auditLogs: AuditRecord[];
  loading: boolean;
  error: string | null;
}

const initialState: HrState = {
  summary: null,
  employees: [],
  employeeTypes: [],
  departments: [],
  designations: [],
  attendance: [],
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

export const getEmployees = createAsyncThunk('hr/getEmployees', async (_, { rejectWithValue }) => {
  try {
    return await fetchModuleRecords<Employee>('/employees');
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load employees');
  }
});

export const getEmployeeTypes = createAsyncThunk('hr/getEmployeeTypes', async (_, { rejectWithValue }) => {
  try {
    return await fetchModuleRecords<EmployeeType>('/employee-types');
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load employee types');
  }
});

export const getDepartments = createAsyncThunk('hr/getDepartments', async (_, { rejectWithValue }) => {
  try {
    return await fetchModuleRecords<Department>('/departments');
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load departments');
  }
});

export const getDesignations = createAsyncThunk('hr/getDesignations', async (_, { rejectWithValue }) => {
  try {
    return await fetchModuleRecords<Designation>('/designations');
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load designations');
  }
});

export const getAttendance = createAsyncThunk('hr/getAttendance', async (_, { rejectWithValue }) => {
  try {
    return await fetchModuleRecords<Attendance>('/attendance');
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load attendance');
  }
});

export const getRequests = createAsyncThunk('hr/getRequests', async (_, { rejectWithValue }) => {
  try {
    return await fetchAllRequests();
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load pending requests');
  }
});

export const getAuditLogs = createAsyncThunk('hr/getAuditLogs', async (_, { rejectWithValue }) => {
  try {
    return await fetchAuditHistory();
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to load audit history');
  }
});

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
      .addCase(getEmployees.fulfilled, (state, action) => { state.loading = false; state.employees = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getEmployees.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getEmployeeTypes.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getEmployeeTypes.fulfilled, (state, action) => { state.loading = false; state.employeeTypes = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getEmployeeTypes.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getDepartments.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getDepartments.fulfilled, (state, action) => { state.loading = false; state.departments = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getDepartments.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getDesignations.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getDesignations.fulfilled, (state, action) => { state.loading = false; state.designations = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getDesignations.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getAttendance.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getAttendance.fulfilled, (state, action) => { state.loading = false; state.attendance = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getAttendance.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getRequests.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getRequests.fulfilled, (state, action) => { state.loading = false; state.requests = Array.isArray(action.payload) ? action.payload : []; })
      .addCase(getRequests.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(getAuditLogs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getAuditLogs.fulfilled, (state, action) => { state.loading = false; state.auditLogs = action.payload; })
      .addCase(getAuditLogs.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; });
  },
});

export default hrSlice.reducer;
