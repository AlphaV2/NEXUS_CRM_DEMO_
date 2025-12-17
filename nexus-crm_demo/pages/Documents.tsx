
import React, { useEffect, useState } from 'react';
import { mockDataService, mockAuth } from '../services/mockService';
import { FileRecord, Folder, User } from '../types';
import { Button, Card, Badge, Input, Select } from '../components/UI';
import { Modal } from '../components/Modal';
import { FileText, Folder as FolderIcon, Plus, Upload, Search, Download, Trash2, Filter, Shield, Briefcase, File } from 'lucide-react';
import { downloadAsPDF } from '../utils/export';

export const Documents: React.FC = () => {
    const [files, setFiles] = useState<FileRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentFolder, setCurrentFolder] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [newFile, setNewFile] = useState({ name: '', type: 'PDF' as any, folderId: 'correspondence' });

    const folders: Folder[] = [
        { id: 'contracts', name: 'Contracts', icon: 'Shield' },
        { id: 'assets', name: 'Assets', icon: 'Briefcase' },
        { id: 'correspondence', name: 'Correspondence', icon: 'FileText' },
    ];

    useEffect(() => {
        Promise.all([mockDataService.getFiles(), mockAuth.getCurrentUser()]).then(([fData, uData]) => {
            setFiles(fData);
            setUser(uData);
            setLoading(false);
        });
    }, []);

    const handleDownload = (file: FileRecord) => {
        downloadAsPDF(file.name.replace('.pdf', ''), 'Vault Security Export', [{ 'File Name': file.name, 'Uploaded By': file.uploadedBy, 'Date': file.date, 'Size': file.size }]);
    };

    const handleUpload = async () => {
        if (!newFile.name) return;
        const uploaded = await mockDataService.addFile({
            ...newFile,
            size: '2.4 MB',
            uploadedBy: user?.name || 'User',
        });
        setFiles([uploaded, ...files]);
        setIsUploadOpen(false);
    };

    const filteredFiles = files.filter(f => {
        const matchesSearch = f.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFolder = !currentFolder || f.folderId === currentFolder;
        return matchesSearch && matchesFolder;
    });

    if (loading) return <div className="p-8">Loading Vault...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-900 flex items-center">
                    <Shield className="w-6 h-6 mr-2 text-blue-500" /> Digital Vault
                </h1>
                <Button icon={Upload} onClick={() => setIsUploadOpen(true)}>Upload File</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {folders.map(f => (
                    <Card 
                        key={f.id} 
                        className={`p-4 cursor-pointer hover:bg-slate-50 transition-all border-2 ${currentFolder === f.id ? 'border-blue-500 bg-blue-50/30' : 'border-transparent'}`}
                        onClick={() => setCurrentFolder(currentFolder === f.id ? null : f.id)}
                    >
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-100 rounded-lg text-blue-600">
                                {f.id === 'contracts' ? <Shield className="w-6 h-6" /> : f.id === 'assets' ? <Briefcase className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-900">{f.name}</h3>
                                <p className="text-xs text-slate-500">{files.filter(file => file.folderId === f.id).length} files</p>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <Card className="p-0 overflow-hidden">
                <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                    <div className="relative w-96">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <input type="text" placeholder="Search files..." className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm bg-white" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left font-medium text-slate-500 uppercase tracking-wider">File Name</th>
                                <th className="px-6 py-3 text-left font-medium text-slate-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-right font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredFiles.map(file => (
                                <tr key={file.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 flex items-center gap-3 font-medium text-slate-900">
                                        <File className="w-4 h-4 text-blue-500" /> {file.name}
                                    </td>
                                    <td className="px-6 py-4"><Badge color="gray">{file.type}</Badge></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button className="p-1 text-slate-400 hover:text-blue-600" onClick={() => handleDownload(file)}><Download className="w-4 h-4" /></button>
                                            <button className="p-1 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Document">
                <div className="space-y-4">
                    <Input label="File Name" value={newFile.name} onChange={(e) => setNewFile({...newFile, name: e.target.value})} />
                    <div className="grid grid-cols-2 gap-4">
                        <Select label="Type" options={[{label: 'PDF', value: 'PDF'}, {label: 'DOC', value: 'DOC'}]} value={newFile.type} onChange={(e) => setNewFile({...newFile, type: e.target.value as any})} />
                        <Select label="Folder" options={folders.map(f => ({label: f.name, value: f.id}))} value={newFile.folderId} onChange={(e) => setNewFile({...newFile, folderId: e.target.value})} />
                    </div>
                    <div className="flex justify-end pt-4">
                        <Button onClick={handleUpload}>Save to Vault</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};
