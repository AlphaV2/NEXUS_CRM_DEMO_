
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Customer, User } from '../types';
import { Table } from '../components/Table';
import { Button, Input, Badge, Select, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { ActionBlade } from '../components/ActionBlade';
import { Plus, Building2, Search, Filter, Shield, TrendingUp, Mail, Phone, ExternalLink, X, Activity } from 'lucide-react';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newCust, setNewCust] = useState({ name: '', company: '', email: '', phone: '', ownerId: 'u2' });

  useEffect(() => {
    Promise.all([mockDataService.getCustomers(), mockAuth.getAllUsers()]).then(([cData, uData]) => {
      setCustomers(cData);
      setUsers(uData);
      setLoading(false);
    });
  }, []);

  const handleAddCustomer = async () => {
      if (!newCust.name || !newCust.company) return;
      const added = await mockDataService.addCustomer(newCust);
      setCustomers([added, ...customers]);
      setIsAddOpen(false);
      setNewCust({ name: '', company: '', email: '', phone: '', ownerId: 'u2' });
  };

  const filteredCustomers = customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      c.company.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const columns = [
    { header: 'Account', accessor: (c: Customer) => (
        <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded bg-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-sm">{c.company.charAt(0)}</div>
            <div className="leading-tight min-w-0">
                <div className="font-bold text-slate-900 text-[11px] truncate">{c.company}</div>
                <div className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter truncate">{c.name}</div>
            </div>
        </div>
    )},
    { header: 'Health', accessor: (c: Customer) => <Badge color={c.health === 'GOOD' ? 'green' : c.health === 'RISK' ? 'red' : 'yellow'}>{c.health}</Badge> },
    { header: 'Value', accessor: (c: Customer) => <span className="font-extrabold text-slate-900 text-[11px] tracking-tighter">${(c.totalRevenue / 1000).toFixed(0)}k</span> },
  ];

  return (
    <div className="h-[calc(100vh-6rem)] flex overflow-hidden relative">
      {/* Main Table Area */}
      <div className={`flex flex-col space-y-3 transition-all duration-300 h-full ${selectedCustomer ? 'hidden lg:flex lg:w-1/2 lg:pr-4 lg:border-r border-slate-200' : 'w-full'}`}>
        <div className="flex justify-between items-center px-1">
          <div>
            <h1 className="text-lg font-black text-slate-900 flex items-center tracking-tight"><Building2 className="w-4 h-4 mr-1.5 text-blue-500" /> Accounts</h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">High Velocity Portfolio: {customers.length} Entities</p>
          </div>
          <Button size="xs" icon={Plus} onClick={() => setIsAddOpen(true)}>Add Entity</Button>
        </div>

        <div className="flex gap-2 items-center bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm mx-1">
            <div className="relative flex-1">
                <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-2" />
                <input 
                  type="text" placeholder="Search accounts database..." 
                  className="w-full pl-8 pr-3 py-1 text-[11px] border border-slate-100 rounded bg-slate-50 outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="outline" size="xs" icon={Filter} className="hidden sm:inline-flex">Filters</Button>
        </div>

        <div className="flex-1 overflow-hidden px-1">
            <div className="h-full overflow-y-auto custom-scrollbar">
                <Table data={filteredCustomers} columns={columns} keyExtractor={(c) => c.id} isLoading={loading} onRowClick={(c) => setSelectedCustomer(c)} />
            </div>
        </div>
      </div>

      {/* Account Detail Blade */}
      {selectedCustomer && (
          <div className="absolute inset-0 z-50 lg:relative lg:inset-auto lg:z-auto lg:w-1/2 h-full animate-in slide-in-from-right-5 duration-200 border-l border-slate-200 bg-white flex flex-col overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 bg-slate-900 text-white flex justify-between items-center">
                  <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-black text-xs shadow-lg">{selectedCustomer.company.charAt(0)}</div>
                      <div className="leading-tight">
                          <h2 className="text-xs font-black truncate">{selectedCustomer.company}</h2>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">Account Intelligence ID: {selectedCustomer.id}</p>
                      </div>
                  </div>
                  <button onClick={() => setSelectedCustomer(null)} className="p-1 hover:bg-white/10 rounded transition-colors">
                      <X className="w-4 h-4" />
                  </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-slate-50/30">
                  <div className="grid grid-cols-2 gap-3">
                      <Card className="p-3 bg-white border-slate-200">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-2 flex items-center gap-1"><Shield className="w-2.5 h-2.5" /> Retention Health</p>
                          <Badge color={selectedCustomer.health === 'GOOD' ? 'green' : 'red'}>{selectedCustomer.health}</Badge>
                      </Card>
                      <Card className="p-3 bg-white border-slate-200">
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-2 flex items-center gap-1"><TrendingUp className="w-2.5 h-2.5" /> LTV Revenue</p>
                          <p className="text-sm font-black text-slate-900">${selectedCustomer.totalRevenue.toLocaleString()}</p>
                      </Card>
                  </div>

                  <Card className="p-3 space-y-3">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Primary Contact</h4>
                      <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-xs font-black text-slate-400 border border-slate-200">{selectedCustomer.name.charAt(0)}</div>
                          <div className="leading-tight">
                              <p className="text-xs font-black text-slate-900">{selectedCustomer.name}</p>
                              <p className="text-[10px] text-slate-500 font-bold">{selectedCustomer.email}</p>
                          </div>
                      </div>
                      <div className="flex gap-2 pt-1">
                          <Button size="xs" variant="outline" className="flex-1" icon={Mail}>Email</Button>
                          <Button size="xs" variant="outline" className="flex-1" icon={Phone}>Call</Button>
                      </div>
                  </Card>

                  <div className="space-y-2">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Portfolio Products</h4>
                      <div className="flex flex-wrap gap-1.5">
                          {selectedCustomer.productsOwned.map(p => (
                              <Badge key={p} color="purple">{p}</Badge>
                          ))}
                          <button className="text-[9px] font-black text-blue-600 hover:underline uppercase flex items-center gap-0.5 ml-1"><Plus className="w-2.5 h-2.5" /> Upsell Opportunity</button>
                      </div>
                  </div>

                  <Card className="p-3 bg-blue-600 text-white shadow-blue-200 shadow-lg border-none">
                      <h4 className="text-[10px] font-black text-blue-200 uppercase tracking-widest mb-3">System Actions</h4>
                      <div className="space-y-2">
                          <Button size="sm" variant="secondary" className="w-full justify-start text-[11px]" icon={Activity}>Generate Performance Audit</Button>
                          <Button size="sm" variant="secondary" className="w-full justify-start text-[11px]" icon={ExternalLink}>Launch Partner Portal</Button>
                      </div>
                  </Card>
              </div>
          </div>
      )}

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="New Entity">
          <div className="space-y-3">
              <Input label="Primary Contact" placeholder="Full Name" value={newCust.name} onChange={(e) => setNewCust({...newCust, name: e.target.value})} />
              <Input label="Company" placeholder="e.g. Stark Industries" value={newCust.company} onChange={(e) => setNewCust({...newCust, company: e.target.value})} />
              <div className="grid grid-cols-2 gap-2">
                  <Input label="Email" type="email" value={newCust.email} onChange={(e) => setNewCust({...newCust, email: e.target.value})} />
                  <Input label="Phone" value={newCust.phone} onChange={(e) => setNewCust({...newCust, phone: e.target.value})} />
              </div>
              <Select label="Account Owner" options={users.filter(u => u.role === 'SALES_AGENT' || u.role === 'ADMIN').map(u => ({label: u.name, value: u.id}))} value={newCust.ownerId} onChange={(e) => setNewCust({...newCust, ownerId: e.target.value})} />
              <div className="flex justify-end gap-1.5 pt-2">
                  <Button variant="ghost" size="xs" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button size="xs" onClick={handleAddCustomer}>Onboard Account</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
