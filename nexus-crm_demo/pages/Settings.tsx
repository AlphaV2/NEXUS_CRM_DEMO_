import React, { useState, useEffect } from 'react';
import { Card, Button, Input, Select, Badge } from '../components/UI';
import { User } from '../types';
import { mockAuth } from '../services/mockService';
import { User as UserIcon, Settings as SettingsIcon, Shield, CreditCard, Save } from 'lucide-react';

export const SettingsPage: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'PROFILE' | 'USERS' | 'GENERAL'>('PROFILE');
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [allUsers, setAllUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Profile Form State
    const [profileName, setProfileName] = useState('');
    const [profileEmail, setProfileEmail] = useState('');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        const [me, users] = await Promise.all([
            mockAuth.getCurrentUser(),
            mockAuth.getAllUsers()
        ]);
        setCurrentUser(me);
        setProfileName(me.name);
        setProfileEmail(me.email);
        setAllUsers(users);
        setIsLoading(false);
    };

    const handleProfileSave = async () => {
        if (!currentUser) return;
        await mockAuth.updateProfile(currentUser.id, { name: profileName, email: profileEmail });
        alert('Profile updated successfully!');
    };

    if (isLoading) return <div className="p-8">Loading settings...</div>;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>

            <div className="flex gap-2 border-b border-slate-200">
                <button 
                    onClick={() => setActiveTab('PROFILE')}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'PROFILE' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <UserIcon className="w-4 h-4 mr-2" /> My Profile
                </button>
                {currentUser?.role === 'ADMIN' && (
                    <>
                        <button 
                            onClick={() => setActiveTab('USERS')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'USERS' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <Shield className="w-4 h-4 mr-2" /> User Management
                        </button>
                        <button 
                            onClick={() => setActiveTab('GENERAL')}
                            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors flex items-center ${activeTab === 'GENERAL' ? 'border-blue-600 text-blue-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                        >
                            <SettingsIcon className="w-4 h-4 mr-2" /> General
                        </button>
                    </>
                )}
            </div>

            <div className="py-4">
                {activeTab === 'PROFILE' && (
                    <Card className="p-6">
                        <h2 className="text-lg font-bold text-slate-900 mb-4">Edit Profile</h2>
                        <div className="space-y-4 max-w-md">
                            <div className="flex items-center gap-4 mb-6">
                                <img src={currentUser?.avatarUrl} alt="Avatar" className="w-16 h-16 rounded-full border-2 border-slate-200" />
                                <Button variant="outline" size="sm">Change Avatar</Button>
                            </div>
                            <Input label="Full Name" value={profileName} onChange={e => setProfileName(e.target.value)} />
                            <Input label="Email Address" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} />
                            <div className="pt-4">
                                <Button icon={Save} onClick={handleProfileSave}>Save Changes</Button>
                            </div>
                        </div>
                    </Card>
                )}

                {activeTab === 'USERS' && currentUser?.role === 'ADMIN' && (
                    <Card className="p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-lg font-bold text-slate-900">Active Users</h2>
                            <Button size="sm">Add User</Button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-200">
                                    {allUsers.map(u => (
                                        <tr key={u.id}>
                                            <td className="px-6 py-4 whitespace-nowrap flex items-center">
                                                <img src={u.avatarUrl} className="w-8 h-8 rounded-full mr-3" alt="" />
                                                <div>
                                                    <div className="text-sm font-medium text-slate-900">{u.name}</div>
                                                    <div className="text-xs text-slate-500">{u.email}</div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge color={u.role === 'ADMIN' ? 'purple' : 'blue'}>{u.role}</Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge color="green">Active</Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button className="text-blue-600 hover:text-blue-900">Edit</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </Card>
                )}

                {activeTab === 'GENERAL' && currentUser?.role === 'ADMIN' && (
                    <Card className="p-6">
                         <h2 className="text-lg font-bold text-slate-900 mb-6">Global Configuration</h2>
                         <div className="grid grid-cols-2 gap-6">
                             <div className="col-span-1 space-y-4">
                                 <Input label="Company Name" defaultValue="Nexus Corp" />
                                 <Select 
                                    label="Default Currency" 
                                    options={[
                                        { label: 'USD ($)', value: 'USD' },
                                        { label: 'EUR (€)', value: 'EUR' },
                                        { label: 'GBP (£)', value: 'GBP' }
                                    ]} 
                                 />
                                 <Select 
                                    label="Timezone" 
                                    options={[
                                        { label: 'UTC (GMT+0)', value: 'UTC' },
                                        { label: 'EST (GMT-5)', value: 'EST' },
                                        { label: 'PST (GMT-8)', value: 'PST' }
                                    ]} 
                                 />
                             </div>
                             <div className="col-span-1 bg-slate-50 p-4 rounded-lg border border-slate-200">
                                 <h3 className="font-medium text-slate-900 mb-2 flex items-center">
                                     <CreditCard className="w-4 h-4 mr-2 text-slate-500" /> Subscription
                                 </h3>
                                 <p className="text-sm text-slate-600 mb-2">Current Plan: <strong>Enterprise</strong></p>
                                 <p className="text-xs text-slate-500 mb-4">Renews on Dec 31, 2024</p>
                                 <Button variant="outline" size="sm">Manage Billing</Button>
                             </div>
                         </div>
                    </Card>
                )}
            </div>
        </div>
    );
};
