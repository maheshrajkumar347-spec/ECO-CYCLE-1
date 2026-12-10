import React from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Mail, Phone, MapPin, Heart, ShieldCheck, Award, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black">
                <Recycle className="w-6 h-6 text-white" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                ECO<span className="text-emerald-400">CYCLE</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Empowering India's 4 million informal waste collectors through AI-driven doorstep scrap scheduling, fair market pricing, and digital traceability to formal recycling industries.
            </p>
            <div className="flex items-center gap-2 pt-2 text-xs text-emerald-400 font-semibold bg-emerald-950/60 border border-emerald-800/50 p-2.5 rounded-xl w-fit">
              <ShieldCheck className="w-4 h-4" />
              Built for Smart India Hackathon 2026 | Problem SIH26229
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/#features" className="hover:text-emerald-400 transition-colors">AI Waste Scanner</Link></li>
              <li><Link to="/#how-it-works" className="hover:text-emerald-400 transition-colors">How Pickups Work</Link></li>
              <li><Link to="/#impact" className="hover:text-emerald-400 transition-colors">Carbon Offset Ledger</Link></li>
              <li><Link to="/register" className="hover:text-emerald-400 transition-colors">Become a Verified Collector</Link></li>
              <li><Link to="/register" className="hover:text-emerald-400 transition-colors">Recycler Marketplace</Link></li>
            </ul>
          </div>

          {/* Governance & Wards */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Governance</h4>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-slate-400">Municipal Solid Waste Rules</span></li>
              <li><span className="text-slate-400">CPCB Benchmark Prices</span></li>
              <li><span className="text-slate-400">Extended Producer Resp. (EPR)</span></li>
              <li><span className="text-slate-400">Ward Cleanliness Heatmaps</span></li>
              <li><span className="text-slate-400">Citizen Eco Badges</span></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contact & Support</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">support@ecocycle.org</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 (022) 2490-8800</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>SWM Headquarters, Municipal Corp Complex, Mumbai 400001</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 EcoCycle. Built with Python FastAPI & React for SIH26229.</p>
          <div className="flex items-center gap-6">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-slate-400 cursor-pointer">ESG Compliance</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
