import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import LoginPage from './pages/auth/LoginPage';
import UnauthorizedPage from './pages/unauthorized/UnauthorizedPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import EmployeesPage from './pages/employees/EmployeesPage';
import EmployeeTypesPage from './pages/employeeTypes/EmployeeTypesPage';
import DepartmentsPage from './pages/departments/DepartmentsPage';
import DesignationsPage from './pages/designations/DesignationsPage';
import AttendancePage from './pages/attendance/AttendancePage';
import MakerCheckerPage from './pages/makerChecker/MakerCheckerPage';
import AuditHistoryPage from './pages/audit/AuditHistoryPage';

const App: React.FC = () => {
  useEffect(() => {
    if (localStorage.getItem('hr_portal_theme') === 'dark') {
      document.documentElement.classList.add('dark');
    }
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route element={<ProtectedRoute allowedRoles={['MAKER', 'CHECKER', 'VIEWER']} />}>
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/employee-types" element={<EmployeeTypesPage />} />
            <Route path="/departments" element={<DepartmentsPage />} />
            <Route path="/designations" element={<DesignationsPage />} />
            <Route path="/attendance" element={<AttendancePage />} />

            <Route element={<ProtectedRoute allowedRoles={['MAKER', 'CHECKER']} />}>
              <Route path="/maker-checker" element={<MakerCheckerPage />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={['MAKER', 'CHECKER', 'VIEWER']} />}>
              <Route path="/audit" element={<AuditHistoryPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
