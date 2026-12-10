import React from 'react';
import { PickupRequest } from '../../types';
import { FileText, Download, Printer, X, CheckCircle2, IndianRupee } from 'lucide-react';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  pickup: PickupRequest | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({ isOpen, onClose, pickup }) => {
  if (!isOpen || !pickup) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Invoice Container */}
        <div className="space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div>
              <span className="text-xl font-extrabold text-slate-900 tracking-tight">
                ECO<span className="text-emerald-600">CYCLE</span>
              </span>
              <p className="text-xs text-slate-500">Official Digital Scrap Receipt</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-mono font-bold text-slate-900 block">
                {pickup.digital_receipt_number || `REC-${pickup.booking_reference}`}
              </span>
              <span className="text-[10px] text-slate-500">{pickup.pickup_date}</span>
            </div>
          </div>

          {/* Parties Meta */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
            <div>
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Citizen (Seller)</span>
              <p className="font-bold text-slate-800">{pickup.citizen_name || 'Aarav Sharma'}</p>
              <p className="text-slate-500">{pickup.pickup_address}</p>
            </div>
            <div>
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Collector (EcoCycle)</span>
              <p className="font-bold text-slate-800">{pickup.collector_name || 'Ramesh Kumar'}</p>
              <p className="text-slate-500">{pickup.collector_vehicle || 'Three Wheeler (Tempo)'}</p>
              <p className="text-emerald-600 font-semibold">Verified Informal Collector</p>
            </div>
          </div>

          {/* Itemized Table */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-2">Category</th>
                <th className="py-2 text-center">Weight</th>
                <th className="py-2 text-right">CO2 Saved</th>
                <th className="py-2 text-right">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="py-3 font-semibold text-slate-800">{pickup.category_name || 'Scrap Material'}</td>
                <td className="py-3 text-center font-bold">{pickup.actual_weight_kg || pickup.estimated_weight_kg} kg</td>
                <td className="py-3 text-right text-emerald-600 font-semibold">{pickup.carbon_saved_kg} kg</td>
                <td className="py-3 text-right font-black text-slate-900">₹{pickup.final_amount || pickup.estimated_amount}</td>
              </tr>
            </tbody>
          </table>

          {/* Total Box */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-emerald-800 block">Payment Mode: {pickup.payment_mode.toUpperCase()}</span>
              <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Settled & Paid Digitally
              </span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-emerald-700 block uppercase font-bold">Total Payout</span>
              <span className="text-2xl font-black text-emerald-900">₹{pickup.final_amount || pickup.estimated_amount}</span>
            </div>
          </div>

          {/* Eco Points Bonus */}
          <div className="text-center text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200">
            🌱 Earned <span className="font-bold text-emerald-700">{pickup.eco_points_awarded || 150} Eco Points</span> on this doorstep collection.
          </div>

          {/* Print Action */}
          <div className="flex items-center justify-end gap-3 print:hidden">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
            >
              <Printer className="w-3.5 h-3.5" /> Print Receipt
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
