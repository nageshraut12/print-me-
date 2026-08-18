import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Printer, ShieldCheck, ExternalLink, Download, Sparkles } from 'lucide-react';
import { ShopInfo } from '../../../shared/types.js';

interface ShopQrCardProps {
  shop: ShopInfo | null;
}

export const ShopQrCard: React.FC<ShopQrCardProps> = ({ shop }) => {
  const shopId = shop?.id || 'shop_xerox_1042';
  const printUrl = `${window.location.origin}/?shop=${shopId}`;
  const [copied, setCopied] = useState(false);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(printUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-md mx-auto">
      {/* Printable Standee Frame */}
      <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-4 border-emerald-500 relative overflow-hidden text-center">
        {/* Top Header */}
        <div className="flex items-center justify-center space-x-2 mb-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
            <Printer className="w-5 h-5" />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 font-mono">
            PRINT<span className="text-emerald-600">ME</span>
          </span>
        </div>

        <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wide mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Privacy-First Direct Printing</span>
        </div>

        <h3 className="text-lg font-bold text-slate-800 leading-snug">
          {shop?.name || 'Campus Express Xerox & Cyber-Print'}
        </h3>
        <p className="text-xs text-slate-500 font-mono mt-0.5 mb-6">
          Shop ID: <strong className="text-emerald-700">{shopId}</strong>
        </p>

        {/* Dynamic QR Code */}
        <div className="bg-slate-50 border-2 border-dashed border-emerald-300 rounded-2xl p-4 inline-block mb-6 shadow-inner">
          <QRCodeSVG
            value={printUrl}
            size={220}
            level="H"
            includeMargin={true}
            imageSettings={{
              src: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23059669'><path d='M19 8h-1V3H6v5H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-11-3h8v3H8V5zm8 14H8v-4h8v4zm2-7.5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z'/></svg>",
              x: undefined,
              y: undefined,
              height: 40,
              width: 40,
              excavate: true,
            }}
          />
          <div className="text-[11px] font-bold text-slate-600 uppercase tracking-wider mt-2">
            Scan with phone camera
          </div>
        </div>

        {/* Step-by-step instructions on the standee */}
        <div className="bg-slate-100 rounded-xl p-3 text-left space-y-1.5 text-xs text-slate-700 mb-4">
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">1</span>
            <span>Scan QR Code to open web session</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">2</span>
            <span>Upload file & select print options</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">3</span>
            <span>Share 6-digit OTP code with operator</span>
          </div>
        </div>

        <div className="text-[11px] font-medium text-emerald-700 flex items-center justify-center space-x-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Files automatically shredded after printing</span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-4 flex items-center justify-center space-x-3">
        <button
          onClick={handleCopyLink}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold border border-slate-700 transition-colors"
        >
          {copied ? 'Copied URL!' : 'Copy Direct Print URL'}
        </button>

        <a
          href={printUrl}
          target="_blank"
          rel="noreferrer"
          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-all flex items-center space-x-1.5"
        >
          <span>Open Customer View</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
