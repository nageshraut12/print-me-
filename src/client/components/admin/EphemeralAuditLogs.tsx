import React, { useEffect, useState } from 'react';
import { ShieldCheck, History, Trash2, KeyRound, Printer, HardDrive, RefreshCw } from 'lucide-react';
import { EphemeralAuditLog } from '../../../shared/types.js';

interface EphemeralAuditLogsProps {
  shopId: string;
}

export const EphemeralAuditLogs: React.FC<EphemeralAuditLogsProps> = ({ shopId }) => {
  const [logs, setLogs] = useState<EphemeralAuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/audit/logs?shopId=${shopId}`);
      if (res.ok) {
        const data = await res.json();
        setLogs(data);
      }
    } catch (e) {
      console.warn('Could not fetch audit logs:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 5000);
    return () => clearInterval(interval);
  }, [shopId]);

  const getEventIcon = (eventType: EphemeralAuditLog['eventType']) => {
    switch (eventType) {
      case 'FILE_SHREDDED':
      case 'SESSION_EXPIRED':
        return <Trash2 className="w-3.5 h-3.5 text-red-400" />;
      case 'SENT_TO_SPOOLER':
        return <Printer className="w-3.5 h-3.5 text-cyan-400" />;
      case 'TOKEN_VERIFIED':
        return <KeyRound className="w-3.5 h-3.5 text-emerald-400" />;
      case 'JOB_CREATED':
      default:
        return <HardDrive className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="font-extrabold text-white text-base sm:text-lg flex items-center">
            <History className="w-5 h-5 mr-2 text-emerald-400" />
            Ephemeral Cryptographic Audit Log
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable in-memory event trail with DoD 3-Pass shred verification
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          title="Refresh Logs"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
        {logs.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            No audit events recorded in this session yet.
          </div>
        ) : (
          logs.map((log) => (
            <div
              key={log.id}
              className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-3 flex items-start space-x-3 hover:border-slate-700 transition-colors"
            >
              <div className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                {getEventIcon(log.eventType)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200 uppercase text-[11px] tracking-wide">
                    {log.eventType.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5 font-sans break-words">
                  {log.details}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
