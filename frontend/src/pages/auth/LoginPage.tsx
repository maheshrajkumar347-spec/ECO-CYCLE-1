import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { UserRole } from '../../types';
import { 
  Recycle, Lock, Phone, Mail, ArrowRight, Sparkles, 
  User, Truck, Factory, Building2, ShieldCheck, CheckCircle2 
} from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login, demoLogin } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const roleConfigs: Record<UserRole, { title: string; icon: any; color: string; defaultCredential: string }> = {
    citizen: { title: 'Citizen / Society', icon: User, color: 'emerald', defaultCredential: 'citizen@ecocycle.org' },
    collector: { title: 'Collector (EcoCycle)', icon: Truck, color: 'amber', defaultCredential: 'collector@ecocycle.org' },
    recycler: { title: 'Authorized Recycler', icon: Factory, color: 'blue', defaultCredential: 'recycler@ecocycle.org' },
    government: { title: 'Municipal Officer', icon: Building2, color: 'purple', defaultCredential: 'govt@ecocycle.org' },
    super_admin: { title: 'Super Admin', icon: ShieldCheck, color: 'rose', defaultCredential: 'admin@ecocycle.org' }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', {
        phone_or_email: phoneOrEmail || roleConfigs[selectedRole].defaultCredential,
        password: password || 'Admin@123',
        role: selectedRole
      });
      login(res.data.access_token, res.data);
      notify('success', 'Authentication Successful', `Welcome back, ${res.data.full_name}`);
      redirectByRole(res.data.role);
    } catch (err: any) {
      notify('error', 'Login Failed', err.response?.data?.detail || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = async (role: UserRole) => {
    try {
      await demoLogin(role);
      notify('success', 'Demo Login Active', `Signed in as ${roleConfigs[role].title}`);
      redirectByRole(role);
    } catch {
      notify('error', 'Demo Error', 'Unable to login with demo credentials');
    }
  };

  const redirectByRole = (role: string) => {
    switch (role) {
      case 'citizen': navigate('/dashboard/citizen'); break;
      case 'collector': navigate('/dashboard/collector'); break;
      case 'recycler': navigate('/dashboard/recycler'); break;
      case 'government': navigate('/dashboard/government'); break;
      case 'super_admin': navigate('/admin'); break;
      default: navigate('/');
    }
  };

  const activeConfig = roleConfigs[selectedRole];
  const ActiveIcon = activeConfig.icon;

  return (
    <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-slate-50 via-emerald-50/20 to-slate-100">
      <div className="max-w-md w-full space-y-6">
        
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <Recycle className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-xl text-slate-900">
              ECO<span className="text-emerald-600">CYCLE</span>
            </span>
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900">Sign in to your account</h2>
          <p className="text-xs text-slate-500 mt-1">Select your portal role to access your dedicated dashboard</p>
        </div>

        {/* Role Selector Tabs */}
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1.5 rounded-2xl bg-slate-200/70 text-slate-700">
          {(Object.keys(roleConfigs) as UserRole[]).map((r) => {
            const Icon = roleConfigs[r].icon;
            const isSelected = selectedRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setSelectedRole(r);
                  setPhoneOrEmail(roleConfigs[r].defaultCredential);
                  setPassword('Admin@123');
                }}
                className={`py-2 px-1 rounded-xl text-[10px] sm:text-xs font-bold flex flex-col items-center gap-1 transition-all ${
                  isSelected ? 'bg-white text-slate-900 shadow-md scale-100' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate capitalize">{r === 'super_admin' ? 'Admin' : r}</span>
              </button>
            );
          })}
        </div>

        {/* Login Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-xl space-y-5">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ActiveIcon className="w-5 h-5 text-emerald-600" />
              <span className="font-bold text-sm text-slate-800">{activeConfig.title} Portal</span>
            </div>
            <button
              onClick={() => handleQuickDemo(selectedRole)}
              className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg flex items-center gap-1 border border-emerald-200"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> 1-Click Demo Fill
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Phone Number or Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="e.g. 9876543210 or user@domain.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <span className="text-[11px] text-emerald-600 hover:underline cursor-pointer">
                  Forgot Password?
                </span>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" defaultChecked className="rounded text-emerald-600 focus:ring-emerald-500" />
                <span>Remember this device</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>Sign In to {activeConfig.title} <ArrowRight className="w-4 h-4" /></>
              )}
            </button>

          </form>

          {/* Quick Demo Credentials Help */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
            <p className="font-bold text-slate-800">Demo Login Preset:</p>
            <p>Credentials: <span className="font-mono text-emerald-700">{activeConfig.defaultCredential}</span></p>
            <p>Password: <span className="font-mono text-slate-800">Admin@123</span></p>
          </div>

        </div>

        {/* Register Prompt */}
        <p className="text-center text-xs text-slate-600">
          Don't have an account yet?{' '}
          <Link to="/register" className="font-bold text-emerald-600 hover:underline">
            Register for Free
          </Link>
        </p>

      </div>
    </div>
  );
};
