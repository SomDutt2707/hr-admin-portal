import api from './api';
import type {
  DashboardSummary,
  ModuleName,
  RequestAction,
  MakerCheckerRequest,
} from '../types';

const REQUESTS_STORAGE_KEY = 'hr_portal_requests';

const MODULE_STORAGE_KEYS: Record<string, string> = {
  '/employees': 'hr_portal_employees',
  '/employee-types': 'hr_portal_employee_types',
  '/departments': 'hr_portal_departments',
  '/designations': 'hr_portal_designations',
  '/attendance': 'hr_portal_attendance',
};

const DEFAULT_MODULE_DATA: Record<string, any[]> = {
  '/employees': [
    {
      id: 'EMP-101',
      employeeId: 'EMP-101',
      fullName: 'Aarav Sharma',
      email: 'aarav.sharma@company.com',
      department: 'Engineering',
      designation: 'Senior Software Engineer',
      employeeType: 'Full-Time',
      salary: 95000,
      status: 'Active',
    },
    {
      id: 'EMP-102',
      employeeId: 'EMP-102',
      fullName: 'Priya Verma',
      email: 'priya.verma@company.com',
      department: 'Human Resources',
      designation: 'HR Manager',
      employeeType: 'Full-Time',
      salary: 78000,
      status: 'Active',
    },
    {
      id: 'EMP-103',
      employeeId: 'EMP-103',
      fullName: 'Rohan Mehta',
      email: 'rohan.mehta@company.com',
      department: 'Finance',
      designation: 'Financial Analyst',
      employeeType: 'Contract',
      salary: 65000,
      status: 'Active',
    },
  ],
  '/employee-types': [
    { id: 'ET-01', code: 'FT-01', name: 'Full-Time', description: 'Permanent full-time payroll staff', status: 'Active' },
    { id: 'ET-02', code: 'CT-02', name: 'Contract', description: 'Fixed-term contractual consultants', status: 'Active' },
    { id: 'ET-03', code: 'IN-03', name: 'Intern', description: 'Trainee and graduate interns', status: 'Active' },
  ],
  '/departments': [
    { id: 'DEPT-01', code: 'DEPT-01', name: 'Engineering', headOfDepartment: 'Vikram Malhotra', budget: 500000 },
    { id: 'DEPT-02', code: 'DEPT-02', name: 'Human Resources', headOfDepartment: 'Priya Verma', budget: 200000 },
    { id: 'DEPT-03', code: 'DEPT-03', name: 'Finance', headOfDepartment: 'Neha Kapoor', budget: 300000 },
  ],
  '/designations': [
    { id: 'DES-01', code: 'DES-01', title: 'Senior Software Engineer', department: 'Engineering', level: 'L4' },
    { id: 'DES-02', code: 'DES-02', title: 'HR Manager', department: 'Human Resources', level: 'M1' },
    { id: 'DES-03', code: 'DES-03', title: 'Financial Analyst', department: 'Finance', level: 'L3' },
  ],
  '/attendance': [
    { id: 'ATT-01', employeeId: 'EMP-101', employeeName: 'Aarav Sharma', date: '2026-11-25', checkIn: '09:15', checkOut: '18:10', status: 'Present' },
    { id: 'ATT-02', employeeId: 'EMP-102', employeeName: 'Priya Verma', date: '2026-11-25', checkIn: '09:30', checkOut: '18:30', status: 'Present' },
    { id: 'ATT-03', employeeId: 'EMP-103', employeeName: 'Rohan Mehta', date: '2026-11-25', checkIn: '-', checkOut: '-', status: 'Leave' },
  ],
};

export const getStoredModuleList = <T = any>(endpoint: string): T[] => {
  const key = MODULE_STORAGE_KEYS[endpoint];
  if (!key) return [];
  const raw = localStorage.getItem(key);
  if (!raw) {
    const seed = DEFAULT_MODULE_DATA[endpoint] || [];
    localStorage.setItem(key, JSON.stringify(seed));
    return seed as T[];
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : (DEFAULT_MODULE_DATA[endpoint] || []);
  } catch {
    return (DEFAULT_MODULE_DATA[endpoint] || []) as T[];
  }
};

