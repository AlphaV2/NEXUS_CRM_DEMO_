
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Customer, CustomerHealth, User } from '../types';
import { Table } from '../components/Table';
import { Button, Input, Card, Badge, Select } from '../components/UI';
import { Modal } from '../components/Modal';
import { Plus, Filter, Phone, Mail, LayoutList, Columns, Search, AlertCircle, Building2 } from 'lucide-react';

export const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'LIST' | 'BOARD'>('LIST');

  // Add Customer Modal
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
    { header: 'Name', accessor: (c: Customer) => (
        <div className="flex items-center">
            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center mr-3 text-xs font-bold text-slate-600">{c.name.charAt(0)}</div>
            <div>
                <div className="font-medium text-slate-900">{c.name}</div>
                <div className="text-xs text-slate-500">{c.email}</div>
            </div>
        </div>
    )},
    { header: 'Company', accessor: (c: Customer) => c.company },
    { header: 'Health', accessor: (c: Customer) => <Badge color={c.health === 'GOOD' ? 'green' : c.health === 'RISK' ? 'red' : 'yellow'}>{c.health}</Badge> },
    { header: 'Revenue', accessor: (c: Customer) => <span className="font-bold text-slate-900">${c.totalRevenue.toLocaleString()}</span> },
    { header: 'Owner', accessor: (c: Customer) => users.find(u => u.id === c.ownerId)?.name || 'Unassigned' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center"><Building2 className="w-6 h-6 mr-2 text-blue-500" /> Accounts</h1>
          <p className="text-sm text-slate-500">Manage your active customer relationships.</p>
        </div>
        <div className="flex gap-2">
            <div className="flex bg-white rounded-lg p-1 border border-slate-200">
                <button onClick={() => setViewMode('LIST')} className={`p-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}><LayoutList className="w-4 h-4" /></button>
                <button onClick={() => setViewMode('BOARD')} className={`p-1.5 rounded-md ${viewMode === 'BOARD' ? 'bg-blue-50 text-blue-600' : 'text-slate-500'}`}><Columns className="w-4 h-4" /></button>
            </div>
            <Button icon={Plus} onClick={() => setIsAddOpen(true)}>Add Customer</Button>
        </div>
      </div>

      <div className="flex gap-4 items-center bg-white p-3 rounded-xl border border-slate-200 shadow-sm">
          <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input 
                type="text" placeholder="Search customers..." 
                className="w-full pl-10 pr-4 py-2 text-sm border-0 focus:ring-0 bg-transparent"
                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
          <Button variant="ghost" size="sm" icon={Filter}>Filter</Button>
      </div>

      <div className="h-[calc(100vh-16rem)] overflow-y-auto custom-scrollbar">
          <Table data={filteredCustomers} columns={columns} keyExtractor={(c) => c.id} isLoading={loading} />
      </div>

      {/* Add Customer Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Onboard New Customer">
          <div className="space-y-4">
              <Input label="Primary Contact" placeholder="Full Name" value={newCust.name} onChange={(e) => setNewCust({...newCust, name: e.target.value})} />
              <Input label="Company Name" placeholder="e.g. Stark Industries" value={newCust.company} onChange={(e) => setNewCust({...newCust, company: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                  <Input label="Email" type="email" value={newCust.email} onChange={(e) => setNewCust({...newCust, email: e.target.value})} />
                  <Input label="Phone" value={newCust.phone} onChange={(e) => setNewCust({...newCust, phone: e.target.value})} />
              </div>
              <Select label="Account Owner" options={users.filter(u => u.role === 'SALES_AGENT' || u.role === 'ADMIN').map(u => ({label: u.name, value: u.id}))} value={newCust.ownerId} onChange={(e) => setNewCust({...newCust, ownerId: e.target.value})} />
              <div className="flex justify-end gap-2 pt-4">
                  <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddCustomer}>Save Account</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
