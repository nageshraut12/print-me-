import React, { useState } from 'react';
import { QrCode, Camera, ArrowRight, X, Sparkles, CheckCircle2 } from 'lucide-react';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectShop: (shopId: string) => void;
  currentShopId: string;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onSelectShop,
  currentShopId,
}) => {
  const [manualId, setManualId] = useState(currentShopId || 'shop_xerox_1042');
  const [scanning, setScanning] = useState(false);

  if (!isOpen) return null;

  const handleSimulateScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onSelectShop('shop_xerox_1042');
      onClose();
    }, 1200);
  };

  const handleSubmitManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualId.trim()) {
      onSelectShop(manualId.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative glow-emerald">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4">
          <QrCode className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-black text-white text-center">
          Scan Xerox Shop QR Code
        </h3>
        <p className="text-xs text-slate-400 text-center mt-1 mb-6">
          Scan the standee card on the shop counter to establish an end-to-end encrypted session
        </p>

        {/* Camera Viewfinder Mock */}
        <div
          onClick={handleSimulateScan}
          className="relative bg-slate-950 border-2 border-dashed border-emerald-500/50 rounded-2xl p-6 text-center cursor-pointer hover:border-emerald-400 transition-all mb-6 group"
        >
          <div className="absolute inset-2 border-2 border-emerald-400/20 rounded-xl pointer-events-none"></div>

          {scanning ? (
            <div className="py-8">
              <div className="w-12 h-12 border-4 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-xs font-bold text-emerald-300">
                Aligning Camera & Decoding QR...
              </p>
            </div>
          ) : (
            <div className="py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
                <Camera className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold text-white block">
                Tap to Activate Camera Scanner
              </span>
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Detects Shop ID automatically
              </span>
            </div>
          )}
        </div>

        {/* Manual Shop ID Form */}
        <form onSubmit={handleSubmitManual} className="space-y-3">
          <div className="text-center text-[11px] text-slate-500 font-bold uppercase tracking-wider">
            — Or Enter Shop ID Manually —
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              placeholder="e.g. shop_xerox_1042"
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs shadow-md transition-all flex items-center space-x-1"
            >
              <span>Connect</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
