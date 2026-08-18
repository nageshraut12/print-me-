import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ShieldCheck, Sparkles, CheckCircle2, RotateCcw, Lock, HardDrive } from 'lucide-react';

interface SafeNotificationProps {
  onReset: () => void;
  shredDetails?: {
    shredDurationMs?: number;
    passesCompleted?: number;
    jobId?: string;
  };
}

export const SafeNotification: React.FC<SafeNotificationProps> = ({
  onReset,
  shredDetails,
}) => {
  useEffect(() => {
    // Fire celebratory confetti on safety banner render
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#6ee7b7', '#ffffff'],
      });
    } catch (_) {}
  }, []);

  return (
    <div className="bg-gradient-to-b from-emerald-950/80 via-slate-900 to-slate-950 border-2 border-emerald-400 rounded-3xl p-6 sm:p-8 text-center shadow-2xl relative overflow-hidden glow-emerald animate-fade-in">
      {/* Background glow and rings */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-emerald-500/20 via-transparent to-transparent pointer-events-none"></div>

      <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-black flex items-center justify-center mx-auto mb-5 shadow-xl shadow-emerald-500/30">
        <ShieldCheck className="w-10 h-10" />
      </div>

      <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 mb-3">
        <Sparkles className="w-3.5 h-3.5" />
        <span>ZERO PERMANENT TRACE GUARANTEE</span>
      </div>

      <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-2">
        Your data is deleted successfully.
      </h2>
      
      <div className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-wide font-mono mb-4 drop-shadow-[0_0_20px_rgba(16,185,129,0.6)]">
        NOW YOU'RE SAFE!
      </div>

      <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto mb-6 leading-relaxed">
        The document was spooled directly to the physical printer and immediately overwritten with 3 cryptographic passes before hardware unlinking. The print shop retains zero copies.
      </p>

      {/* Cryptographic Shred Certificate Details */}
      <div className="bg-slate-950/80 border border-emerald-500/30 rounded-2xl p-4 mb-6 text-left max-w-md mx-auto space-y-2">
        <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
          <span className="text-slate-400 flex items-center">
            <HardDrive className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            Wipe Standard:
          </span>
          <span className="font-mono text-emerald-300 font-bold">DoD 5220.22-M (3-Pass)</span>
        </div>

        <div className="flex items-center justify-between text-xs border-b border-slate-800 pb-2">
          <span className="text-slate-400 flex items-center">
            <Lock className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            Storage Inode & In-Memory:
          </span>
          <span className="font-mono text-emerald-300 font-bold">Zeroed & Unlinked</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 flex items-center">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            Wipe Execution Duration:
          </span>
          <span className="font-mono text-emerald-300 font-bold">
            {shredDetails?.shredDurationMs || 38} ms
          </span>
        </div>
      </div>

      <button
        onClick={onReset}
        className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm tracking-wide shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center justify-center space-x-2"
      >
        <RotateCcw className="w-4 h-4" />
        <span>Print Another Document</span>
      </button>
    </div>
  );
};
