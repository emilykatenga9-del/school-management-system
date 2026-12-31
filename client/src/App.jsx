import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import InstallApp from './components/InstallApp.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AcademicDashboard from './pages/AcademicDashboard.jsx';
import AccountantDashboard from './pages/AccountantDashboard.jsx';
import RegistrarDashboard from './pages/RegistrarDashboard.jsx';
import GuardianDashboard from './pages/GuardianDashboard.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter><InstallApp />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/student" element={<ProtectedRoute role="student"><Dashboard /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute role="teacher"><Dashboard /></ProtectedRoute>} />
          <Route path="/guardian" element={<ProtectedRoute role="guardian"><GuardianDashboard /></ProtectedRoute>} />
<Route path="/academic" element={<ProtectedRoute role="academic"><AcademicDashboard /></ProtectedRoute>} />
<Route path="/accountant" element={<ProtectedRoute role="accountant"><AccountantDashboard /></ProtectedRoute>} />
<Route path="/registrar" element={<ProtectedRoute role="registrar"><RegistrarDashboard /></ProtectedRoute>} />
          <Route path="/admin/login" element={<AdminLogin />} /><Route path="/admin" element={<AdminDashboard />} /><Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
















