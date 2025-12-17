
import React, { useEffect, useState } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { Leads } from './pages/Leads';
import { Deals } from './pages/Deals';
import { Tasks } from './pages/Tasks';
import { Customers } from './pages/Customers';
import { Reports } from './pages/Reports';
import { Tickets } from './pages/Tickets';
import { Documents } from './pages/Documents';
import { SettingsPage } from './pages/Settings';
import { mockAuth } from './services/mockService';
import { User } from './types';
import { ToastContainer, ToastMessage } from './components/UI';
import { ChatBot } from './components/ChatBot';

const Layout: React.FC<{ children: React.ReactNode; user: User | null; onLogout: () => void; addToast: (t: Omit<ToastMessage, 'id'>) => void }> = ({ children, user, onLogout, addToast }) => {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar user={user} onLogout={onLogout} />
      <div className="pl-64">
        <Navbar user={user} onLogout={onLogout} />
        <main className="p-8">
          {children}
        </main>
      </div>
      <ChatBot user={user} onMessageSent={(m) => addToast({ title: 'Message Routed', message: m, type: 'info' })} />
    </div>
  );
};

const ProtectedRoute = ({ children, isAuthenticated }: { children?: React.ReactNode, isAuthenticated: boolean }) => {
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
      const id = Math.random().toString(36);
      setToasts(prev => [...prev, { ...toast, id }]);
      setTimeout(() => removeToast(id), 5000);
  };

  const removeToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id));

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('nexus_token');
      const userId = localStorage.getItem('nexus_user_id');
      if (token && userId) {
        try {
          const userData = mockAuth.getUserById(userId) || await mockAuth.getCurrentUser();
          setUser(userData);
          setIsAuthenticated(true);
        } catch (e) {
          localStorage.removeItem('nexus_token');
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const handleLogin = async (token: string) => {
    localStorage.setItem('nexus_token', token);
    const tokenParts = token.split('-');
    const userId = tokenParts[tokenParts.length - 1];
    localStorage.setItem('nexus_user_id', userId);
    const userData = mockAuth.getUserById(userId);
    if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        addToast({ title: 'Welcome Back!', message: `Logged in as ${userData.name}`, type: 'success' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    localStorage.removeItem('nexus_user_id');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  return (
    <HashRouter>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />} />
        <Route path="/*" element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Layout user={user} onLogout={handleLogout} addToast={addToast}>
              <Routes>
                <Route path="/" element={<Dashboard user={user} />} />
                <Route path="/leads" element={<Leads />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/deals" element={<Deals />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/tickets" element={<Tickets />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </HashRouter>
  );
}
