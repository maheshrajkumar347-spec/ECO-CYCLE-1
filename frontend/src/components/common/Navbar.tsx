import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  Recycle, User, LogOut, LayoutDashboard, Bell, 
  Sparkles, Menu, X, ShieldCheck, ChevronDown
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const getDashboardPath = () => {
    switch (role) {
      case 'citizen': return '/dashboard/citizen';
      case 'collector': return '/dashboard/collector';
      case 'recycler': return '/dashboard/recycler';
      case 'government': return '/dashboard/government';
      case 'super_admin': return '/admin';
      default: return '/login';
    }
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'citizen': return { label: 'Citizen', color: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
      case 'collector': return { label: 'EcoCycle Collector', color: 'bg-amber-100 text-amber-800 border-amber-300' };
      case 'recycler': return { label: 'Authorized Recycler', color: 'bg-blue-100 text-blue-800 border-blue-300' };
      case 'government': return { label: 'Municipal Officer', color: 'bg-purple-100 text-purple-800 border-purple-300' };
      case 'super_admin': return { label: 'Super Admin', color: 'bg-rose-100 text-rose-800 border-rose-300' };
      default: return { label: '', color: '' };
    }
  };

  const badge = getRoleBadge();

  const handleSectionClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Recycle className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
                ECO<span className="text-emerald-600">CYCLE</span>
              </span>
              <span className="text-[10px] font-semibold text-slate-500 tracking-wider block -mt-1 uppercase">
                Informal to Formal Recycling Chain
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className={`text-sm font-medium transition-colors hover:text-emerald-600 ${location.pathname === '/' ? 'text-emerald-600 font-semibold' : 'text-slate-600'}`}>
              Home
            </Link>
            <button
              onClick={() => handleSectionClick('features')}
              className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              onClick={() => handleSectionClick('how-it-works')}
              className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              onClick={() => handleSectionClick('impact')}
              className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              Impact
            </button>
            <button
              onClick={() => handleSectionClick('faq')}
              className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors cursor-pointer"
            >
              FAQ
            </button>
          </div>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 hover:bg-emerald-100 text-sm font-semibold shadow-sm transition-all"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>

                {/* Profile menu */}
                <div className="relative">
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white transition-all shadow-sm"
                  >
                    <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                      {user.full_name?.charAt(0) || 'U'}
                    </div>
                    <div className="text-left pr-1">
                      <span className="text-xs font-bold text-slate-800 block truncate max-w-[100px]">
                        {user.full_name}
                      </span>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.2 rounded-full border ${badge.color}`}>
                        {badge.label}
                      </span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs text-slate-500">Signed in as</p>
                        <p className="text-sm font-bold text-slate-900 truncate">{user.full_name}</p>
                        <p className="text-xs text-emerald-600 font-medium">{user.phone}</p>
                      </div>
                      <Link
                        to={getDashboardPath()}
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                        Role Dashboard
                      </Link>
                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left border-t border-slate-100"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-emerald-600 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 hover:shadow-lg transition-all"
                >
                  Register Now
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 pt-2 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
          >
            Home
          </Link>
          <button
            onClick={() => handleSectionClick('features')}
            className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
          >
            Features
          </button>
          <button
            onClick={() => handleSectionClick('how-it-works')}
            className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
          >
            How It Works
          </button>
          <button
            onClick={() => handleSectionClick('impact')}
            className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
          >
            Impact
          </button>
          <button
            onClick={() => handleSectionClick('faq')}
            className="block w-full text-left px-3 py-2 rounded-lg text-base font-medium text-slate-700 hover:bg-emerald-50 hover:text-emerald-600"
          >
            FAQ
          </button>
          {user ? (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <Link
                to={getDashboardPath()}
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-xl font-semibold text-white bg-emerald-600"
              >
                Go to {badge.label} Dashboard
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                  navigate('/');
                }}
                className="block w-full text-center py-2.5 rounded-xl font-semibold text-rose-600 bg-rose-50"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-xl font-semibold text-slate-700 bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-xl font-semibold text-white bg-emerald-600"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
