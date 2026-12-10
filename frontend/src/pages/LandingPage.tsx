import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AIScannerModal } from '../components/common/AIScannerModal';
import { 
  Recycle, Sparkles, Truck, Factory, Building2, UserCheck, 
  MapPin, ArrowRight, ShieldCheck, Award, TrendingUp, 
  CheckCircle2, ChevronDown, ChevronUp, Clock, Scale, 
  Zap, HeartHandshake, PhoneCall, HelpCircle, FileText
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scannerOpen, setScannerOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const stats = [
    { label: 'Registered Citizens', value: '45,200+', icon: UserCheck, color: 'text-emerald-600' },
    { label: 'Doorstep Pickups', value: '182,450+', icon: Truck, color: 'text-amber-600' },
    { label: 'Tonnes Recycled', value: '14,850 T', icon: Recycle, color: 'text-teal-600' },
    { label: 'Carbon Offset (CO2e)', value: '29,700 T', icon: Award, color: 'text-blue-600' },
  ];

  const features = [
    {
      title: 'Easy Pickup Booking',
      desc: 'Schedule doorstep scrap collections with flexible time slots and instant category pricing.',
      icon: Clock,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-200'
    },
    {
      title: 'Live Collector GPS Tracking',
      desc: 'Track your assigned EcoCycle Collector in real-time on interactive maps with accurate ETA.',
      icon: MapPin,
      color: 'bg-amber-50 text-amber-600 border-amber-200'
    },
    {
      title: 'AI Waste Scanner',
      desc: 'Our Computer Vision model detects material type, weight, and instant market rates from a photo.',
      icon: Sparkles,
      color: 'bg-purple-50 text-purple-600 border-purple-200'
    },
    {
      title: 'Eco Points & Badges',
      desc: 'Earn 10 reward points per kg of waste recycled and redeem them for partner grocery discounts.',
      icon: Award,
      color: 'bg-teal-50 text-teal-600 border-teal-200'
    },
    {
      title: 'Transparent Digital Payments',
      desc: 'Get instant fair price payouts via UPI, Bank Transfer, or Wallet with certified digital scale receipts.',
      icon: Zap,
      color: 'bg-blue-50 text-blue-600 border-blue-200'
    },
    {
      title: 'Government Ward Analytics',
      desc: 'Municipal officers track real-time ward heatmaps, collector KYC approvals, and landfill diversion rates.',
      icon: Building2,
      color: 'bg-rose-50 text-rose-600 border-rose-200'
    }
  ];

  const steps = [
    { step: '01', title: 'Book Scrap Pickup', desc: 'Select categories (Paper, Plastic, Metal, E-Waste) and snap a photo for AI material valuation.' },
    { step: '02', title: 'Collector Accepts', desc: 'Nearby verified informal collector receives the geo-dispatched notification and accepts.' },
    { step: '03', title: 'Collector Arrives', desc: 'EcoCycle Collector arrives with calibrated digital weighing scale and verifies the scrap batch.' },
    { step: '04', title: 'Weigh & Receipt', desc: 'Scrap is weighed with transparent per-kg market rates, generating an official digital receipt.' },
    { step: '05', title: 'Instant Payout & Points', desc: 'Citizen receives immediate UPI/Cash payment, Eco Points, and Green Citizen Certificate.' },
    { step: '06', title: 'Recycler Processes Waste', desc: 'Aggregated scrap is supplied in bulk to authorized recycling plants for circular reprocessing.' },
  ];

  const faqs = [
    {
      q: 'How does EcoCycle formalize informal scrap collectors?',
      a: 'We provide informal waste pickers with a digital identity, municipal KYC verification, digital weighing tools, GPS route dispatching, direct citizen bookings, and direct access to bulk recycling industries without predatory middlemen.'
    },
    {
      q: 'How does the AI Waste Detection model work?',
      a: 'When you upload an image of your scrap pile, our Computer Vision engine analyzes texture, color histograms, and density heuristics to classify the scrap (e.g. PET Plastic, Iron, Copper, E-Waste), predict approximate weight, detect hazards, and calculate estimated payout.'
    },
    {
      q: 'How are scrap prices determined?',
      a: 'Prices are aligned with transparent municipal and Central Pollution Control Board (CPCB) benchmark market indexes. The prices are dynamically regulated by Municipal Admin and updated in real-time.'
    },
    {
      q: 'How can Recyclers and Municipal Governments use this platform?',
      a: 'Recyclers can procure verified, sorted scrap batches in bulk from aggregation hubs, while Municipal Governments access ward heatmaps, monitor landfill diversion, verify collector KYC, and generate ESG sustainability reports.'
    }
  ];

  return (
    <div className="min-h-screen pt-20">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-50/60 via-slate-50 to-white pt-12 pb-20 lg:pt-20 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold shadow-sm border border-emerald-200 animate-fadeIn">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Smart India Hackathon 2026 | Problem SIH26229</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Connecting Every Household to India's <span className="text-emerald-600">Recycling Network</span>
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed font-medium">
              Schedule doorstep scrap pickups, formalize informal waste collectors, earn instant digital payouts, and build a cleaner India with full AI-powered traceability on EcoCycle.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
              <Link
                to="/register"
                className="px-7 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base shadow-xl shadow-emerald-600/25 hover:shadow-2xl hover:-translate-y-0.5 transition-all flex items-center gap-2"
              >
                Book Scrap Pickup <ArrowRight className="w-5 h-5" />
              </Link>
              
              <button
                onClick={() => setScannerOpen(true)}
                className="px-7 py-3.5 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-base border border-slate-200 shadow-md hover:shadow-lg transition-all flex items-center gap-2 group"
              >
                <Sparkles className="w-5 h-5 text-emerald-600 group-hover:rotate-12 transition-transform" />
                AI Waste Scanner
              </button>

              <Link
                to="/register"
                className="px-7 py-3.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-base border border-amber-200 transition-all flex items-center gap-2"
              >
                <Truck className="w-5 h-5 text-amber-700" /> Become a Collector
              </Link>
            </div>

          </div>

          {/* 4-Tier Interactive Circular Flow Graphic */}
          <div id="impact" className="mt-16 p-6 sm:p-10 rounded-3xl bg-white/80 backdrop-blur-md border border-slate-200 shadow-2xl scroll-mt-24">
            <div className="text-center mb-8">
              <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">End-to-End Circular Supply Chain</span>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-1">Bridging the Gap from Household to Industry</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              
              {/* Tier 1: Citizen */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-emerald-50 to-white border border-emerald-200 text-center relative group hover:shadow-lg transition-all">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                  <UserCheck className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full uppercase">Step 1</span>
                <h4 className="font-extrabold text-slate-900 text-base mt-2">Citizen / Society</h4>
                <p className="text-xs text-slate-500 mt-1">Schedules doorstep pickup via AI scanner & earns Eco Points.</p>
              </div>

              {/* Tier 2: Collector */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-amber-50 to-white border border-amber-200 text-center relative group hover:shadow-lg transition-all">
                <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Truck className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full uppercase">Step 2</span>
                <h4 className="font-extrabold text-slate-900 text-base mt-2">EcoCycle Collector</h4>
                <p className="text-xs text-slate-500 mt-1">Collects with digital weighing scale & issues UPI/Cash payouts.</p>
              </div>

              {/* Tier 3: Recycler */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-blue-50 to-white border border-blue-200 text-center relative group hover:shadow-lg transition-all">
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Factory className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-2 py-0.5 rounded-full uppercase">Step 3</span>
                <h4 className="font-extrabold text-slate-900 text-base mt-2">Authorized Recycler</h4>
                <p className="text-xs text-slate-500 mt-1">Purchases bulk sorted scrap & reprocesses into industrial raw materials.</p>
              </div>

              {/* Tier 4: Government */}
              <div className="p-5 rounded-2xl bg-gradient-to-b from-purple-50 to-white border border-purple-200 text-center relative group hover:shadow-lg transition-all">
                <div className="w-14 h-14 rounded-2xl bg-purple-600 text-white flex items-center justify-center mx-auto mb-3 shadow-md">
                  <Building2 className="w-7 h-7" />
                </div>
                <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full uppercase">Step 4</span>
                <h4 className="font-extrabold text-slate-900 text-base mt-2">Municipal Governance</h4>
                <p className="text-xs text-slate-500 mt-1">Monitors ward heatmaps, KYC approvals, and carbon credits.</p>
              </div>

            </div>
          </div>

          {/* Live Animated Statistics Counter */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-12">
            {stats.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-center">
                  <Icon className={`w-6 h-6 mx-auto mb-2 ${item.color}`} />
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">{item.value}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-1">{item.label}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">Core Innovations</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              Engineered for Speed, Transparency & Sustainability
            </h2>
            <p className="text-sm text-slate-600 mt-3">
              Combining cutting-edge computer vision with hyper-local geolocation to transform municipal recycling into an organized economy.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="p-7 rounded-3xl border border-slate-200/90 bg-white hover:border-emerald-300 hover:shadow-xl transition-all group">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-5 border ${feat.color} group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{feat.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 6-Step How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">Workflow</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mt-2">
              How Doorstep Scrap Collection Works
            </h2>
            <p className="text-sm text-slate-600 mt-3">
              A 6-step verified workflow designed for complete accountability from pickup to re-manufacturing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {steps.map((item, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm relative">
                <span className="text-3xl font-black text-emerald-600/30 font-mono block mb-2">{item.step}</span>
                <h4 className="text-base font-bold text-slate-900 mb-2">{item.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" className="py-20 bg-white scroll-mt-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">Knowledge Base</span>
            <h2 className="text-3xl font-extrabold text-slate-900 mt-2">Frequently Asked Questions</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="border border-slate-200 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-5 text-left font-bold text-sm sm:text-base text-slate-900 flex items-center justify-between hover:bg-slate-50 transition-colors"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-5 h-5 text-emerald-600" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                  </button>
                  {isOpen && (
                    <div className="p-5 pt-0 text-xs sm:text-sm text-slate-600 leading-relaxed bg-slate-50/50 border-t border-slate-100">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* CTA Bottom Banner */}
      <section className="py-16 bg-gradient-to-r from-emerald-800 to-teal-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to Turn Scrap into Eco Wealth?</h2>
          <p className="text-sm sm:text-base text-emerald-100 max-w-xl mx-auto">
            Join thousands of citizens, collectors, and recyclers building India's formal circular economy on EcoCycle.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-3.5 rounded-2xl bg-white text-emerald-900 hover:bg-emerald-50 font-extrabold text-sm shadow-xl transition-all"
            >
              Get Started for Free
            </Link>
          </div>
        </div>
      </section>

      {/* AI Scanner Modal */}
      <AIScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onApplyResult={() => {
          navigate('/register');
        }}
      />

    </div>
  );
};
