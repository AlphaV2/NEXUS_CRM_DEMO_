
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Ticket, TicketStatus, User } from '../types';
import { Button, Badge, Input, Card, Select } from '../components/UI';
import { Modal } from '../components/Modal';
import { AlertCircle, Clock, CheckCircle2, LifeBuoy, Search, Plus, Download, MessageSquare, ChevronRight, User as UserIcon, Calendar, Trash2 } from 'lucide-react';
import { downloadAsPDF } from '../utils/export';

const COLUMNS: { id: TicketStatus; label: string; bg: string; border: string; icon: any }[] = [
  { id: 'OPEN', label: 'Unresolved', bg: 'bg-red-50/30', border: 'border-red-100', icon: AlertCircle },
  { id: 'IN_PROGRESS', label: 'WIP', bg: 'bg-blue-50/30', border: 'border-blue-100', icon: Clock },
  { id: 'RESOLVED', label: 'Resolved', bg: 'bg-emerald-50/30', border: 'border-emerald-100', icon: CheckCircle2 },
];

export const Tickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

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

  const handleUpdateStatus = async (ticketId: string, status: TicketStatus) => {
      setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status } : t));
      if (selectedTicket?.id === ticketId) setSelectedTicket({ ...selectedTicket, status });
      await mockDataService.updateTicketStatus(ticketId, status);
  };

  const triggerComms = (msg: string) => {
      window.dispatchEvent(new CustomEvent('nexus-chat-signal', { 
          detail: { message: msg, dept: 'SUPPORT' } 
      }));
      setSelectedTicket(null);
  };

  const filteredTickets = tickets.filter(t => 
      t.subject.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.customer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="p-8 flex justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
       <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight flex items-center">
              <LifeBuoy className="w-4 h-4 mr-1.5 text-blue-500" /> Resolution Hub
          </h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Active Backlog: <span className="text-red-500 font-black">{tickets.filter(t => t.status !== 'RESOLVED').length} Cases</span></p>
        </div>
        <div className="flex gap-1">
            <Button variant="outline" size="xs" icon={Download} onClick={handleExport}>Archive</Button>
            <Button size="xs" icon={Plus}>Open Case</Button>
        </div>
      </div>

      <div className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm mx-1">
          <div className="relative">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input 
                type="text" placeholder="Search customer records..." 
                className="w-full pl-7 pr-3 py-1 bg-slate-50 border border-slate-100 rounded text-[11px] outline-none focus:ring-1 focus:ring-blue-500 transition-all" 
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} 
              />
          </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="flex gap-3 h-full overflow-x-auto pb-4 px-1 snap-x snap-mandatory custom-scrollbar">
            {COLUMNS.map(col => {
                const colTickets = filteredTickets.filter(t => t.status === col.id);
                const Icon = col.icon;
                return (
                    <div key={col.id} className={`w-[85vw] sm:flex-1 sm:min-w-[280px] rounded-xl border ${col.bg} ${col.border} flex flex-col h-full snap-start overflow-hidden shadow-sm`} onDragOver={(e) => e.preventDefault()}>
                        <div className="p-2 flex justify-between items-center border-b border-white/50 bg-white/40">
                            <div className="flex items-center gap-1.5">
                                <Icon className={`w-3.5 h-3.5 ${col.id === 'RESOLVED' ? 'text-emerald-500' : col.id === 'OPEN' ? 'text-red-500' : 'text-blue-500'}`} />
                                <span className="font-bold text-[10px] text-slate-600 uppercase tracking-widest">{col.label}</span>
                            </div>
                            <Badge color="gray">{colTickets.length}</Badge>
                        </div>
                        <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar bg-white/20">
                            {colTickets.map(ticket => (
                                <div key={ticket.id} draggable onDragStart={(e) => e.dataTransfer.setData('ticketId', ticket.id)}>
                                    <Card 
                                        className="p-2.5 cursor-pointer hover:shadow-md hover:scale-[1.01] transition-all group border-l-2 border-l-slate-300"
                                        onClick={() => setSelectedTicket(ticket)}
                                    >
                                        <div className="flex justify-between items-start mb-2 gap-2">
                                            <p className="font-bold text-[11px] leading-snug text-slate-800 line-clamp-2">{ticket.subject}</p>
                                            <Badge color={ticket.priority === 'URGENT' ? 'red' : 'blue'}>{ticket.priority}</Badge>
                                        </div>
                                        <p className="text-[10px] text-slate-400 font-medium mb-3 truncate">{ticket.customer} • {ticket.lastUpdate}</p>
                                        <div className="flex justify-between items-center border-t border-slate-50 pt-2">
                                            <span className="text-[8px] text-slate-300 font-black uppercase tracking-tighter">ID: {ticket.id}</span>
                                            <div className="h-4 w-4 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200">
                                                <img src={users.find(u => u.id === ticket.assignedTo)?.avatarUrl} className="w-full h-full object-cover" alt="" />
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
      </div>

      {/* Ticket Diagnostic Modal */}
      <Modal isOpen={!!selectedTicket} onClose={() => setSelectedTicket(null)} title="Diagnostic Intelligence">
          {selectedTicket && (
              <div className="space-y-4">
                  <div className="bg-slate-900 p-4 rounded-xl text-white shadow-lg relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-1 bg-red-500 text-[8px] font-black uppercase tracking-widest px-2 shadow-sm rounded-bl-lg">LIVE CASE</div>
                      <div className="flex items-center gap-2 mb-1">
                          <AlertCircle className={`w-3 h-3 ${selectedTicket.priority === 'URGENT' ? 'text-red-400' : 'text-blue-400'}`} />
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{selectedTicket.id} / PRIORITY: {selectedTicket.priority}</span>
                      </div>
                      <h2 className="text-sm font-black leading-tight mb-2">{selectedTicket.subject}</h2>
                      <div className="flex items-center gap-2 mt-3 pt-3 border-t border-white/10">
                          <img src={users.find(u => u.id === selectedTicket.assignedTo)?.avatarUrl} className="w-5 h-5 rounded-full border border-white/20" alt="" />
                          <div className="leading-none">
                              <p className="text-[10px] font-bold">{users.find(u => u.id === selectedTicket.assignedTo)?.name}</p>
                              <p className="text-[8px] text-slate-400 uppercase">Assigned Technician</p>
                          </div>
                      </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                      <Card className="p-2 border-slate-100 bg-slate-50/50">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1"><UserIcon className="w-2.5 h-2.5" /> Client</p>
                          <p className="text-xs font-bold text-slate-700 truncate">{selectedTicket.customer}</p>
                      </Card>
                      <Card className="p-2 border-slate-100 bg-slate-50/50">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-1 flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> Active For</p>
                          <p className="text-xs font-bold text-slate-700">{selectedTicket.createdAt}</p>
                      </Card>
                  </div>

                  <div className="space-y-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Update State</p>
                      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                          {COLUMNS.map(col => (
                              <Button 
                                  key={col.id} 
                                  size="xs" 
                                  variant={selectedTicket.status === col.id ? 'primary' : 'outline'}
                                  onClick={() => handleUpdateStatus(selectedTicket.id, col.id)}
                                  className="flex-1"
                              >
                                  {col.label}
                              </Button>
                          ))}
                      </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
                      <Button size="sm" variant="secondary" icon={MessageSquare} className="justify-start text-xs" onClick={() => triggerComms(`Regarding Case ${selectedTicket.id}: Urgent follow-up needed.`)}>
                          Broadcast to Support Channel
                      </Button>
                      <div className="flex gap-2">
                          <Button size="sm" variant="outline" icon={Trash2} className="flex-1 text-red-500 hover:bg-red-50">Purge</Button>
                          <Button size="sm" variant="primary" className="flex-1" onClick={() => setSelectedTicket(null)}>Finalize</Button>
                      </div>
                  </div>
              </div>
          )}
      </Modal>
    </div>
  );
};
