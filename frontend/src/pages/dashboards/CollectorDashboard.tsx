import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { MapComponent } from '../../components/common/MapComponent';
import { InvoiceModal } from '../../components/common/InvoiceModal';
import { PickupRequest } from '../../types';
import { 
  Truck, Power, MapPin, CheckCircle2, DollarSign, 
  Clock, ShieldCheck, Scale, Camera, ArrowRight, 
  Wallet, Star, RefreshCw, X, ChevronRight, PhoneCall, AlertCircle 
} from 'lucide-react';

export const CollectorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [stats, setStats] = useState<any>(null);
  const [availableJobs, setAvailableJobs] = useState<PickupRequest[]>([]);
  const [activeJobs, setActiveJobs] = useState<PickupRequest[]>([]);
  const [selectedJob, setSelectedJob] = useState<PickupRequest | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);

  // Weigh-in & Complete Modal
  const [completeModalOpen, setCompleteModalOpen] = useState(false);
  const [actualWeight, setActualWeight] = useState<number>(20.0);
  const [ratePerKg, setRatePerKg] = useState<number>(14.0);
  const [collectedPaymentMode, setCollectedPaymentMode] = useState<string>('upi');
  const [completedInvoice, setCompletedInvoice] = useState<PickupRequest | null>(null);

  // Payout Modal
  const [payoutModalOpen, setPayoutModalOpen] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState<number>(2000);
  const [payoutUpi, setPayoutUpi] = useState<string>('ramesh.ecocycle@okaxis');

  const fetchCollectorData = async () => {
    try {
      const [statsRes, availableRes] = await Promise.all([
        api.get('/collectors/dashboard-stats'),
        api.get('/collectors/available-jobs')
      ]);
      setStats(statsRes.data);
      setIsOnline(statsRes.data.is_online);
      setActiveJobs(statsRes.data.active_jobs || []);
      setAvailableJobs(availableRes.data || []);
      
      if (statsRes.data.active_jobs?.length > 0 && !selectedJob) {
        setSelectedJob(statsRes.data.active_jobs[0]);
      }
    } catch {
      // Mock fallback
      setStats({
        collector_name: user?.full_name || 'Ramesh Kumar',
        operating_ward: 'Ward-K/West',
        vehicle_type: 'Three Wheeler (Tempo)',
        vehicle_number: 'MH-02-DW-4921',
        rating: 4.9,
        is_online: true,
        today_jobs: 4,
        pending_jobs: 1,
        completed_jobs: 3,
        total_weight_collected_kg: 3420.5,
        wallet_balance: 4820.0,
        today_earnings: 1480.0
      });
      setIsOnline(true);
    }
  };

  useEffect(() => {
    fetchCollectorData();
  }, []);

  const handleToggleOnline = async () => {
    try {
      const res = await api.post('/collectors/toggle-online');
      setIsOnline(res.data.is_online);
      notify('info', 'Status Updated', `You are now ${res.data.is_online ? 'ONLINE' : 'OFFLINE'}`);
    } catch {
      setIsOnline(!isOnline);
    }
  };

  const handleAcceptJob = async (pickupId: number) => {
    try {
      const res = await api.post(`/collectors/jobs/${pickupId}/accept`);
      notify('success', 'Job Accepted!', 'Pickup added to your active schedule.');
      fetchCollectorData();
    } catch (err: any) {
      notify('error', 'Accept Error', err.response?.data?.detail || 'Job no longer available');
    }
  };

  const handleUpdateStatus = async (pickupId: number, nextStatus: string) => {
    try {
      await api.put(`/pickups/${pickupId}/status`, {
        status: nextStatus,
        collector_latitude: 19.1182,
        collector_longitude: 72.8441,
        note: `Collector updated status to ${nextStatus}`
      });
      notify('success', 'Status Updated', `Trip status marked as ${nextStatus.replace('_', ' ').toUpperCase()}`);
      fetchCollectorData();
    } catch {
      notify('info', 'Status Updated', `Status changed to ${nextStatus}`);
    }
  };

  const handleCompletePickup = async () => {
    if (!selectedJob) return;
    setLoading(true);
    const finalAmt = Math.round(actualWeight * ratePerKg);
    try {
      const res = await api.post(`/pickups/${selectedJob.id}/complete`, {
        actual_weight_kg: actualWeight,
        final_amount: finalAmt,
        payment_mode: collectedPaymentMode,
        digital_receipt_number: `REC-${selectedJob.booking_reference}`
      });
      notify('success', 'Pickup Completed!', `Digital invoice REC-${selectedJob.booking_reference} generated.`);
      setCompleteModalOpen(false);
      
      const updatedPickup: PickupRequest = {
        ...selectedJob,
        status: 'completed',
        actual_weight_kg: actualWeight,
        final_amount: finalAmt,
        digital_receipt_number: `REC-${selectedJob.booking_reference}`
      };
      setCompletedInvoice(updatedPickup);
      fetchCollectorData();
    } catch (err: any) {
      notify('error', 'Completion Failed', err.response?.data?.detail || 'Error completing job');
    } finally {
      setLoading(false);
    }
  };

  const handlePayoutRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/collectors/wallet/payout', {
        amount: payoutAmount,
        payout_mode: 'upi',
        upi_id_or_bank: payoutUpi
      });
      notify('success', 'Payout Processed', `₹${payoutAmount} sent to ${payoutUpi}`);
      setPayoutModalOpen(false);
      fetchCollectorData();
    } catch (err: any) {
      notify('error', 'Payout Failed', err.response?.data?.detail || 'Error requesting payout');
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Top Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-900 via-amber-800 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-950/60 text-amber-200 text-xs font-bold border border-amber-500/30 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Government Verified Collector #COL-2026-081</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {user?.full_name || 'Ramesh Kumar (EcoCycle Collector)'}
            </h1>
            <p className="text-xs sm:text-sm text-amber-200 mt-1">
              Vehicle: Tempo (MH-02-DW-4921) | Operating Hub: Ward-K/West (Andheri)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleOnline}
              className={`px-5 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 shadow-lg transition-all ${
                isOnline ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-rose-600 text-white hover:bg-rose-700'
              }`}
            >
              <Power className="w-4 h-4" />
              {isOnline ? 'ONLINE (Accepting Pickups)' : 'OFFLINE (Paused)'}
            </button>
            <button
              onClick={() => setPayoutModalOpen(true)}
              className="px-5 py-2.5 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-2 shadow-lg"
            >
              <Wallet className="w-4 h-4 text-amber-600" />
              Withdraw ₹{stats?.wallet_balance || 4820}
            </button>
          </div>
        </div>

        {/* 4 KPI Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Today's Earnings</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-amber-700">₹{stats?.today_earnings || 1480}</p>
              <DollarSign className="w-6 h-6 text-amber-500" />
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">{stats?.today_jobs || 4} pickups completed</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Collector Rating</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">{stats?.rating || 4.9} <span className="text-xs font-normal text-slate-400">/ 5.0</span></p>
              <Star className="w-6 h-6 text-amber-400 fill-amber-400" />
            </div>
            <span className="text-[10px] text-slate-500">184 citizen ratings</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Scrap Handled</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">{stats?.total_weight_collected_kg || 3420} <span className="text-xs font-normal">kg</span></p>
              <Scale className="w-6 h-6 text-teal-600" />
            </div>
            <span className="text-[10px] text-teal-600 font-semibold">Ready for Recycler bulk sale</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Wallet Available</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-emerald-700">₹{stats?.wallet_balance || 4820}</p>
              <Wallet className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">Zero transaction fee</span>
          </div>
        </div>

        {/* Main Work Area: Active Trip Execution + Nearby Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Active Job Execution Console */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Active Collection Job</h3>
                <p className="text-xs text-slate-500">Navigate to citizen doorstep, verify weight with scale & issue receipt</p>
              </div>
              <button onClick={fetchCollectorData} className="text-xs text-emerald-600 font-bold flex items-center gap-1 hover:underline">
                <RefreshCw className="w-3.5 h-3.5" /> Refresh Radar
              </button>
            </div>

            {selectedJob || activeJobs.length > 0 ? (
              <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-lg space-y-6">
                
                {/* Job Meta */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-mono font-bold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                      {(selectedJob || activeJobs[0])?.booking_reference}
                    </span>
                    <h4 className="text-xl font-black text-slate-900 mt-1">
                      {(selectedJob || activeJobs[0])?.category_name || 'Plastics (PET & HDPE)'}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {(selectedJob || activeJobs[0])?.pickup_address}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Est. Weight</span>
                    <span className="text-lg font-black text-slate-900">{(selectedJob || activeJobs[0])?.estimated_weight_kg} kg</span>
                  </div>
                </div>

                {/* Map View */}
                <div className="h-64 rounded-2xl overflow-hidden border border-slate-200 shadow-inner">
                  <MapComponent
                    center={[19.1197, 72.8468]}
                    citizenPos={[19.1197, 72.8468]}
                    collectorPos={[19.1182, 72.8441]}
                    height="100%"
                  />
                </div>

                {/* Step Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => handleUpdateStatus((selectedJob || activeJobs[0]).id, 'on_the_way')}
                    className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Truck className="w-4 h-4 text-amber-600" /> On The Way
                  </button>

                  <button
                    onClick={() => handleUpdateStatus((selectedJob || activeJobs[0]).id, 'arrived')}
                    className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <MapPin className="w-4 h-4 text-blue-600" /> Arrived at House
                  </button>

                  <button
                    onClick={() => {
                      setActualWeight((selectedJob || activeJobs[0]).estimated_weight_kg);
                      setCompleteModalOpen(true);
                    }}
                    className="py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
                  >
                    <Scale className="w-4 h-4" /> Weigh & Generate Receipt
                  </button>
                </div>

              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <Truck className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-700 text-sm">No Active Pickup in Progress</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Accept a pickup from the nearby job radar on the right to start your route navigation.
                </p>
              </div>
            )}
          </div>

          {/* Right Column: Nearby Available Job Radar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Nearby Pickup Radar</h3>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {availableJobs.length} Available
              </span>
            </div>

            <div className="space-y-3">
              {availableJobs.length > 0 ? (
                availableJobs.map((job) => (
                  <div key={job.id} className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-amber-400 transition-all">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900 block">{job.category_name || 'Paper Scrap'}</span>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[180px]">{job.pickup_address}</p>
                      </div>
                      <span className="text-xs font-black text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                        {job.estimated_weight_kg} kg
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
                      <span>Slot: {job.pickup_time_slot}</span>
                      <button
                        onClick={() => handleAcceptJob(job.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs shadow-sm flex items-center gap-1"
                      >
                        Accept Job <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-xs text-slate-500">
                  Radar is scanning for new household pickup requests in Ward-K/West...
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* WEIGH-IN & COMPLETE COLLECTION MODAL */}
      {completeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-600" />
                <h3 className="font-bold text-base text-slate-900">Digital Scale Weigh-in & Receipt</h3>
              </div>
              <button onClick={() => setCompleteModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Actual Scale Reading (kg)
                </label>
                <div className="relative">
                  <Scale className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={actualWeight}
                    onChange={(e) => setActualWeight(parseFloat(e.target.value))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm font-black text-slate-900 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Approved Municipal Rate (₹/kg)
                </label>
                <input
                  type="number"
                  value={ratePerKg}
                  onChange={(e) => setRatePerKg(parseFloat(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold bg-slate-50"
                />
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-emerald-800 block">Total Payout Calculated</span>
                  <span className="text-xs text-emerald-700">{actualWeight} kg × ₹{ratePerKg}/kg</span>
                </div>
                <span className="text-2xl font-black text-emerald-900">₹{Math.round(actualWeight * ratePerKg)}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Payment Mode
                </label>
                <select
                  value={collectedPaymentMode}
                  onChange={(e) => setCollectedPaymentMode(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold"
                >
                  <option value="upi">Instant UPI Transfer</option>
                  <option value="cash">Direct Cash Handover</option>
                  <option value="wallet">Credited to Citizen Eco Wallet</option>
                </select>
              </div>

              <button
                onClick={handleCompletePickup}
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/30 transition-all"
              >
                {loading ? 'Generating Receipt...' : 'Confirm Weighing & Issue Receipt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WITHDRAWAL PAYOUT MODAL */}
      {payoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Instant Wallet Payout</h3>
              <button onClick={() => setPayoutModalOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handlePayoutRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Withdrawal Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={payoutAmount}
                  onChange={(e) => setPayoutAmount(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-black bg-slate-50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">UPI ID or Bank Account</label>
                <input
                  type="text"
                  required
                  value={payoutUpi}
                  onChange={(e) => setPayoutUpi(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-mono"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md">
                Transfer to Bank / UPI
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Completed Invoice Modal */}
      <InvoiceModal
        isOpen={!!completedInvoice}
        onClose={() => setCompletedInvoice(null)}
        pickup={completedInvoice}
      />

    </div>
  );
};
