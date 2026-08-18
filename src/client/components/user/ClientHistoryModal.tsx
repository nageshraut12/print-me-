import React, { useEffect, useState } from 'react';
import { History, ShieldCheck, Trash2, X, FileText, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { ClientHistoryItem } from '../../../shared/types.js';

interface ClientHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ClientHistoryModal: React.FC<ClientHistoryModalProps> = ({ isOpen, onClose }) => {
  const [history, setHistory] = useState<ClientHistoryItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      try {
        const stored = localStorage.getItem('printme_customer_history');
        if (stored) {
          setHistory(JSON.parse(stored));
        } else {
          // Demo initial entries for demonstration
          const sample: ClientHistoryItem[] = [
            {
              id: 'hist-1',
              shopId: 'shop_xerox_1042',
              shopName: 'Campus Express Xerox & Cyber-Print',
              date: Date.now() - 1000 * 60 * 45, // 45 mins ago
              documents: [
                { name: 'Identity_Verification_Pass.pdf', pageCount: 2, copies: 1, colorMode: 'BW' },
                { name: 'Semester_Registration_Form.pdf', pageCount: 1, copies: 2, colorMode: 'BW' }
              ],
              totalCost: 6.00,
              token: '489102',
              status: 'SHREDDED',
              wipeCertificateHash: 'SHRED-SHA256-e9b4c029dfa7114',
              wipeDurationMs: 24,
            }
          ];
          setHistory(sample);
          localStorage.setItem('printme_customer_history', JSON.stringify(sample));
        }
      } catch (_) {}
    }
  }, [isOpen]);

  const handleClearHistory = () => {
    localStorage.removeItem('printme_customer_history');
    setHistory([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden glow-emerald">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">
                Your Print & Shred Certificates
              </h3>
              <p className="text-xs text-slate-400">
                Local cryptographic proof of past data destructions
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List Content */}
        <div className="p-5 overflow-y-auto space-y-3 flex-1">
          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <FileText className="w-12 h-12 mx-auto mb-2 text-slate-700" />
              <p className="text-xs font-semibold">No past print history on this device.</p>
              <p className="text-[11px] text-slate-600 mt-0.5">Completed jobs with cryptographic wipe receipts appear here.</p>
            </div>
          ) : (
            history.map((item) => (
              <div
                key={item.id}
                className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2 hover:border-emerald-500/30 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-white text-xs">
                      {item.shopName}
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      {new Date(item.date).toLocaleString()}
                    </span>
                  </div>

                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    <ShieldCheck className="w-3 h-3 mr-1" />
                    Wiped ({item.wipeDurationMs}ms)
                  </span>
                </div>

                {/* Documents */}
                <div className="bg-slate-900/60 rounded-xl p-2.5 space-y-1 text-xs">
                  {item.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between text-slate-300">
                      <span className="truncate max-w-[200px] text-[11px]">{doc.name}</span>
                      <span className="font-mono text-[10px] text-slate-400 shrink-0">
                        {doc.pageCount} pgs • {doc.copies}x • {doc.colorMode}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Certificate Hash Proof */}
                <div className="pt-1 flex items-center justify-between text-[10px] text-slate-500 font-mono">
                  <span className="truncate max-w-[200px]">Cert: {item.wipeCertificateHash}</span>
                  <span className="font-bold text-emerald-400 font-sans">${item.totalCost.toFixed(2)}</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {history.length > 0 && (
          <div className="p-4 border-t border-slate-800 bg-slate-950/80 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">Stored on your browser only</span>
            <button
              onClick={handleClearHistory}
              className="text-xs text-red-400 hover:text-red-300 flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
