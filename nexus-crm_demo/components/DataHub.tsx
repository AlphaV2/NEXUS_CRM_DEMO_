import React, { useState } from 'react';
import { Modal } from './Modal';
import { Button, Select } from './UI';
import { FileSpreadsheet, Upload, CheckCircle, AlertTriangle, ArrowRight, Download, FileText } from 'lucide-react';

interface DataHubProps {
    type: 'IMPORT' | 'EXPORT';
    isOpen: boolean;
    onClose: () => void;
    resourceName: string; // "Leads", "Customers"
}

export const DataHub: React.FC<DataHubProps> = ({ type, isOpen, onClose, resourceName }) => {
    // --- IMPORT WIZARD STATE ---
    const [step, setStep] = useState(1); // 1: Upload, 2: Map, 3: Validate, 4: Done
    const [progress, setProgress] = useState(0);

    // --- EXPORT STATE ---
    const [exportFormat, setExportFormat] = useState('PDF');

    const handleImportProcess = () => {
        setStep(3);
        // Simulate progress
        let p = 0;
        const interval = setInterval(() => {
            p += 10;
            setProgress(p);
            if (p >= 100) {
                clearInterval(interval);
                setTimeout(() => setStep(4), 500);
            }
        }, 300);
    };

    if (type === 'IMPORT') {
        return (
            <Modal isOpen={isOpen} onClose={onClose} title={`Import ${resourceName}`}>
                <div className="min-w-[500px]">
                    {/* Stepper */}
                    <div className="flex justify-between mb-8 text-xs font-medium text-slate-400">
                        <span className={step >= 1 ? 'text-blue-600' : ''}>1. Upload</span>
                        <span className={step >= 2 ? 'text-blue-600' : ''}>2. Map Columns</span>
                        <span className={step >= 3 ? 'text-blue-600' : ''}>3. Validate</span>
                        <span className={step >= 4 ? 'text-blue-600' : ''}>4. Done</span>
                    </div>

                    {step === 1 && (
                        <div className="text-center py-8 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50">
                            <Upload className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                            <p className="text-slate-600 font-medium">Drag & Drop your CSV file here</p>
                            <p className="text-xs text-slate-400 mt-1">or click to browse</p>
                            <div className="mt-4">
                                <Button onClick={() => setStep(2)}>Select File (Mock)</Button>
                            </div>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="space-y-4">
                             <div className="bg-blue-50 p-3 rounded text-sm text-blue-700 flex gap-2">
                                 <FileSpreadsheet className="w-5 h-5" />
                                 <span>leads_oct_2025.csv detected. Please map fields.</span>
                             </div>
                             <div className="grid grid-cols-2 gap-4 text-sm">
                                 <div>
                                     <label className="block text-slate-500 mb-1">CSV Header</label>
                                     <div className="p-2 bg-slate-100 rounded">Full Name</div>
                                 </div>
                                 <div>
                                     <label className="block text-slate-500 mb-1">CRM Field</label>
                                     <Select options={[{label: 'Name', value: 'name'}, {label: 'Company', value: 'company'}]} />
                                 </div>
                                 
                                 <div>
                                     <div className="p-2 bg-slate-100 rounded">Email Addr</div>
                                 </div>
                                 <div>
                                     <Select options={[{label: 'Email', value: 'email'}]} />
                                 </div>
                             </div>
                             <div className="flex justify-end mt-4">
                                 <Button onClick={handleImportProcess} icon={ArrowRight}>Start Validation</Button>
                             </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="text-center py-8">
                            <p className="font-bold text-slate-700 mb-2">Processing Records...</p>
                            <div className="w-full bg-slate-200 rounded-full h-2.5 mb-4">
                                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-500">{progress}% Complete</p>
                        </div>
                    )}

                    {step === 4 && (
                        <div className="text-center py-6">
                            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                            <h3 className="text-xl font-bold text-slate-900">Import Complete!</h3>
                            <p className="text-slate-600 mt-2">498 records added successfully.</p>
                            
                            <div className="mt-4 bg-yellow-50 border border-yellow-200 p-3 rounded-lg text-left flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0" />
                                <div>
                                    <p className="text-sm font-bold text-yellow-800">2 Records Quarantined</p>
                                    <p className="text-xs text-yellow-700">Invalid email formats detected. Saved to "Fix Later" list.</p>
                                </div>
                            </div>

                            <div className="mt-6">
                                <Button onClick={onClose}>Close</Button>
                            </div>
                        </div>
                    )}
                </div>
            </Modal>
        );
    }

    // EXPORT
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Export ${resourceName}`}>
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-3">Select Format</label>
                    <div className="grid grid-cols-2 gap-4">
                        <div 
                            onClick={() => setExportFormat('PDF')}
                            className={`cursor-pointer p-4 border rounded-xl flex flex-col items-center gap-2 ${exportFormat === 'PDF' ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-slate-200 hover:bg-slate-50'}`}
                        >
                            <FileText className={`w-8 h-8 ${exportFormat === 'PDF' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className="text-sm font-medium">Formatted PDF</span>
                        </div>
                        <div 
                            onClick={() => setExportFormat('CSV')}
                            className={`cursor-pointer p-4 border rounded-xl flex flex-col items-center gap-2 ${exportFormat === 'CSV' ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500' : 'border-slate-200 hover:bg-slate-50'}`}
                        >
                            <FileSpreadsheet className={`w-8 h-8 ${exportFormat === 'CSV' ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className="text-sm font-medium">Raw CSV/Excel</span>
                        </div>
                    </div>
                </div>

                {exportFormat === 'PDF' && (
                    <div className="bg-slate-50 p-3 rounded border border-slate-200 text-sm text-slate-600">
                        <p><strong>Includes:</strong> Branded Header, Summary Tables, and Footer.</p>
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-4">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button icon={Download}>Download {exportFormat}</Button>
                </div>
            </div>
        </Modal>
    );
};
