import React, { useEffect, useState } from 'react';
import { Printer, CheckCircle, RefreshCw, Cpu } from 'lucide-react';
import { PrinterDevice } from '../../../shared/types.js';

interface PrinterSelectorProps {
  shopId: string;
  selectedPrinter: string;
  onSelectPrinter: (printerName: string) => void;
}

export const PrinterSelector: React.FC<PrinterSelectorProps> = ({
  shopId,
  selectedPrinter,
  onSelectPrinter,
}) => {
  const [printers, setPrinters] = useState<PrinterDevice[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchPrinters = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/shops/${shopId}/printers`);
      if (res.ok) {
        const list = await res.json();
        setPrinters(list);
        if (!selectedPrinter && list.length > 0) {
          const defaultPtr = list.find((p: PrinterDevice) => p.isDefault) || list[0];
          onSelectPrinter(defaultPtr.name);
        }
      }
    } catch (e) {
      console.warn('Could not fetch printers:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrinters();
  }, [shopId]);

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center">
            <Cpu className="w-5 h-5 mr-2 text-emerald-400" />
            Connected System Spoolers
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Direct OS driver communication (No Save File prompts)
          </p>
        </div>

        <button
          onClick={fetchPrinters}
          disabled={loading}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Refresh Printer Spooler"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {printers.map((ptr) => {
          const isSelected = selectedPrinter === ptr.name;

          return (
            <div
              key={ptr.id}
              onClick={() => onSelectPrinter(ptr.name)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 ${
                isSelected
                  ? 'bg-emerald-950/30 border-emerald-400 glow-emerald-sm'
                  : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isSelected ? 'bg-emerald-500 text-black' : 'bg-slate-800 text-slate-400'}`}>
                  <Printer className="w-4 h-4" />
                </div>
                {isSelected && (
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                )}
              </div>

              <div className="font-bold text-white text-xs leading-snug line-clamp-1">
                {ptr.name}
              </div>

              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-400">
                <span className="flex items-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5"></span>
                  Ready
                </span>
                <span className="font-mono text-[10px] text-slate-500">
                  {ptr.isDefault ? 'Default' : 'Online'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
