
import React, { useEffect, useState, useRef } from 'react';
import { Search, Bell, User as UserIcon, TrendingUp, Activity, Smile, Plus, FileText, CheckSquare, Briefcase as BriefcaseIcon, Users as UsersIcon, LogOut, Settings, ChevronDown, Menu, UserCircle } from 'lucide-react';
import { User, Notification } from '../types';
import { mockDataService } from '../services/mockService';
import { Badge, Button } from './UI';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  user: User | null;
  onLogout?: () => void;
  toggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout, toggleSidebar }) => {
  const [metrics, setMetrics] = useState({ weightedPipeline: 0, churnRate: 0, nps: 0 });
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();

  const notifications: Notification[] = [
      { id: '1', title: 'Action Required', message: 'Renew Cyberdyne contract by EOW.', type: 'URGENT', isRead: false, timestamp: '10m ago' },
      { id: '2', title: 'System Alert', message: 'Daily backup successful.', type: 'INFO', isRead: true, timestamp: '1h ago' },
  ];

  useEffect(() => {
    mockDataService.getDashboardStats('ADMIN').then(data => {
      setMetrics({
        weightedPipeline: data.weightedPipeline,
        churnRate: data.churnRate,
        nps: data.nps
      });
    });

    const handleClickOutside = (event: MouseEvent) => {
        if (notifRef.current && !notifRef.current.contains(event.target as Node)) setShowNotifications(false);
        if (quickAddRef.current && !quickAddRef.current.contains(event.target as Node)) setShowQuickAdd(false);
        if (profileRef.current && !profileRef.current.contains(event.target as Node)) setShowProfileMenu(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 shadow-sm">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg">
            <Menu className="w-5 h-5" />
        </button>
        
        <div className="relative hidden sm:block w-48 md:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            className="w-full rounded-full border-0 bg-slate-100 py-2 pl-10 pr-4 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500"
            placeholder="Global search..."
          />
        </div>

        <div className="relative" ref={quickAddRef}>
             <button onClick={() => setShowQuickAdd(!showQuickAdd)} className="w-8 h-8 rounded-full bg-blue-600 text-white hover:bg-blue-700 flex items-center justify-center shadow-lg transition-transform hover:rotate-90">
                 <Plus className="w-5 h-5" />
             </button>
             {showQuickAdd && (
                 <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95">
                     <div className="p-1">
                         <button onClick={() => navigate('/leads')} className="flex items-center w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"><UsersIcon className="w-4 h-4 mr-2 text-blue-500" /> Add Lead</button>
                         <button onClick={() => navigate('/deals')} className="flex items-center w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"><BriefcaseIcon className="w-4 h-4 mr-2 text-purple-500" /> Add Deal</button>
                         <button onClick={() => navigate('/tasks')} className="flex items-center w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"><CheckSquare className="w-4 h-4 mr-2 text-emerald-500" /> Task</button>
                     </div>
                 </div>
             )}
        </div>
      </div>

      <div className="flex items-center space-x-2 md:space-x-6">
        <div className="hidden md:flex items-center space-x-6 border-r border-slate-200 pr-6 mr-2">
            <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Pipeline</span>
                <span className="text-xs font-bold text-slate-700">${(metrics.weightedPipeline / 1000).toFixed(0)}k</span>
            </div>
            <div className="flex flex-col items-center">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Churn</span>
                <span className="text-xs font-bold text-red-500">{metrics.churnRate}%</span>
            </div>
        </div>

        <div className="relative" ref={notifRef}>
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full">
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
            </button>
            {showNotifications && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
                    <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 text-xs font-bold">Alerts</div>
                    {notifications.map(n => (
                        <div key={n.id} className="p-3 border-b border-slate-50 hover:bg-slate-50">
                            <p className="text-xs font-bold text-slate-900">{n.title}</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">{n.message}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>

        <div className="relative" ref={profileRef}>
            <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-2 hover:bg-slate-50 p-1 rounded-lg transition-colors">
                <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold border-2 border-white shadow-sm overflow-hidden">
                    {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : user?.name.charAt(0)}
                </div>
                <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
            </button>
            {showProfileMenu && (
                 <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                     <div className="p-3 bg-slate-50 border-b border-slate-100">
                         <p className="text-xs font-bold text-slate-900 truncate">{user?.name}</p>
                         <p className="text-[10px] text-slate-500 uppercase font-bold">{user?.role.replace('_', ' ')}</p>
                     </div>
                     <div className="p-1">
                         <button onClick={() => navigate('/settings')} className="flex items-center w-full px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"><UserCircle className="w-4 h-4 mr-2" /> My Profile</button>
                         <button onClick={() => onLogout?.()} className="flex items-center w-full px-4 py-2 text-xs text-red-600 hover:bg-red-50 border-t border-slate-100 mt-1"><LogOut className="w-4 h-4 mr-2" /> Sign Out</button>
                     </div>
                 </div>
            )}
        </div>
      </div>
    </header>
  );
};
