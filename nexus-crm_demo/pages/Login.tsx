
import React, { useState } from 'react';
import { Hexagon, Shield, DollarSign, BarChart2, LifeBuoy, Briefcase } from 'lucide-react';
import { Button, Input } from '../components/UI';
import { mockAuth } from '../services/mockService';

interface LoginProps {
  onLogin: (token: string) => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('sales@demo.com');
  const [password, setPassword] = useState('123456');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const { token } = await mockAuth.login(email, password);
      onLogin(token);
    } catch (err) {
      setError('Invalid credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillCreds = (roleEmail: string) => {
      setEmail(roleEmail);
      setPassword('123456');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Hexagon className="h-12 w-12 text-blue-600" />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
          Nexus CRM
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Secure, Role-Based Business Intelligence
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <Input 
              label="Email address" 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <Input 
              label="Password" 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && <div className="text-red-500 text-sm">{error}</div>}

            <div>
              <Button 
                type="submit" 
                className="w-full flex justify-center" 
                isLoading={isLoading}
              >
                Sign in
              </Button>
            </div>
          </form>

          <div className="mt-6">
              <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-slate-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                      <span className="bg-white px-2 text-slate-500">Quick Login (Demo)</span>
                  </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                  <button onClick={() => fillCreds('admin@demo.com')} className="w-full inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-xs font-medium text-slate-500 hover:bg-slate-50">
                      <Shield className="w-4 h-4 mr-2 text-slate-900" /> Admin
                  </button>
                  <button onClick={() => fillCreds('sales@demo.com')} className="w-full inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-xs font-medium text-slate-500 hover:bg-slate-50">
                      <DollarSign className="w-4 h-4 mr-2 text-green-600" /> Sales Agent
                  </button>
                  <button onClick={() => fillCreds('manager@demo.com')} className="w-full inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-xs font-medium text-slate-500 hover:bg-slate-50">
                      <Briefcase className="w-4 h-4 mr-2 text-purple-600" /> Manager
                  </button>
                  <button onClick={() => fillCreds('support@demo.com')} className="w-full inline-flex justify-center items-center py-2 px-4 border border-slate-300 rounded-md shadow-sm bg-white text-xs font-medium text-slate-500 hover:bg-slate-50">
                      <LifeBuoy className="w-4 h-4 mr-2 text-orange-600" /> Support
                  </button>
              </div>
          </div>
        </div>
      </div>
    </div>
  );
};
