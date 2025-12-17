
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-hidden">
      {/* Sidebar - Mobile Drawer / Desktop Fixed */}
      <Sidebar 
        user={user} 
        onLogout={onLogout} 
        isOpen={sidebarOpen} 
        onClose={() => setSidebarOpen(false)} 
      />
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar 
            user={user} 
            onLogout={onLogout} 
            toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
        />
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
            <div className="max-w-screen-2xl mx-auto w-full">
                {children}
            </div>
        </main>
      </div>
      
      <ChatBot user={user} onMessageSent={(m) => addToast({ title: 'System Notification', message: m, type: 'info' })} />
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
      const userId = localStorage.getItem('nexus_user_id');
      if (userId) {
        try {
          const userData = mockAuth.getUserById(userId);
          if (userData) {
              setUser(userData);
              setIsAuthenticated(true);
          }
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
    const userId = token.split('-').pop() || '';
    localStorage.setItem('nexus_user_id', userId);
    const userData = mockAuth.getUserById(userId);
    if (userData) {
        setUser(userData);
        setIsAuthenticated(true);
        addToast({ title: 'Authentication Successful', message: `Identity verified as ${userData.name}`, type: 'success' });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_token');
    localStorage.removeItem('nexus_user_id');
    setIsAuthenticated(false);
    setUser(null);
  };

  if (loading) return <div className="h-screen w-screen flex items-center justify-center bg-slate-50"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;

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
