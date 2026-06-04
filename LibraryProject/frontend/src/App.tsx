import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { BookCatalog } from './pages/BookCatalog';
import { BookDetails } from './pages/BookDetails';
import { DigitalLibrary } from './pages/DigitalLibrary';
import { Profile } from './pages/Profile';
import { BorrowHistory } from './pages/BorrowHistory';
import { Reservations } from './pages/Reservations';
import { IssueReturn } from './pages/IssueReturn';
import { UserManagement } from './pages/UserManagement';
import { Reports } from './pages/Reports';
import { SecurityLogs } from './pages/SecurityLogs';

export default function App() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#0b0c14] text-brand-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-current border-t-transparent" />
      </div>
    );
  }

  const publicRoutes = ['/', '/login', '/register', '/forgot-password', '/reset-password'];
  const isPublicPage = publicRoutes.includes(location.pathname);

  // Redirect authenticated user away from auth pages to dashboard
  if (isAuthenticated && ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname)) {
    return <Navigate to="/dashboard" replace />;
  }

  // Redirect anonymous user attempting to view protected resources
  if (!isAuthenticated && !isPublicPage) {
    return <Navigate to="/login" replace />;
  }

  if (isPublicPage) {
    return (
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc] dark:bg-[#0b0c14] text-slate-800 dark:text-slate-100 font-sans relative overflow-hidden transition-colors duration-300">
      {/* Decorative ambient background spheres */}
      <div className="absolute top-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-brand-500/5 dark:bg-brand-500/10 blur-[125px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-purple-500/5 dark:bg-purple-500/10 blur-[125px] pointer-events-none" />

      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex flex-1 overflow-hidden relative z-10">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 ${location.pathname === '/profile' ? 'overflow-y-auto md:overflow-hidden' : 'overflow-y-auto'}`}>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/catalog" element={<BookCatalog />} />
            <Route path="/catalog/:id" element={<BookDetails />} />
            <Route path="/digital-library" element={<DigitalLibrary />} />
            <Route path="/profile" element={<Profile />} />
            
            {/* Student routes */}
            <Route path="/history" element={<BorrowHistory />} />
            <Route path="/reservations" element={<Reservations />} />
            
            {/* Librarian/Admin routes */}
            <Route path="/issue-return" element={<IssueReturn />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/reports" element={<Reports />} />
            
            {/* Admin only */}
            <Route path="/logs" element={<SecurityLogs />} />
            
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
