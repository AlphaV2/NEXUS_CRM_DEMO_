
export type Role = 'ADMIN' | 'SALES_AGENT' | 'MANAGER' | 'SUPPORT_AGENT';

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  activitySparkline?: number[]; 
};

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'WON' | 'LOST';

export type ActivityType = 'CALL' | 'EMAIL' | 'MEETING' | 'NOTE' | 'STATUS_CHANGE';

export type ActivityLog = {
  id: string;
  type: ActivityType;
  content: string;
  timestamp: string;
  performedBy: string;
};

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  value: number;
  assignedTo: string;
  createdAt: string;
  lastInteraction: string;
  healthScore: number;
  notes?: string;
};

export type DealStage = 'PROSPECTING' | 'NEGOTIATION' | 'PROPOSAL' | 'CLOSED_WON' | 'CLOSED_LOST';
export type Sentiment = 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE';

export type DealMessage = {
  id: string;
  sender: string;
  content: string;
  timestamp: string;
  isSystem?: boolean;
};

export type Deal = {
  id: string;
  title: string;
  company: string;
  amount: number;
  stage: DealStage;
  closeDate: string;
  ownerId: string;
  probability: number;
  lastActivityDate: string;
  sentiment: Sentiment;
  competitor?: string;
  chatHistory?: DealMessage[];
};

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';

export type Task = {
  id: string;
  title: string;
  dueDate: string;
  status: TaskStatus;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  assignedTo: string;
  relatedTo?: string;
};

export type CustomerHealth = 'GOOD' | 'AVERAGE' | 'RISK';

export type Customer = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  lastContacted: string;
  health: CustomerHealth;
  totalRevenue: number;
  ownerId: string;
  productsOwned: string[];
};

export type FunnelStage = {
    stage: string;
    count: number;
    value: number;
    conversionRate: number;
};

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export type Ticket = {
    id: string;
    subject: string;
    customer: string;
    email: string;
    status: TicketStatus;
    priority: TicketPriority;
    assignedTo: string;
    createdAt: string;
    lastUpdate: string;
};

export type CampaignStatus = 'DRAFT' | 'ACTIVE' | 'COMPLETED';

export type Campaign = {
    id: string;
    name: string;
    type: 'EMAIL' | 'SMS' | 'SOCIAL';
    status: CampaignStatus;
    sentCount: number;
    openRate: number;
    clickRate: number;
    conversions: number;
};

export type DashboardStats = {
  totalRevenue: number;
  activeLeads: number;
  openDeals: number;
  winRate: number;
  quotaProgress: number;
  weightedPipeline: number;
  churnRate: number;
  nps: number;
  funnelData: FunnelStage[];
  revenueTrend: { month: string; revenue: number; forecast: number }[];
  communicationStats: { channel: string; count: number }[];
  teamUtilization?: number;
  openTickets?: number;
  avgResponseTime?: string;
  csatScore?: number;
};

export type FileRecord = {
  id: string;
  name: string;
  size: string;
  type: 'PDF' | 'DOC' | 'IMG' | 'XLS';
  uploadedBy: string;
  date: string;
  folderId: string;
};

export type Folder = {
  id: string;
  name: string;
  icon?: string;
};

export type NotificationType = 'MENTION' | 'SYSTEM' | 'URGENT' | 'INFO';

export type Notification = {
  id: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  timestamp: string;
  actionLabel?: string;
  onAction?: () => void;
};
