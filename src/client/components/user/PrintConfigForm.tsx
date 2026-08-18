import React from 'react';
import { PrintConfig, ShopInfo } from '../../../shared/types.js';
import { Copy, Palette, Layers, DollarSign, ArrowRight } from 'lucide-react';

interface PrintConfigFormProps {
  config: PrintConfig;
  onChange: (config: PrintConfig) => void;
  shop: ShopInfo | null;
  pageCount: number;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export const PrintConfigForm: React.FC<PrintConfigFormProps> = ({
  config,
  onChange,
  shop,
  pageCount,
  onSubmit,
  isSubmitting,
}) => {
  const bwRate = shop?.pricePerBwPage ?? 2.0;
  const colorRate = shop?.pricePerColorPage ?? 10.0;
  const ratePerPage = config.colorMode === 'COLOR' ? colorRate : bwRate;
  const estimatedTotal = pageCount * config.copies * ratePerPage;

  return (
    <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="font-bold text-white text-sm tracking-wide uppercase flex items-center">
          <Layers className="w-4 h-4 mr-2 text-emerald-400" />
          Print Settings
        </h3>
        <span className="text-xs text-slate-400">
          Detected: <strong className="text-emerald-400">{pageCount} {pageCount === 1 ? 'Page' : 'Pages'}</strong>
        </span>
      </div>

      {/* Copies & Color Mode Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Copies Counter */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center">
            <Copy className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Number of Copies
          </label>
          <div className="flex items-center space-x-3 bg-slate-950 border border-slate-800 rounded-xl p-1.5">
            <button
              type="button"
              onClick={() => onChange({ ...config, copies: Math.max(1, config.copies - 1) })}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors"
            >
              -
            </button>
            <span className="flex-1 text-center font-mono font-bold text-white text-base">
              {config.copies}
            </span>
            <button
              type="button"
              onClick={() => onChange({ ...config, copies: Math.min(100, config.copies + 1) })}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Color Mode Switcher */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center">
            <Palette className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Color Option
          </label>
          <div className="grid grid-cols-2 gap-2 bg-slate-950 border border-slate-800 rounded-xl p-1.5">
            <button
              type="button"
              onClick={() => onChange({ ...config, colorMode: 'BW' })}
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                config.colorMode === 'BW'
                  ? 'bg-slate-800 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              B&W ($ {bwRate.toFixed(2)})
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...config, colorMode: 'COLOR' })}
              className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                config.colorMode === 'COLOR'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Color ($ {colorRate.toFixed(2)})
            </button>
          </div>
        </div>
      </div>

      {/* Paper Size & Page Range */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Paper Size */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Paper Size
          </label>
          <select
            value={config.paperSize}
            onChange={(e) => onChange({ ...config, paperSize: e.target.value as any })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-emerald-500 transition-colors"
          >
            <option value="A4">A4 (Standard 210 × 297 mm)</option>
            <option value="A3">A3 (Poster 297 × 420 mm)</option>
            <option value="LETTER">US Letter (8.5 × 11 in)</option>
            <option value="LEGAL">US Legal (8.5 × 14 in)</option>
          </select>
        </div>

        {/* Duplex Mode */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Duplex (Sides)
          </label>
          <select
            value={config.duplex}
            onChange={(e) => onChange({ ...config, duplex: e.target.value as any })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-emerald-500 transition-colors"
          >
            <option value="SINGLE">Single-Sided</option>
            <option value="DOUBLE_LONG">Double-Sided (Long Edge)</option>
            <option value="DOUBLE_SHORT">Double-Sided (Short Edge)</option>
          </select>
        </div>
      </div>

      {/* Pricing Estimate Card & Submit Button */}
      <div className="pt-2">
        <div className="flex items-center justify-between bg-emerald-950/30 border border-emerald-500/20 rounded-xl p-3 mb-4">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Estimated Print Charge:</span>
          </div>
          <div className="font-mono font-extrabold text-emerald-400 text-lg">
            ${estimatedTotal.toFixed(2)}
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-black font-bold text-sm tracking-wide shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-300 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {isSubmitting ? (
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
              <span>Encrypting & Generating Token...</span>
            </div>
          ) : (
            <>
              <span>Confirm & Generate Print Token</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
