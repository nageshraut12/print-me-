import React from 'react';
import { PrintJobSession, JobStatus } from '../../../shared/types.js';
import { FileText, KeyRound, Eye, Printer, Trash2, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface IncomingJobQueueProps {
  jobs: any[];
  onOpenUnlockModal: (jobId: string) => void;
  onOpenPreview: (job: any) => void;
  onSendToSpooler: (jobId: string) => void;
  onShredNow: (jobId: string) => void;
  selectedPrinter: string;
}

export const IncomingJobQueue: React.FC<IncomingJobQueueProps> = ({
  jobs,
  onOpenUnlockModal,
  onOpenPreview,
  onSendToSpooler,
  onShredNow,
  selectedPrinter,
}) => {
  const getStatusBadge = (status: JobStatus, isUnlocked: boolean) => {
    switch (status) {
      case 'WAITING_TOKEN':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <KeyRound className="w-3 h-3 mr-1" />
            Locked (Needs Token)
          </span>
        );
      case 'TOKEN_VERIFIED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            Token Verified & Unlocked
          </span>
        );
      case 'PRINTING':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 animate-pulse">
            <Printer className="w-3 h-3 mr-1" />
            Printing on Spooler...
          </span>
        );
      case 'SHREDDED':
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400 border border-slate-700">
            <Trash2 className="w-3 h-3 mr-1 text-red-400" />
            Shredded & Wiped
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-400">
            {status}
          </span>
        );
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center">
            <Printer className="w-5 h-5 mr-2 text-emerald-400" />
            Live Incoming Print Queue
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Documents decrypted only in memory upon 6-digit token verification
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400">Active Jobs:</span>
          <span className="font-mono font-bold text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
            {jobs.filter((j) => j.status !== 'SHREDDED').length} Pending
          </span>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="py-12 text-center border-2 border-dashed border-slate-800 rounded-2xl">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-300">
            No incoming print requests right now
          </p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Customers can scan the Shop QR code on their phone to queue secure print jobs.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {jobs.map((job) => {
            const isUnlocked = job.status === 'TOKEN_VERIFIED' || job.status === 'PRINTING';

            return (
              <div
                key={job.id}
                className={`border rounded-2xl p-4 transition-all duration-200 ${
                  isUnlocked
                    ? 'bg-emerald-950/20 border-emerald-500/40 glow-emerald-sm'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Job Info */}
                  <div className="flex items-start space-x-3.5">
                    <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">
                          {job.fileName || job.originalFileName}
                        </span>
                        {getStatusBadge(job.status, isUnlocked)}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400 mt-1.5 font-mono">
                        <span>{job.pageCount} Pages</span>
                        <span>•</span>
                        <span>{job.config?.copies || 1} Copies</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-bold uppercase">{job.config?.colorMode || 'BW'}</span>
                        <span>•</span>
                        <span>{job.config?.paperSize || 'A4'}</span>
                        <span>•</span>
                        <span>${(job.estimatedCost || 0).toFixed(2)}</span>
                        <span>•</span>
                        <span>{formatFileSize(job.fileSize || job.fileSizeBytes)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800/80">
                    {!isUnlocked && job.status !== 'SHREDDED' && (
                      <button
                        onClick={() => onOpenUnlockModal(job.id)}
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs shadow-md transition-all flex items-center space-x-1.5"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        <span>Unlock with Token</span>
                      </button>
                    )}

                    {isUnlocked && (
                      <>
                        <button
                          onClick={() => onOpenPreview(job)}
                          className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-colors flex items-center space-x-1.5"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Protected Preview</span>
                        </button>

                        <button
                          onClick={() => onSendToSpooler(job.id)}
                          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-1.5"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Send to Spooler</span>
                        </button>
                      </>
                    )}

                    {job.status !== 'SHREDDED' && (
                      <button
                        onClick={() => onShredNow(job.id)}
                        className="p-2 rounded-xl bg-slate-900 hover:bg-red-950 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-500/40 transition-colors"
                        title="Instant Cryptographic Shred"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
