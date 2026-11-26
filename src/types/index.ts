export type UserRole = 'MAKER' | 'CHECKER' | 'VIEWER';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface DashboardSummary {
  totalEmployees: number;
  totalDepartments: number;
  totalDesignations: number;
  pendingRequests: number;
}

export interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  department: string;
  designation: string;
  employeeType: string;
  salary: number;
  status: 'Active' | 'Inactive';
}

export interface EmployeeType {
  id: string;
  code: string;
  name: string;
  description: string;
  workingHours: number;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  headOfDepartment: string;
  budget: number;
}

export interface Designation {
  id: string;
  code: string;
  title: string;
  department: string;
  level: number;
}

export interface Attendance {
  id: string;
  employeeId: string;
  employeeName: string;
  date: string;
  checkIn: string;
  checkOut: string;
  status: 'Present' | 'Absent' | 'Half-Day';
}

export type ModuleName =
  | 'Employees'
  | 'Employee Types'
  | 'Departments'
  | 'Designations'
  | 'Attendance';

export type RequestAction = 'CREATE' | 'UPDATE' | 'DELETE';
export type RequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface MakerCheckerRequest {
  id: string;
  module: ModuleName;
  action: RequestAction;
  targetId: string;
  makerName: string;
  createdAt: string;
  reviewedAt?: string;
  status: RequestStatus;
  oldData: Record<string, any> | null;
  newData: Record<string, any> | null;
  checkerName?: string;
  remarks?: string;
  actionDate?: string;
}

export interface AuditRecord {
  id: string;
  requestId: string;
  module: ModuleName;
  action: RequestAction;
  makerName: string;
  checkerName: string;
  status: 'APPROVED' | 'REJECTED';
  remarks: string;
  actionDate: string;
}
