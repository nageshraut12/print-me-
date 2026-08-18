import React from 'react';
import { CheckCircle2, Circle, Loader2, Trash2, Printer, ShieldCheck, FileCheck } from 'lucide-react';
import { JobStatus } from '../../../shared/types.js';

interface LiveStatusTrackerProps {
  status: JobStatus;
}

export const LiveStatusTracker: React.FC<LiveStatusTrackerProps> = ({ status }) => {
  const steps = [
    {
      id: 'UPLOADED',
      label: 'Uploaded & Encrypted',
      desc: 'AES-256 GCM in-memory storage',
      icon: FileCheck,
      isDone: true,
      isCurrent: false,
    },
    {
      id: 'CONNECTED',
      label: 'Connected to Shop',
      desc: 'Job queued on operator terminal',
      icon: ShieldCheck,
      isDone: status !== 'PENDING_UPLOAD',
      isCurrent: status === 'WAITING_TOKEN',
    },
    {
      id: 'TOKEN_VERIFIED',
      label: 'Request Accepted',
      desc: '6-digit token verified in person',
      icon: CheckCircle2,
      isDone: status === 'TOKEN_VERIFIED' || status === 'PRINTING' || status === 'COMPLETED' || status === 'SHREDDED',
      isCurrent: status === 'TOKEN_VERIFIED',
    },
    {
      id: 'PRINTING',
      label: 'Printing Document',
      desc: 'Direct spooling to physical printer',
      icon: Printer,
      isDone: status === 'COMPLETED' || status === 'SHREDDED',
      isCurrent: status === 'PRINTING',
    },
    {
      id: 'SHREDDED',
      label: 'Secure File Shredding',
      desc: '3-pass DoD overwrite & metadata zeroed',
      icon: Trash2,
      isDone: status === 'SHREDDED',
      isCurrent: status === 'COMPLETED',
    },
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
        <span>Real-Time Job Progression</span>
        <span className="text-[11px] font-mono text-emerald-400">
          {status}
        </span>
      </h4>

      <div className="space-y-4">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={step.id} className="flex items-start space-x-3.5 relative">
              {/* Connector vertical line */}
              {idx < steps.length - 1 && (
                <div
                  className={`absolute left-4 top-8 -bottom-4 w-0.5 transition-colors ${
                    step.isDone ? 'bg-emerald-500/50' : 'bg-slate-800'
                  }`}
                ></div>
              )}

              {/* Step indicator icon */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-all z-10 ${
                  step.isDone
                    ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/30 font-bold'
                    : step.isCurrent
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-500 animate-pulse'
                    : 'bg-slate-950 text-slate-600 border-slate-800'
                }`}
              >
                {step.isCurrent ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Icon className="w-4 h-4" />
                )}
              </div>

              {/* Text info */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs font-bold ${
                      step.isDone || step.isCurrent ? 'text-white' : 'text-slate-500'
                    }`}
                  >
                    {step.label}
                  </span>
                  {step.isDone && (
                    <span className="text-[10px] text-emerald-400 font-mono">Done</span>
                  )}
                  {step.isCurrent && (
                    <span className="text-[10px] text-amber-400 font-mono animate-pulse">In Progress</span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {step.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