export const saveStoredModuleList = (endpoint: string, list: any[]) => {
  const key = MODULE_STORAGE_KEYS[endpoint];
  if (key) {
    localStorage.setItem(key, JSON.stringify(list));
  }
};

const DEFAULT_REQUESTS: MakerCheckerRequest[] = [
  {
    id: 'REQ-1001',
    module: 'Employees',
    action: 'CREATE',
    targetId: 'EMP-105',
    makerName: 'Rahul Sharma (Maker)',
    createdAt: '2026-11-21T10:30:00Z',
    status: 'PENDING',
    oldData: null,
    newData: {
      id: 'EMP-105',
      employeeId: 'EMP-105',
      fullName: 'Karan Nair',
      email: 'karan.nair@company.com',
      department: 'Engineering',
      designation: 'Senior Developer',
      employeeType: 'Full-Time',
      salary: 80000,
      status: 'Active',
    },
  },
  {
    id: 'REQ-1002',
    module: 'Departments',
    action: 'UPDATE',
    targetId: 'DEPT-01',
    makerName: 'Rahul Sharma (Maker)',
    createdAt: '2026-11-21T11:15:00Z',
    status: 'PENDING',
    oldData: {
      id: 'DEPT-01',
      code: 'DEPT-01',
      name: 'Engineering',
      headOfDepartment: 'Vikram Malhotra',
      budget: 500000,
    },
    newData: {
      id: 'DEPT-01',
      code: 'DEPT-01',
      name: 'Engineering',
      headOfDepartment: 'Vikram Malhotra',
      budget: 650000,
    },
  },
];

export const getStoredRequests = (): MakerCheckerRequest[] => {
  const raw = localStorage.getItem(REQUESTS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(DEFAULT_REQUESTS));
    return DEFAULT_REQUESTS;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_REQUESTS;
  } catch {
    return DEFAULT_REQUESTS;
  }
};

export const saveStoredRequests = (list: MakerCheckerRequest[]) => {
  localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(list));
};

export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const employees = await fetchModuleRecords('/employees');
  const departments = await fetchModuleRecords('/departments');
  const designations = await fetchModuleRecords('/designations');
  const requests = getStoredRequests();

  return {
    totalEmployees: employees.length,
    totalDepartments: departments.length,
    totalDesignations: designations.length,
    pendingRequests: requests.filter((item) => item.status === 'PENDING').length,
  };
};

export const fetchModuleRecords = async <T>(endpoint: string): Promise<T[]> => {
  const key = MODULE_STORAGE_KEYS[endpoint];
  const existing = key ? localStorage.getItem(key) : null;
  const res = await api.get<T[]>(endpoint).catch(() => null);

  // Only seed from Mockoon if localStorage has never been initialized yet
  if (!existing && res && Array.isArray(res.data) && res.data.length > 0) {
    saveStoredModuleList(endpoint, res.data);
    return res.data;
  }
  return getStoredModuleList<T>(endpoint);
};

export const submitMakerRequest = async (params: {
  module: ModuleName;
  action: RequestAction;
  targetId: string;
  makerName: string;
  oldData: Record<string, any> | null;
  newData: Record<string, any> | null;
}): Promise<MakerCheckerRequest> => {
  const requestId = `REQ-${Math.floor(1000 + Math.random() * 9000)}`;
  const payload: MakerCheckerRequest = {
    id: requestId,
    module: params.module,
    action: params.action,
    targetId: params.targetId,
    makerName: params.makerName,
    createdAt: new Date().toISOString(),
    status: 'PENDING',
    oldData: params.oldData,
    newData: params.newData,
  };

  await api.post('/activities', payload).catch(() => null);

  const current = getStoredRequests();
  saveStoredRequests([payload, ...current]);

  return payload;
};
