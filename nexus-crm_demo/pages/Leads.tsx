
import React, { useEffect, useState, useRef } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Lead, User, LeadStatus } from '../types';
import { Table } from '../components/Table';
import { Button, Input, Select, Badge, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { ActionBlade } from '../components/ActionBlade';
import { 
    Plus, Filter, PhoneCall, Mic, X, UploadCloud, 
    UserPlus, Search, LayoutList, Columns, Check, 
    ChevronDown, User as UserIcon 
} from 'lucide-react';

const QuickAssign: React.FC<{ lead: Lead; users: User[]; onAssign: (userId: string) => void }> = ({ lead, users, onAssign }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const currentOwner = users.find(u => u.id === lead.assignedTo);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <div 
                onClick={(e) => { e.stopPropagation(); setIsOpen(!isOpen); }}
                className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-100 p-0.5 pr-1.5 rounded-full transition-all w-max border border-transparent hover:border-slate-200 group"
            >
                {currentOwner ? (
                    <>
                        <img src={currentOwner.avatarUrl} className="w-5 h-5 rounded-full border border-white shadow-sm" alt="" />
                        <span className="text-[10px] font-bold text-slate-600 group-hover:text-blue-600 truncate max-w-[60px]">
                            {currentOwner.name.split(' ')[0]}
                        </span>
                    </>
                ) : (
                    <div className="w-5 h-5 rounded-full bg-slate-100 border border-slate-300 border-dashed flex items-center justify-center">
                        <UserPlus className="w-2.5 h-2.5 text-slate-400" />
                    </div>
                )}
                <ChevronDown className={`w-2.5 h-2.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div 
                    className="absolute left-0 mt-1.5 w-48 bg-white rounded-xl shadow-2xl border border-slate-200 z-[70] overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-2 border-b border-slate-50">
                        <p className="text-[9px] font-bold text-slate-400 uppercase px-1">Assign Rep</p>
                    </div>
                    <div className="max-h-48 overflow-y-auto p-1">
                        {users.map(u => (
                            <button
                                key={u.id}
                                onClick={() => { onAssign(u.id); setIsOpen(false); }}
                                className={`flex items-center justify-between w-full p-1.5 rounded-lg text-left transition-colors ${lead.assignedTo === u.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <img src={u.avatarUrl} className="w-5 h-5 rounded-full" alt="" />
                                    <div className="leading-tight">
                                        <p className="text-[11px] font-bold text-slate-900">{u.name}</p>
                                        <p className="text-[9px] text-slate-500 uppercase">{u.role.split('_')[0]}</p>
                                    </div>
                                </div>
                                {lead.assignedTo === u.id && <Check className="w-3 h-3 text-blue-600" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export const Leads: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [viewMode, setViewMode] = useState<'LIST' | 'BOARD'>('LIST');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', company: '', email: '', value: 0, assignedTo: 'u2' });
  const [isDialerOpen, setIsDialerOpen] = useState(false);

  useEffect(() => {
    Promise.all([mockDataService.getLeads(), mockAuth.getAllUsers()]).then(([leadsData, usersData]) => {
      setLeads(leadsData);
      setUsers(usersData);
      setLoading(false);
    });
  }, []);

  const handleAddLead = async () => {
      if (!newLead.name || !newLead.company) return;
      const added = await mockDataService.addLead({ ...newLead, status: 'NEW' });
      setLeads([added, ...leads]);
      setIsAddOpen(false);
      setNewLead({ name: '', company: '', email: '', value: 0, assignedTo: 'u2' });
  };

  const handleAssign = async (leadId: string, userId: string) => {
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, assignedTo: userId } : l));
      await mockDataService.assignLead(leadId, userId);
  };

  const filteredLeads = leads.filter(l => {
      const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) || l.company.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
      return matchesSearch && matchesStatus;
  });

  const columns = [
    { header: 'Entity', accessor: (l: Lead) => (
        <div className="leading-tight">
            <div className="font-bold text-slate-900 text-xs">{l.name}</div>
            <div className="text-[10px] text-slate-400 font-medium">{l.company}</div>
        </div>
    )},
    { header: 'Status', accessor: (l: Lead) => <Badge color={l.status === 'NEW' ? 'blue' : l.status === 'WON' ? 'green' : 'gray'}>{l.status}</Badge> },
    { header: 'Deal Value', accessor: (l: Lead) => <span className="font-bold text-slate-800 text-xs">${l.value.toLocaleString()}</span> },
    { header: 'Ownership', accessor: (l: Lead) => <QuickAssign lead={l} users={users.filter(u => u.role === 'SALES_AGENT' || u.role === 'ADMIN')} onAssign={(uid) => handleAssign(l.id, uid)} /> },
    { header: 'Risk', accessor: (l: Lead) => (
        <div className="flex items-center gap-1.5">
            <div className={`w-1.5 h-1.5 rounded-full ${l.healthScore > 75 ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : l.healthScore > 40 ? 'bg-amber-500' : 'bg-red-500 animate-pulse'}`}></div>
            <span className="text-[10px] font-bold text-slate-500">{l.healthScore}%</span>
        </div>
    )}
  ];

  const statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

  return (
    <div className="h-[calc(100vh-6rem)] flex overflow-hidden relative">
      {/* Lead List Area */}
      <div className={`flex flex-col space-y-3 transition-all duration-300 h-full ${selectedLead ? 'hidden lg:flex lg:w-1/2 lg:pr-4 lg:border-r border-slate-200' : 'w-full'}`}>
        
        <div className="flex flex-wrap gap-2 justify-between items-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-3">
                <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">Leads</h1>
                <div className="flex bg-slate-100 rounded-lg p-0.5 border border-slate-200">
                    <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><LayoutList className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setViewMode('BOARD')} className={`p-1.5 rounded-md ${viewMode === 'BOARD' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><Columns className="w-3.5 h-3.5" /></button>
                </div>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-sm">
                <div className="relative flex-1">
                    <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-2" />
                    <input 
                        type="text" placeholder="Quick search..." 
                        className="w-full pl-8 pr-3 py-1.5 text-[11px] border border-slate-200 rounded-lg bg-slate-50 text-slate-900 focus:ring-1 focus:ring-blue-500 outline-none"
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select className="w-24 py-1 text-[10px]" options={[{label: 'Status', value: 'ALL'}, ...statuses.map(s => ({label: s, value: s}))]} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} />
            </div>

            <div className="flex gap-2">
                <Button variant="outline" icon={PhoneCall} onClick={() => setIsDialerOpen(true)} className="hidden sm:inline-flex">Dialer</Button>
                <Button icon={Plus} onClick={() => setIsAddOpen(true)}>Add Lead</Button>
            </div>
        </div>

        <div className="flex-1 overflow-hidden">
            {viewMode === 'LIST' ? (
                <div className="h-full overflow-y-auto custom-scrollbar">
                     <Table 
                        data={filteredLeads} 
                        columns={columns} 
                        keyExtractor={(l) => l.id} 
                        isLoading={loading}
                        onRowClick={(lead) => setSelectedLead(lead)}
                    />
                </div>
            ) : (
                <div className="h-full overflow-x-auto pb-2 custom-scrollbar">
                     <div className="flex h-full gap-3">
                         {statuses.map(status => {
                             const colLeads = filteredLeads.filter(l => l.status === status);
                             return (
                                 <div key={status} className="w-64 flex-shrink-0 flex flex-col bg-slate-100/30 rounded-xl border border-slate-200 h-full">
                                     <div className="p-2 border-b border-slate-200 flex justify-between items-center bg-white/50">
                                         <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{status}</span>
                                         <Badge color="gray">{colLeads.length}</Badge>
                                     </div>
                                     <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                                         {colLeads.map(lead => (
                                             <Card key={lead.id} onClick={() => setSelectedLead(lead)} className="p-2.5 hover:scale-[1.02]">
                                                 <div className="flex justify-between items-start mb-1">
                                                     <span className="font-bold text-[11px] text-slate-800 leading-tight">{lead.name}</span>
                                                     <div className={`w-1.5 h-1.5 rounded-full ${lead.healthScore > 75 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                                 </div>
                                                 <p className="text-[10px] text-slate-400 mb-2 truncate">{lead.company}</p>
                                                 <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                                                     <span className="font-extrabold text-[10px] text-slate-900">${(lead.value / 1000).toFixed(0)}k</span>
                                                     <img src={users.find(u => u.id === lead.assignedTo)?.avatarUrl} className="w-4 h-4 rounded-full" alt="" />
                                                 </div>
                                             </Card>
                                         ))}
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                </div>
            )}
        </div>
      </div>

      {/* Action Blade: Adaptive for Mobile/Desktop */}
      {selectedLead && (
          <div className="absolute inset-0 z-50 lg:relative lg:inset-auto lg:z-auto lg:w-1/2 h-full animate-in slide-in-from-right-5 duration-200 border-l border-slate-200 bg-white">
              <ActionBlade lead={selectedLead} onClose={() => setSelectedLead(null)} />
          </div>
      )}

      {/* Modals & Dialer stay same but with compact styles from UI.tsx */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Lead">
          <div className="space-y-3">
              <Input label="Lead Name" placeholder="e.g. John Doe" value={newLead.name} onChange={(e) => setNewLead({...newLead, name: e.target.value})} />
              <Input label="Company" placeholder="e.g. Acme Corp" value={newLead.company} onChange={(e) => setNewLead({...newLead, company: e.target.value})} />
              <div className="grid grid-cols-2 gap-3">
                  <Input label="Deal Value ($)" type="number" value={newLead.value} onChange={(e) => setNewLead({...newLead, value: Number(e.target.value)})} />
                  <Select label="Rep" options={users.filter(u => u.role === 'SALES_AGENT').map(u => ({label: u.name, value: u.id}))} value={newLead.assignedTo} onChange={(e) => setNewLead({...newLead, assignedTo: e.target.value})} />
              </div>
              <div className="flex justify-end pt-3 gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button size="sm" onClick={handleAddLead}>Save Lead</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
