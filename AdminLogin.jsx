import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ShieldCheck, AlertCircle } from 'lucide-react';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [credentials, setCredentials] = useState({ id: '', pin: '' });
  const [error, setError] = useState('');

  // Auto-redirect if already logged in
  useEffect(() => {
    const isAdmin = localStorage.getItem('admin_session');
    if (isAdmin === 'true') {
      navigate('/admin-dashboard');
    }
  }, [navigate]);

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    // Static Security Check
    // ID: admin | PIN: 1234
    if (credentials.id === "admin" && credentials.pin === "1234") {
      localStorage.setItem('admin_session', 'true');
      navigate('/admin-dashboard');
    } else {
      setError("Invalid credentials. Access denied.");
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6 bg-slate-50">
      <div className="bg-white p-10 rounded-[3rem] shadow-2xl w-full max-w-md border-t-8 border-slate-900 transition-all">
        <div className="text-center mb-8">
          <div className="bg-slate-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-inner">
            <ShieldCheck className="text-blue-600" size={36} />
          </div>
          <h2 className="text-3xl font-black uppercase italic tracking-tighter text-slate-900">
            Admin <span className="text-blue-600">Access</span>
          </h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-2">
            Sports Management System
          </p>
        </div>
        
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-center gap-3 rounded-xl animate-pulse">
            <AlertCircle size={18} />
            <span className="text-xs font-bold uppercase">{error}</span>
          </div>
        )}
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative group">
            <User className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input 
              required 
              type="text" 
              placeholder="Admin Username" 
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-blue-600 focus:bg-white transition-all shadow-sm"
              onChange={(e) => setCredentials({...credentials, id: e.target.value})} 
            />
          </div>

          <div className="relative group">
            <Lock className="absolute left-4 top-4 text-slate-400 group-focus-within:text-blue-600 transition-colors" size={20} />
            <input 
              required 
              type="password" 
              placeholder="Security PIN" 
              className="w-full pl-12 p-4 bg-slate-50 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-blue-600 focus:bg-white transition-all shadow-sm"
              onChange={(e) => setCredentials({...credentials, pin: e.target.value})} 
            />
          </div>

          <button 
            type="submit" 
            className="w-full bg-slate-900 text-white p-5 rounded-2xl font-black uppercase italic hover:bg-blue-600 active:scale-95 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-3 mt-4"
          >
            Authorize Login
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-slate-400 text-[10px] font-bold uppercase">
            System version 2.0.25 • Secure Session
          </p>
        </div>
      </div>
    </div>
  );
}