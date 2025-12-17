
import React from 'react';
import { LucideIcon, X, CheckCircle, AlertCircle, Info } from 'lucide-react';

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  icon?: LucideIcon;
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, variant = 'primary', size = 'sm', icon: Icon, isLoading, className = '', ...props 
}) => {
  const baseStyles = "inline-flex items-center justify-center font-bold transition-all focus:outline-none focus:ring-1 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed rounded-md active:scale-95 whitespace-nowrap";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm",
    secondary: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    outline: "border border-slate-200 text-slate-600 bg-white hover:border-slate-300 hover:bg-slate-50 shadow-sm",
    ghost: "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
  };

  const sizes = {
    xs: "px-1.5 py-0.5 text-[9px]",
    sm: "px-2 py-1 text-[10px]",
    md: "px-3 py-1.5 text-xs",
    lg: "px-5 py-2 text-sm",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading && <svg className="animate-spin -ml-1 mr-1.5 h-3 w-3 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
      {!isLoading && Icon && <Icon className={`${size === 'xs' ? 'w-2.5 h-2.5' : 'w-3 h-3'} mr-1`} />}
      {children}
    </button>
  );
};

// --- Card ---
export const Card: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    className={`bg-white rounded-lg border border-slate-200 shadow-sm transition-all duration-200 ${onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-md' : ''} ${className}`}
    onClick={onClick}
  >
    {children}
  </div>
);

// --- Badge ---
export const Badge: React.FC<{ children: React.ReactNode; color?: 'blue' | 'green' | 'red' | 'yellow' | 'gray' | 'purple' }> = ({ children, color = 'gray' }) => {
  const colors = {
    blue: "bg-blue-50 text-blue-600 border-blue-100",
    green: "bg-emerald-50 text-emerald-600 border-emerald-100",
    red: "bg-red-50 text-red-600 border-red-100",
    yellow: "bg-amber-50 text-amber-600 border-amber-100",
    gray: "bg-slate-50 text-slate-500 border-slate-100",
    purple: "bg-purple-50 text-purple-600 border-purple-100",
  };
  return (
    <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-extrabold border ${colors[color]} uppercase tracking-tighter`}>
      {children}
    </span>
  );
};

// --- Input ---
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({ label, error, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</label>}
    <input
      className={`block w-full rounded bg-white text-slate-800 border-slate-200 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-[11px] px-2 py-1 border placeholder:text-slate-300 ${error ? 'border-red-300' : 'border-slate-200'} ${className}`}
      {...props}
    />
    {error && <p className="mt-0.5 text-[9px] text-red-500">{error}</p>}
  </div>
);

// --- Select ---
interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: { label: string; value: string }[];
}

export const Select: React.FC<SelectProps> = ({ label, options, className = '', ...props }) => (
  <div className="w-full">
    {label && <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">{label}</label>}
    <select
      className={`block w-full rounded bg-white text-slate-800 border-slate-200 shadow-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-[11px] px-2 py-1 border ${className}`}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>{opt.label}</option>
      ))}
    </select>
  </div>
);

// --- Toast System ---
export interface ToastMessage {
    id: string;
    title: string;
    message: string;
    type: 'success' | 'error' | 'info';
}

export const ToastContainer: React.FC<{ toasts: ToastMessage[]; removeToast: (id: string) => void }> = ({ toasts, removeToast }) => {
    return (
        <div className="fixed bottom-3 left-3 z-[100] flex flex-col gap-1.5 pointer-events-none">
            {toasts.map(toast => (
                <div 
                    key={toast.id} 
                    className="flex items-start w-64 p-2 bg-white rounded-lg shadow-xl border border-slate-200 animate-in slide-in-from-left-full pointer-events-auto"
                >
                    <div className="flex-shrink-0 mt-0.5">
                        {toast.type === 'success' && <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />}
                        {toast.type === 'error' && <AlertCircle className="w-3.5 h-3.5 text-red-500" />}
                        {toast.type === 'info' && <Info className="w-3.5 h-3.5 text-blue-500" />}
                    </div>
                    <div className="ml-2 flex-1 min-w-0">
                        <h3 className="text-[10px] font-bold text-slate-900 truncate leading-tight">{toast.title}</h3>
                        <p className="text-[9px] text-slate-500 mt-0.5 leading-snug break-words">{toast.message}</p>
                    </div>
                    <button onClick={() => removeToast(toast.id)} className="ml-1 text-slate-300 hover:text-slate-500">
                        <X className="w-3 h-3" />
                    </button>
                </div>
            ))}
        </div>
    );
};
