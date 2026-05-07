import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Blogs } from './pages/Blogs';
import { Services } from './pages/Services';
import { Shop } from './pages/Shop';
import { Opportunities } from './pages/Opportunities';
import { Users } from './pages/Users';
import { Settings } from './pages/Settings';

const ProtectedRoute = ({ children, requireEditor, requireAdmin }: { children: React.ReactNode, requireEditor?: boolean, requireAdmin?: boolean }) => {
  const { user, profile, loading, isAdmin, isEditor } = useAuth();
  
  if (loading) return null;
  if (!user) return <Navigate to="/login" />;
  
  if (requireAdmin && !isAdmin) return <Navigate to="/" />;
  if (requireEditor && !isEditor) return <Navigate to="/" />;
  
  return <Layout>{children}</Layout>;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route path="/" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/services" element={
            <ProtectedRoute requireEditor>
              <Services />
            </ProtectedRoute>
          } />

          <Route path="/shop" element={
            <ProtectedRoute requireEditor>
              <Shop />
            </ProtectedRoute>
          } />

          <Route path="/opportunities" element={
            <ProtectedRoute requireEditor>
              <Opportunities />
            </ProtectedRoute>
          } />
          
          <Route path="/blogs" element={
            <ProtectedRoute requireEditor>
              <Blogs />
            </ProtectedRoute>
          } />
          
          <Route path="/users" element={
            <ProtectedRoute requireAdmin>
              <Users />
            </ProtectedRoute>
          } />
          
          <Route path="/settings" element={
            <ProtectedRoute requireAdmin>
              <Settings />
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
