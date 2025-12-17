
import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, ChevronDown, User, Users, Briefcase, Shield, LifeBuoy, ArrowRight, Activity } from 'lucide-react';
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
        { id: 'h1', sender: 'Nexus Assistant', content: 'Central Comms online. All departments ready.', timestamp: '09:00 AM', isSystem: true },
        { id: 'h2', sender: 'Robert Chen', content: 'Support queue is currently at 5 min response time. Good job team.', timestamp: '10:15 AM', dept: 'SUPPORT' },
        { id: 'h3', sender: 'Max Manager', content: 'Reminder: Q4 contract reviews must be in by Friday EOD.', timestamp: '11:00 AM', dept: 'MANAGERS' },
        { id: 'h4', sender: 'Emma Thompson', content: 'Just closed the Cyberdyne deal! Thanks for the help with the quote, Legal.', timestamp: '11:45 AM', dept: 'SALES' },
    ]);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Simulated "Live Stream" of messages from other departments
    useEffect(() => {
        const liveMessages = [
            { sender: 'Noah Ark', content: 'Assigned new high-value lead from Hooli to Sarah.', dept: 'SALES' },
            { id: 'l2', sender: 'Sam Support', content: 'Resolved the API rate limit issue for Stark Industries.', dept: 'SUPPORT' },
            { id: 'l3', sender: 'Isabella Ross', content: 'Audit report for Wayne Ent is now in the Vault.', dept: 'MANAGERS' },
            { id: 'l4', sender: 'Lucas Scott', content: 'Heading into negotiation with Pied Piper. Wish me luck.', dept: 'SALES' }
        ];

        const interval = setInterval(() => {
            if (Math.random() > 0.7) { // 30% chance every 15 seconds to get a "live" update
                const randomMsg = liveMessages[Math.floor(Math.random() * liveMessages.length)];
                setChatHistory(prev => [...prev, {
                    ...randomMsg,
                    id: `live-${Date.now()}`,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }]);
            }
        }, 15000);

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
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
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
        onMessageSent(`Message sent to ${targetDept} team.`);
        setMessage('');

        setTimeout(() => {
            setChatHistory(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: 'Nexus Assistant',
                content: `Roger that. I've routed your message to the ${targetDept.toLowerCase()} leads. They'll be notified immediately.`,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                isSystem: true
            }]);
        }, 1000);
    };

    const getDeptColor = (dept?: string) => {
        switch(dept) {
            case 'SALES': return 'text-emerald-500 bg-emerald-50';
            case 'SUPPORT': return 'text-blue-500 bg-blue-50';
            case 'MANAGERS': return 'text-purple-500 bg-purple-50';
            case 'YOU': return 'text-blue-600 bg-blue-50';
            default: return 'text-slate-500 bg-slate-50';
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50">
            {!isOpen ? (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="h-14 w-14 rounded-full bg-blue-600 text-white shadow-2xl flex items-center justify-center hover:scale-110 transition-all group"
                >
                    <MessageSquare className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                    <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
                </button>
            ) : (
                <div className="w-96 h-[550px] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-slate-200 animate-in slide-in-from-bottom-10">
                    <div className="p-4 bg-blue-600 text-white flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Activity className="w-4 h-4 text-blue-200 animate-pulse" />
                            <h3 className="font-bold text-sm">Nexus Internal Comms</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)}><X className="w-5 h-5" /></button>
                    </div>
                    <div className="p-3 bg-slate-50 border-b border-slate-200">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2 ml-1">Route My Message To:</p>
                        <Select 
                            className="text-xs h-8"
                            options={[
                                { label: 'Sales Team', value: 'SALES' },
                                { label: 'Support Queue', value: 'SUPPORT' },
                                { label: 'Management', value: 'MANAGERS' },
                                { label: 'Everyone (Global)', value: 'GLOBAL' }
                            ]}
                            value={targetDept}
                            onChange={(e) => setTargetDept(e.target.value)}
                        />
                    </div>
                    <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/30 custom-scrollbar">
                        {chatHistory.map(msg => (
                            <div key={msg.id} className={`flex flex-col ${msg.dept === 'YOU' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[85%] p-3 rounded-2xl text-sm shadow-sm ${msg.isSystem ? 'bg-slate-100 italic text-slate-500 text-center w-full max-w-none' : msg.dept === 'YOU' ? 'bg-blue-600 text-white' : 'bg-white border border-slate-100 text-slate-700'}`}>
                                    {!msg.isSystem && (
                                        <div className="flex justify-between items-center mb-1 gap-4">
                                            <p className="font-bold text-[10px] uppercase truncate">{msg.sender}</p>
                                            {msg.dept && msg.dept !== 'YOU' && (
                                                <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${getDeptColor(msg.dept)}`}>{msg.dept}</span>
                                            )}
                                        </div>
                                    )}
                                    <p className="leading-relaxed">{msg.content}</p>
                                </div>
                                <span className="text-[9px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-200 flex gap-2">
                        <input 
                            type="text" 
                            className="flex-1 bg-slate-100 rounded-full px-4 py-2 text-sm border-transparent focus:ring-blue-500 focus:bg-white transition-all"
                            placeholder="Type an internal message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />
                        <button type="submit" className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-sm"><Send className="w-5 h-5" /></button>
                    </form>
                </div>
            )}
        </div>
    );
};
