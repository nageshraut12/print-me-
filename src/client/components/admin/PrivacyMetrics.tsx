import React from 'react';
import { ShieldCheck, HardDrive, Trash2, Zap, Lock } from 'lucide-react';
import { SystemHealthStats } from '../../../shared/types.js';

interface PrivacyMetricsProps {
  stats: SystemHealthStats | null;
}

export const PrivacyMetrics: React.FC<PrivacyMetricsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Metric 1: Zero Retention Buffer */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
          <HardDrive className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Active RAM Buffers
          </div>
          <div className="text-lg font-black text-white font-mono">
            {stats?.activeEncryptedBuffersRamKb || 0} <span className="text-xs font-normal text-slate-400">KB</span>
          </div>
        </div>
      </div>

      {/* Metric 2: Cryptographic Shred Count */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center shrink-0">
          <Trash2 className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Files Shredded
          </div>
          <div className="text-lg font-black text-white font-mono">
            {stats?.totalFilesShredded || 0} <span className="text-xs font-normal text-slate-400">Files</span>
          </div>
        </div>
      </div>

      {/* Metric 3: Avg Wipe Execution */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center space-x-3.5">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
          <Zap className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Avg Wipe Speed
          </div>
          <div className="text-lg font-black text-white font-mono">
            {stats?.avgShredDurationMs || 42} <span className="text-xs font-normal text-slate-400">ms</span>
          </div>
        </div>
      </div>

      {/* Metric 4: Zero Retention Seal */}
      <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-4 flex items-center space-x-3.5 glow-emerald-sm">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <div className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
            Retention Policy
          </div>
          <div className="text-sm font-extrabold text-white">
            Zero Footprint
          </div>
        </div>
      </div>
    </div>
  );
};
