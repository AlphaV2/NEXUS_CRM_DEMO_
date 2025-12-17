
import React, { useEffect, useState, useRef } from 'react';
import { Search, Bell, User as UserIcon, TrendingUp, Activity, Smile, Plus, FileText, CheckSquare, Briefcase as BriefcaseIcon, Users as UsersIcon, LogOut, Settings, ChevronDown, UserCircle } from 'lucide-react';
import { User, Notification } from '../types';
import { mockDataService } from '../services/mockService';
import { Badge, Button } from './UI';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  user: User | null;
  onLogout?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const [metrics, setMetrics] = useState({ weightedPipeline: 0, churnRate: 0, nps: 0 });
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  
  const notifRef = useRef<HTMLDivElement>(null);
  const quickAddRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  
  const navigate = useNavigate();

  const notifications: Notification[] = [
      { id: '1', title: 'Task Overdue', message: 'Call Sarah at Cyberdyne', type: 'URGENT', isRead: false, timestamp: '10m ago', actionLabel: 'Mark Done' },
      { id: '2', title: 'New Lead Assigned', message: 'James Howlett assigned to you.', type: 'SYSTEM', isRead: false, timestamp: '1h ago' },
      { id: '3', title: 'Contract Viewed', message: 'Wayne Ent viewed "Security Audit" proposal.', type: 'INFO', isRead: true, timestamp: '2h ago' },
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

  const handleQuickAction = (path: string) => {
      navigate(path);
      setShowQuickAdd(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/90 backdrop-blur-sm px-6 shadow-sm">
      <div className="flex w-64 items-center gap-4">
        <div className="relative w-full">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-slate-400" />
          </div>
          <input
            type="text"
            className="block w-full rounded-full border-0 bg-slate-100 py-1.5 pl-10 pr-4 text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 placeholder:text-slate-500"
            placeholder="Global search (Ctrl+K)..."
          />
        </div>

        <div className="relative" ref={quickAddRef}>
             <button onClick={() => setShowQuickAdd(!showQuickAdd)} className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-600 text-white hover:bg-blue-700 transition-colors shadow-sm">
                 <Plus className="w-5 h-5" />
             </button>

             {showQuickAdd && (
                 <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden animate-in fade-in zoom-in-95">
                     <div className="py-1">
                         <button onClick={() => handleQuickAction('/leads')} className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><UsersIcon className="w-4 h-4 mr-2 text-blue-500" /> Add Lead</button>
                         <button onClick={() => handleQuickAction('/deals')} className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><BriefcaseIcon className="w-4 h-4 mr-2 text-purple-500" /> Add Deal</button>
                         <button onClick={() => handleQuickAction('/tasks')} className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><CheckSquare className="w-4 h-4 mr-2 text-emerald-500" /> Create Task</button>
                         <button onClick={() => handleQuickAction('/documents')} className="flex items-center w-full px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><FileText className="w-4 h-4 mr-2 text-slate-500" /> Upload File</button>
                     </div>
                 </div>
             )}
        </div>
      </div>

      <div className="hidden lg:flex items-center space-x-8">
          <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Weighted Pipeline</span>
              <div className="flex items-center text-slate-700 font-bold">
                  <TrendingUp className="w-3 h-3 text-emerald-500 mr-1" />
                  ${(metrics.weightedPipeline / 1000).toFixed(0)}k
              </div>
          </div>
          <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Churn Rate</span>
              <div className="flex items-center text-slate-700 font-bold">
                  <Activity className="w-3 h-3 text-red-500 mr-1" />
                  {metrics.churnRate}%
              </div>
          </div>
          <div className="flex flex-col items-center">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">NPS</span>
              <div className="flex items-center text-slate-700 font-bold">
                  <Smile className="w-3 h-3 text-blue-500 mr-1" />
                  {metrics.nps}
              </div>
          </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative" ref={notifRef}>
            <button onClick={() => setShowNotifications(!showNotifications)} className="relative rounded-full bg-white p-2 text-slate-500 hover:bg-slate-100 transition-colors">
                {notifications.some(n => !n.isRead) && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>}
                <Bell className="h-5 w-5" />
            </button>
            {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                        <h3 className="font-semibold text-slate-900 text-sm">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.map(n => (
                            <div key={n.id} className="p-4 border-b border-slate-50 hover:bg-slate-50">
                                <p className="text-sm font-medium text-slate-900">{n.title}</p>
                                <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>

        <div className="relative pl-4 border-l border-slate-200" ref={profileRef}>
            <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-lg transition-colors">
                <div className="hidden flex-col items-end sm:flex">
                    <span className="text-sm font-medium text-slate-900">{user?.name}</span>
                    <span className="text-xs text-slate-500 capitalize">{user?.role.toLowerCase().replace('_', ' ')}</span>
                </div>
                <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                     {user?.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" /> : <UserIcon className="h-5 w-5 text-white" />}
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
            </button>
            {showProfileMenu && (
                 <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-50">
                     <div className="py-1">
                         <button onClick={() => navigate('/settings')} className="flex w-full items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"><UserCircle className="w-4 h-4 mr-2" /> Profile</button>
                         <button onClick={() => onLogout?.()} className="flex w-full items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-slate-50"><LogOut className="w-4 h-4 mr-2" /> Sign Out</button>
                     </div>
                 </div>
            )}
        </div>
      </div>
    </header>
  );
};
