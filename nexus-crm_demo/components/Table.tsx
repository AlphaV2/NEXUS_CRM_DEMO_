
import React from 'react';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';

interface TableColumn<T> {
  header: string;
  accessor: (item: T) => React.ReactNode;
  className?: string;
}

interface TableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (item: T) => string;
  isLoading?: boolean;
  onRowClick?: (item: T) => void;
}

export function Table<T>({ data, columns, keyExtractor, isLoading, onRowClick }: TableProps<T>) {
  if (isLoading) {
    return (
      <div className="w-full p-12 flex justify-center items-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full p-12 text-center text-slate-400 bg-white rounded-xl border border-slate-200 border-dashed">
        <Inbox className="w-10 h-10 mx-auto mb-3 opacity-20" />
        <p className="text-sm">No active records found.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="overflow-x-auto custom-scrollbar">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  scope="col"
                  className={`px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest ${col.className || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((item) => (
              <tr 
                key={keyExtractor(item)} 
                onClick={() => onRowClick && onRowClick(item)}
                className={`transition-colors ${onRowClick ? 'cursor-pointer hover:bg-slate-50' : ''}`}
              >
                {columns.map((col, idx) => (
                  <td key={idx} className={`px-4 py-3 whitespace-nowrap text-sm text-slate-600 ${col.className || ''}`}>
                    {col.accessor(item)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Pagination Container - Responsive */}
      <div className="bg-slate-50 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100">
        <p className="text-xs text-slate-500 font-medium">
          Records <span className="text-slate-900">1</span> - <span className="text-slate-900">{Math.min(10, data.length)}</span> of <span className="text-slate-900">{data.length}</span>
        </p>
        <div className="flex items-center gap-1">
          <button className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:opacity-30" disabled>
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="flex gap-1">
              {[1, 2, 3].map(p => (
                  <button key={p} className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-colors ${p === 1 ? 'bg-blue-600 text-white shadow-md' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                      {p}
                  </button>
              ))}
          </div>
          <button className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-400 hover:bg-slate-50 disabled:opacity-30">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
