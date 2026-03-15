import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// Pages
import HomePage from './pages/HomePage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboard from './pages/AdminDashboard';
import UploadPage from './pages/UploadPage';
import VerifyPage from './pages/VerifyPage';
import CertificateViewPage from './pages/CertificateViewPage';
import NotFoundPage from './pages/NotFoundPage';

const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/verify" element={<VerifyPage />} />
          <Route path="/certificate/:certificateId" element={<CertificateViewPage />} />

          {/* Admin-protected routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireAdmin>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/upload"
            element={
              <ProtectedRoute requireAdmin>
                <UploadPage />
              </ProtectedRoute>
            }
          />

          {/* Legacy redirect */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>

        {/* Toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0f0f2e',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              fontFamily: '"DM Sans", sans-serif',
              fontSize: '14px',
            },
            success: {
              iconTheme: { primary: '#c9a84c', secondary: '#0a0a1f' },
            },
            error: {
              iconTheme: { primary: '#f87171', secondary: '#0a0a1f' },
            },
            duration: 4000,
          }}
        />
      </Router>
    </AuthProvider>
  );
};

export default App;
