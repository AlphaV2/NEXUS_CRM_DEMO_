
import { User, Lead, Deal, Task, DashboardStats, Customer, Ticket, TicketStatus, FileRecord, Campaign } from '../types';

// --- Improved User Generation with fixed emails for login ---
let USERS: User[] = Array.from({ length: 24 }).map((_, i) => {
  const names = ['Admin User', 'Sarah Sales', 'Max Manager', 'Sam Support', 'James Wilson', 'Emma Thompson', 'Robert Chen', 'Sofia Rodriguez', 'Liam Neeson', 'Olivia Wild', 'Noah Ark', 'Ava Gardner', 'Ethan Hunt', 'Isabella Ross', 'Lucas Scott', 'Mia Wallace', 'Benjamin Button', 'Charlotte York', 'William Blake', 'Amelia Earhart', 'Henry Ford', 'Grace Kelly', 'Jack Reacher', 'Victoria Secret'];
  const name = names[i];
  
  // Assign specific emails for the primary demo roles
  let email = `user${i + 1}@nexus-crm.com`;
  if (name === 'Admin User') email = 'admin@demo.com';
  if (name === 'Sarah Sales') email = 'sales@demo.com';
  if (name === 'Max Manager') email = 'manager@demo.com';
  if (name === 'Sam Support') email = 'support@demo.com';

  return {
    id: `u${i + 1}`,
    name,
    email,
    role: i === 0 ? 'ADMIN' : i === 2 ? 'MANAGER' : i < 15 ? 'SALES_AGENT' : 'SUPPORT_AGENT',
    avatarUrl: `https://i.pravatar.cc/150?u=u${i + 1}`,
    activitySparkline: Array.from({ length: 7 }).map(() => Math.floor(Math.random() * 50))
  };
});

// --- 50+ Leads ---
let LEADS_DATA: Lead[] = Array.from({ length: 55 }).map((_, i) => ({
  id: `l${i + 1}`,
  name: `Lead ${i + 1}`,
  company: ['Global Tech', 'Initech', 'Cyberdyne', 'Wayne Ent', 'Stark Ind', 'Hooli', 'Pied Piper', 'LexCorp', 'Umbrella Corp', 'Aperture Sci'][i % 10],
  email: `contact${i + 1}@business.com`,
  phone: `+1 555-0${100 + i}`,
  status: ['NEW', 'CONTACTED', 'QUALIFIED', 'WON', 'LOST'][i % 5] as any,
  value: Math.floor(Math.random() * 100000),
  assignedTo: `u${(i % 12) + 2}`,
  createdAt: '2023-10-01',
  lastInteraction: new Date().toISOString(),
  healthScore: Math.floor(Math.random() * 100)
}));

// --- 40+ Deals ---
let DEALS_DATA: Deal[] = Array.from({ length: 42 }).map((_, i) => ({
  id: `d${i + 1}`,
  title: ['Enterprise Cloud Mig', 'Security Audit v2', 'API Integration', 'Global Support Tier 1', 'Consulting Retainer'][i % 5],
  company: ['Cyberdyne', 'Initech', 'Wayne Ent', 'Stark Ind'][i % 4],
  amount: Math.floor(Math.random() * 500000) + 10000,
  stage: ['PROSPECTING', 'PROPOSAL', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'][i % 5] as any,
  closeDate: '2024-01-15',
  ownerId: `u${(i % 10) + 2}`,
  probability: Math.floor(Math.random() * 100),
  lastActivityDate: '2023-11-01',
  sentiment: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'][i % 3] as any,
  competitor: i % 3 === 0 ? 'SalesForce' : undefined
}));

// --- 50+ Customers ---
let CUSTOMERS_DATA: Customer[] = Array.from({ length: 52 }).map((_, i) => ({
  id: `c${i + 1}`,
  name: `Account Contact ${i + 1}`,
  company: ['Blue Star', 'Red Sun', 'Green Earth', 'Yellow Moon', 'Silver Fox'][i % 5],
  email: `billing${i + 1}@account.com`,
  phone: '555-9999',
  lastContacted: '2 days ago',
  health: ['GOOD', 'AVERAGE', 'RISK'][i % 3] as any,
  totalRevenue: Math.floor(Math.random() * 2000000),
  ownerId: 'u2',
  productsOwned: ['Cloud', 'Security']
}));

// --- 50+ Tickets ---
let TICKETS_DATA: Ticket[] = Array.from({ length: 50 }).map((_, i) => ({
  id: `tk${i + 1}`,
  subject: ['Login Fail', 'Invoice Error', 'Slow Performance', 'API Bug'][i % 4],
  customer: 'Global Corp',
  email: 'user@global.com',
  status: ['OPEN', 'IN_PROGRESS', 'RESOLVED'][i % 3] as any,
  priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'][i % 4] as any,
  assignedTo: 'u4',
  createdAt: '2023-10-25',
  lastUpdate: '1h ago'
}));

let FILES_DATA: FileRecord[] = [
  { id: 'f1', name: 'NDA_Signed.pdf', size: '2.4 MB', type: 'PDF', uploadedBy: 'Sarah Sales', date: '2023-10-20', folderId: 'contracts' },
  { id: 'f2', name: 'Contract_Final.pdf', size: '5.1 MB', type: 'PDF', uploadedBy: 'Admin', date: '2023-11-01', folderId: 'contracts' },
];

let TASKS_DATA: Task[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `t${i + 1}`,
  title: `Task ${i + 1}: Follow up`,
  dueDate: 'Today',
  status: 'TODO',
  priority: 'HIGH',
  assignedTo: 'u2'
}));

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockAuth = {
  login: async (email: string, password: string): Promise<{ user: User; token: string }> => {
    await delay(500);
    const user = USERS.find(u => u.email === email);
    if (user && password === '123456') return { user, token: 'mock-jwt-token-' + user.id };
    throw new Error('Invalid credentials');
  },
  getCurrentUser: async (): Promise<User> => USERS[0],
  getUserById: (id: string) => USERS.find(u => u.id === id),
  getAllUsers: async (): Promise<User[]> => USERS,
  updateProfile: async (id: string, updates: Partial<User>): Promise<User> => {
      const idx = USERS.findIndex(u => u.id === id);
      if (idx !== -1) { USERS[idx] = { ...USERS[idx], ...updates }; return USERS[idx]; }
      throw new Error('User not found');
  }
};

