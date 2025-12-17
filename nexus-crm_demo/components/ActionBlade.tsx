
import React, { useState } from 'react';
import { Lead, ActivityLog, Folder, FileRecord } from '../types';
import { Button, Badge, Select, Input, Card } from './UI';
import { 
    Phone, Mail, Calendar, Mic, FileText, Send, X, Paperclip, 
    Clock, Folder as FolderIcon, Download, PenTool, Upload, 
    Copy, Video, Check, ChevronDown, Filter, ArrowUpDown, Search, User, Briefcase
} from 'lucide-react';

interface ActionBladeProps {
    lead: Lead;
    onClose: () => void;
}

type ActionMode = 'NONE' | 'CALL' | 'EMAIL' | 'MEET';

export const ActionBlade: React.FC<ActionBladeProps> = ({ lead, onClose }) => {
    const [activeTab, setActiveTab] = useState<'ACTIVITY' | 'FILES'>('ACTIVITY');
    const [actionMode, setActionMode] = useState<ActionMode>('NONE');
    
    // Form States
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');
    const [meetingDate, setMeetingDate] = useState('');
    const [meetingLink, setMeetingLink] = useState('');
    const [callNote, setCallNote] = useState('');
    const [note, setNote] = useState('');

    // Mock Logs
    const [activities, setActivities] = useState<ActivityLog[]>([
        { id: '1', type: 'CALL', content: 'Discussed Q4 pipeline integration.', timestamp: '2h ago', performedBy: 'Sarah Sales' },
        { id: '2', type: 'EMAIL', content: 'Intro deck dispatched.', timestamp: '1d ago', performedBy: 'Sarah Sales' },
    ]);

    const addActivity = (type: ActivityLog['type'], content: string) => {
        setActivities([{ id: Math.random().toString(), type, content, timestamp: 'Just now', performedBy: 'You' }, ...activities]);
    };

    const handleSendEmail = () => {
        addActivity('EMAIL', `Sent: ${emailSubject}`);
        setActionMode('NONE');
    };

    return (
        <div className="h-full flex flex-col bg-white overflow-hidden">
            {/* Ultra-Compact Header */}
            <div className="px-4 py-3 bg-slate-900 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${lead.healthScore > 70 ? 'bg-emerald-400' : 'bg-red-400'} shadow-[0_0_8px_rgba(52,211,153,0.5)]`}></div>
                    <div className="leading-tight">
                        <h2 className="text-xs font-bold truncate max-w-[150px] sm:max-w-none">{lead.name}</h2>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">{lead.company}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Badge color="blue">{lead.status}</Badge>
                    <button onClick={onClose} className="p-1 hover:bg-white/10 rounded transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Micro Quick Actions */}
            <div className="px-4 py-2 border-b border-slate-100 flex flex-wrap gap-2 bg-slate-50/50">
                <Button size="xs" variant={actionMode === 'CALL' ? 'primary' : 'outline'} icon={Phone} onClick={() => setActionMode(actionMode === 'CALL' ? 'NONE' : 'CALL')}>Call</Button>
                <Button size="xs" variant={actionMode === 'EMAIL' ? 'primary' : 'outline'} icon={Mail} onClick={() => setActionMode(actionMode === 'EMAIL' ? 'NONE' : 'EMAIL')}>Email</Button>
                <Button size="xs" variant={actionMode === 'MEET' ? 'primary' : 'outline'} icon={Calendar} onClick={() => setActionMode(actionMode === 'MEET' ? 'NONE' : 'MEET')}>Meet</Button>
                <div className="flex-1"></div>
                <Button size="xs" variant="ghost" className="hidden sm:inline-flex">Transfer</Button>
            </div>

            {/* Expandable Action Panels */}
            <div className={`bg-white border-b border-slate-200 overflow-hidden transition-all duration-300 ${actionMode !== 'NONE' ? 'max-h-[300px]' : 'max-h-0'}`}>
                {actionMode === 'CALL' && (
                    <div className="p-3 space-y-2 bg-emerald-50/20">
                        <div className="flex items-center justify-between p-2 bg-white border border-emerald-100 rounded-lg">
                            <span className="text-xs font-bold text-slate-700">{lead.phone}</span>
                            <span className="text-[10px] font-mono text-emerald-600 animate-pulse">CONNECTING...</span>
                        </div>
                        <textarea className="w-full p-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Live call notes..." rows={2} value={callNote} onChange={e => setCallNote(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <Button size="xs" variant="ghost" onClick={() => setActionMode('NONE')}>Cancel</Button>
                            <Button size="xs" variant="primary" onClick={() => { addActivity('CALL', `Connected: ${callNote}`); setActionMode('NONE'); }}>Log Call</Button>
                        </div>
                    </div>
                )}
                {actionMode === 'EMAIL' && (
                    <div className="p-3 space-y-2">
                        <Input placeholder="Subject" className="py-1" value={emailSubject} onChange={e => setEmailSubject(e.target.value)} />
                        <textarea className="w-full p-2 border border-slate-200 rounded-lg text-xs outline-none focus:ring-1 focus:ring-blue-500" placeholder="Email body..." rows={4} value={emailBody} onChange={e => setEmailBody(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <Button size="xs" variant="primary" icon={Send} onClick={handleSendEmail}>Dispatch</Button>
                        </div>
                    </div>
                )}
                {actionMode === 'MEET' && (
                    <div className="p-3 space-y-2">
                        <Input type="datetime-local" className="py-1" value={meetingDate} onChange={e => setMeetingDate(e.target.value)} />
                        <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200">
                             <span className="text-[10px] text-slate-500 font-mono truncate max-w-[150px]">{meetingLink || 'No link generated'}</span>
                             <Button size="xs" variant="secondary" onClick={() => setMeetingLink('nexus.meet/session-x89')}>Gen Link</Button>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button size="xs" variant="primary" icon={Calendar} onClick={() => { addActivity('MEETING', `Scheduled: ${meetingDate}`); setActionMode('NONE'); }}>Invite</Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Micro Tabs */}
            <div className="flex border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <button onClick={() => setActiveTab('ACTIVITY')} className={`flex-1 py-2.5 transition-all ${activeTab === 'ACTIVITY' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/10' : 'hover:text-slate-600'}`}>Log</button>
                <button onClick={() => setActiveTab('FILES')} className={`flex-1 py-2.5 transition-all ${activeTab === 'FILES' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50/10' : 'hover:text-slate-600'}`}>Vault</button>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50/30 custom-scrollbar p-4 space-y-4">
                {activeTab === 'ACTIVITY' ? (
                    <>
                        <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm focus-within:ring-1 focus-within:ring-blue-200 transition-all">
                            <textarea 
                                className="w-full text-xs border-none p-1 focus:ring-0 outline-none resize-none bg-transparent"
                                placeholder="Write internal note..."
                                rows={2}
                                value={note}
                                onChange={e => setNote(e.target.value)}
                            />
                            <div className="flex justify-between items-center mt-2 border-t border-slate-50 pt-2">
                                <div className="flex gap-2 text-slate-300">
                                    <Paperclip className="w-3.5 h-3.5 cursor-pointer hover:text-slate-500" />
                                    <Mic className="w-3.5 h-3.5 cursor-pointer hover:text-slate-500" />
                                </div>
                                <Button size="xs" icon={Send} disabled={!note} onClick={() => { addActivity('NOTE', note); setNote(''); }}>Post</Button>
                            </div>
                        </div>

                        <div className="space-y-3 relative border-l-2 border-slate-200 ml-2 pt-1">
                            {activities.map(act => (
                                <div key={act.id} className="relative pl-5 group">
                                    <div className={`absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-sm flex items-center justify-center
                                        ${act.type === 'CALL' ? 'bg-emerald-500' : act.type === 'EMAIL' ? 'bg-blue-500' : 'bg-slate-400'}`}>
                                        {act.type === 'CALL' ? <Phone className="w-2 h-2 text-white" /> : <Clock className="w-2 h-2 text-white" />}
                                    </div>
                                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 group-hover:border-slate-300 shadow-sm transition-all">
                                        <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase mb-1">
                                            <span>{act.performedBy}</span>
                                            <span>{act.timestamp}</span>
                                        </div>
                                        <p className="text-[11px] text-slate-700 leading-snug">{act.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {['NDA_Wayne.pdf', 'Proposal_v2.pdf', 'Avatar.png', 'Budget.xls'].map(f => (
                            <Card key={f} className="p-2 flex items-center gap-2 group">
                                <FileText className="w-4 h-4 text-blue-400" />
                                <div className="flex-1 truncate">
                                    <p className="text-[10px] font-bold text-slate-700 truncate">{f}</p>
                                    <p className="text-[8px] text-slate-400 uppercase">2.4 MB</p>
                                </div>
                                <Download className="w-3 h-3 text-slate-300 group-hover:text-blue-500 cursor-pointer" />
                            </Card>
                        ))}
                        <div className="col-span-2 p-4 border-2 border-dashed border-slate-200 rounded-xl text-center text-[10px] text-slate-400 font-bold uppercase hover:bg-white hover:border-blue-300 transition-all cursor-pointer">
                            <Upload className="w-4 h-4 mx-auto mb-1 opacity-40" />
                            Drop files here
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
