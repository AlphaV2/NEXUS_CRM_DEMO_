
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Task, TaskStatus, User } from '../types';
import { Button, Input, Select, Badge, Card } from '../components/UI';
import { Modal } from '../components/Modal';
import { Clock, Plus, CircleDashed, ArrowRightCircle, CheckCircle2, Search, User as UserIcon, Calendar, Hash, MoreHorizontal } from 'lucide-react';

const COLUMNS: { id: TaskStatus; label: string; bg: string; border: string; icon: any }[] = [
  { id: 'TODO', label: 'To Do', bg: 'bg-slate-50', border: 'border-slate-200', icon: CircleDashed },
  { id: 'IN_PROGRESS', label: 'WIP', bg: 'bg-blue-50/50', border: 'border-blue-100', icon: ArrowRightCircle },
  { id: 'DONE', label: 'Done', bg: 'bg-emerald-50/50', border: 'border-emerald-100', icon: CheckCircle2 },
];

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', dueDate: 'Today', priority: 'MEDIUM' as any, assignedTo: 'u2' });

  useEffect(() => {
    Promise.all([mockDataService.getTasks(), mockAuth.getAllUsers()]).then(([tData, uData]) => {
      setTasks(tData);
      setUsers(uData);
      setLoading(false);
    });
  }, []);

  const handleAddTask = async () => {
      if (!newTask.title) return;
      const added = await mockDataService.addTask(newTask);
      setTasks([added, ...tasks]);
      setIsAddOpen(false);
      setNewTask({ title: '', dueDate: 'Today', priority: 'MEDIUM', assignedTo: 'u2' });
  };

  const handleUpdateStatus = async (taskId: string, status: TaskStatus) => {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
      if (selectedTask?.id === taskId) setSelectedTask({ ...selectedTask, status });
      await mockDataService.updateTaskStatus(taskId, status);
  };

  const handleDrop = async (e: React.DragEvent, status: TaskStatus) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('taskId');
      if (taskId) {
          handleUpdateStatus(taskId, status);
      }
      setDraggedTaskId(null);
  };

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="p-8 flex justify-center h-full"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col space-y-3">
       <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight">Taskboard</h1>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Managing {tasks.length} Team Actions</p>
        </div>
        <Button size="xs" icon={Plus} onClick={() => setIsAddOpen(true)}>New Action</Button>
      </div>

      <div className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-sm mx-1">
          <div className="relative">
              <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
              <input 
                  type="text" placeholder="Search team tasks..." 
                  className="w-full pl-7 pr-3 py-1 text-[11px] border border-slate-100 rounded bg-slate-50 outline-none focus:ring-1 focus:ring-blue-500 transition-all"
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
              />
          </div>
      </div>

      <div className="flex-1 flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory px-1 custom-scrollbar">
        {COLUMNS.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.id);
            const Icon = col.icon;
            return (
                <div key={col.id} className={`w-[85vw] sm:flex-1 sm:min-w-[280px] rounded-xl border ${col.bg} ${col.border} flex flex-col h-full snap-start transition-colors`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e, col.id)}>
                    <div className="p-2 flex justify-between items-center border-b border-white/50 bg-white/40">
                        <div className="flex items-center gap-1.5">
                            <Icon className={`w-3.5 h-3.5 ${col.id === 'DONE' ? 'text-emerald-500' : 'text-blue-500'}`} />
                            <span className="font-bold text-[10px] text-slate-600 uppercase tracking-widest">{col.label}</span>
                        </div>
                        <Badge color="gray">{colTasks.length}</Badge>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
                        {colTasks.map(task => (
                            <div key={task.id} draggable onDragStart={(e) => { e.dataTransfer.setData('taskId', task.id); setDraggedTaskId(task.id); }}>
                                <Card 
                                    className={`p-2.5 cursor-grab active:cursor-grabbing hover:scale-[1.01] transition-all border-l-2 ${task.priority === 'HIGH' ? 'border-l-red-500' : 'border-l-blue-400'} ${draggedTaskId === task.id ? 'opacity-30' : ''}`}
                                    onClick={() => setSelectedTask(task)}
                                >
                                    <p className="font-bold text-[11px] text-slate-800 leading-snug mb-3 line-clamp-2">{task.title}</p>
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center text-[9px] text-slate-400 font-bold uppercase"><Clock className="w-2.5 h-2.5 mr-1" />{task.dueDate}</div>
                                        <Badge color={task.priority === 'HIGH' ? 'red' : 'blue'}>{task.priority}</Badge>
                                    </div>
                                </Card>
                            </div>
                        ))}
                    </div>
                </div>
            );
        })}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title="Action Intelligence">
          {selectedTask && (
              <div className="space-y-4">
                  <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                          <Hash className="w-3 h-3 text-slate-400" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase">REF-{selectedTask.id}</span>
                      </div>
                      <h2 className="text-sm font-black text-slate-900 leading-tight">{selectedTask.title}</h2>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                      <Card className="p-2 border-slate-100">
                           <p className="text-[9px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><Calendar className="w-2.5 h-2.5" /> Deadline</p>
                           <p className="text-xs font-bold text-slate-700">{selectedTask.dueDate}</p>
                      </Card>
                      <Card className="p-2 border-slate-100">
                           <p className="text-[9px] font-bold text-slate-400 uppercase mb-1 flex items-center gap-1"><UserIcon className="w-2.5 h-2.5" /> Owner</p>
                           <div className="flex items-center gap-1.5">
                               <img src={users.find(u => u.id === selectedTask.assignedTo)?.avatarUrl} className="w-4 h-4 rounded-full" alt="" />
                               <span className="text-xs font-bold text-slate-700">{users.find(u => u.id === selectedTask.assignedTo)?.name.split(' ')[0]}</span>
                           </div>
                      </Card>
                  </div>

                  <div className="space-y-2">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Status</p>
                      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                          {COLUMNS.map(col => (
                              <Button 
                                  key={col.id} 
                                  size="xs" 
                                  variant={selectedTask.status === col.id ? 'primary' : 'outline'}
                                  onClick={() => handleUpdateStatus(selectedTask.id, col.id)}
                                  className="flex-1"
                              >
                                  {col.label}
                              </Button>
                          ))}
                      </div>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-100">
                      <Button variant="ghost" size="xs" icon={MoreHorizontal}>Options</Button>
                      <Button size="xs" onClick={() => setSelectedTask(null)}>Close</Button>
                  </div>
              </div>
          )}
      </Modal>

      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Quick Action">
          <div className="space-y-3">
              <Input label="Description" placeholder="Task summary..." value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} />
              <div className="grid grid-cols-2 gap-2">
                  <Input label="Deadline" value={newTask.dueDate} onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} />
                  <Select label="Priority" options={[{label: 'Low', value: 'LOW'}, {label: 'Medium', value: 'MEDIUM'}, {label: 'High', value: 'HIGH'}]} value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})} />
              </div>
              <Select label="Assignee" options={users.map(u => ({label: u.name, value: u.id}))} value={newTask.assignedTo} onChange={(e) => setNewTask({...newTask, assignedTo: e.target.value})} />
              <div className="flex justify-end pt-2 gap-1.5">
                  <Button variant="ghost" size="xs" onClick={() => setIsAddOpen(false)}>Discard</Button>
                  <Button size="xs" onClick={handleAddTask}>Deploy Task</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
