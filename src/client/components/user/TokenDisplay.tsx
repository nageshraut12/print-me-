import React, { useEffect, useState } from 'react';
import { Shield, Clock, Copy, Check, Lock, AlertTriangle } from 'lucide-react';

interface TokenDisplayProps {
  token: string;
  expiresAt: number;
  jobId: string;
  fileName: string;
}

export const TokenDisplay: React.FC<TokenDisplayProps> = ({
  token,
  expiresAt,
  jobId,
  fileName,
}) => {
  const [timeLeft, setTimeLeft] = useState<number>(Math.max(0, expiresAt - Date.now()));
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, expiresAt - Date.now());
      setTimeLeft(remaining);
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const progressPercent = Math.min(100, Math.max(0, (timeLeft / (10 * 60 * 1000)) * 100));

  const handleCopy = () => {
    navigator.clipboard.writeText(token);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border-2 border-emerald-500/40 rounded-3xl p-6 shadow-2xl text-center relative overflow-hidden glow-emerald">
      {/* Background glow badge */}
      <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-40 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="flex items-center justify-center space-x-2 mb-2">
        <Shield className="w-5 h-5 text-emerald-400" />
        <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest">
          Single-Use Print Token
        </span>
      </div>

      <p className="text-xs text-slate-400 mb-6">
        Share this 6-digit code with the Xerox operator to unlock printing:
      </p>

      {/* 6-Digit Token Display */}
      <div className="bg-black/60 border border-emerald-500/30 rounded-2xl py-5 px-4 mb-5 relative group">
        <div className="text-4xl sm:text-5xl font-black font-mono tracking-widest text-emerald-300 drop-shadow-[0_0_15px_rgba(16,185,129,0.5)]">
          {token}
        </div>

        <button
          onClick={handleCopy}
          className="mt-3 inline-flex items-center space-x-1 text-xs text-slate-400 hover:text-emerald-300 transition-colors bg-slate-800/80 px-3 py-1 rounded-full border border-slate-700"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied to Clipboard' : 'Copy Code'}</span>
        </button>
      </div>

      {/* Circular / Linear Countdown */}
      <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Clock className="w-5 h-5 animate-spin-slow" />
          </div>
          <div>
            <div className="text-xs text-slate-400">Auto-Shred Timer</div>
            <div className="font-mono font-bold text-base text-white">
              {formattedTime}
            </div>
          </div>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="w-3 h-3 mr-1" />
            10-Min Expiry
          </span>
          <div className="text-[10px] text-slate-500 mt-0.5">Wiped if unused</div>
        </div>
      </div>

      {/* Job Metadata & Ephemeral Footprint */}
      <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px] text-slate-400">
        <span className="truncate max-w-[180px]">Doc: <strong className="text-slate-200">{fileName}</strong></span>
        <span className="font-mono text-emerald-400/90">ID: {jobId.substring(0, 8)}</span>
      </div>
    </div>
  );
};
