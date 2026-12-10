import React from 'react';
import { CertificateItem } from '../../types';
import { Award, ShieldCheck, Download, Printer, X, Trees, Leaf, QrCode } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  certificate: CertificateItem | null;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({ isOpen, onClose, certificate }) => {
  if (!isOpen || !certificate) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative max-h-[92vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Certificate Frame */}
        <div className="border-8 border-double border-emerald-700/60 p-6 sm:p-8 rounded-2xl bg-gradient-to-b from-emerald-50/40 via-white to-amber-50/20 text-center relative overflow-hidden">
          
          {/* Top Decorative Header */}
          <div className="flex justify-center mb-3">
            <div className="w-16 h-16 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <Award className="w-9 h-9" />
            </div>
          </div>

          <span className="text-[11px] font-black uppercase tracking-widest text-emerald-800 block">
            Government of India & Municipal Solid Waste Governance
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 font-serif tracking-tight">
            Certificate of Green Citizenship
          </h2>
          <p className="text-xs text-slate-500 italic mt-1">Smart India Hackathon 2026 | Verified Recycling Ledger</p>

          <div className="my-6 py-4 border-y border-emerald-200/80 space-y-2">
            <p className="text-xs text-slate-500">This official environmental recognition is proudly presented to</p>
            <h3 className="text-2xl font-black text-emerald-900 uppercase tracking-wide">
              {certificate.citizen_name}
            </h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
              for outstanding dedication to India's circular economy by actively diverting recyclable municipal scrap from urban landfills into formal zero-waste processing channels.
            </p>
          </div>

          {/* Metric Highlights */}
          <div className="grid grid-cols-3 gap-3 my-6">
            <div className="p-3 rounded-xl bg-white border border-emerald-200 shadow-sm">
              <Leaf className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-lg font-black text-slate-900">{certificate.total_kg_certified} kg</p>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Scrap Diverted</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-emerald-200 shadow-sm">
              <ShieldCheck className="w-5 h-5 text-teal-600 mx-auto mb-1" />
              <p className="text-lg font-black text-teal-700">{certificate.carbon_saved_certified} kg</p>
              <span className="text-[10px] font-bold text-slate-500 uppercase">CO2 Offset</span>
            </div>
            <div className="p-3 rounded-xl bg-white border border-emerald-200 shadow-sm">
              <Trees className="w-5 h-5 text-amber-600 mx-auto mb-1" />
              <p className="text-lg font-black text-amber-700">{certificate.trees_saved_equivalent}</p>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Tree Equivalents</span>
            </div>
          </div>

          {/* Signatures & QR Code */}
          <div className="flex items-end justify-between pt-4 border-t border-slate-200 text-left">
            <div className="space-y-1">
              <div className="w-24 h-0.5 bg-slate-400 mb-1"></div>
              <p className="text-[11px] font-bold text-slate-800">Zonal SWM Director</p>
              <p className="text-[9px] text-slate-500">Municipal Corporation</p>
              <p className="text-[9px] text-slate-400">Date: {certificate.issue_date}</p>
            </div>

            <div className="text-center">
              <div className="w-14 h-14 bg-slate-900 text-white p-1 rounded-lg flex items-center justify-center mx-auto shadow-sm">
                <QrCode className="w-12 h-12" />
              </div>
              <span className="text-[8px] font-mono text-slate-500 block mt-1">
                {certificate.certificate_number}
              </span>
            </div>

            <div className="space-y-1 text-right">
              <div className="w-24 h-0.5 bg-slate-400 mb-1 ml-auto"></div>
              <p className="text-[11px] font-bold text-slate-800">EcoCycle Platform</p>
              <p className="text-[9px] text-slate-500">Chief Impact Officer</p>
              <p className="text-[9px] text-emerald-600 font-semibold">Digitally Signed</p>
            </div>
          </div>

        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-end gap-3 mt-6 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md shadow-emerald-600/20"
          >
            <Printer className="w-4 h-4" /> Print / Save PDF
          </button>
        </div>

      </div>
    </div>
  );
};
