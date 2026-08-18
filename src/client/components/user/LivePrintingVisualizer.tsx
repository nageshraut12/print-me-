import React, { useEffect, useState } from 'react';
import { Printer, Zap, Flame, Sparkles, CheckCircle2, ShieldAlert } from 'lucide-react';
import { JobStatus } from '../../../shared/types.js';

interface LivePrintingVisualizerProps {
  status: JobStatus;
}

export const LivePrintingVisualizer: React.FC<LivePrintingVisualizerProps> = ({ status }) => {
  const [progress, setProgress] = useState(0);
  const [currentStepText, setCurrentStepText] = useState('Establishing Spooler Connection...');

  useEffect(() => {
    let interval: any;
    if (status === 'PRINTING') {
      setProgress(15);
      setCurrentStepText('Direct Spooler Stream Received • Warming Fuser Unit');

      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) {
            setCurrentStepText('Feeding Paper • Laser Drum Transferring Toner');
            return 92;
          }
          if (prev >= 60) {
            setCurrentStepText('Electrostatic Imaging • Fusing Toner to Paper');
            return prev + 8;
          }
          return prev + 12;
        });
      }, 300);
    } else if (status === 'COMPLETED' || status === 'SHREDDED') {
      setProgress(100);
      setCurrentStepText('Print Complete • Multi-Pass Memory Overwrite Finished');
    } else if (status === 'TOKEN_VERIFIED') {
      setProgress(10);
      setCurrentStepText('Token Verified • Ready for Xerox Operator Spooling');
    }

    return () => clearInterval(interval);
  }, [status]);

  if (status !== 'PRINTING' && status !== 'TOKEN_VERIFIED') {
    return null;
  }

  return (
    <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-3xl p-5 shadow-2xl relative overflow-hidden">
      {/* Laser glow sweep effect */}
      {status === 'PRINTING' && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-pulse"></div>
      )}

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
            <Printer className="w-4 h-4 animate-bounce" />
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
              {status === 'PRINTING' ? 'Printing in Progress' : 'Job Unlocked'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {currentStepText}
            </p>
          </div>
        </div>

        <span className="font-mono font-black text-xs text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
          {progress}%
        </span>
      </div>

      {/* Cyber Progress Bar */}
      <div className="w-full bg-slate-950 rounded-full h-2.5 p-0.5 border border-slate-800 overflow-hidden">
        <div
          className="bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 h-full rounded-full transition-all duration-300 shadow-md shadow-emerald-500/40"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Visualizer steps */}
      <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-800/80 text-[10px] text-slate-400">
        <div className="flex items-center space-x-1">
          <Zap className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>RAM Spool</span>
        </div>
        <div className="flex items-center space-x-1 justify-center">
          <Flame className="w-3 h-3 text-amber-400 shrink-0" />
          <span>Laser Drum</span>
        </div>
        <div className="flex items-center space-x-1 justify-end">
          <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
          <span>Auto-Shred</span>
        </div>
      </div>
    </div>
  );
};
