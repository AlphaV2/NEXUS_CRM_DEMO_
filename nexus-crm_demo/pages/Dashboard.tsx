
import React, { useEffect, useState } from 'react';
import { Card, Button, Badge, Select } from '../components/UI';
import { mockDataService, mockAuth } from '../services/mockService';
import { DashboardStats, Task, User, Deal, Ticket } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, LineChart, Line, Cell, PieChart, Pie, Legend } from 'recharts';
// Add Plus to the lucide-react imports
import { DollarSign, Users, Briefcase, TrendingUp, AlertTriangle, Ghost, Target, Zap, Activity, Phone, Mail, Calendar, CheckSquare, Clock, ArrowRight, LifeBuoy, ThumbsUp, Users as UsersIcon, Download, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { downloadAsPDF } from '../utils/export';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const SmallSparkline = ({ data, color = "#2563eb" }: { data: number[], color?: string }) => (
    <div className="h-8 w-24">
        <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.map((d, i) => ({ i, d }))}>
                <Line type="monotone" dataKey="d" stroke={color} strokeWidth={2} dot={false} />
            </LineChart>
        </ResponsiveContainer>
    </div>
);

export const Dashboard: React.FC<{ user: User | null }> = ({ user }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [ghostDeals, setGhostDeals] = useState<Deal[]>([]);
  const [salesReps, setSalesReps] = useState<User[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
        setLoading(true);
        const role = user?.role || 'ADMIN';
        const results = await Promise.all([
            mockDataService.getDashboardStats(role),
            mockDataService.getTasks(),
            mockDataService.getGhostDeals(),
            mockAuth.getAllUsers(),
            mockDataService.getTickets()
        ]);
        setStats(results[0]);
        setTasks(results[1]);
        setGhostDeals(results[2]);
        setSalesReps(results[3].filter((u: User) => u.role === 'SALES_AGENT'));
        setTickets(results[4]);
        setLoading(false);
    };
    if (user) loadData();
  }, [user]);

  const handleExport = () => {
      downloadAsPDF('Dashboard_Summary', 'Nexus Executive Summary', [
          { Metric: 'Total Revenue', Value: stats?.totalRevenue },
          { Metric: 'Active Leads', Value: stats?.activeLeads },
          { Metric: 'Open Deals', Value: stats?.openDeals },
          { Metric: 'Win Rate', Value: `${stats?.winRate}%` }
      ]);
  };

  if (loading) return <div className="p-8 flex items-center justify-center h-full"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div></div>;

  const sourceData = [
      { name: 'Inbound', value: 400 },
      { name: 'Referral', value: 300 },
      { name: 'Outbound', value: 300 },
      { name: 'Partners', value: 200 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-12">
        <div className="flex justify-between items-end">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Command Center</h1>
                <p className="text-sm text-slate-500">Global performance pulse for {user?.name}.</p>
            </div>
            <div className="flex gap-2">
                <Button variant="outline" size="sm" icon={Download} onClick={handleExport}>Summary PDF</Button>
                <Button size="sm" icon={Plus}>Quick Report</Button>
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 border-l-4 border-l-blue-500">
                <p className="text-xs font-bold text-slate-400 uppercase">QTD Revenue</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">${stats?.totalRevenue.toLocaleString()}</p>
            </Card>
            <Card className="p-5 border-l-4 border-l-emerald-500">
                <p className="text-xs font-bold text-slate-400 uppercase">Win Rate</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats?.winRate}%</p>
            </Card>
            <Card className="p-5 border-l-4 border-l-amber-500">
                <p className="text-xs font-bold text-slate-400 uppercase">Open Leads</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats?.activeLeads}</p>
            </Card>
            <Card className="p-5 border-l-4 border-l-purple-500">
                <p className="text-xs font-bold text-slate-400 uppercase">CSAT Score</p>
                <p className="text-2xl font-bold text-slate-900 mt-2">{stats?.csatScore}/5.0</p>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="p-6 lg:col-span-2">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><TrendingUp className="w-5 h-5 mr-2 text-blue-500" /> Revenue Growth</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={stats?.revenueTrend}>
                            <XAxis dataKey="month" fontSize={12} />
                            <YAxis fontSize={12} />
                            <Tooltip />
                            <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>
            <Card className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><UsersIcon className="w-5 h-5 mr-2 text-purple-500" /> Lead Sources</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={sourceData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {sourceData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             <Card className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><Zap className="w-5 h-5 mr-2 text-amber-500" /> Immediate Actions</h3>
                <div className="space-y-3">
                    {ghostDeals.map(d => (
                        <div key={d.id} className="p-3 bg-red-50 border border-red-100 rounded-lg flex justify-between items-center">
                            <p className="text-xs font-bold text-slate-900">{d.title}</p>
                            <Badge color="red">Stagnant</Badge>
                        </div>
                    ))}
                </div>
             </Card>
             <Card className="p-6 lg:col-span-2">
                 <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center"><Activity className="w-5 h-5 mr-2 text-emerald-500" /> Sales Leaderboard</h3>
                 <div className="overflow-x-auto">
                     <table className="min-w-full">
                         <thead className="bg-slate-50 text-xs font-bold text-slate-500">
                             <tr>
                                 <th className="px-4 py-2 text-left">REP</th>
                                 <th className="px-4 py-2 text-left">TREND</th>
                                 <th className="px-4 py-2 text-right">VOLUME</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {salesReps.map(rep => (
                                 <tr key={rep.id}>
                                     <td className="px-4 py-3 flex items-center text-sm font-medium">
                                         <img src={rep.avatarUrl} className="w-6 h-6 rounded-full mr-2" alt="" /> {rep.name}
                                     </td>
                                     <td className="px-4 py-3"><SmallSparkline data={rep.activitySparkline || []} /></td>
                                     <td className="px-4 py-3 text-right font-bold text-slate-900 text-sm">$120k</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
             </Card>
        </div>
    </div>
  );
};
