import { AttendanceHistoryPage } from '@/features/attendance/AttendanceHistoryPage';
import { CheckInPage } from '@/features/attendance/CheckInPage';
import { EmployeeAttendancesPage } from '@/features/attendance/EmployeeAttendancesPage';
import { MonitoringPage } from '@/features/attendance/MonitoringPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProfilePage } from '@/features/auth/ProfilePage';
import { EmployeeEditPage } from '@/features/employee/EmployeeEditPage';
import { EmployeeListPage } from '@/features/employee/EmployeeListPage';
import { Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { RequireAuth } from './RequireAuth';
import { RoleRedirect } from './RoleRedirect';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <RequireAuth>
            <AppLayout />
          </RequireAuth>
        }
      >
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/attendance"
          element={
            <RequireAuth roles={['EMPLOYEE']}>
              <CheckInPage />
            </RequireAuth>
          }
        />
        <Route
          path="/attendance/history"
          element={
            <RequireAuth roles={['EMPLOYEE']}>
              <AttendanceHistoryPage />
            </RequireAuth>
          }
        />
        <Route
          path="/monitoring"
          element={
            <RequireAuth roles={['HRD']}>
              <MonitoringPage />
            </RequireAuth>
          }
        />
        <Route
          path="/employees"
          element={
            <RequireAuth roles={['HRD']}>
              <EmployeeListPage />
            </RequireAuth>
          }
        />
        <Route
          path="/employees/:id/edit"
          element={
            <RequireAuth roles={['HRD']}>
              <EmployeeEditPage />
            </RequireAuth>
          }
        />
        <Route
          path="/employees/:id/attendances"
          element={
            <RequireAuth roles={['HRD']}>
              <EmployeeAttendancesPage />
            </RequireAuth>
          }
        />
      </Route>

      <Route path="/" element={<RoleRedirect />} />
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  );
}
