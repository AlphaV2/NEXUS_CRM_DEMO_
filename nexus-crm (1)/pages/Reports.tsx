
import React from 'react';
import { Card, Badge } from '../components/UI';
import { Customer } from '../types';

export const Reports: React.FC = () => {
    // Mock Data for Reports
    const cohortData = [
        { month: 'Jan', size: 100, m1: 100, m2: 95, m3: 90, m4: 85 },
        { month: 'Feb', size: 120, m1: 100, m2: 92, m3: 88, m4: 0 },
        { month: 'Mar', size: 140, m1: 100, m2: 98, m3: 0, m4: 0 },
    ];

    const products = ['Cloud', 'Security', 'Training', 'Consulting'];
    const whitespaceData = [
        { customer: 'Stark Ind', products: ['Cloud', 'Security'] },
        { customer: 'LexCorp', products: ['Consulting'] },
        { customer: 'Wayne Ent', products: ['Cloud', 'Training'] },
    ];

    const lossReasons = [
        { reason: 'Price too high', percentage: 45 },
        { reason: 'Feature gap', percentage: 25 },
        { reason: 'Timing', percentage: 20 },
        { reason: 'Competitor', percentage: 10 },
    ];

    return (
        <div className="space-y-8 animate-in fade-in">
            <h1 className="text-2xl font-bold text-slate-900">Deep Data Analysis</h1>

            {/* Whitespace Analysis */}
            <Card className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Whitespace Analysis (Upsell Potential)</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-left">
                        <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                            <tr>
                                <th className="px-6 py-3">Customer</th>
                                {products.map(p => <th key={p} className="px-6 py-3">{p}</th>)}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {whitespaceData.map((row) => (
                                <tr key={row.customer} className="bg-white hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">{row.customer}</td>
                                    {products.map(p => {
                                        const hasProduct = row.products.includes(p);
                                        return (
                                            <td key={p} className="px-6 py-4">
                                                {hasProduct ? (
                                                    <span className="text-emerald-500 font-bold">✓</span>
                                                ) : (
                                                    <span className="inline-block w-full h-full bg-slate-100 rounded-md text-center text-xs py-1 text-slate-400 cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors">
                                                        Upsell
                                                    </span>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Cohort Analysis */}
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Retention Cohort Analysis</h3>
                    <div className="space-y-2">
                        <div className="grid grid-cols-5 text-xs font-bold text-slate-500 mb-2">
                            <span>Cohort</span>
                            <span>Month 1</span>
                            <span>Month 2</span>
                            <span>Month 3</span>
                            <span>Month 4</span>
                        </div>
                        {cohortData.map((row) => (
                            <div key={row.month} className="grid grid-cols-5 text-sm items-center">
                                <span className="font-medium text-slate-900">{row.month} ({row.size})</span>
                                {[row.m1, row.m2, row.m3, row.m4].map((val, i) => (
                                    <div 
                                        key={i} 
                                        className={`text-center py-1 rounded mx-1 text-xs ${val === 0 ? 'bg-slate-50 text-slate-300' : val >= 95 ? 'bg-emerald-100 text-emerald-800' : val >= 90 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}
                                    >
                                        {val > 0 ? `${val}%` : '-'}
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </Card>

                {/* Loss Reason */}
                <Card className="p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Loss Reason Breakdown</h3>
                    <div className="space-y-4">
                        {lossReasons.map(item => (
                            <div key={item.reason}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-700">{item.reason}</span>
                                    <span className="font-bold text-slate-900">{item.percentage}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${item.percentage}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </Card>
            </div>
        </div>
    );
};
