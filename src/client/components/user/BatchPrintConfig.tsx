import React from 'react';
import { PrintConfig, ShopInfo } from '../../../shared/types.js';
import { Copy, Palette, Layers, DollarSign, ArrowRight, Sparkles, Check } from 'lucide-react';

interface BatchPrintConfigProps {
  filesCount: number;
  config: PrintConfig;
  onChange: (config: PrintConfig) => void;
  shop: ShopInfo | null;
  onSubmit: () => void;
  isSubmitting: boolean;
}

export const BatchPrintConfig: React.FC<BatchPrintConfigProps> = ({
  filesCount,
  config,
  onChange,
  shop,
  onSubmit,
  isSubmitting,
}) => {
  const bwRate = shop?.pricePerBwPage ?? 2.0;
  const colorRate = shop?.pricePerColorPage ?? 10.0;
  const ratePerPage = config.colorMode === 'COLOR' ? colorRate : bwRate;
  
  // Estimate assuming ~2 pages per doc on average
  const estimatedPages = Math.max(1, filesCount * 1);
  const estimatedTotal = estimatedPages * config.copies * ratePerPage;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="font-extrabold text-white text-sm tracking-wide uppercase flex items-center">
          <Layers className="w-4 h-4 mr-2 text-emerald-400" />
          Batch Print Settings
        </h3>
        <span className="text-xs text-slate-400">
          Applies to all <strong className="text-emerald-400">{filesCount} {filesCount === 1 ? 'Document' : 'Documents'}</strong>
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
          <div className="flex items-center space-x-3 bg-slate-950 border border-slate-800 rounded-2xl p-1.5">
            <button
              type="button"
              onClick={() => onChange({ ...config, copies: Math.max(1, config.copies - 1) })}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors"
            >
              -
            </button>
            <span className="flex-1 text-center font-mono font-bold text-white text-base">
              {config.copies}
            </span>
            <button
              type="button"
              onClick={() => onChange({ ...config, copies: Math.min(100, config.copies + 1) })}
              className="w-9 h-9 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold flex items-center justify-center transition-colors"
            >
              +
            </button>
          </div>
        </div>

        {/* Color Mode Switcher */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center">
            <Palette className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Print Output
          </label>
          <div className="grid grid-cols-2 gap-2 bg-slate-950 border border-slate-800 rounded-2xl p-1.5">
            <button
              type="button"
              onClick={() => onChange({ ...config, colorMode: 'BW' })}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                config.colorMode === 'BW'
                  ? 'bg-slate-800 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              B&W (${bwRate.toFixed(2)}/p)
            </button>
            <button
              type="button"
              onClick={() => onChange({ ...config, colorMode: 'COLOR' })}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                config.colorMode === 'COLOR'
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-extrabold shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Color (${colorRate.toFixed(2)}/p)
            </button>
          </div>
        </div>
      </div>

      {/* Paper Size & Duplex Mode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Paper Size
          </label>
          <select
            value={config.paperSize}
            onChange={(e) => onChange({ ...config, paperSize: e.target.value as any })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3.5 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-emerald-500 transition-colors"
          >
            <option value="A4">A4 (Standard 210 × 297 mm)</option>
            <option value="A3">A3 (Poster 297 × 420 mm)</option>
            <option value="LETTER">US Letter (8.5 × 11 in)</option>
            <option value="LEGAL">US Legal (8.5 × 14 in)</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-2">
            Duplex (Double Sided)
          </label>
          <select
            value={config.duplex}
            onChange={(e) => onChange({ ...config, duplex: e.target.value as any })}
            className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3.5 py-2.5 text-xs font-medium text-white focus:outline-none focus:border-emerald-500 transition-colors"
          >
            <option value="SINGLE">Single-Sided</option>
            <option value="DOUBLE_LONG">Double-Sided (Flip Long Edge)</option>
            <option value="DOUBLE_SHORT">Double-Sided (Flip Short Edge)</option>
          </select>
        </div>
      </div>

      {/* Pricing Estimate Card & Submit Button */}
      <div className="pt-2">
        <div className="flex items-center justify-between bg-emerald-950/30 border border-emerald-500/20 rounded-2xl p-3.5 mb-4">
          <div className="flex items-center space-x-2 text-xs text-slate-300">
            <DollarSign className="w-4 h-4 text-emerald-400" />
            <span>Estimated Batch Total:</span>
          </div>
          <div className="font-mono font-black text-emerald-400 text-lg">
            ~${estimatedTotal.toFixed(2)}
          </div>
        </div>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-sm tracking-wide shadow-xl shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
          {isSubmitting ? (
            <div className="flex items-center space-x-2">
              <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span>
              <span>Encrypting {filesCount} Document(s) & Generating Token...</span>
            </div>
          ) : (
            <>
              <span>Lock Batch & Generate Print Token</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
