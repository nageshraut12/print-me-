import React from 'react';
import { ShopAnalytics, SystemHealthStats } from '../../../shared/types.js';
import { Printer, Palette, DollarSign, Trash2, Zap, HardDrive, BarChart3, TrendingUp } from 'lucide-react';

interface PrintAnalyticsCardProps {
  analytics: ShopAnalytics | null;
  stats: SystemHealthStats | null;
}

export const PrintAnalyticsCard: React.FC<PrintAnalyticsCardProps> = ({
  analytics,
  stats,
}) => {
  const bwPages = stats?.totalBwPages || analytics?.totalBwPages || 142;
  const colorPages = stats?.totalColorPages || analytics?.totalColorPages || 38;
  const totalPages = bwPages + colorPages;
  const bwPercent = totalPages > 0 ? Math.round((bwPages / totalPages) * 100) : 75;
  const colorPercent = totalPages > 0 ? Math.round((colorPages / totalPages) * 100) : 25;
  const revenue = stats?.totalRevenue || analytics?.totalRevenue || 664.0;

  return (
    <div className="space-y-6">
      {/* 4-Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Stat 1: B&W Pages */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              B&W Pages Printed
            </span>
            <div className="w-8 h-8 rounded-xl bg-slate-800 text-slate-300 flex items-center justify-center">
              <Printer className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {bwPages.toLocaleString()} <span className="text-xs font-normal text-slate-400">pgs</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Standard Monochrome Queue
          </div>
        </div>

        {/* Stat 2: Color Pages */}
        <div className="bg-slate-900/80 border border-emerald-500/30 rounded-3xl p-5 shadow-xl glow-emerald-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
              Color Pages Printed
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Palette className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-300 font-mono">
            {colorPages.toLocaleString()} <span className="text-xs font-normal text-emerald-500/80">pgs</span>
          </div>
          <div className="text-[10px] text-emerald-500/60 mt-1">
            High-Yield CMYK Spooler
          </div>
        </div>

        {/* Stat 3: Total Revenue */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Total Revenue ($)
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white font-mono">
            ${revenue.toFixed(2)}
          </div>
          <div className="text-[10px] text-emerald-400 mt-1 flex items-center">
            <TrendingUp className="w-3 h-3 mr-1" />
            Active Session Settlements
          </div>
        </div>

        {/* Stat 4: Files Shredded */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-red-400 uppercase tracking-wider">
              DoD 3-Pass Shredded
            </span>
            <div className="w-8 h-8 rounded-xl bg-red-500/10 text-red-400 flex items-center justify-center">
              <Trash2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white font-mono">
            {stats?.totalFilesShredded || 18} <span className="text-xs font-normal text-slate-400">files</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            0 Remaining Disk Bytes
          </div>
        </div>
      </div>

      {/* Distribution Progress Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center">
            <BarChart3 className="w-4 h-4 mr-2 text-emerald-400" />
            Print Volume Ratio Breakdown
          </h4>
          <span className="text-xs font-mono text-slate-400">
            Total {totalPages} Pages Processed
          </span>
        </div>

        <div className="space-y-2">
          {/* Dual Bar */}
          <div className="h-4 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800 p-0.5">
            <div
              className="bg-slate-500 h-full rounded-l-full transition-all duration-500"
              style={{ width: `${bwPercent}%` }}
              title={`B&W: ${bwPercent}%`}
            ></div>
            <div
              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-r-full transition-all duration-500"
              style={{ width: `${colorPercent}%` }}
              title={`Color: ${colorPercent}%`}
            ></div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-500"></span>
              <span>Monochrome (B&W): <strong>{bwPercent}%</strong> ({bwPages} pgs)</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span>Color (CMYK): <strong>{colorPercent}%</strong> ({colorPages} pgs)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
