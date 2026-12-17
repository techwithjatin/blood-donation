import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/common/Navbar';
import BrandLogo from './components/common/BrandLogo';
import ProtectedRoute from './components/common/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FindDonors from './pages/FindDonors';
import EmergencyRequest from './pages/EmergencyRequest';
import DonorDashboard from './pages/donor/DonorDashboard';
import RequesterDashboard from './pages/requester/RequesterDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col justify-between font-sans">
            <Navbar />

            <main className="flex-1">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/find-donors" element={<FindDonors />} />
                <Route path="/emergency-request" element={<EmergencyRequest />} />

                {/* Protected Role-Based Routes */}
                <Route
                  path="/donor/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['DONOR']}>
                      <DonorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/requester/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['REQUESTER']}>
                      <RequesterDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/dashboard"
                  element={
                    <ProtectedRoute allowedRoles={['ADMIN']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>

            {/* Clean Healthcare Footer */}
            <footer className="bg-white border-t border-slate-200/80 py-8 text-xs text-slate-500">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
                <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
                  <BrandLogo size="sm" showSubtitle={false} />
                  <span className="hidden sm:inline text-slate-300">|</span>
                  <span className="inline-flex items-center gap-1.5 text-slate-500 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Consent-first healthcare coordination directory
                  </span>
                </div>

                <div className="flex items-center gap-5 font-semibold text-slate-600">
                  <Link to="/find-donors" className="hover:text-brand-500 transition">
                    Find Donors
                  </Link>
                  <Link to="/emergency-request" className="hover:text-brand-500 transition">
                    Emergency Request
                  </Link>
                  <Link to="/register" className="hover:text-brand-500 transition">
                    Become a Donor
                  </Link>
                </div>

                <p className="text-slate-400">
                  &copy; {new Date().getFullYear()} BloodFinder. All rights reserved.
                </p>
              </div>
            </footer>
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
