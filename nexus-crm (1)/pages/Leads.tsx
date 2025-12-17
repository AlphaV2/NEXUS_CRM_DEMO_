
import React, { useEffect, useState, useRef } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Lead, User, LeadStatus } from '../types';
import { Table } from '../components/Table';
import { Button, Input, Select, Badge, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { ActionBlade } from '../components/ActionBlade';
import { DataHub } from '../components/DataHub';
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
                className="flex items-center gap-2 cursor-pointer hover:bg-slate-100 p-1 pr-2 rounded-full transition-all w-max border border-transparent hover:border-slate-200 group"
            >
                {currentOwner ? (
                    <>
                        <img src={currentOwner.avatarUrl} className="w-6 h-6 rounded-full border border-white shadow-sm" alt="" />
                        <span className="text-xs font-medium text-slate-700 group-hover:text-blue-600 truncate max-w-[80px]">
                            {currentOwner.name.split(' ')[0]}
                        </span>
                    </>
                ) : (
                    <div className="w-6 h-6 rounded-full bg-slate-100 border border-slate-300 border-dashed flex items-center justify-center">
                        <UserPlus className="w-3 h-3 text-slate-400" />
                    </div>
                )}
                <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </div>

            {isOpen && (
                <div 
                    className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-slate-200 z-[60] overflow-hidden animate-in fade-in zoom-in-95 duration-200"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-2 border-b border-slate-50">
                        <p className="text-[10px] font-bold text-slate-400 uppercase px-2 mb-1">Assign to Team Member</p>
                    </div>
                    <div className="max-h-60 overflow-y-auto p-1">
                        {users.map(u => (
                            <button
                                key={u.id}
                                onClick={() => { onAssign(u.id); setIsOpen(false); }}
                                className={`flex items-center justify-between w-full p-2 rounded-lg text-left transition-colors ${lead.assignedTo === u.id ? 'bg-blue-50' : 'hover:bg-slate-50'}`}
                            >
                                <div className="flex items-center gap-2">
                                    <img src={u.avatarUrl} className="w-6 h-6 rounded-full" alt="" />
                                    <div>
                                        <p className="text-xs font-semibold text-slate-900">{u.name}</p>
                                        <p className="text-[10px] text-slate-500 capitalize">{u.role.toLowerCase().replace('_', ' ')}</p>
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

  // Add Lead State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newLead, setNewLead] = useState({ name: '', company: '', email: '', value: 0, assignedTo: 'u2' });

  // Dialer
  const [isDialerOpen, setIsDialerOpen] = useState(false);
  const [dialerIndex, setDialerIndex] = useState(0);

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
    { header: 'Name', accessor: (l: Lead) => (
        <div>
            <div className="font-medium text-slate-900">{l.name}</div>
            <div className="text-xs text-slate-500">{l.company}</div>
        </div>
    )},
    { header: 'Status', accessor: (l: Lead) => <Badge color={l.status === 'NEW' ? 'blue' : l.status === 'WON' ? 'green' : 'gray'}>{l.status}</Badge> },
    { header: 'Value', accessor: (l: Lead) => <span className="font-bold text-slate-900">${l.value.toLocaleString()}</span> },
    { header: 'Assigned To', accessor: (l: Lead) => <QuickAssign lead={l} users={users.filter(u => u.role === 'SALES_AGENT' || u.role === 'ADMIN')} onAssign={(uid) => handleAssign(l.id, uid)} /> },
    { header: 'Health', accessor: (l: Lead) => (
        <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${l.healthScore > 75 ? 'bg-emerald-500' : l.healthScore > 40 ? 'bg-amber-500' : 'bg-red-500'}`}></div>
            <span className="text-xs text-slate-500">{l.healthScore}</span>
        </div>
    )}
  ];

  const statuses: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'];

  return (
    <div className="h-[calc(100vh-6rem)] flex overflow-hidden">
      <div className={`flex flex-col space-y-4 transition-all duration-300 h-full ${selectedLead ? 'w-1/2 pr-4 border-r border-slate-200' : 'w-full'}`}>
        
        <div className="flex flex-wrap gap-4 justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4">
                <h1 className="text-xl font-bold text-slate-900">Leads</h1>
                <div className="flex bg-slate-100 rounded-lg p-1 border border-slate-200">
                    <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}><LayoutList className="w-4 h-4" /></button>
                    <button onClick={() => setViewMode('BOARD')} className={`p-1.5 rounded-md ${viewMode === 'BOARD' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}><Columns className="w-4 h-4" /></button>
                </div>
            </div>

            <div className="flex items-center gap-2 flex-1 max-w-lg">
                <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input 
                        type="text" placeholder="Search leads..." 
                        className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:ring-2 focus:ring-blue-500"
                        value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select className="w-32" options={[{label: 'All Status', value: 'ALL'}, ...statuses.map(s => ({label: s, value: s}))]} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} />
            </div>

            <div className="flex gap-2">
                <Button variant="outline" size="sm" icon={PhoneCall} onClick={() => setIsDialerOpen(true)}>Dialer</Button>
                <Button size="sm" icon={Plus} onClick={() => setIsAddOpen(true)}>Add Lead</Button>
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
                <div className="h-full overflow-x-auto pb-4 custom-scrollbar">
                     <div className="flex h-full gap-4">
                         {statuses.map(status => {
                             const colLeads = filteredLeads.filter(l => l.status === status);
                             return (
                                 <div key={status} className="w-80 flex flex-col bg-slate-50/50 rounded-xl border border-slate-200 h-full">
                                     <div className="p-3 border-b border-slate-200 flex justify-between items-center bg-slate-100/50">
                                         <span className="text-xs font-bold text-slate-700 uppercase">{status}</span>
                                         <Badge color="gray">{colLeads.length}</Badge>
                                     </div>
                                     <div className="flex-1 overflow-y-auto p-2 space-y-2">
                                         {colLeads.map(lead => (
                                             <div key={lead.id} onClick={() => setSelectedLead(lead)} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm hover:shadow-md cursor-pointer transition-all">
                                                 <div className="flex justify-between items-start mb-2">
                                                     <span className="font-semibold text-sm text-slate-900">{lead.name}</span>
                                                     <div className={`w-2 h-2 rounded-full ${lead.healthScore > 75 ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                                                 </div>
                                                 <p className="text-xs text-slate-500 mb-3">{lead.company}</p>
                                                 <div className="flex items-center justify-between">
                                                     <Badge color="blue">${lead.value.toLocaleString()}</Badge>
                                                     <img src={users.find(u => u.id === lead.assignedTo)?.avatarUrl} className="w-5 h-5 rounded-full border" alt="" />
                                                 </div>
                                             </div>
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

      {selectedLead && (
          <div className="w-1/2 h-full animate-in slide-in-from-right-10 duration-300 border-l border-slate-200 shadow-2xl bg-white">
              <ActionBlade lead={selectedLead} onClose={() => setSelectedLead(null)} />
          </div>
      )}

      {/* Add Lead Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Lead">
          <div className="space-y-4">
              <Input label="Lead Name" placeholder="e.g. John Doe" value={newLead.name} onChange={(e) => setNewLead({...newLead, name: e.target.value})} />
              <Input label="Company" placeholder="e.g. Acme Corp" value={newLead.company} onChange={(e) => setNewLead({...newLead, company: e.target.value})} />
              <Input label="Email" type="email" placeholder="john@acme.com" value={newLead.email} onChange={(e) => setNewLead({...newLead, email: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                  <Input label="Deal Value ($)" type="number" value={newLead.value} onChange={(e) => setNewLead({...newLead, value: Number(e.target.value)})} />
                  <Select label="Assign To" options={users.filter(u => u.role === 'SALES_AGENT').map(u => ({label: u.name, value: u.id}))} value={newLead.assignedTo} onChange={(e) => setNewLead({...newLead, assignedTo: e.target.value})} />
              </div>
              <div className="flex justify-end pt-4 gap-2">
                  <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddLead}>Create Lead</Button>
              </div>
          </div>
      </Modal>

      {/* Dialer Modal */}
      <Modal isOpen={isDialerOpen} onClose={() => setIsDialerOpen(false)} title="Power Dialer Active">
          <div className="text-center space-y-4 py-4">
              <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto flex items-center justify-center animate-pulse">
                  <PhoneCall className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                  <h3 className="text-xl font-bold text-slate-900">Calling: {filteredLeads[dialerIndex]?.name}</h3>
                  <p className="text-slate-500">{filteredLeads[dialerIndex]?.company}</p>
              </div>
              <div className="flex justify-center gap-4 pt-4">
                  <Button variant="danger" icon={X} onClick={() => setDialerIndex((dialerIndex + 1) % filteredLeads.length)}>No Answer</Button>
                  <Button variant="primary" icon={Mic} onClick={() => setDialerIndex((dialerIndex + 1) % filteredLeads.length)}>Connected</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
