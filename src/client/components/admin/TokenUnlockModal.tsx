import React, { useState } from 'react';
import { KeyRound, CheckCircle2, X, AlertCircle, Lock } from 'lucide-react';

interface TokenUnlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: (token: string) => Promise<boolean>;
  shopId: string;
}

export const TokenUnlockModal: React.FC<TokenUnlockModalProps> = ({
  isOpen,
  onClose,
  onUnlock,
}) => {
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (token.trim().length !== 6) {
      setError('Please enter all 6 digits of the Print Token.');
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const success = await onUnlock(token.trim());
      if (success) {
        setToken('');
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Invalid or expired token.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative glow-emerald">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center justify-center mx-auto mb-4">
          <KeyRound className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-black text-white text-center">
          Unlock Print Session
        </h3>
        <p className="text-xs text-slate-400 text-center mt-1 mb-6">
          Ask the customer for the 6-digit Print Token displayed on their mobile screen
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2 text-center uppercase tracking-wider">
              6-Digit Customer Token
            </label>
            <input
              type="text"
              maxLength={6}
              value={token}
              onChange={(e) => {
                setToken(e.target.value.replace(/\D/g, ''));
                setError(null);
              }}
              placeholder="739421"
              autoFocus
              className="w-full bg-slate-950 border-2 border-slate-700 focus:border-emerald-400 rounded-2xl py-4 text-center text-3xl font-mono tracking-widest text-emerald-300 font-bold focus:outline-none transition-colors"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || token.length < 6}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Verifying & Decrypting in RAM...</span>
            ) : (
              <>
                <span>Unlock & Open Sandboxed Stream</span>
                <CheckCircle2 className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {error && (
          <div className="mt-4 flex items-center space-x-2 text-xs text-red-400 bg-red-950/40 border border-red-500/30 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-4 flex items-center justify-center space-x-1.5 text-[11px] text-slate-500">
          <Lock className="w-3 h-3 text-emerald-400" />
          <span>AES-256 decrypted exclusively inside volatile memory</span>
        </div>
      </div>
    </div>
  );
};
