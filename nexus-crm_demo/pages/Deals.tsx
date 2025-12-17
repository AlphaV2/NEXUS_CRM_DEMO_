
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Deal, DealStage, User } from '../types';
import { Button, Badge, Input, Select, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { Table } from '../components/Table';
import { Plus, Search, LayoutList, Columns, Download, TrendingUp, MessageSquare } from 'lucide-react';
import { downloadAsPDF } from '../utils/export';

const STAGES: DealStage[] = ['PROSPECTING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];

export const Deals: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  const [viewMode, setViewMode] = useState<'BOARD' | 'LIST'>('BOARD');
  const [searchTerm, setSearchTerm] = useState('');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newDeal, setNewDeal] = useState({ title: '', company: '', amount: 0, stage: 'PROSPECTING' as DealStage, ownerId: 'u2' });

  useEffect(() => {
    Promise.all([mockDataService.getDeals(), mockAuth.getAllUsers()]).then(([dData, uData]) => {
        setDeals(dData);
        setUsers(uData);
        setLoading(false);
    });
    // On mobile, default to list view if preferred for better readability, but let's keep board with snap
    if (window.innerWidth < 640) setViewMode('BOARD');
  }, []);

  const handleAddDeal = async () => {
      if (!newDeal.title || !newDeal.company) return;
      const added = await mockDataService.addDeal(newDeal);
      setDeals([added, ...deals]);
      setIsAddOpen(false);
      setNewDeal({ title: '', company: '', amount: 0, stage: 'PROSPECTING', ownerId: 'u2' });
  };

  const triggerChatAction = (msg: string, dept: string) => {
      window.dispatchEvent(new CustomEvent('nexus-chat-signal', { 
          detail: { message: msg, dept } 
      }));
      setSelectedDeal(null);
  };

  const handleExport = () => {
      downloadAsPDF('Deals_Report', 'Active Pipeline Export', deals.map(d => ({ Title: d.title, Company: d.company, Amount: d.amount, Stage: d.stage })));
  };

  const filteredDeals = deals.filter(d => 
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      d.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const listColumns = [
      { header: 'Deal', accessor: (d: Deal) => (
          <div className="leading-tight">
              <div className="font-bold text-slate-900 text-[11px]">{d.title}</div>
              <div className="text-[9px] text-slate-400 uppercase font-medium">{d.company}</div>
          </div>
      )},
      { header: 'Amount', accessor: (d: Deal) => <span className="font-extrabold text-slate-900 text-[11px]">${d.amount.toLocaleString()}</span> },
      { header: 'Stage', accessor: (d: Deal) => <Badge color={d.stage === 'CLOSED_WON' ? 'green' : d.stage === 'CLOSED_LOST' ? 'red' : 'blue'}>{d.stage.replace('_', ' ')}</Badge> },
  ];

  if (loading) return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
      {/* Compact Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
        <div>
          <h1 className="text-lg font-extrabold text-slate-900 tracking-tight">Pipeline</h1>
          <p className="text-[10px] text-slate-500 font-medium">Total Volume: <span className="text-blue-600 font-bold">${(deals.reduce((a, b) => a + b.amount, 0) / 1000000).toFixed(1)}M</span></p>
        </div>
        <div className="flex gap-1.5 w-full sm:w-auto">
            <Button variant="outline" size="xs" icon={Download} onClick={handleExport} className="flex-1 sm:flex-none">Export</Button>
            <div className="flex bg-slate-100 rounded p-0.5 border border-slate-200">
                <button onClick={() => setViewMode('LIST')} className={`p-1 rounded ${viewMode === 'LIST' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><LayoutList className="w-3.5 h-3.5" /></button>
                <button onClick={() => setViewMode('BOARD')} className={`p-1 rounded ${viewMode === 'BOARD' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}><Columns className="w-3.5 h-3.5" /></button>
            </div>
            <Button size="xs" icon={Plus} onClick={() => setIsAddOpen(true)} className="flex-1 sm:flex-none">Add Deal</Button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-2 rounded-lg border border-slate-200 shadow-sm">
          <div className="relative">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input 
                type="text" placeholder="Search deals..." 
                className="w-full pl-7 pr-3 py-1 text-[11px] border border-slate-100 rounded bg-slate-50 outline-none focus:ring-1 focus:ring-blue-500"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
      </div>

      {/* Main Content View */}
      <div className="flex-1 overflow-hidden">
          {viewMode === 'LIST' ? (
              <div className="h-full overflow-y-auto custom-scrollbar">
                <Table data={filteredDeals} columns={listColumns} keyExtractor={d => d.id} onRowClick={(d) => setSelectedDeal(d)} />
              </div>
          ) : (
            <div className="flex h-full gap-3 overflow-x-auto pb-2 px-1 snap-x snap-mandatory custom-scrollbar">
                {STAGES.map(stage => {
                    const stageDeals = filteredDeals.filter(d => d.stage === stage);
                    const totalValue = stageDeals.reduce((acc, d) => acc + d.amount, 0);
                    return (
                        <div key={stage} className="w-[75vw] sm:w-64 flex-shrink-0 flex flex-col bg-slate-100/50 rounded-xl border border-slate-200 h-full snap-start overflow-hidden">
                            <div className="p-2 border-b border-slate-200 bg-white/80 backdrop-blur-sm flex justify-between items-center">
                                <div className="leading-none">
                                    <h3 className="font-bold text-slate-600 uppercase text-[9px] tracking-widest">{stage.replace('_', ' ')}</h3>
                                    <span className="text-[8px] text-slate-400 font-extrabold uppercase">${(totalValue / 1000).toFixed(0)}k</span>
                                </div>
                                <Badge color="gray">{stageDeals.length}</Badge>
                            </div>
                            <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                                {stageDeals.map(deal => (
                                    <Card key={deal.id} onClick={() => setSelectedDeal(deal)} className="p-2.5 hover:scale-[1.02] border-l-2 border-l-blue-400">
                                        <p className="font-bold text-slate-800 text-[11px] leading-tight mb-1 truncate">{deal.title}</p>
                                        <p className="text-[9px] text-slate-400 uppercase font-medium mb-3 truncate">{deal.company}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="font-extrabold text-slate-900 text-[10px] tracking-tighter">${deal.amount.toLocaleString()}</span>
                                            <Badge color={deal.probability > 70 ? 'green' : 'blue'}>{deal.probability}%</Badge>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
          )}
      </div>

      {/* Add Deal Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="New Deal">
          <div className="space-y-3">
              <Input label="Title" value={newDeal.title} onChange={(e) => setNewDeal({...newDeal, title: e.target.value})} />
              <Input label="Company" value={newDeal.company} onChange={(e) => setNewDeal({...newDeal, company: e.target.value})} />
              <div className="grid grid-cols-2 gap-2">
                  <Input label="Amount" type="number" value={newDeal.amount} onChange={(e) => setNewDeal({...newDeal, amount: Number(e.target.value)})} />
                  <Select label="Stage" options={STAGES.map(s => ({label: s, value: s}))} value={newDeal.stage} onChange={(e) => setNewDeal({...newDeal, stage: e.target.value as any})} />
              </div>
              <div className="flex justify-end gap-1.5 pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button size="sm" onClick={handleAddDeal}>Save</Button>
              </div>
          </div>
      </Modal>

      {/* War Room Modal (Compact) */}
      <Modal isOpen={!!selectedDeal} onClose={() => setSelectedDeal(null)} title={selectedDeal ? `Ref: ${selectedDeal.title}` : ''}>
          <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                  <Card className="p-2 bg-blue-50 border-blue-100">
                      <p className="text-[8px] text-blue-600 font-extrabold uppercase">Confidence</p>
                      <p className="text-sm font-black text-blue-900">{selectedDeal?.probability}%</p>
                  </Card>
                  <Card className="p-2 bg-emerald-50 border-emerald-100">
                      <p className="text-[8px] text-emerald-600 font-extrabold uppercase">Valuation</p>
                      <p className="text-sm font-black text-emerald-900">${selectedDeal?.amount.toLocaleString()}</p>
                  </Card>
              </div>
              <div className="space-y-2">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Comms</h4>
                  <div className="flex flex-col gap-1.5">
                      <Button variant="outline" size="sm" className="justify-start" icon={MessageSquare} onClick={() => triggerChatAction(`Need urgent allocation for ${selectedDeal?.title}.`, 'MANAGERS')}>
                          Request Support
                      </Button>
                      <Button variant="outline" size="sm" className="justify-start" icon={TrendingUp} onClick={() => triggerChatAction(`Upsell pitch ready for ${selectedDeal?.company}.`, 'SALES')}>
                          Proposal Review
                      </Button>
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};
