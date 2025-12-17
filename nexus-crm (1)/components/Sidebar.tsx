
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
  LifeBuoy
} from 'lucide-react';
import { User, Role } from '../types';

interface SidebarProps {
  user: User | null;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const role = user?.role;

  // RBAC Navigation Logic
  const getNavItems = () => {
      const items = [
          { label: 'Dashboard', to: '/', icon: LayoutDashboard, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER', 'SUPPORT_AGENT'] },
          { label: 'Leads', to: '/leads', icon: Users, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
          { label: 'Customers', to: '/customers', icon: Contact, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER', 'SUPPORT_AGENT'] }, 
          { label: 'Deals', to: '/deals', icon: Briefcase, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
          { label: 'Tasks', to: '/tasks', icon: CheckSquare, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] },
          { label: 'Tickets', to: '/tickets', icon: LifeBuoy, roles: ['ADMIN', 'SUPPORT_AGENT', 'MANAGER'] },
          { label: 'Documents', to: '/documents', icon: FileText, roles: ['ADMIN', 'SALES_AGENT', 'MANAGER'] }, 
          { label: 'Reports', to: '/reports', icon: BarChart2, roles: ['ADMIN', 'MANAGER'] }, 
          { label: 'Settings', to: '/settings', icon: Settings, roles: ['ADMIN'] },
          { label: 'Admin Users', to: '/admin/users', icon: Shield, roles: ['ADMIN'] },
      ];

      return items.filter(item => item.roles.includes(role || ''));
  };

  const navItems = getNavItems();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-200 bg-white transition-transform">
      <div className="flex h-16 items-center border-b border-slate-200 px-6">
        <Hexagon className="h-8 w-8 text-blue-600 mr-3" />
        <span className="text-xl font-bold text-slate-900 tracking-tight">Nexus CRM</span>
      </div>
      
      <div className="flex h-[calc(100vh-4rem)] flex-col justify-between overflow-y-auto px-3 py-4">
        <nav className="space-y-1">
          <p className="px-3 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 mt-2">Menu</p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `
                flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-colors mb-1
                ${isActive 
                  ? 'bg-blue-50 text-blue-700' 
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }
              `}
            >
              <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 pt-4">
           {role === 'SALES_AGENT' && (
               <div className="px-3 py-2 mb-2">
                 <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 shadow-sm">
                   <div className="flex justify-between items-center mb-1">
                      <p className="text-xs font-semibold text-slate-700 uppercase">Monthly Quota</p>
                      <span className="text-xs font-bold text-blue-600">72%</span>
                   </div>
                   <div className="w-full bg-slate-200 rounded-full h-2 mb-1">
                     <div className="bg-blue-600 h-2 rounded-full transition-all duration-1000 ease-out" style={{ width: '72%' }}></div>
                   </div>
                   <p className="text-[10px] text-slate-500">$72k of $100k Goal</p>
                 </div>
               </div>
           )}

           <button 
             onClick={onLogout}
             className="flex w-full items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors"
           >
             <LogOut className="mr-3 h-5 w-5" />
             Sign Out
           </button>
        </div>
      </div>
    </aside>
  );
};
