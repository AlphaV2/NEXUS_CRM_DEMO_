
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { Task, TaskStatus, User } from '../types';
import { Button, Input, Select, Badge } from '../components/UI';
import { Modal } from '../components/Modal';
import { Clock, Plus, AlertCircle, MoreHorizontal, CheckCircle2, CircleDashed, ArrowRightCircle, Search } from 'lucide-react';

const COLUMNS: { id: TaskStatus; label: string; bg: string; border: string; icon: any }[] = [
  { id: 'TODO', label: 'To Do', bg: 'bg-slate-50', border: 'border-slate-200', icon: CircleDashed },
  { id: 'IN_PROGRESS', label: 'In Progress', bg: 'bg-blue-50/50', border: 'border-blue-100', icon: ArrowRightCircle },
  { id: 'DONE', label: 'Done', bg: 'bg-emerald-50/50', border: 'border-emerald-100', icon: CheckCircle2 },
];

export const Tasks: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Add Task Modal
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

  const handleDrop = async (e: React.DragEvent, status: TaskStatus) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('taskId');
      if (taskId) {
          setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
          await mockDataService.updateTaskStatus(taskId, status);
      }
      setDraggedTaskId(null);
  };

  const filteredTasks = tasks.filter(t => t.title.toLowerCase().includes(searchTerm.toLowerCase()));

  if (loading) return <div className="p-8 flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div></div>;

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
       <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Task Board</h1>
          <p className="text-sm text-slate-500">Track team actions and priorities.</p>
        </div>
        <div className="flex gap-2">
            <div className="relative w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input 
                    type="text" placeholder="Search tasks..." 
                    className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg bg-white"
                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button icon={Plus} onClick={() => setIsAddOpen(true)}>New Task</Button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-4 custom-scrollbar">
        {COLUMNS.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.id);
            const Icon = col.icon;
            return (
                <div key={col.id} className={`flex-1 min-w-[320px] rounded-xl border ${col.bg} ${col.border} flex flex-col h-full`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => handleDrop(e, col.id)}>
                    <div className="p-4 flex justify-between items-center border-b border-white/50">
                        <div className="flex items-center gap-2">
                            <Icon className={`w-5 h-5 ${col.id === 'DONE' ? 'text-emerald-500' : 'text-blue-500'}`} />
                            <span className="font-bold text-slate-700">{col.label}</span>
                            <Badge color="gray">{colTasks.length}</Badge>
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-3 space-y-3">
                        {colTasks.map(task => (
                            <div key={task.id} draggable onDragStart={(e) => { e.dataTransfer.setData('taskId', task.id); setDraggedTaskId(task.id); }} className={`bg-white p-4 rounded-xl shadow-sm border border-slate-200 cursor-move hover:shadow-md transition-all ${draggedTaskId === task.id ? 'opacity-50' : ''}`}>
                                <p className="font-semibold text-sm text-slate-900 mb-4">{task.title}</p>
                                <div className="flex justify-between items-center">
                                    <Badge color={task.priority === 'HIGH' ? 'red' : 'blue'}>{task.priority}</Badge>
                                    <div className="flex items-center text-[10px] text-slate-400 font-bold"><Clock className="w-3 h-3 mr-1" />{task.dueDate}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            );
        })}
      </div>

      {/* Add Task Modal */}
      <Modal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} title="Create New Task">
          <div className="space-y-4">
              <Input label="Task Description" placeholder="e.g. Follow up on proposal" value={newTask.title} onChange={(e) => setNewTask({...newTask, title: e.target.value})} />
              <div className="grid grid-cols-2 gap-4">
                  <Input label="Due Date" placeholder="e.g. Today, Tomorrow" value={newTask.dueDate} onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})} />
                  <Select label="Priority" options={[{label: 'Low', value: 'LOW'}, {label: 'Medium', value: 'MEDIUM'}, {label: 'High', value: 'HIGH'}]} value={newTask.priority} onChange={(e) => setNewTask({...newTask, priority: e.target.value as any})} />
              </div>
              <Select label="Assign To" options={users.map(u => ({label: u.name, value: u.id}))} value={newTask.assignedTo} onChange={(e) => setNewTask({...newTask, assignedTo: e.target.value})} />
              <div className="flex justify-end pt-4 gap-2">
                  <Button variant="ghost" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button onClick={handleAddTask}>Create Task</Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
