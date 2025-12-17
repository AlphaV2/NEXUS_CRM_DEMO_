
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, ChevronDown, User, Users, Briefcase, Shield, LifeBuoy, ArrowRight, Activity, Zap, Terminal } from 'lucide-react';
import { Button, Select } from './UI';
import { User as UserType } from '../types';

interface ChatBotProps {
    user: UserType | null;
    onMessageSent: (msg: string) => void;
}

interface ChatMessage {
    id: string;
    sender: string;
    content: string;
    timestamp: string;
    dept?: string;
    isSystem?: boolean;
}

export const ChatBot: React.FC<ChatBotProps> = ({ user, onMessageSent }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [targetDept, setTargetDept] = useState('SALES');
    const [message, setMessage] = useState('');
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
        { id: 'h1', sender: 'System Agent', content: 'Central Comms online. Integrity checks complete.', timestamp: '08:00 AM', isSystem: true },
        { id: 'h2', sender: 'Emma Thompson', content: 'Just signed Wayne Enterprises! $1.2M initial contract.', timestamp: '09:12 AM', dept: 'SALES' },
        { id: 'h3', sender: 'Robert Chen', content: 'Critical security patch deployed to all client nodes.', timestamp: '09:45 AM', dept: 'SUPPORT' },
        { id: 'h4', sender: 'Sarah Sales', content: 'Anyone has the slide deck for the Pied Piper Q4 review?', timestamp: '10:05 AM', dept: 'SALES' },
        { id: 'h5', sender: 'Max Manager', content: 'Sarah, it is in the Vault under Assets > Presentations.', timestamp: '10:08 AM', dept: 'MANAGERS' },
        { id: 'h6', sender: 'Sam Support', content: 'Ticket #492 (Stark Ind) resolved. Root cause: API timeout.', timestamp: '10:30 AM', dept: 'SUPPORT' },
        { id: 'h7', sender: 'Admin User', content: 'Reminder: System maintenance scheduled for 11 PM UTC.', timestamp: '11:00 AM', dept: 'MANAGERS' },
    ]);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Simulated "Live Stream" Pulse
    useEffect(() => {
        const events = [
            { sender: 'Bot', content: 'New Lead generated from web: Alice Smith (Initech).', dept: 'SYSTEM' },
            { sender: 'Robert Chen', content: 'High traffic alert on portal nodes. Scaling active.', dept: 'SUPPORT' },
            { sender: 'Emma Thompson', content: 'Proposal for Cyberdyne sent. Awaiting feedback.', dept: 'SALES' },
            { sender: 'System', content: 'Daily quota forecast: 92% probability of hitting goal.', dept: 'SYSTEM' }
        ];

        const interval = setInterval(() => {
            if (Math.random() > 0.8) { 
                const randomMsg = events[Math.floor(Math.random() * events.length)];
                setChatHistory(prev => [...prev, {
                    ...randomMsg,
                    id: `pulse-${Date.now()}`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    isSystem: randomMsg.dept === 'SYSTEM'
                }]);
            }
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleSignal = (e: any) => {
            const { message: sigMsg, dept } = e.detail;
            setIsOpen(true);
            setTargetDept(dept);
            setMessage(sigMsg);
        };
        window.addEventListener('nexus-chat-signal', handleSignal);
        return () => window.removeEventListener('nexus-chat-signal', handleSignal);
    }, []);

    useEffect(() => {
        if (scrollRef.current && isOpen) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [chatHistory, isOpen]);

    const handleSend = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (!message.trim()) return;

        const newMsg: ChatMessage = { 
            id: Date.now().toString(), 
            sender: user?.name || 'You', 
            content: message, 
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            dept: 'YOU'
        };
        setChatHistory([...chatHistory, newMsg]);
        onMessageSent(`Internal dispatch routed to ${targetDept}`);
        setMessage('');

        setTimeout(() => {
            setChatHistory(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: 'Nexus AI',
                content: `Dispatched to ${targetDept} leads. Tracking response time...`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isSystem: true
            }]);
        }, 1200);
    };

    const getDeptColor = (dept?: string) => {
        switch(dept) {
            case 'SALES': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'SUPPORT': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'MANAGERS': return 'bg-purple-50 text-purple-600 border-purple-100';
            case 'SYSTEM': return 'bg-slate-100 text-slate-500 border-slate-200';
            default: return 'bg-slate-50 text-slate-400 border-slate-100';
        }
    };

    return (
        <div className="fixed bottom-4 right-4 z-[60]">
            {!isOpen ? (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="h-12 w-12 rounded-full bg-slate-900 text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-all group ring-4 ring-white"
                >
                    <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    <span className="absolute top-0 right-0 h-3 w-3 bg-blue-500 rounded-full border-2 border-white animate-pulse"></span>
                </button>
            ) : (
                <div className="w-[calc(100vw-2rem)] sm:w-80 h-[480px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-5">
                    <div className="p-3 bg-slate-900 text-white flex justify-between items-center">
                        <div className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-blue-400" />
                            <h3 className="font-bold text-xs uppercase tracking-widest">Nexus Comms</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/10 rounded"><X className="w-4 h-4" /></button>
                    </div>
                    
                    <div className="px-3 py-2 bg-slate-50 border-b border-slate-100">
                        <Select 
                            className="text-[10px] h-7 py-0 font-bold uppercase"
                            options={[
                                { label: 'SALES DEPT', value: 'SALES' },
                                { label: 'SUPPORT TEAM', value: 'SUPPORT' },
                                { label: 'MANAGEMENT', value: 'MANAGERS' },
                                { label: 'GLOBAL BROADCAST', value: 'GLOBAL' }
                            ]}
                            value={targetDept}
                            onChange={(e) => setTargetDept(e.target.value)}
                        />
                    </div>

                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-3 bg-slate-50/20 custom-scrollbar">
                        {chatHistory.map(msg => (
                            <div key={msg.id} className={`flex flex-col ${msg.dept === 'YOU' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[90%] p-2 rounded-xl text-xs shadow-sm border ${msg.isSystem ? 'bg-slate-50 border-slate-200 text-slate-500 italic w-full text-center' : msg.dept === 'YOU' ? 'bg-blue-600 text-white border-blue-700' : 'bg-white border-slate-100 text-slate-700'}`}>
                                    {!msg.isSystem && (
                                        <div className="flex justify-between items-center mb-1 gap-2">
                                            <p className="font-bold text-[9px] uppercase tracking-tighter opacity-70">{msg.sender}</p>
                                            {msg.dept && msg.dept !== 'YOU' && (
                                                <span className={`px-1 rounded-[4px] text-[8px] font-bold border ${getDeptColor(msg.dept)}`}>{msg.dept}</span>
                                            )}
                                        </div>
                                    )}
                                    <p className="leading-snug">{msg.content}</p>
                                </div>
                                <span className="text-[8px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSend} className="p-2 bg-white border-t border-slate-100 flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 bg-slate-100 rounded-lg px-3 py-2 text-xs border-transparent focus:ring-1 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                            placeholder="Type a message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                        <button type="submit" className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm"><Send className="w-4 h-4" /></button>
                    </form>
                </div>
            )}
        </div>
    );
};
