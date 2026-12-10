import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Sparkles, User, Truck, Factory, Building2, ShieldAlert } from 'lucide-react';
import { UserRole } from '../../types';

export const DemoLoginBar: React.FC = () => {
  const { demoLogin, role } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleRoleSwitch = async (targetRole: UserRole) => {
    try {
      await demoLogin(targetRole);
      notify('success', 'Demo Role Switched', `Logged in as ${targetRole.toUpperCase()}`);
      switch (targetRole) {
        case 'citizen': navigate('/dashboard/citizen'); break;
        case 'collector': navigate('/dashboard/collector'); break;
        case 'recycler': navigate('/dashboard/recycler'); break;
        case 'government': navigate('/dashboard/government'); break;
        case 'super_admin': navigate('/admin'); break;
      }
    } catch (err) {
      notify('error', 'Login Error', 'Failed to switch demo persona');
    }
  };

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 bg-slate-900/90 backdrop-blur-md text-white border border-slate-700/80 px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 max-w-[95vw] overflow-x-auto">
      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 shrink-0 pr-2 border-r border-slate-700">
        <Sparkles className="w-4 h-4 animate-pulse text-amber-400" />
        <span className="hidden sm:inline">SIH 1-Click Demo:</span>
      </div>

      <button
        onClick={() => handleRoleSwitch('citizen')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
          role === 'citizen' ? 'bg-emerald-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <User className="w-3.5 h-3.5" />
        Citizen
      </button>

      <button
        onClick={() => handleRoleSwitch('collector')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
          role === 'collector' ? 'bg-amber-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <Truck className="w-3.5 h-3.5" />
        Collector (EcoCycle)
      </button>

      <button
        onClick={() => handleRoleSwitch('recycler')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
          role === 'recycler' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <Factory className="w-3.5 h-3.5" />
        Recycler
      </button>

      <button
        onClick={() => handleRoleSwitch('government')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
          role === 'government' ? 'bg-purple-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <Building2 className="w-3.5 h-3.5" />
        Municipal Gov
      </button>

      <button
        onClick={() => handleRoleSwitch('super_admin')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all shrink-0 ${
          role === 'super_admin' ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
        }`}
      >
        <ShieldAlert className="w-3.5 h-3.5" />
        Admin
      </button>
    </div>
  );
};
