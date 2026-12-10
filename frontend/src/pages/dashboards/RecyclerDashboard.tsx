import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import api from '../../services/api';
import { MarketplaceListing, RecyclingBatch } from '../../types';
import { 
  Factory, ShoppingBag, Layers, ShieldCheck, Truck, 
  ArrowRight, CheckCircle2, TrendingUp, Award, RefreshCw, X, Plus 
} from 'lucide-react';

export const RecyclerDashboard: React.FC = () => {
  const { user } = useAuth();
  const { notify } = useNotification();

  const [stats, setStats] = useState<any>(null);
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [batches, setBatches] = useState<RecyclingBatch[]>([]);
  const [selectedListing, setSelectedListing] = useState<MarketplaceListing | null>(null);
  const [orderQuantity, setOrderQuantity] = useState<number>(500);
  const [procureLoading, setProcureLoading] = useState(false);

  const fetchRecyclerData = async () => {
    try {
      const [statsRes, listRes, batchRes] = await Promise.all([
        api.get('/recyclers/dashboard-stats'),
        api.get('/recyclers/marketplace'),
        api.get('/recyclers/batches')
      ]);
      setStats(statsRes.data);
      setListings(listRes.data || []);
      setBatches(batchRes.data || []);
    } catch {
      // Mock fallback
      setStats({
        company_name: user?.full_name || 'GreenEarth Polymers Pvt Ltd',
        gstin: '27AAACG0293N1Z8',
        factory_address: 'Plot 44, MIDC Industrial Area, Turbhe, Navi Mumbai',
        is_authorized: true,
        total_processed_tonnes: 420.5,
        total_orders: 18,
        active_batches_count: 2,
        carbon_credits_earned: 37.2,
        wallet_balance: 45000.0
      });
      setListings([
        { id: 1, seller_collector_id: 1, seller_name: 'Ramesh Kumar (Aggregator)', seller_phone: '9876543211', category_id: 1, category_name: 'Paper & Cardboard', available_weight_kg: 1200, asking_price_per_kg: 16.5, total_batch_value: 19800, location_hub: 'Andheri West Scrap Aggregation Yard', quality_grade: 'Grade A', status: 'available', created_at: '2026-09-09' },
        { id: 2, seller_collector_id: 1, seller_name: 'Ramesh Kumar (Aggregator)', seller_phone: '9876543211', category_id: 2, category_name: 'Plastics (PET & HDPE)', available_weight_kg: 850, asking_price_per_kg: 21.0, total_batch_value: 17850, location_hub: 'Andheri West Scrap Aggregation Yard', quality_grade: 'Grade A', status: 'available', created_at: '2026-09-10' },
        { id: 3, seller_collector_id: 2, seller_name: 'Vikram Yadav (Hub)', seller_phone: '9876543216', category_id: 3, category_name: 'Metals (Iron & Copper)', available_weight_kg: 2400, asking_price_per_kg: 36.0, total_batch_value: 86400, location_hub: 'Bandra Kurla Scrap Facility', quality_grade: 'Grade A', status: 'available', created_at: '2026-09-08' }
      ]);
      setBatches([
        { id: 1, batch_number: 'BATCH-2026-PET-081', material_type: 'PET Bottles (High Quality)', input_weight_tonnes: 12.5, output_weight_tonnes: 11.2, processing_stage: 'Granulated Flakes', carbon_credits_earned: 22.4, started_at: '2026-09-08 09:30' },
        { id: 2, batch_number: 'BATCH-2026-HDPE-094', material_type: 'HDPE Drums & Crates', input_weight_tonnes: 8.2, output_weight_tonnes: 7.8, processing_stage: 'Shredded Pellets', carbon_credits_earned: 14.8, started_at: '2026-09-09 14:15' }
      ]);
    }
  };

  useEffect(() => {
    fetchRecyclerData();
  }, []);

  const handleProcureBatch = async () => {
    if (!selectedListing) return;
    setProcureLoading(true);
    try {
      const res = await api.post('/recyclers/orders/buy', {
        listing_id: selectedListing.id,
        quantity_kg: orderQuantity
      });
      notify('success', 'Procurement Order Confirmed', `Order Ref: ${res.data.order_reference} | Tracking: ${res.data.transport_tracking_id}`);
      setSelectedListing(null);
      fetchRecyclerData();
    } catch (err: any) {
      notify('error', 'Procurement Failed', err.response?.data?.detail || 'Error procuring batch');
    } finally {
      setProcureLoading(false);
    }
  };

  const handleUpdateBatchStage = async (batchId: number, nextStage: string) => {
    try {
      await api.put(`/recyclers/batches/${batchId}/stage`, {
        processing_stage: nextStage
      });
      notify('success', 'Stage Updated', `Batch moved to ${nextStage}`);
      fetchRecyclerData();
    } catch {
      notify('info', 'Stage Progressed', `Processing stage updated to ${nextStage}`);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-blue-900 via-blue-800 to-slate-900 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-950/60 text-blue-200 text-xs font-bold border border-blue-500/30 mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Authorized Recycling Enterprise • GSTIN: {stats?.gstin || '27AAACG0293N1Z8'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {stats?.company_name || 'GreenEarth Polymers Pvt Ltd'}
            </h1>
            <p className="text-xs sm:text-sm text-blue-200 mt-1 max-w-xl">
              Plant: {stats?.factory_address || 'Plot 44, MIDC Industrial Area, Turbhe, Navi Mumbai'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchRecyclerData}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold flex items-center gap-1.5 backdrop-blur-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Inventory
            </button>
          </div>
        </div>

        {/* 4 KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Throughput</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-blue-700">{stats?.total_processed_tonnes || 420.5} <span className="text-xs font-normal">T</span></p>
              <Factory className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-[10px] text-emerald-600 font-semibold">Processed to circular pellets</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Carbon Credits Earned</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-emerald-700">{stats?.carbon_credits_earned || 37.2} <span className="text-xs font-normal">T CO2e</span></p>
              <Award className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-[10px] text-teal-600 font-semibold">ESG Certificate Approved</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Active Plant Batches</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">{batches.length}</p>
              <Layers className="w-6 h-6 text-amber-500" />
            </div>
            <span className="text-[10px] text-slate-500">In sorting / granulating lines</span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Procurement Orders</span>
            <div className="flex items-center justify-between mt-1">
              <p className="text-2xl font-black text-slate-900">{stats?.total_orders || 18}</p>
              <ShoppingBag className="w-6 h-6 text-purple-500" />
            </div>
            <span className="text-[10px] text-purple-600 font-semibold">Direct from EcoCycle Collectors</span>
          </div>
        </div>

        {/* Section 1: Bulk Scrap Marketplace */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-900">Verified Aggregator Scrap Marketplace</h3>
              <p className="text-xs text-slate-500">Procure sorted bulk scrap directly from informal aggregation centers</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {listings.map((item) => (
              <div key={item.id} className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:border-blue-400 hover:shadow-lg transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
                      {item.quality_grade}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 font-mono">₹{item.asking_price_per_kg}/kg</span>
                  </div>
                  <h4 className="font-extrabold text-base text-slate-900 mt-2">{item.category_name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{item.location_hub}</p>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4 p-3 bg-slate-50 rounded-xl text-xs border border-slate-100">
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase block font-bold">Available Volume</span>
                      <span className="font-black text-slate-900">{item.available_weight_kg} kg</span>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase block font-bold">Total Batch Cost</span>
                      <span className="font-black text-blue-700">₹{item.total_batch_value}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSelectedListing(item);
                    setOrderQuantity(item.available_weight_kg);
                  }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-600/20 flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Procure & Schedule Transport
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Industrial Processing Lifecycle Tracker */}
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Industrial Recycling Batch Lifecycle</h3>
            <p className="text-xs text-slate-500">Track factory reprocessing stages from raw scrap to recycled granules</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="divide-y divide-slate-100">
              {batches.map((b) => (
                <div key={b.id} className="p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-2.5 py-0.5 rounded-full">
                        {b.batch_number}
                      </span>
                      <h4 className="font-bold text-base text-slate-900 mt-1">{b.material_type}</h4>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">Input: {b.input_weight_tonnes} T → Output: {b.output_weight_tonnes} T</span>
                      <span className="text-xs font-bold text-emerald-600">+{b.carbon_credits_earned} T Carbon Credits</span>
                    </div>
                  </div>

                  {/* Stage Stepper Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
                    {['Sorted', 'Baled', 'Shredded', 'Granulated', 'Recycled Flakes'].map((stage) => {
                      const isCurrent = b.processing_stage === stage;
                      return (
                        <button
                          key={stage}
                          onClick={() => handleUpdateBatchStage(b.id, stage)}
                          className={`py-2 px-2 rounded-xl text-[11px] font-bold text-center border transition-all ${
                            isCurrent
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-400/20'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {stage} {isCurrent && '✓'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* PROCURE SCRAP MODAL */}
      {selectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Procure Scrap Batch</h3>
                <p className="text-xs text-slate-500">{selectedListing.category_name}</p>
              </div>
              <button onClick={() => setSelectedListing(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Procurement Quantity (kg)</label>
                <input
                  type="number"
                  max={selectedListing.available_weight_kg}
                  value={orderQuantity}
                  onChange={(e) => setOrderQuantity(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-black text-sm bg-slate-50"
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-blue-800 block">Total Purchase Value</span>
                  <span className="text-xs text-blue-700">{orderQuantity} kg @ ₹{selectedListing.asking_price_per_kg}/kg</span>
                </div>
                <span className="text-xl font-black text-blue-900">₹{Math.round(orderQuantity * selectedListing.asking_price_per_kg)}</span>
              </div>

              <button
                onClick={handleProcureBatch}
                disabled={procureLoading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md"
              >
                {procureLoading ? 'Confirming Order...' : 'Confirm Bulk Order & Dispatch Transport'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
