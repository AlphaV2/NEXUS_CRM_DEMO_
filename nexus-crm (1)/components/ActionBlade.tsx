
import React, { useState } from 'react';
import { Lead, ActivityLog, Folder, FileRecord } from '../types';
import { Button, Badge, Select, Input } from './UI';
import { 
    Phone, Mail, Calendar, Mic, FileText, Send, X, Paperclip, 
    Clock, Folder as FolderIcon, Download, PenTool, Upload, 
    Copy, Video, Check, ChevronDown, Filter, ArrowUpDown, Search 
} from 'lucide-react';

interface ActionBladeProps {
    lead: Lead;
    onClose: () => void;
}

type ActionMode = 'NONE' | 'CALL' | 'EMAIL' | 'MEET';
type SortOption = 'DATE' | 'NAME' | 'SIZE';
type FileFilter = 'ALL' | 'PDF' | 'DOC' | 'IMG';

export const ActionBlade: React.FC<ActionBladeProps> = ({ lead, onClose }) => {
    const [activeTab, setActiveTab] = useState<'ACTIVITY' | 'FILES'>('ACTIVITY');
    const [actionMode, setActionMode] = useState<ActionMode>('NONE');
    
    // --- Communication State ---
    const [emailTemplate, setEmailTemplate] = useState('none');
    const [emailSubject, setEmailSubject] = useState('');
    const [emailBody, setEmailBody] = useState('');
    
    const [meetingDate, setMeetingDate] = useState('');
    const [meetingLink, setMeetingLink] = useState('');
    
    const [callNote, setCallNote] = useState('');
    
    // --- Note State ---
    const [note, setNote] = useState('');

    // --- File System State ---
    const [currentFolder, setCurrentFolder] = useState<string | null>(null);
    const [fileSort, setFileSort] = useState<SortOption>('DATE');
    const [fileFilter, setFileFilter] = useState<FileFilter>('ALL');

    // --- Mock Data (Centralized Log) ---
    const [activities, setActivities] = useState<ActivityLog[]>([
        { id: '1', type: 'CALL', content: 'Left voicemail regarding Q4 budget.', timestamp: '2 hours ago', performedBy: 'Sarah Sales' },
        { id: '2', type: 'EMAIL', content: 'Sent "Introduction to Nexus" template.', timestamp: '1 day ago', performedBy: 'Sarah Sales' },
    ]);

    const folders: Folder[] = [
        { id: 'contracts', name: 'Contracts & Legal' },
        { id: 'invoices', name: 'Invoices & Quotes' },
        { id: 'correspondence', name: 'Correspondence' },
        { id: 'assets', name: 'Project Assets' },
    ];

    const [allFiles, setAllFiles] = useState<FileRecord[]>([
        { id: 'f1', name: 'NDA_Signed.pdf', size: '2.4 MB', type: 'PDF', uploadedBy: 'Sarah Sales', date: '2023-10-20', folderId: 'contracts' },
        { id: 'f2', name: 'MSA_Draft_v2.docx', size: '1.1 MB', type: 'DOC', uploadedBy: 'Legal Team', date: '2023-10-22', folderId: 'contracts' },
        { id: 'f3', name: 'Quote_Q4_2025.pdf', size: '450 KB', type: 'PDF', uploadedBy: 'System', date: '2023-10-24', folderId: 'invoices' },
        { id: 'f4', name: 'Site_Photos.jpg', size: '5.2 MB', type: 'IMG', uploadedBy: 'Client', date: '2023-10-25', folderId: 'assets' },
    ]);

    // --- Action Handlers ---

    const addActivity = (type: ActivityLog['type'], content: string) => {
        const newLog: ActivityLog = {
            id: Math.random().toString(),
            type,
            content,
            timestamp: 'Just now',
            performedBy: 'You'
        };
        setActivities([newLog, ...activities]);
    };

    const handleSendNote = (e: React.FormEvent) => {
        e.preventDefault();
        if (!note.trim()) return;
        addActivity('NOTE', note);
        setNote('');
    };

    const handleEmailTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const val = e.target.value;
        setEmailTemplate(val);
        if (val === 'intro') {
            setEmailSubject('Introduction to Nexus CRM');
            setEmailBody(`Hi ${lead.name},\n\nI'd love to show you how we can help ${lead.company} scale...`);
        } else if (val === 'quote') {
            setEmailSubject('Your Requested Quote');
            setEmailBody(`Hi ${lead.name},\n\nPlease find attached the quote we discussed...`);
        } else {
            setEmailSubject('');
            setEmailBody('');
        }
    };

    const handleSendEmail = () => {
        addActivity('EMAIL', `Sent email: "${emailSubject}"`);
        setActionMode('NONE');
        setEmailSubject('');
        setEmailBody('');
    };

    const handleLogCall = (outcome: string) => {
        addActivity('CALL', `Logged call: ${outcome} - ${callNote}`);
        setActionMode('NONE');
        setCallNote('');
    };

    const generateMeetingLink = () => {
        const link = `https://meet.nexus.com/${Math.random().toString(36).substr(2, 9)}`;
        setMeetingLink(link);
    };

    const handleScheduleMeeting = () => {
        addActivity('MEETING', `Scheduled meeting for ${meetingDate}. Link sent.`);
        setActionMode('NONE');
        setMeetingLink('');
    };

    // --- File Logic ---
    
    const getProcessedFiles = () => {
        if (!currentFolder) return [];
        
        let files = allFiles.filter(f => f.folderId === currentFolder);

        // Filter
        if (fileFilter !== 'ALL') {
            files = files.filter(f => f.type === fileFilter);
        }

        // Sort
        files.sort((a, b) => {
            if (fileSort === 'DATE') return new Date(b.date).getTime() - new Date(a.date).getTime();
            if (fileSort === 'SIZE') return parseFloat(b.size) - parseFloat(a.size);
            return a.name.localeCompare(b.name);
        });

        return files;
    };

    return (
        <div className="h-full flex flex-col bg-white border-l border-slate-200 shadow-2xl w-full">
            {/* Header / Golden Record */}
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">{lead.name}</h2>
                        <p className="text-sm text-slate-500">{lead.company}</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="flex gap-4 mb-4">
                    <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${lead.healthScore > 70 ? 'bg-green-500' : lead.healthScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                        <span className="text-xs font-medium text-slate-600">Health Score</span>
                    </div>
                    <Badge color={lead.status === 'NEW' ? 'blue' : 'green'}>{lead.status}</Badge>
                </div>

                {/* Quick Actions Bar */}
                <div className="flex gap-2">
                    <Button 
                        size="sm" 
                        variant={actionMode === 'CALL' ? 'primary' : 'outline'} 
                        icon={Phone} 
                        className="flex-1"
                        onClick={() => setActionMode(actionMode === 'CALL' ? 'NONE' : 'CALL')}
                    >
                        Call
                    </Button>
                    <Button 
                        size="sm" 
                        variant={actionMode === 'EMAIL' ? 'primary' : 'outline'} 
                        icon={Mail} 
                        className="flex-1"
                        onClick={() => setActionMode(actionMode === 'EMAIL' ? 'NONE' : 'EMAIL')}
                    >
                        Email
                    </Button>
                    <Button 
                        size="sm" 
                        variant={actionMode === 'MEET' ? 'primary' : 'outline'} 
                        icon={Calendar} 
                        className="flex-1"
                        onClick={() => setActionMode(actionMode === 'MEET' ? 'NONE' : 'MEET')}
                    >
                        Meet
                    </Button>
                </div>
            </div>

            {/* ACTION PANELS (Expandable) */}
            <div className={`bg-slate-50 border-b border-slate-200 overflow-hidden transition-all duration-300 ease-in-out ${actionMode !== 'NONE' ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                
                {/* --- CALL INTERFACE --- */}
                {actionMode === 'CALL' && (
                    <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-green-100 rounded-full animate-pulse">
                                    <Phone className="w-5 h-5 text-green-600" />
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 text-lg">{lead.phone}</p>
                                    <p className="text-xs text-slate-500">Connecting via VoIP...</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xl font-mono text-slate-700">00:12</div>
                            </div>
                        </div>
                        <textarea 
                            className="w-full p-3 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder:text-slate-400" 
                            placeholder="Call notes..."
                            rows={2}
                            value={callNote}
                            onChange={(e) => setCallNote(e.target.value)}
                        />
                        <div className="flex gap-2">
                            <Button size="sm" variant="danger" onClick={() => handleLogCall('No Answer')}>No Answer</Button>
                            <Button size="sm" variant="secondary" onClick={() => handleLogCall('Left Voicemail')}>Left VM</Button>
                            <Button size="sm" variant="primary" onClick={() => handleLogCall('Connected')}>Connected</Button>
                        </div>
                    </div>
                )}

                {/* --- EMAIL INTERFACE --- */}
                {actionMode === 'EMAIL' && (
                    <div className="p-6 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                             <Select 
                                label="Template" 
                                options={[
                                    {label: 'Select Template...', value: 'none'},
                                    {label: 'Intro / Cold Outreach', value: 'intro'},
                                    {label: 'Send Quote', value: 'quote'},
                                    {label: 'Follow Up', value: 'followup'}
                                ]}
                                value={emailTemplate}
                                onChange={handleEmailTemplateChange}
                             />
                             <Input 
                                label="Subject" 
                                placeholder="Email Subject" 
                                value={emailSubject} 
                                onChange={(e) => setEmailSubject(e.target.value)}
                                className="bg-white"
                             />
                        </div>
                        <div className="relative">
                            <textarea 
                                className="w-full p-4 border border-slate-300 rounded-lg text-sm bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[150px] placeholder:text-slate-400" 
                                placeholder="Write your email here..."
                                value={emailBody}
                                onChange={(e) => setEmailBody(e.target.value)}
                            />
                            <div className="absolute bottom-3 right-3 flex gap-2">
                                <button className="p-1 hover:bg-slate-100 rounded text-slate-500"><Paperclip className="w-4 h-4" /></button>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setActionMode('NONE')}>Cancel</Button>
                            <Button icon={Send} onClick={handleSendEmail}>Send Email</Button>
                        </div>
                    </div>
                )}

                {/* --- MEETING INTERFACE --- */}
                {actionMode === 'MEET' && (
                    <div className="p-6 space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="flex-1">
                                <label className="block text-sm font-medium text-slate-700 mb-1">Date & Time</label>
                                <input 
                                    type="datetime-local" 
                                    className="block w-full rounded-lg border-slate-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm px-3 py-2 border bg-white text-slate-900"
                                    value={meetingDate}
                                    onChange={(e) => setMeetingDate(e.target.value)}
                                />
                            </div>
                            <div className="flex-1 flex items-end">
                                <Button 
                                    variant="secondary" 
                                    className="w-full" 
                                    icon={Video} 
                                    onClick={generateMeetingLink}
                                    disabled={!!meetingLink}
                                >
                                    Generate Link
                                </Button>
                            </div>
                        </div>

                        {meetingLink && (
                            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex justify-between items-center animate-in fade-in slide-in-from-top-2">
                                <span className="text-sm text-blue-800 font-medium truncate mr-2">{meetingLink}</span>
                                <button 
                                    className="text-blue-600 hover:text-blue-800 p-1" 
                                    title="Copy"
                                    onClick={() => navigator.clipboard.writeText(meetingLink)}
                                >
                                    <Copy className="w-4 h-4" />
                                </button>
                            </div>
                        )}

                        <div className="flex justify-end pt-2">
                            <Button icon={Calendar} disabled={!meetingDate || !meetingLink} onClick={handleScheduleMeeting}>
                                Send Invite
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('ACTIVITY')}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'ACTIVITY' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Activity & Notes
                </button>
                <button 
                    onClick={() => setActiveTab('FILES')}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'FILES' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    Vault (Files)
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto bg-slate-50/50">
                {activeTab === 'ACTIVITY' && (
                    <div className="p-6 space-y-6">
                        {/* Smart Note Input */}
                        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                            <form onSubmit={handleSendNote}>
                                <textarea 
                                    className="w-full text-sm border border-slate-200 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder:text-slate-400 bg-white text-slate-900"
                                    placeholder="Type a note... (Press Enter to log)"
                                    rows={3}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                />
                                <div className="flex justify-between items-center mt-3">
                                    <div className="flex gap-2 text-slate-400">
                                        <button type="button" className="p-1.5 hover:bg-slate-100 rounded transition-colors" title="Voice Note">
                                            <Mic className="w-4 h-4" />
                                        </button>
                                        <button type="button" className="p-1.5 hover:bg-slate-100 rounded transition-colors" title="Attach File">
                                            <Paperclip className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <Button size="sm" type="submit" icon={Send} disabled={!note.trim()}>Log Note</Button>
                                </div>
                            </form>
                        </div>

                        {/* Timeline */}
                        <div className="relative border-l-2 border-slate-200 ml-3 space-y-6 pb-6">
                            {activities.map((act) => (
                                <div key={act.id} className="ml-6 relative group">
                                    <div className={`absolute -left-[31px] top-0 w-8 h-8 rounded-full border-2 border-white flex items-center justify-center shadow-sm z-10
                                        ${act.type === 'CALL' ? 'bg-purple-100 text-purple-600' : 
                                          act.type === 'EMAIL' ? 'bg-blue-100 text-blue-600' : 
                                          act.type === 'MEETING' ? 'bg-orange-100 text-orange-600' :
                                          'bg-slate-100 text-slate-600'}`
                                    }>
                                        {act.type === 'CALL' && <Phone className="w-4 h-4" />}
                                        {act.type === 'EMAIL' && <Mail className="w-4 h-4" />}
                                        {act.type === 'NOTE' && <FileText className="w-4 h-4" />}
                                        {act.type === 'MEETING' && <Calendar className="w-4 h-4" />}
                                    </div>
                                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-xs font-bold text-slate-700">{act.performedBy}</span>
                                            <span className="text-xs text-slate-400 flex items-center">
                                                <Clock className="w-3 h-3 mr-1" />{act.timestamp}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600 whitespace-pre-wrap">{act.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                
                {activeTab === 'FILES' && (
                    <div className="p-6 h-full flex flex-col">
                        {/* Breadcrumbs */}
                        <div className="mb-4 flex items-center text-sm text-slate-500">
                             <button onClick={() => setCurrentFolder(null)} className="hover:text-blue-600 font-medium">Vault</button>
                             {currentFolder && (
                                 <>
                                     <span className="mx-2">/</span>
                                     <span className="text-slate-900 font-bold">{folders.find(f => f.id === currentFolder)?.name}</span>
                                 </>
                             )}
                        </div>

                        {/* Digital Vault Content */}
                        <div className="flex-1 bg-white border border-slate-200 rounded-lg shadow-sm p-4 overflow-y-auto flex flex-col">
                            {!currentFolder ? (
                                <div className="grid grid-cols-2 gap-4">
                                    {folders.map(folder => (
                                        <div 
                                            key={folder.id} 
                                            onClick={() => setCurrentFolder(folder.id)}
                                            className="p-4 bg-slate-50 rounded-lg border border-slate-100 hover:border-blue-300 hover:bg-blue-50 transition-all cursor-pointer flex flex-col items-center justify-center gap-2 group"
                                        >
                                            <FolderIcon className="w-10 h-10 text-blue-300 group-hover:text-blue-500" />
                                            <span className="text-sm font-medium text-slate-700 group-hover:text-blue-700 text-center">{folder.name}</span>
                                            <span className="text-xs text-slate-400">Open Folder</span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col">
                                    {/* Toolbar */}
                                    <div className="flex justify-between items-center mb-4 p-2 bg-slate-50 rounded-lg border border-slate-100">
                                        <div className="flex gap-2">
                                            <div className="relative">
                                                <select 
                                                    className="appearance-none pl-8 pr-8 py-1.5 rounded-md border-slate-300 text-xs bg-white text-slate-900 focus:ring-blue-500 border"
                                                    value={fileFilter}
                                                    onChange={(e) => setFileFilter(e.target.value as FileFilter)}
                                                >
                                                    <option value="ALL">All Types</option>
                                                    <option value="PDF">PDFs</option>
                                                    <option value="DOC">Documents</option>
                                                    <option value="IMG">Images</option>
                                                </select>
                                                <Filter className="w-3 h-3 absolute left-2.5 top-2.5 text-slate-400 pointer-events-none" />
                                                <ChevronDown className="w-3 h-3 absolute right-2.5 top-2.5 text-slate-400 pointer-events-none" />
                                            </div>
                                            <div className="relative">
                                                <select 
                                                    className="appearance-none pl-8 pr-8 py-1.5 rounded-md border-slate-300 text-xs bg-white text-slate-900 focus:ring-blue-500 border"
                                                    value={fileSort}
                                                    onChange={(e) => setFileSort(e.target.value as SortOption)}
                                                >
                                                    <option value="DATE">Date (Newest)</option>
                                                    <option value="NAME">Name (A-Z)</option>
                                                    <option value="SIZE">Size (Largest)</option>
                                                </select>
                                                <ArrowUpDown className="w-3 h-3 absolute left-2.5 top-2.5 text-slate-400 pointer-events-none" />
                                                <ChevronDown className="w-3 h-3 absolute right-2.5 top-2.5 text-slate-400 pointer-events-none" />
                                            </div>
                                        </div>
                                        <Button size="sm" variant="outline" icon={Upload}>Upload</Button>
                                    </div>
                                    
                                    {/* File List */}
                                    <div className="space-y-1 overflow-y-auto flex-1 custom-scrollbar pr-1">
                                        {getProcessedFiles().length > 0 ? (
                                            getProcessedFiles().map(file => (
                                                <div key={file.id} className="flex items-center justify-between p-3 border-b border-slate-50 hover:bg-slate-50 transition-colors group rounded-md">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`p-2 rounded ${file.type === 'PDF' ? 'bg-red-50 text-red-500' : file.type === 'IMG' ? 'bg-purple-50 text-purple-500' : 'bg-blue-50 text-blue-500'}`}>
                                                            <FileText className="w-4 h-4" />
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-slate-700">{file.name}</p>
                                                            <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                                                <span>{file.size}</span>
                                                                <span>•</span>
                                                                <span>{file.date}</span>
                                                                <span>•</span>
                                                                <span>{file.uploadedBy}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button title="Download" className="p-1.5 hover:bg-slate-200 rounded text-slate-500 transition-colors">
                                                            <Download className="w-3 h-3" />
                                                        </button>
                                                        {file.type === 'PDF' && (
                                                            <button title="Sign" className="p-1.5 hover:bg-purple-100 rounded text-purple-600 transition-colors">
                                                                <PenTool className="w-3 h-3" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                                                <Search className="w-8 h-8 mb-2 opacity-50" />
                                                <p className="text-sm">No files found matching filters.</p>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Drag Drop Zone (Bottom) */}
                                    <div className="mt-4 border-2 border-dashed border-slate-200 rounded-lg p-4 text-center hover:bg-slate-50 transition-colors text-slate-400">
                                        <p className="text-xs">Drag & Drop files to upload to <span className="font-semibold text-slate-600">{folders.find(f => f.id === currentFolder)?.name}</span></p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
