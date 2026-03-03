import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Appointments from './pages/Appointments';
import AddAppointment from './pages/AddAppointment';
import Patients from './pages/Patients';
import PatientDetails from './pages/PatientDetails';
import Reminders from './pages/Reminders';
import Settings from './pages/Settings';
import StaffPage from './pages/StaffPage';
import StaffCategories from './pages/StaffCategories';
import AddStaff from './pages/AddStaff';
import Billing from './pages/Billing';
import InvoiceDetail from './pages/InvoiceDetail';
import Unauthorized from './pages/Unauthorized';
import ChangePassword from './pages/ChangePassword';
import { Toaster } from 'react-hot-toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" />;

  // Redirect to password reset if required, unless already on that page
  if (user.passwordResetRequired && window.location.pathname !== '/change-password') {
    return <Navigate to="/change-password" />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" />;
  }

  return children as React.ReactElement;
};

const App: React.FC = () => {
  return (
    <Router>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/change-password" element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            } />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="patients" element={<Patients />} />
              <Route path="patients/:id" element={<PatientDetails />} />
              <Route
                path="staff"
                element={
                  <ProtectedRoute allowedRoles={['CLINIC_ADMIN']}>
                    <StaffPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="staff/add"
                element={
                  <ProtectedRoute allowedRoles={['CLINIC_ADMIN']}>
                    <AddStaff />
                  </ProtectedRoute>
                }
              />
              <Route
                path="staff/categories"
                element={
                  <ProtectedRoute allowedRoles={['CLINIC_ADMIN']}>
                    <StaffCategories />
                  </ProtectedRoute>
                }
              />
              <Route path="billing" element={<Billing />} />
              <Route path="billing/invoices/:id" element={<InvoiceDetail />} />
              <Route path="appointments" element={<Appointments />} />
              <Route path="appointments/add" element={<AddAppointment />} />
              <Route path="reminders" element={<Reminders />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </AuthProvider>
        <ReactQueryDevtools initialIsOpen={false} />
        <Toaster position="top-right" />
      </QueryClientProvider>
    </Router>
  );
};

export default App;
