import React from 'react';
import { Store, CheckCircle, ShieldCheck, MapPin, Tag, Clock, QrCode, Phone } from 'lucide-react';
import { ShopInfo } from '../../../shared/types.js';

interface ShopScannerHeaderProps {
  shop: ShopInfo | null;
  onOpenScanner: () => void;
}

export const ShopScannerHeader: React.FC<ShopScannerHeaderProps> = ({ shop, onOpenScanner }) => {
  return (
    <div className="bg-gradient-to-b from-emerald-950/40 via-slate-900/80 to-slate-900/60 border border-emerald-500/30 rounded-3xl p-5 shadow-xl relative overflow-hidden">
      {/* Background subtle glow */}
      <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none"></div>

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start space-x-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
            <Store className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1.5 flex-wrap">
              <h2 className="font-extrabold text-white text-base sm:text-lg leading-tight truncate">
                {shop?.name || 'Campus Express Xerox & Cyber-Print'}
              </h2>
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 mt-1">
              <span className="font-mono text-emerald-400 font-medium">
                ID: {shop?.id || 'shop_xerox_1042'}
              </span>
              <span>•</span>
              <span className="flex items-center truncate">
                <MapPin className="w-3 h-3 mr-1 text-slate-500 shrink-0" />
                {shop?.address || 'Innovation Plaza, Tech District'}
              </span>
            </div>

            {shop?.operatingHours && (
              <div className="flex items-center space-x-1 text-[11px] text-slate-400 mt-1">
                <Clock className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{shop.operatingHours}</span>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={onOpenScanner}
          className="shrink-0 p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center space-x-1 text-xs"
          title="Scan another shop QR"
        >
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span className="hidden sm:inline font-semibold">Change</span>
        </button>
      </div>

      {/* Pricing rates badge */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-4 text-slate-300">
          <span className="flex items-center">
            <Tag className="w-3 h-3 mr-1 text-slate-400" />
            B&W: <strong className="ml-1 text-white">${shop?.pricePerBwPage?.toFixed(2) || '2.00'}/pg</strong>
          </span>
          <span className="flex items-center">
            <Tag className="w-3 h-3 mr-1 text-emerald-400" />
            Color: <strong className="ml-1 text-white">${shop?.pricePerColorPage?.toFixed(2) || '10.00'}/pg</strong>
          </span>
        </div>

        <span className="inline-flex items-center text-[11px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
          <ShieldCheck className="w-3 h-3 mr-1" />
          Zero Retention Spooler
        </span>
      </div>
    </div>
  );
};