export const mockDataService = {
  getDashboardStats: async (role: string): Promise<DashboardStats> => {
    return {
      totalRevenue: 5452000,
      activeLeads: LEADS_DATA.length,
      openDeals: DEALS_DATA.length,
      winRate: 64,
      quotaProgress: 88,
      weightedPipeline: 1250000,
      churnRate: 1.8,
      nps: 78,
      funnelData: [
          { stage: 'New', count: 150, value: 800000, conversionRate: 100 },
          { stage: 'Qualified', count: 90, value: 650000, conversionRate: 60 },
          { stage: 'Proposal', count: 45, value: 400000, conversionRate: 50 },
          { stage: 'Negotiation', count: 20, value: 250000, conversionRate: 44 },
          { stage: 'Won', count: 12, value: 180000, conversionRate: 60 },
      ],
      revenueTrend: Array.from({ length: 6 }).map((_, i) => ({ month: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'][i], revenue: 40000 + (i * 10000), forecast: 45000 + (i * 9000) })),
      communicationStats: [{ channel: 'Calls', count: 850 }, { channel: 'Emails', count: 2400 }, { channel: 'Meetings', count: 145 }],
      openTickets: TICKETS_DATA.filter(t => t.status !== 'RESOLVED').length,
      avgResponseTime: '1h 45m',
      csatScore: 4.9,
      teamUtilization: 85
    };
  },
  getLeads: async () => LEADS_DATA,
  addLead: async (lead: any) => {
      const newLead = { ...lead, id: 'l' + Date.now(), createdAt: new Date().toISOString(), lastInteraction: new Date().toISOString(), healthScore: 70 };
      LEADS_DATA.unshift(newLead);
      return newLead;
  },
  assignLead: async (leadId: string, userId: string) => {
      const lead = LEADS_DATA.find(l => l.id === leadId);
      if (lead) lead.assignedTo = userId;
  },
  getDeals: async () => DEALS_DATA,
  addDeal: async (deal: any) => {
      const newDeal = { ...deal, id: 'd' + Date.now(), lastActivityDate: new Date().toISOString(), sentiment: 'NEUTRAL' };
      DEALS_DATA.unshift(newDeal);
      return newDeal;
  },
  getTasks: async () => TASKS_DATA,
  addTask: async (task: any) => {
      const newTask = { ...task, id: 't' + Date.now() };
      TASKS_DATA.unshift(newTask);
      return newTask;
  },
  updateTaskStatus: async (id: string, status: any) => {
      const task = TASKS_DATA.find(t => t.id === id);
      if (task) task.status = status;
  },
  getCustomers: async () => CUSTOMERS_DATA,
  addCustomer: async (customer: any) => {
      const newCustomer = { ...customer, id: 'c' + Date.now(), health: 'GOOD', totalRevenue: 0, lastContacted: 'Just now', productsOwned: [] };
      CUSTOMERS_DATA.unshift(newCustomer);
      return newCustomer;
  },
  getGhostDeals: async () => DEALS_DATA.slice(0, 5),
  getTickets: async () => TICKETS_DATA,
  addTicket: async (ticket: any) => {
      const newTicket = { ...ticket, id: 'tk' + Date.now(), createdAt: new Date().toISOString(), lastUpdate: 'Just now' };
      TICKETS_DATA.unshift(newTicket);
      return newTicket;
  },
  updateTicketStatus: async (id: string, status: TicketStatus) => {
      const ticket = TICKETS_DATA.find(t => t.id === id);
      if (ticket) ticket.status = status;
  },
  getFiles: async () => FILES_DATA,
  addFile: async (file: any) => {
      const newFile = { ...file, id: 'f' + Date.now(), date: new Date().toISOString().split('T')[0] };
      FILES_DATA.unshift(newFile);
      return newFile;
  },
  getCampaigns: async () => [],
};
