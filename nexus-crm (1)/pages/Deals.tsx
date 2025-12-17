
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Deal, DealStage, User } from '../types';
// Add Card to the UI components import
import { Button, Badge, Input, Select, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { Table } from '../components/Table';
import { Plus, DollarSign, MessageSquare, Shield, Box, Send, LayoutList, Columns, Search, TrendingUp, Download } from 'lucide-react';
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
      { header: 'Deal Name', accessor: (d: Deal) => <span className="font-medium text-slate-900">{d.title}</span> },
      { header: 'Company', accessor: (d: Deal) => d.company },
      { header: 'Amount', accessor: (d: Deal) => <span className="font-bold text-slate-900">${d.amount.toLocaleString()}</span> },
      { header: 'Stage', accessor: (d: Deal) => <Badge color={d.stage === 'CLOSED_WON' ? 'green' : d.stage === 'CLOSED_LOST' ? 'red' : 'blue'}>{d.stage.replace('_', ' ')}</Badge> },
      { header: 'Owner', accessor: (d: Deal) => users.find(u => u.id === d.ownerId)?.name || 'Unassigned' },
  ];

  if (loading) return <div className="p-8">Loading pipeline...</div>;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pipeline</h1>
          <p className="text-sm text-slate-500">Managing ${deals.reduce((a, b) => a + b.amount, 0).toLocaleString()} in active deals.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" icon={Download} onClick={handleExport}>Export Pipeline</Button>
            <div className="flex bg-white rounded-lg p-1 border border-slate-200">
                <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}><LayoutList className="w-4 h-4" /></button>
                <button onClick={() => setViewMode('BOARD')} className={`p-1.5 rounded-md ${viewMode === 'BOARD' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}><Columns className="w-4 h-4" /></button>
            </div>
            <Button icon={Plus} onClick={() => setIsAddOpen(true)}>Add Deal</Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
          <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input 
                type="text" placeholder="Search by title or company..." 
                className="w-full pl-9 pr-4 py-2 text-sm border-0 focus:ring-0 bg-transparent text-slate-900"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
      </div>

      <div className="flex-1 overflow-hidden pb-4">
          {viewMode === 'LIST' ? (
              <div className="h-full overflow-y-auto custom-scrollbar">
                <Table data={filteredDeals} columns={listColumns} keyExtractor={d => d.id} onRowClick={(d) => setSelectedDeal(d)} />
              </div>
          ) : (
            <div className="flex h-full min-w-[1000px] gap-6 overflow-x-auto custom-scrollbar">
                {STAGES.map(stage => {
                    const stageDeals = filteredDeals.filter(d => d.stage === stage);
                    const totalValue = stageDeals.reduce((acc, d) => acc + d.amount, 0);
                    return (
                        <div key={stage} className="w-80 flex flex-col bg-slate-50 rounded-xl p-4 border border-slate-200 h-full">
                            <div className="mb-4 flex justify-between items-end border-b border-slate-200 pb-2">
                                <div>
                                    <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wide">{stage.replace('_', ' ')}</h3>
                                    <span className="text-[10px] text-slate-400 font-bold">${totalValue.toLocaleString()} Total</span>
                                </div>
                                <Badge color="gray">{stageDeals.length}</Badge>
                            </div>
                            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                                {stageDeals.map(deal => (
                                    <div key={deal.id} onClick={() => setSelectedDeal(deal)} className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:shadow-md transition-all cursor-pointer">
                                        <p className="font-semibold text-slate-900 text-sm mb-1">{deal.title}</p>
                                        <p className="text-xs text-slate-500 mb-3">{deal.company}</p>
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="font-bold text-slate-900">${deal.amount.toLocaleString()}</span>
                                            <Badge color={deal.probability > 70 ? 'green' : 'blue'}>{deal.probability}%</Badge>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
          )}
      </div>

      {/* Add Deal Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Add New Deal">
          <div className="space-y-4">
              <Input label="Deal Title" value={newDeal.title} onChange={(e) => setNewDeal({...newDeal, title: e.target.value})} />
              <Input label="Company" value={newDeal.company} onChange={(e) => setNewDeal({...newDeal, company: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                  <Input label="Amount ($)" type="number" value={newDeal.amount} onChange={(e) => setNewDeal({...newDeal, amount: Number(e.target.value)})} />
                  <Select label="Stage" options={STAGES.map(s => ({label: s, value: s}))} value={newDeal.stage} onChange={(e) => setNewDeal({...newDeal, stage: e.target.value as any})} />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                  <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddDeal}>Create Deal</Button>
              </div>
          </div>
      </Modal>

      {/* War Room Modal */}
      <Modal isOpen={!!selectedDeal} onClose={() => setSelectedDeal(null)} title={selectedDeal ? `War Room: ${selectedDeal.title}` : ''}>
          <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                  <Card className="p-3 bg-blue-50">
                      <p className="text-xs text-blue-600 font-bold">PROBABILITY</p>
                      <p className="text-lg font-bold">{selectedDeal?.probability}%</p>
                  </Card>
                  <Card className="p-3 bg-emerald-50">
                      <p className="text-xs text-emerald-600 font-bold">VALUE</p>
                      <p className="text-lg font-bold">${selectedDeal?.amount.toLocaleString()}</p>
                  </Card>
              </div>
              <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-700">Team Collaboration</h4>
                  <div className="flex flex-col gap-2">
                      <Button variant="outline" className="justify-start" icon={MessageSquare} onClick={() => triggerChatAction(`Hi Managers, requesting urgent resource allocation for ${selectedDeal?.title} at ${selectedDeal?.company}.`, 'MANAGERS')}>
                          Discuss with Management
                      </Button>
                      <Button variant="outline" className="justify-start" icon={TrendingUp} onClick={() => triggerChatAction(`Let's explore an upsell for ${selectedDeal?.company}. Current deal is ${selectedDeal?.title} at $${selectedDeal?.amount.toLocaleString()}.`, 'SALES')}>
                          Proposal for Upsell
                      </Button>
                  </div>
              </div>
          </div>
      </Modal>
    </div>
  );
};
