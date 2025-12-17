
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  CheckSquare, 
  BarChart2, 
  Settings, 
  LogOut,
  Hexagon,
  Contact,
  Shield,
  FileText,
  LifeBuoy,
  X
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  user: User | null;
  onLogout: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, isOpen, onClose }) => {
  const role = user?.role;

  const navItems = [
      { label: 'Dashboard', to: '/', icon: LayoutDashboard, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER', 'SUPPORT_AGENT'] },
      { label: 'Leads', to: '/leads', icon: Users, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
      { label: 'Customers', to: '/customers', icon: Contact, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER', 'SUPPORT_AGENT'] }, 
      { label: 'Deals', to: '/deals', icon: Briefcase, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
      { label: 'Tasks', to: '/tasks', icon: CheckSquare, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
      { label: 'Tickets', to: '/tickets', icon: LifeBuoy, roles: ['ADMIN', 'SUPPORT_AGENT', 'MANAGER'] },
      { label: 'Vault', to: '/documents', icon: FileText, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] }, 
      { label: 'Reports', to: '/reports', icon: BarChart2, roles: ['ADMIN', 'MANAGER'] }, 
      { label: 'Settings', to: '/settings', icon: Settings, roles: ['ADMIN'] },
  ].filter(item => item.roles.includes(role || ''));

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />
      
      {/* Sidebar Body */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform sidebar-transition lg:relative lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100">
            <div className="flex items-center">
                <Hexagon className="h-6 w-6 text-blue-600 mr-3" />
                <span className="text-lg font-bold text-slate-900 tracking-tight">Nexus CRM</span>
            </div>
            <button onClick={onClose} className="lg:hidden p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
            </button>
        </div>
        
        <div className="flex h-[calc(100vh-4rem)] flex-col justify-between overflow-y-auto px-3 py-4 custom-scrollbar">
            <nav className="space-y-1">
                <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 mt-4">Enterprise Hub</p>
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={() => window.innerWidth < 1024 && onClose()}
                        className={({ isActive }) => `
                            flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-all mb-1
                            ${isActive 
                                ? 'bg-blue-600 text-white shadow-md' 
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                            }
                        `}
                    >
                        <item.icon className={`mr-3 h-4 w-4 flex-shrink-0 ${item.to === '/' ? '' : ''}`} />
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="border-t border-slate-100 pt-6 mt-6">
                <div className="px-3 py-4 mb-4 bg-slate-50 rounded-xl border border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">My Progress</p>
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-semibold text-slate-700">Monthly Quota</span>
                        <span className="text-xs font-bold text-blue-600">84%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-blue-600 h-full rounded-full w-[84%] transition-all duration-1000"></div>
                    </div>
                </div>

                <button 
                    onClick={onLogout}
                    className="flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-slate-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                >
                    <LogOut className="mr-3 h-4 w-4" />
                    Secure Sign Out
                </button>
            </div>
        </div>
      </aside>
    </>
  );
};
