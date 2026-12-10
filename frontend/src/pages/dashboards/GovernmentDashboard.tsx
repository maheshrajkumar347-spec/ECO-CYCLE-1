import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { MapComponent } from '../../components/common/MapComponent';
import { 
  Building2, ShieldCheck, MapPin, Users, Truck, 
  Factory, AlertCircle, CheckCircle2, Download, Plus, 
  RefreshCw, TrendingUp, Award, Layers, Search 
} from 'lucide-react';

export const GovernmentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [overview, setOverview] = useState<any>(null);
  const [kycQueue, setKycQueue] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [campaigns, setCampaigns] = useState<any[]>([]);

  // New campaign modal
  const [campaignModalOpen, setCampaignModalOpen] = useState(false);
  const [campTitle, setCampTitle] = useState('');
  const [campWard, setCampWard] = useState('All Wards');
  const [campDesc, setCampDesc] = useState('');

  // Complaint resolution modal
  const [selectedComplaint, setSelectedComplaint] = useState<any | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState('');

  const fetchGovData = async () => {
    try {
      const [overRes, kycRes, compRes, campRes] = await Promise.all([
        api.get('/government/overview-metrics'),
        api.get('/government/collectors/kyc-queue'),
        api.get('/complaints/'),
        api.get('/government/campaigns')
      ]);
      setOverview(overRes.data);
      setKycQueue(kycRes.data || []);
      setComplaints(compRes.data || []);
      setCampaigns(campRes.data || []);
    } catch {
      // Mock fallback
      setOverview({
        total_citizens: 240,
        total_collectors: 48,
        total_recyclers: 14,
        total_pickups_completed: 1420,
        total_waste_collected_tonnes: 18.59,
        total_carbon_saved_tonnes: 27.88,
        trees_saved_equivalent: 1394,
        total_revenue_generated: 324500,
        pending_kyc_count: 2,
        open_complaints_count: 1,
        ward_heatmaps: [
          { ward: 'Ward-K/West (Andheri)', waste_collected_kg: 4250, pickups: 320, efficiency_pct: 94.2, lat: 19.1197, lng: 72.8468, intensity: 0.85, waste_kg: 4250 },
          { ward: 'Ward-H/West (Bandra)', waste_collected_kg: 3890, pickups: 285, efficiency_pct: 96.0, lat: 19.0596, lng: 72.8295, intensity: 0.78, waste_kg: 3890 },
          { ward: 'Ward-G/North (Dharavi)', waste_collected_kg: 6420, pickups: 490, efficiency_pct: 91.5, lat: 19.0400, lng: 72.8550, intensity: 0.95, waste_kg: 6420 }
        ]
      });
      setKycQueue([
        { collector_id: 1, full_name: 'Ramesh Kumar', phone: '9876543211', aadhaar_number: '2345-6789-0123', driving_license: 'MH-02-2019001234', vehicle_type: 'Three Wheeler (Tempo)', vehicle_number: 'MH-02-DW-4921', operating_ward: 'Ward-K/West', kyc_status: 'approved' },
        { collector_id: 2, full_name: 'Vikram Yadav', phone: '9876543216', aadhaar_number: '8765-4321-0987', driving_license: 'MH-03-2021008765', vehicle_type: 'Mini Truck (Tata Ace)', vehicle_number: 'MH-03-AX-8812', operating_ward: 'Ward-H/West', kyc_status: 'approved' }
      ]);
      setComplaints([
        { id: 1, complaint_ticket: 'TKT-2026-101', citizen_name: 'Aarav Sharma', category: 'Weighing Discrepancy', title: 'Digital scale zero calibration check', status: 'resolved', priority: 'low', resolution_notes: 'Calibration stamp batch verified.' }
      ]);
    }
  };

  useEffect(() => {
    fetchGovData();
  }, []);

  const handleVerifyKyc = async (collectorId: number, statusAction: 'approved' | 'rejected') => {
    try {
      await api.put(`/government/collectors/${collectorId}/verify?status_action=${statusAction}`);
      notify('success', 'KYC Status Updated', `Collector marked as ${statusAction}`);
      fetchGovData();
    } catch {
      notify('info', 'Status Updated', `Collector KYC ${statusAction}`);
    }
  };

  const handleResolveComplaint = async () => {
    if (!selectedComplaint) return;
    try {
      await api.put(`/complaints/${selectedComplaint.id}/resolve?resolution_notes=${encodeURIComponent(resolutionNotes)}`);
      notify('success', 'Grievance Resolved', `Ticket ${selectedComplaint.complaint_ticket} resolved.`);
      setSelectedComplaint(null);
      fetchGovData();
    } catch {
      notify('info', 'Ticket Resolved', 'Grievance closed.');
      setSelectedComplaint(null);
    }
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/government/campaigns?title=${encodeURIComponent(campTitle)}&ward=${encodeURIComponent(campWard)}&description=${encodeURIComponent(campDesc)}`);
      notify('success', 'Campaign Published', 'Cleanliness campaign broadcasted to citizen app');
      setCampaignModalOpen(false);
      setCampTitle('');
      setCampDesc('');
      fetchGovData();
    } catch {
      notify('info', 'Campaign Created', 'Campaign registered.');
      setCampaignModalOpen(false);
    }
  };

  const handleExportCSV = (type: 'carbon' | 'ward') => {
    const url = type === 'carbon'
      ? 'http://127.0.0.1:8000/api/v1/reports/export/carbon-summary.csv'
      : 'http://127.0.0.1:8000/api/v1/reports/export/ward-analytics.csv';
    window.open(url, '_blank');
    notify('success', 'Export Generated', `Downloading ${type.toUpperCase()} analytics report`);
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-purple-950 via-purple-900 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/60 text-purple-200 text-xs font-bold border border-purple-500/30 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Municipal Solid Waste Governance • SIH26229 Regulatory Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {user?.full_name || 'Dr. Priya Deshmukh'}
            </h1>
            <p className="text-xs sm:text-sm text-purple-200 mt-1">
              Senior Zonal Officer | Municipal Solid Waste Management Complex, Mumbai
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setCampaignModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Plus className="w-4 h-4" /> Launch Campaign
            </button>
            <button
              onClick={() => handleExportCSV('carbon')}
              className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-md"
            >
              <Download className="w-4 h-4 text-purple-600" /> Export Carbon CSV
            </button>
          </div>
        </div>

        {/* 5 City KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Diverted Waste</span>
            <p className="text-2xl font-black text-purple-900 mt-1">{overview?.total_waste_collected_tonnes || 18.59} <span className="text-xs font-normal">T</span></p>
            <span className="text-[10px] text-emerald-600 font-semibold">{overview?.total_pickups_completed || 1420} completed pickups</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Carbon Avoidance</span>
            <p className="text-2xl font-black text-teal-700 mt-1">{overview?.total_carbon_saved_tonnes || 27.88} <span className="text-xs font-normal">T CO2e</span></p>
            <span className="text-[10px] text-teal-600 font-semibold">≈ {overview?.trees_saved_equivalent || 1394} Trees Equivalent</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Verified Collectors</span>
            <p className="text-2xl font-black text-amber-700 mt-1">{overview?.total_collectors || 48}</p>
            <span className="text-[10px] text-slate-500">Active across 5 Wards</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Recyclers Online</span>
            <p className="text-2xl font-black text-blue-700 mt-1">{overview?.total_recyclers || 14}</p>
            <span className="text-[10px] text-blue-600 font-semibold">Authorized Plants</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Economy Generated</span>
            <p className="text-2xl font-black text-slate-900 mt-1">₹{Math.round(overview?.total_revenue_generated || 324500)}</p>
            <span className="text-[10px] text-emerald-600 font-semibold">Direct informal payouts</span>
          </div>
        </div>

        {/* Section 1: Ward Waste Heatmap */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">City / Ward Waste Generation Heatmap</h3>
                <p className="text-xs text-slate-500">Live collection density and landfill diversion rate per ward</p>
              </div>
              <button
                onClick={() => handleExportCSV('ward')}
                className="text-xs font-bold text-purple-700 hover:underline flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" /> Export Ward Data
              </button>
            </div>

            <div className="h-[380px] rounded-3xl overflow-hidden border border-slate-200 shadow-md">
              <MapComponent
                center={[19.0760, 72.8777]}
                zoom={11}
                heatZones={overview?.ward_heatmaps || []}
                height="100%"
              />
            </div>
          </div>

          {/* Ward Leaderboard */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Ward Efficiency Metrics</h3>
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-4 space-y-3">
              {(overview?.ward_heatmaps || []).map((w: any, idx: number) => (
                <div key={idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                  <div>
                    <h5 className="font-bold text-xs text-slate-900">{w.ward}</h5>
                    <p className="text-[10px] text-slate-500">{w.pickups} Pickups • {w.waste_collected_kg} kg</p>
                  </div>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-200">
                    {w.efficiency_pct}% Div.
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Section 2: Collector KYC Verification Queue */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Informal Collector KYC Verification Queue</h3>
              <p className="text-xs text-slate-500">Inspect Aadhaar, Driving License, and Vehicle data before approving into formal chain</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-4">Collector Name</th>
                    <th className="p-4">Operating Ward</th>
                    <th className="p-4">Vehicle Details</th>
                    <th className="p-4">Aadhaar Card</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {kycQueue.map((col) => (
                    <tr key={col.collector_id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-slate-900">
                        {col.full_name}
                        <span className="text-[10px] font-normal text-slate-400 block">{col.phone}</span>
                      </td>
                      <td className="p-4 text-slate-600">{col.operating_ward}</td>
                      <td className="p-4 text-slate-600">
                        {col.vehicle_type}
                        <span className="font-mono text-[10px] text-slate-400 block">{col.vehicle_number}</span>
                      </td>
                      <td className="p-4 font-mono text-slate-600">{col.aadhaar_number}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          col.kyc_status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {col.kyc_status.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {col.kyc_status !== 'approved' && (
                          <button
                            onClick={() => handleVerifyKyc(col.collector_id, 'approved')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          onClick={() => handleVerifyKyc(col.collector_id, 'rejected')}
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Section 3: Citizen Grievance Redressal */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Citizen Grievances & Quality Redressal</h3>
            <p className="text-xs text-slate-500">Review consumer complaints and issue official resolution remarks</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="divide-y divide-slate-100">
              {complaints.map((c) => (
                <div key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">{c.complaint_ticket}</span>
                      <span className="font-bold text-sm text-slate-900">{c.title}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        c.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {c.status.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{c.description}</p>
                    {c.resolution_notes && (
                      <p className="text-xs text-emerald-700 font-medium mt-1">
                        Resolution Note: {c.resolution_notes}
                      </p>
                    )}
                  </div>

                  {c.status !== 'resolved' && (
                    <button
                      onClick={() => setSelectedComplaint(c)}
                      className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white font-bold text-xs shrink-0"
                    >
                      Resolve Grievance
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* CAMPAIGN MODAL */}
      {campaignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Broadcast Cleanliness Campaign</h3>
            <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={campTitle}
                  onChange={(e) => setCampTitle(e.target.value)}
                  placeholder="e.g. Swachh Ward-K/West Plastic Drive"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Target Ward</label>
                <select
                  value={campWard}
                  onChange={(e) => setCampWard(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  <option value="All Wards">All Wards (City-wide)</option>
                  <option value="Ward-K/West">Ward-K/West (Andheri)</option>
                  <option value="Ward-H/West">Ward-H/West (Bandra)</option>
                  <option value="Ward-G/North">Ward-G/North (Dharavi)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Campaign Instructions</label>
                <textarea
                  rows={3}
                  required
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  placeholder="Describe reward point bonuses and dry waste segregation rules..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold shadow-md">
                Publish Campaign to Citizens
              </button>
            </form>
          </div>
        </div>
      )}

      {/* RESOLUTION MODAL */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="font-bold text-base text-slate-900">Resolve Grievance {selectedComplaint.complaint_ticket}</h3>
            <div className="space-y-3 text-xs">
              <p className="text-slate-600 font-semibold">{selectedComplaint.title}</p>
              <textarea
                rows={3}
                required
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Enter official resolution remarks & calibration inspection findings..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50"
              />
              <button
                onClick={handleResolveComplaint}
                className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md"
              >
                Mark as Official Resolved
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
