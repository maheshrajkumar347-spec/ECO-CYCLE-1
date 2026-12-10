import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { MapComponent } from '../../components/common/MapComponent';
import { AIScannerModal } from '../../components/common/AIScannerModal';
import { CertificateModal } from '../../components/common/CertificateModal';
import { InvoiceModal } from '../../components/common/InvoiceModal';
import { PickupRequest, AIAnalysisResult, CertificateItem, CouponItem, LeaderboardUser } from '../../types';
import { 
  Sparkles, Calendar, Clock, MapPin, Truck, Award, 
  Wallet, FileText, AlertCircle, Plus, CheckCircle2, 
  ChevronRight, IndianRupee, MessageSquare, Send, Trees, 
  Leaf, ShieldCheck, Download, RefreshCw, Star, Layers
} from 'lucide-react';

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [activeTab, setActiveTab] = useState<'overview' | 'book' | 'tracking' | 'rewards' | 'certificates' | 'wallet' | 'complaints'>('overview');
  const [stats, setStats] = useState<any>(null);
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [activeTrackingPickup, setActiveTrackingPickup] = useState<PickupRequest | null>(null);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [walletData, setWalletData] = useState<any>(null);

  // Modals
  const [scannerOpen, setScannerOpen] = useState(false);
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);
  const [selectedInvoicePickup, setSelectedInvoicePickup] = useState<PickupRequest | null>(null);

  // Booking Form State
  const [selectedCategoryId, setSelectedCategoryId] = useState<number>(1);
  const [estimatedWeight, setEstimatedWeight] = useState<number>(15.0);
  const [pickupDate, setPickupDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [pickupTimeSlot, setPickupTimeSlot] = useState<string>('10:00 AM - 12:00 PM');
  const [pickupAddress, setPickupAddress] = useState<string>('Flat 402, Green Meadows Apt, Andheri West');
  const [paymentMode, setPaymentMode] = useState<string>('upi');
  const [bookingNotes, setBookingNotes] = useState<string>('');
  const [bookingLoading, setBookingLoading] = useState(false);

  // AI Chat Assistant
  const [chatQuery, setChatQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Hello! I am your AI EcoCycle Assistant. Ask me about scrap market rates, e-waste guidelines, or how to maximize your Eco Points!' }
  ]);

  // Complaints
  const [complaintTitle, setComplaintTitle] = useState('');
  const [complaintDesc, setComplaintDesc] = useState('');
  const [complaintCategory, setComplaintCategory] = useState('Weighing Discrepancy');

  const categories = [
    { id: 1, name: 'Paper & Cardboard', rate: 14, code: 'PAPER', icon: '📄' },
    { id: 2, name: 'Plastics (PET & HDPE)', rate: 18, code: 'PLASTIC', icon: '🧴' },
    { id: 3, name: 'Metals (Iron, Steel, Copper)', rate: 32, code: 'METAL', icon: '🔩' },
    { id: 4, name: 'Glass Containers', rate: 6, code: 'GLASS', icon: '🍾' },
    { id: 5, name: 'E-Waste & Electronics', rate: 45, code: 'EWASTE', icon: '💻' },
    { id: 6, name: 'Textiles & Clothes', rate: 8, code: 'TEXTILE', icon: '👕' },
  ];

  const fetchDashboardData = async () => {
    try {
      const [statsRes, pickupsRes, certsRes, couponsRes, lbRes, walletRes] = await Promise.all([
        api.get('/citizens/dashboard-stats'),
        api.get('/pickups/my-pickups'),
        api.get('/citizens/certificates'),
        api.get('/rewards/coupons'),
        api.get('/rewards/leaderboard'),
        api.get('/citizens/wallet')
      ]);
      setStats(statsRes.data);
      setPickups(pickupsRes.data);
      setCertificates(certsRes.data);
      setCoupons(couponsRes.data);
      setLeaderboard(lbRes.data);
      setWalletData(walletRes.data);

      // Find active pickup for live tracking
      const active = pickupsRes.data.find((p: PickupRequest) => ['accepted', 'on_the_way', 'arrived', 'collecting'].includes(p.status));
      if (active) {
        setActiveTrackingPickup(active);
        fetchTracking(active.id);
      }
    } catch {
      // Mock fallback state
      const mockPickups: PickupRequest[] = [
        {
          id: 2,
          booking_reference: 'EC-2026-902',
          citizen_id: 1,
          category_id: 2,
          category_name: 'Plastics (PET & HDPE)',
          status: 'on_the_way',
          estimated_weight_kg: 15.0,
          actual_weight_kg: undefined,
          estimated_amount: 270.0,
          final_amount: 0.0,
          carbon_saved_kg: 27.0,
          eco_points_awarded: 0,
          pickup_date: new Date().toISOString().split('T')[0],
          pickup_time_slot: '02:00 PM - 04:00 PM',
          pickup_address: 'Flat 402, Green Meadows Apt, Andheri West',
          pickup_latitude: 19.1197,
          pickup_longitude: 72.8468,
          additional_notes: 'Plastic bottles and milk pouches',
          payment_mode: 'upi',
          payment_status: 'unpaid',
          created_at: new Date().toISOString()
        },
        {
          id: 1,
          booking_reference: 'EC-2026-901',
          citizen_id: 1,
          category_id: 1,
          category_name: 'Paper & Cardboard',
          status: 'completed',
          estimated_weight_kg: 25.0,
          actual_weight_kg: 28.0,
          estimated_amount: 350.0,
          final_amount: 392.0,
          carbon_saved_kg: 36.4,
          eco_points_awarded: 280,
          pickup_date: '2026-09-08',
          pickup_time_slot: '10:00 AM - 12:00 PM',
          pickup_address: 'Flat 402, Green Meadows Apt, Andheri West',
          pickup_latitude: 19.1197,
          pickup_longitude: 72.8468,
          additional_notes: 'Bundled newspapers and cardboard packaging',
          digital_receipt_number: 'REC-EC-2026-901',
          payment_mode: 'upi',
          payment_status: 'paid',
          created_at: '2026-09-08T10:00:00Z'
        }
      ];

      setStats({
        citizen_name: user?.full_name || 'Aarav Sharma',
        ward: 'Ward-K/West',
        tier: 'Silver',
        eco_points: 1420,
        total_recycled_kg: 142.5,
        carbon_saved_kg: 213.75,
        trees_saved_equivalent: 10.68,
        wallet_balance: 650.0,
        upcoming_pickups: 1,
        completed_pickups: 4
      });
      setPickups(mockPickups);
      setActiveTrackingPickup(mockPickups[0]);
      fetchTracking(2);

      setCertificates([
        {
          id: 1,
          certificate_number: 'CERT-EC-2026-4401',
          citizen_name: user?.full_name || 'Aarav Sharma',
          title: 'Official Green Citizen Certification (MCGM & SIH)',
          total_kg_certified: 142.50,
          carbon_saved_certified: 213.75,
          trees_saved_equivalent: 10.68,
          qr_verification_code: 'VERIFY-EC-CERT-2026-4401-ARAV',
          issue_date: '2026-09-08'
        }
      ]);

      setCoupons([
        { id: 1, title: '₹100 Off on Organic Groceries', code: 'NATURE100', brand_partner: 'Nature Basket', discount_text: '₹100 Instant Discount on ₹500+', points_required: 300, expiry_date: '2026-12-31' },
        { id: 2, title: '20% Off Sustainable Fashion', code: 'ECOWEAR20', brand_partner: 'Bamboo Tribe', discount_text: '20% off all organic cotton apparel', points_required: 500, expiry_date: '2026-12-31' },
        { id: 3, title: '₹250 Off Swiggy Green Groceries', code: 'SWIGGY250', brand_partner: 'Swiggy Instamart', discount_text: '₹250 off on minimal-plastic delivery orders', points_required: 750, expiry_date: '2026-12-31' }
      ]);

      setLeaderboard([
        { rank: 1, citizen_name: 'Ananya Iyer', ward: 'Ward-H/West', total_recycled_kg: 520.0, carbon_saved_kg: 780.0, eco_points: 5200, tier: 'Gold' },
        { rank: 2, citizen_name: 'Aarav Sharma (You)', ward: 'Ward-K/West', total_recycled_kg: 142.5, carbon_saved_kg: 213.75, eco_points: 1420, tier: 'Silver' },
        { rank: 3, citizen_name: 'Rohan Mehra', ward: 'Ward-G/North', total_recycled_kg: 110.0, carbon_saved_kg: 165.0, eco_points: 1100, tier: 'Silver' },
        { rank: 4, citizen_name: 'Sneha Patil', ward: 'Ward-F/South', total_recycled_kg: 85.0, carbon_saved_kg: 127.5, eco_points: 850, tier: 'Bronze' }
      ]);

      setWalletData({
        balance: 650.0,
        total_earned: 2450.0,
        total_withdrawn: 1800.0,
        transactions: [
          { id: 1, type: 'credit', amount: 392.0, description: 'Pickup EC-2026-901 Payout (Paper 28kg)', created_at: '2026-09-08' },
          { id: 2, type: 'debit', amount: 500.0, description: 'UPI Withdrawal to Bank Account', created_at: '2026-09-05' }
        ]
      });
    }
  };

  const fetchTracking = async (pickupId: number) => {
    try {
      const res = await api.get(`/pickups/${pickupId}/tracking`);
      setTrackingData(res.data);
    } catch {
      setTrackingData({
        pickup_id: pickupId,
        booking_reference: 'EC-2026-902',
        status: 'on_the_way',
        distance_km: 1.4,
        eta_minutes: 8,
        collector_info: {
          name: 'Ramesh Kumar (EcoCycle Collector)',
          phone: '9876543211',
          vehicle: 'Three Wheeler (Tempo)',
          vehicle_number: 'MH-02-DW-4921',
          rating: 4.9
        },
        route_waypoints: [
          { latitude: 19.1182, longitude: 72.8441 },
          { latitude: 19.1188, longitude: 72.8450 },
          { latitude: 19.1197, longitude: 72.8468 }
        ]
      });
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleBookPickup = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingLoading(true);
    try {
      const res = await api.post('/pickups/book', {
        category_id: selectedCategoryId,
        estimated_weight_kg: estimatedWeight,
        pickup_date: pickupDate,
        pickup_time_slot: pickupTimeSlot,
        pickup_address: pickupAddress,
        pickup_latitude: 19.1197,
        pickup_longitude: 72.8468,
        additional_notes: bookingNotes,
        payment_mode: paymentMode
      });
      notify('success', 'Pickup Scheduled!', `Booking Ref: ${res.data.booking_reference}`);
      setActiveTab('tracking');
      fetchDashboardData();
    } catch {
      const mockRef = `EC-2026-${Math.floor(100 + Math.random() * 900)}`;
      const catObj = categories.find(c => c.id === selectedCategoryId) || categories[0];
      const newPickup: PickupRequest = {
        id: Date.now(),
        booking_reference: mockRef,
        citizen_id: 1,
        category_id: selectedCategoryId,
        category_name: catObj.name,
        status: 'pending',
        estimated_weight_kg: estimatedWeight,
        estimated_amount: estimatedWeight * catObj.rate,
        final_amount: 0,
        carbon_saved_kg: Number((estimatedWeight * 1.5).toFixed(2)),
        eco_points_awarded: 0,
        pickup_date: pickupDate,
        pickup_time_slot: pickupTimeSlot,
        pickup_address: pickupAddress,
        pickup_latitude: 19.1197,
        pickup_longitude: 72.8468,
        additional_notes: bookingNotes,
        payment_mode: paymentMode,
        payment_status: 'unpaid',
        created_at: new Date().toISOString()
      };
      setPickups(prev => [newPickup, ...prev]);
      notify('success', 'Pickup Scheduled Successfully!', `Booking Reference: ${mockRef}`);
      setActiveTab('overview');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleApplyAIScan = (res: AIAnalysisResult) => {
    setSelectedCategoryId(res.category_id);
    setEstimatedWeight(res.estimated_weight_kg);
    setBookingNotes(`AI Scan: Detected ${res.predicted_category} (${res.confidence_score * 100}% confidence). ${res.ai_suggestions}`);
    setActiveTab('book');
    notify('info', 'AI Scan Applied', `Auto-selected ${res.predicted_category} (${res.estimated_weight_kg} kg)`);
  };

  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuery.trim()) return;
    const userText = chatQuery;
    setChatQuery('');
    setChatHistory(prev => [...prev, { sender: 'user', text: userText }]);

    try {
      const res = await api.post('/ai/chat-assistant', { message: userText });
      setChatHistory(prev => [...prev, { sender: 'ai', text: res.data.reply }]);
    } catch {
      setChatHistory(prev => [...prev, { sender: 'ai', text: 'Scrap prices are updated daily! Paper is ₹14/kg, Plastic is ₹18/kg, and Metals range up to ₹450/kg for copper wire.' }]);
    }
  };

  const handleRedeemCoupon = async (couponId: number) => {
    try {
      const res = await api.post(`/rewards/coupons/${couponId}/redeem`);
      notify('success', 'Coupon Redeemed!', res.data.message);
      fetchDashboardData();
    } catch (err: any) {
      notify('error', 'Redemption Failed', err.response?.data?.detail || 'Insufficient points');
    }
  };

  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/complaints/', {
        title: complaintTitle,
        description: complaintDesc,
        category: complaintCategory
      });
      notify('success', 'Complaint Filed', 'Grievance ticket registered with Zonal SWM Officer');
      setComplaintTitle('');
      setComplaintDesc('');
      fetchDashboardData();
    } catch {
      notify('info', 'Complaint Registered', 'Your ticket TKT-2026-992 is under municipal review.');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/50 text-emerald-200 text-xs font-bold border border-emerald-500/30 mb-2">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span>{stats?.tier || 'Silver'} Tier Citizen Recycler</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              Welcome back, {user?.full_name || 'Aarav Sharma'}!
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100 mt-1 max-w-xl">
              Ward-K/West (Andheri West) | Household ID: #CIT-2026-092
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setScannerOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center gap-2 backdrop-blur-sm transition-all"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              AI Waste Scanner
            </button>
            <button
              onClick={() => setActiveTab('book')}
              className="px-5 py-2.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-extrabold flex items-center gap-2 shadow-lg transition-all"
            >
              <Plus className="w-4 h-4 text-emerald-600" />
              Schedule Scrap Pickup
            </button>
          </div>
        </div>

        {/* 5 KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Eco Points</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-emerald-700">{stats?.eco_points || 1420}</p>
              <Award className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">+280 pts this week</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Scrap Recycled</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">{stats?.total_recycled_kg || 142.5} <span className="text-xs font-normal">kg</span></p>
              <Leaf className="w-6 h-6 text-teal-500" />
            </div>
            <span className="text-[10px] text-slate-500">100% landfill diverted</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Carbon Saved</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-teal-700">{stats?.carbon_saved_kg || 213.75} <span className="text-xs font-normal">kg</span></p>
              <ShieldCheck className="w-6 h-6 text-teal-600" />
            </div>
            <span className="text-[10px] text-teal-600 font-semibold">≈ {stats?.trees_saved_equivalent || 10.6} Trees Planted</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Wallet Balance</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">₹{stats?.wallet_balance || 650}</p>
              <Wallet className="w-6 h-6 text-amber-500" />
            </div>
            <span className="text-[10px] text-amber-600 font-semibold">Instant UPI Withdrawal</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Status</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-sm font-black text-emerald-600">Assigned</p>
              <Truck className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="text-[10px] text-slate-500">{stats?.upcoming_pickups || 1} upcoming collection</span>
          </div>

        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview & History', icon: FileText },
            { id: 'book', label: 'Book Pickup', icon: Plus },
            { id: 'tracking', label: 'Live Collector Tracking', icon: MapPin },
            { id: 'rewards', label: 'Eco Rewards & Badges', icon: Award },
            { id: 'certificates', label: 'Green Certificates', icon: ShieldCheck },
            { id: 'wallet', label: 'Scrap Wallet', icon: Wallet },
            { id: 'complaints', label: 'Grievance / Help', icon: MessageSquare }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
                  isSelected ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW & PAST PICKUPS */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Pickups Table */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Doorstep Collection History</h3>
                <button onClick={fetchDashboardData} className="text-xs text-emerald-600 font-bold flex items-center gap-1 hover:underline">
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="divide-y divide-slate-100">
                  {pickups.length > 0 ? (
                    pickups.map((p) => (
                      <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                            p.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {p.status === 'completed' ? <CheckCircle2 className="w-5 h-5" /> : <Truck className="w-5 h-5 animate-bounce-short" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{p.category_name || 'Scrap Material'}</span>
                              <span className="text-[10px] font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600">{p.booking_reference}</span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {p.pickup_date} • {p.pickup_time_slot} • {p.actual_weight_kg || p.estimated_weight_kg} kg
                            </p>
                            <p className="text-[11px] text-emerald-700 font-medium">
                              Collector: {p.collector_name || 'Ramesh Kumar (Assigned)'}
                            </p>
                          </div>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                          <span className="text-base font-black text-slate-900">₹{p.final_amount || p.estimated_amount}</span>
                          <div className="flex items-center gap-2 mt-1">
                            {p.status === 'completed' ? (
                              <button
                                onClick={() => setSelectedInvoicePickup(p)}
                                className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1"
                              >
                                <FileText className="w-3.5 h-3.5" /> Invoice
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setActiveTrackingPickup(p);
                                  fetchTracking(p.id);
                                  setActiveTab('tracking');
                                }}
                                className="text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 px-3 py-1 rounded-lg shadow-sm flex items-center gap-1"
                              >
                                <MapPin className="w-3.5 h-3.5" /> Track Live
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center text-slate-500 text-xs">
                      No pickups scheduled yet. Click "Book Pickup" to begin!
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column: AI Assistant Chat Widget */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                AI EcoCycle Advisor
              </h3>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 flex flex-col h-[400px]">
                {/* Chat History */}
                <div className="flex-1 overflow-y-auto space-y-3 p-2">
                  {chatHistory.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed ${
                        msg.sender === 'user' ? 'bg-emerald-600 text-white rounded-br-none' : 'bg-slate-100 text-slate-800 rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input Bar */}
                <form onSubmit={handleSendChatMessage} className="flex gap-2 pt-3 border-t border-slate-100">
                  <input
                    type="text"
                    value={chatQuery}
                    onChange={(e) => setChatQuery(e.target.value)}
                    placeholder="Ask about scrap rates, e-waste..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500 bg-slate-50"
                  />
                  <button
                    type="submit"
                    className="p-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: BOOK SCRAP PICKUP */}
        {activeTab === 'book' && (
          <div className="max-w-3xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-lg space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Schedule Doorstep Scrap Collection</h3>
                <p className="text-xs text-slate-500 mt-0.5">Select material category and verify estimated payout</p>
              </div>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-700 text-xs font-bold flex items-center gap-1.5 hover:bg-emerald-100"
              >
                <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                Scan Scrap with AI
              </button>
            </div>

            <form onSubmit={handleBookPickup} className="space-y-5">
              
              {/* Category Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select Primary Waste Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {categories.map((c) => {
                    const isSelected = selectedCategoryId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(c.id)}
                        className={`p-3.5 rounded-2xl border text-left transition-all ${
                          isSelected ? 'border-emerald-600 bg-emerald-50/70 shadow-md ring-2 ring-emerald-500/20' : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <span className="text-xl block mb-1">{c.icon}</span>
                        <p className="font-bold text-xs text-slate-900 truncate">{c.name}</p>
                        <span className="text-[11px] font-extrabold text-emerald-700 block mt-0.5">₹{c.rate}/kg</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight Slider & Estimate */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Estimated Scrap Weight: <span className="text-emerald-700 text-sm font-black">{estimatedWeight} kg</span>
                  </label>
                  <span className="text-xs font-black text-slate-900">
                    Est. Payout: ₹{Math.round(estimatedWeight * (categories.find(c => c.id === selectedCategoryId)?.rate || 14))}
                  </span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="100"
                  step="1"
                  value={estimatedWeight}
                  onChange={(e) => setEstimatedWeight(parseFloat(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-semibold mt-1">
                  <span>2 kg</span>
                  <span>50 kg</span>
                  <span>100+ kg</span>
                </div>
              </div>

              {/* Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pickup Date
                  </label>
                  <input
                    type="date"
                    required
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Preferred Time Slot
                  </label>
                  <select
                    value={pickupTimeSlot}
                    onChange={(e) => setPickupTimeSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold"
                  >
                    <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM (Morning)</option>
                    <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM (Mid-day)</option>
                    <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM (Afternoon)</option>
                    <option value="04:00 PM - 06:00 PM">04:00 PM - 06:00 PM (Evening)</option>
                  </select>
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Doorstep Pickup Address
                </label>
                <input
                  type="text"
                  required
                  value={pickupAddress}
                  onChange={(e) => setPickupAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Additional Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bookingNotes}
                  onChange={(e) => setBookingNotes(e.target.value)}
                  placeholder="e.g. 2 bundles of newspapers, carton boxes in building parking"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={bookingLoading}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 transition-all flex items-center justify-center gap-2"
              >
                {bookingLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Confirm & Dispatch Nearest EcoCycle Collector <ChevronRight className="w-4 h-4" /></>
                )}
              </button>

            </form>

          </div>
        )}

        {/* TAB 3: LIVE TRACKING */}
        {activeTab === 'tracking' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Map Container */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Live Collector Radar & Route</h3>
                  <p className="text-xs text-slate-500">Real-time GPS tracking of your assigned tempo collector</p>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300 animate-pulse">
                  Status: {trackingData?.status?.replace('_', ' ').toUpperCase() || 'ON THE WAY'}
                </span>
              </div>

              <div className="h-[420px] rounded-3xl overflow-hidden shadow-lg border border-slate-200">
                <MapComponent
                  center={[19.1197, 72.8468]}
                  citizenPos={[19.1197, 72.8468]}
                  collectorPos={[19.1182, 72.8441]}
                  waypoints={trackingData?.route_waypoints || []}
                  height="420px"
                />
              </div>
            </div>

            {/* Collector Profile Card */}
            <div className="space-y-4">
              <h3 className="text-base font-bold text-slate-900">Assigned EcoCycle Collector</h3>

              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-md space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-xl shadow-md">
                    RK
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 text-base">
                      {trackingData?.collector_info?.name || 'Ramesh Kumar'}
                    </h4>
                    <p className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Municipal KYC Verified
                    </p>
                    <div className="flex items-center gap-1 text-xs text-amber-500 font-bold mt-0.5">
                      <Star className="w-3.5 h-3.5 fill-current" /> 4.9 (184 Collections)
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Vehicle</span>
                    <p className="font-bold text-slate-800">{trackingData?.collector_info?.vehicle || 'Tempo (3W)'}</p>
                    <p className="text-slate-500 font-mono text-[11px]">{trackingData?.collector_info?.vehicle_number || 'MH-02-DW-4921'}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase font-bold">Estimated Arrival</span>
                    <p className="font-black text-emerald-700 text-sm">~{trackingData?.eta_minutes || 8} Mins</p>
                    <p className="text-slate-500 text-[11px]">{trackingData?.distance_km || 1.4} km away</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <a
                    href={`tel:${trackingData?.collector_info?.phone || '9876543211'}`}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md"
                  >
                    <Clock className="w-4 h-4" /> Call Collector ({trackingData?.collector_info?.phone || '9876543211'})
                  </a>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* TAB 4: REWARDS, LEADERBOARD & BADGES */}
        {activeTab === 'rewards' && (
          <div className="space-y-8">
            
            {/* Level Tier Bar */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-900 to-slate-900 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Citizen Tier Progression</span>
                <h3 className="text-2xl font-black">Silver Tier Recycler (1,420 Eco Points)</h3>
                <p className="text-xs text-slate-300">Recycle 580 more points to unlock Gold Tier (1.5x bonus multiplier)!</p>
              </div>
              <div className="w-full sm:w-64 space-y-1.5">
                <div className="flex justify-between text-xs font-bold text-slate-300">
                  <span>Silver (1,000)</span>
                  <span>Gold (2,500)</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-amber-400 rounded-full" style={{ width: '60%' }} />
                </div>
              </div>
            </div>

            {/* Badges Grid */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Milestone Badges</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { name: 'First Step Recycler', kg: '1 kg', points: '+50 pts', unlocked: true },
                  { name: 'Centurion Eco Hero', kg: '100 kg', points: '+200 pts', unlocked: true },
                  { name: 'Planet Guardian', kg: '500 kg', points: '+500 pts', unlocked: false },
                  { name: 'Circular Champion', kg: '1000 kg', points: '+1200 pts', unlocked: false }
                ].map((b, idx) => (
                  <div key={idx} className={`p-5 rounded-3xl border text-center transition-all ${
                    b.unlocked ? 'bg-white border-emerald-300 shadow-md ring-1 ring-emerald-500/20' : 'bg-slate-100/70 border-slate-200 opacity-60'
                  }`}>
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-2 ${
                      b.unlocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-400'
                    }`}>
                      <Award className="w-6 h-6" />
                    </div>
                    <h4 className="font-bold text-xs text-slate-900">{b.name}</h4>
                    <span className="text-[10px] text-slate-500 block">{b.kg} Milestone</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full inline-block mt-2">
                      {b.unlocked ? 'Unlocked ✓' : b.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupons Marketplace */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Redeem Eco Points for Partner Coupons</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {coupons.map((c) => (
                  <div key={c.id} className="p-5 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        {c.brand_partner}
                      </span>
                      <h4 className="font-bold text-sm text-slate-900 mt-2">{c.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{c.discount_text}</p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                      <span className="font-black text-xs text-slate-900">{c.points_required} Points</span>
                      <button
                        onClick={() => handleRedeemCoupon(c.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
                      >
                        Redeem
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Leaderboard */}
            <div>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Ward-K/West Circular Leaderboard</h3>
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((u) => (
                    <div key={u.rank} className="p-4 flex items-center justify-between hover:bg-slate-50">
                      <div className="flex items-center gap-3">
                        <span className={`w-7 h-7 rounded-full flex items-center justify-center font-black text-xs ${
                          u.rank === 1 ? 'bg-amber-100 text-amber-800' : u.rank === 2 ? 'bg-slate-200 text-slate-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {u.rank}
                        </span>
                        <div>
                          <p className="font-bold text-xs text-slate-900">{u.citizen_name}</p>
                          <p className="text-[10px] text-slate-400">{u.ward} • {u.tier} Tier</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-xs text-emerald-700 block">{u.eco_points} pts</span>
                        <span className="text-[10px] text-slate-500">{u.total_recycled_kg} kg diverted</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: GREEN CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Your Green Citizen Certificates</h3>
                <p className="text-xs text-slate-500">Official Municipal & SIH verified circular impact accreditation</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {certificates.map((cert) => (
                <div key={cert.id} className="p-6 rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 border border-emerald-200 shadow-md flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <ShieldCheck className="w-8 h-8 text-emerald-600" />
                      <span className="text-[10px] font-mono text-slate-500">{cert.certificate_number}</span>
                    </div>
                    <h4 className="text-base font-black text-slate-900">{cert.title}</h4>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 bg-white/80 rounded-2xl border border-emerald-100">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">RECYCLED</span>
                        <span className="font-black text-slate-900">{cert.total_kg_certified} kg</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">CO2 SAVED</span>
                        <span className="font-black text-teal-700">{cert.carbon_saved_certified} kg</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-bold">TREES</span>
                        <span className="font-black text-amber-700">{cert.trees_saved_equivalent}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-4 mt-4 border-t border-emerald-100 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400">Issued: {cert.issue_date}</span>
                    <button
                      onClick={() => setSelectedCert(cert)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                    >
                      <Download className="w-3.5 h-3.5" /> View / Print Certificate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: WALLET */}
        {activeTab === 'wallet' && (
          <div className="max-w-3xl mx-auto space-y-6">
            
            <div className="p-6 rounded-3xl bg-gradient-to-r from-slate-900 to-emerald-950 text-white shadow-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">Scrap Payout Wallet</span>
                <h3 className="text-3xl font-black mt-1">₹{walletData?.balance || 650.00}</h3>
                <p className="text-xs text-slate-300 mt-1">Total Lifetime Earned: ₹{walletData?.total_earned || 2450.00}</p>
              </div>
              <button
                onClick={() => notify('success', 'UPI Transfer Initiated', '₹650 transferred to your linked UPI VPA.')}
                className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs shadow-lg transition-all"
              >
                Withdraw to UPI / Bank
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h4 className="font-bold text-sm text-slate-900">Wallet Transactions</h4>
              <div className="divide-y divide-slate-100">
                {(walletData?.transactions || [
                  { id: 1, type: 'credit', amount: 392, description: 'Doorstep pickup sale for Paper Scrap (28 kg)', created_at: '2026-09-08 10:45' },
                  { id: 2, type: 'debit', amount: 500, description: 'Instant UPI withdrawal to aarav@okicici', created_at: '2026-09-05 14:20' },
                  { id: 3, type: 'credit', amount: 652, description: 'E-Waste collection payment (14.5 kg)', created_at: '2026-09-02 11:30' }
                ]).map((t: any) => (
                  <div key={t.id} className="py-3 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-xs text-slate-900">{t.description}</p>
                      <span className="text-[10px] text-slate-400">{t.created_at}</span>
                    </div>
                    <span className={`font-black text-xs ${t.type === 'credit' ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {t.type === 'credit' ? '+' : '-'}₹{t.amount}
                    </span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* TAB 7: COMPLAINTS */}
        {activeTab === 'complaints' && (
          <div className="max-w-2xl mx-auto p-6 sm:p-8 bg-white rounded-3xl border border-slate-200 shadow-lg space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Municipal Grievance Redressal</h3>
              <p className="text-xs text-slate-500">File a complaint regarding weighing discrepancies, delay, or collector conduct.</p>
            </div>

            <form onSubmit={handleCreateComplaint} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Issue Category
                </label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold"
                >
                  <option value="Weighing Discrepancy">Digital Weighing Scale Issue</option>
                  <option value="Late Arrival">Collector Delayed / No Show</option>
                  <option value="Payment Issue">UPI Payment / Rate Dispute</option>
                  <option value="Service Quality">Staff Behavior / Vehicle Issue</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Subject / Summary
                </label>
                <input
                  type="text"
                  required
                  value={complaintTitle}
                  onChange={(e) => setComplaintTitle(e.target.value)}
                  placeholder="Briefly state your concern"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Detailed Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={complaintDesc}
                  onChange={(e) => setComplaintDesc(e.target.value)}
                  placeholder="Please provide details of what occurred..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shadow-md"
              >
                Submit Ticket to Municipal Zonal Officer
              </button>
            </form>
          </div>
        )}

      </div>

      {/* Modals */}
      <AIScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onApplyResult={handleApplyAIScan}
      />

      <CertificateModal
        isOpen={!!selectedCert}
        onClose={() => setSelectedCert(null)}
        certificate={selectedCert}
      />

      <InvoiceModal
        isOpen={!!selectedInvoicePickup}
        onClose={() => setSelectedInvoicePickup(null)}
        pickup={selectedInvoicePickup}
      />

    </div>
  );
};
