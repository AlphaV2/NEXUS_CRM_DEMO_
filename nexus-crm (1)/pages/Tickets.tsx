
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Ticket, TicketStatus, TicketPriority, User } from '../types';
import { Button, Badge, Input, Select } from '../components/UI';
import { Modal } from '../components/Modal';
import { Plus, Filter, LayoutList, Columns, LifeBuoy, AlertCircle, Clock, CheckCircle2, MessageSquare, Search, UserPlus, Download } from 'lucide-react';
import { downloadAsPDF } from '../utils/export';

const COLUMNS: { id: TicketStatus; label: string; bg: string; border: string; icon: any }[] = [
  { id: 'OPEN', label: 'Open', bg: 'bg-red-50/50', border: 'border-red-100', icon: AlertCircle },
  { id: 'IN_PROGRESS', label: 'In Progress', bg: 'bg-blue-50/50', border: 'border-blue-100', icon: Clock },
  { id: 'RESOLVED', label: 'Resolved', bg: 'bg-emerald-50/50', border: 'border-emerald-100', icon: CheckCircle2 },
];

export const Tickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    Promise.all([mockDataService.getTickets(), mockAuth.getAllUsers()]).then(([tData, uData]) => {
      setTickets(tData);
      setUsers(uData);
      setLoading(false);
    });
  }, []);

  const handleExport = () => {
      downloadAsPDF('Support_Logs', 'Active Ticket Registry', tickets.map(t => ({ Subject: t.subject, Status: t.status, Priority: t.priority })));
  };

  const handleDrop = async (e: React.DragEvent, status: TicketStatus) => {
      e.preventDefault();
      const ticketId = e.dataTransfer.getData('ticketId');
      if (ticketId) {
          setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
          await mockDataService.updateTicketStatus(ticketId, status);
      }
  };

  const getPriorityColor = (p: string) => {
      switch(p) {
          case 'URGENT': return 'red';
          case 'HIGH': return 'yellow';
          case 'MEDIUM': return 'blue';
          default: return 'gray';
      }
  };

  const filteredTickets = tickets.filter(t => 
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8 flex justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
       <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
              <LifeBuoy className="w-6 h-6 mr-2 text-blue-500" /> Support Desk
          </h1>
          <p className="text-sm text-slate-500">Managing {tickets.length} active service requests.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={Download} onClick={handleExport}>Logs Export</Button>
            <div className="flex bg-white rounded-lg p-1 border border-slate-200">
                <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}><LayoutList className="w-4 h-4" /></button>
                <button onClick={() => setViewMode('BOARD')} className={`p-1.5 rounded-md ${viewMode === 'BOARD' ? 'bg-blue-50 text-blue-600' : 'text-slate-400'}`}><Columns className="w-4 h-4" /></button>
            </div>
            <Button icon={Plus}>New Ticket</Button>
        </div>
      </div>

      <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input type="text" placeholder="Search subject or customer..." className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="flex gap-6 h-full overflow-x-auto pb-4 custom-scrollbar">
            {COLUMNS.map(col => {
                const colTickets = filteredTickets.filter(t => t.status === col.id);
                const Icon = col.icon;
                return (
                    <div key={col.id} className={`flex-1 min-w-[320px] rounded-xl border ${col.bg} ${col.border} flex flex-col h-full`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e, col.id)}>
                        <div className="p-4 flex justify-between items-center border-b border-white/50 bg-white/30 backdrop-blur-sm rounded-t-xl">
                            <div className="flex items-center gap-2">
                                <Icon className={`w-5 h-5 ${col.id === 'RESOLVED' ? 'text-emerald-500' : 'text-blue-500'}`} />
                                <span className="font-bold text-slate-700">{col.label}</span>
                                <Badge color="gray">{colTickets.length}</Badge>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                            {colTickets.map(ticket => (
                                <div key={ticket.id} draggable onDragStart={(e) => e.dataTransfer.setData('ticketId', ticket.id)} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-move hover:shadow-md transition-all group">
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="font-semibold text-sm leading-tight text-slate-900">{ticket.subject}</p>
                                        <Badge color={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-3">{ticket.customer} • {ticket.lastUpdate}</p>
                                    <div className="flex justify-between items-center border-t border-slate-50 pt-2">
                                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-bold uppercase tracking-wider">REF: {ticket.id}</div>
                                        <img src={users.find(u => u.id === ticket.assignedTo)?.avatarUrl} className="w-5 h-5 rounded-full border border-white shadow-sm" alt="" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};
