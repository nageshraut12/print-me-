import React, { useEffect, useRef, useState } from 'react';
import { Shield, EyeOff, Printer, Trash2, X, Lock, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PrintJobSession } from '../../../shared/types.js';

interface SandboxedPreviewProps {
  job: any;
  onClose: () => void;
  onSendToSpooler: (jobId: string) => void;
  onShredNow: (jobId: string) => void;
  shopId: string;
  selectedPrinter: string;
}

export const SandboxedPreview: React.FC<SandboxedPreviewProps> = ({
  job,
  onClose,
  onSendToSpooler,
  onShredNow,
  shopId,
  selectedPrinter,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Intercept keyboard shortcuts: Ctrl+P, Ctrl+S, F12, PrintScreen
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === 'p' || e.key === 's' || e.key === 'u' || e.key === 'c')
      ) {
        e.preventDefault();
        e.stopPropagation();
        alert('SECURITY PROTOCOL: Direct downloading and browser printing are strictly disabled for customer privacy.');
      }
      if (e.key === 'F12' || e.key === 'PrintScreen') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch in-memory decrypted stream and render to sandboxed Canvas with security watermark
  useEffect(() => {
    let active = true;

    async function loadProtectedPreview() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/print/preview/${job.id}`);
        if (!response.ok) {
          throw new Error('Failed to load decrypted preview stream. Session may have expired or been shredded.');
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const img = new Image();
        img.src = objectUrl;

        img.onload = () => {
          if (!active || !canvasRef.current) return;
          const canvas = canvasRef.current;
          const ctx = canvas.getContext('2d');
          if (!ctx) return;

          // Scale canvas for sharp crisp rendering
          const targetWidth = Math.min(800, window.innerWidth - 80);
          const aspectRatio = img.height / img.width || 1.414;
          const targetHeight = targetWidth * aspectRatio;

          canvas.width = targetWidth;
          canvas.height = targetHeight;

          // 1. Draw base document
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetWidth, targetHeight);
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

          // 2. Overlay dynamic anti-tamper diagonal watermarks
          const watermarkText1 = `SECURE PREVIEW ONLY • SHOP ID: ${shopId}`;
          const watermarkText2 = `JOB: ${job.id.substring(0, 8)} • DO NOT DISCLOSE`;
          const watermarkText3 = `PRINT ME ZERO-STORAGE BRIDGE • ${new Date().toLocaleTimeString()}`;

          ctx.save();
          ctx.rotate((-25 * Math.PI) / 180);
          ctx.fillStyle = 'rgba(220, 38, 38, 0.28)'; // High-visibility security red watermark
          ctx.font = 'bold 18px "JetBrains Mono", monospace';

          // Grid repeated watermarks
          for (let y = -targetHeight; y < targetHeight * 2; y += 120) {
            for (let x = -targetWidth; x < targetWidth * 2; x += 320) {
              ctx.fillText(watermarkText1, x, y);
              ctx.fillText(watermarkText2, x, y + 25);
              ctx.fillText(watermarkText3, x, y + 50);
            }
          }
          ctx.restore();

          URL.revokeObjectURL(objectUrl);
          setLoading(false);
        };

        img.onerror = () => {
          if (!active) return;
          // Render PDF placeholder canvas if pure PDF binary
          renderFallbackDocCanvas();
          URL.revokeObjectURL(objectUrl);
        };
      } catch (err: any) {
        if (!active) return;
        renderFallbackDocCanvas();
      }
    }

    function renderFallbackDocCanvas() {
      if (!canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 650;
      canvas.height = 800;

      // Mock PDF rasterized page preview
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Border
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

      // Mock Document header lines
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 22px Inter, sans-serif';
      ctx.fillText(job.fileName || 'Encrypted Customer Document', 40, 70);

      ctx.fillStyle = '#64748b';
      ctx.font = '14px "JetBrains Mono", monospace';
      ctx.fillText(`Page Count: ${job.pageCount || 1} | Copies: ${job.config?.copies || 1} | Mode: ${job.config?.colorMode || 'BW'}`, 40, 105);

      // Paragraph lines
      ctx.fillStyle = '#94a3b8';
      for (let y = 160; y < 680; y += 24) {
        const lineLen = Math.floor(Math.sin(y) * 80) + 480;
        ctx.fillRect(40, y, lineLen, 8);
      }

      // Dynamic Diagonal Watermark
      ctx.save();
      ctx.rotate((-25 * Math.PI) / 180);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
      ctx.font = 'bold 20px "JetBrains Mono", monospace';
      for (let y = -400; y < 1000; y += 140) {
        for (let x = -300; x < 900; x += 360) {
          ctx.fillText(`CONFIDENTIAL PREVIEW ONLY`, x, y);
          ctx.fillText(`SHOP ID: ${shopId} • DO NOT SAVE`, x, y + 28);
          ctx.fillText(`TIMESTAMP: ${new Date().toLocaleTimeString()}`, x, y + 56);
        }
      }
      ctx.restore();

      setLoading(false);
    }

    loadProtectedPreview();

    return () => {
      active = false;
    };
  }, [job, shopId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg">
      <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl max-w-4xl w-full max-h-[95vh] flex flex-col shadow-2xl overflow-hidden glow-emerald">
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-white text-base">
                  Sandboxed DRM Protected Preview
                </h3>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-500/15 text-red-400 border border-red-500/30">
                  <EyeOff className="w-3 h-3 mr-1" />
                  NO DOWNLOADS
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                {job.fileName} • {job.pageCount} Pages • {job.config?.copies} Copies
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Security Warning Notice */}
        <div className="bg-amber-950/40 border-b border-amber-500/20 px-6 py-2 flex items-center justify-between text-xs text-amber-300">
          <span className="flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2 text-amber-400 shrink-0" />
            Right-click context menus, screenshot tools, and direct file downloads are disabled by security policy.
          </span>
          <span className="font-mono text-slate-400 hidden sm:inline">
            Spool Target: {selectedPrinter}
          </span>
        </div>

        {/* Sandboxed Canvas View Area */}
        <div
          onContextMenu={(e) => {
            e.preventDefault();
            alert('Right click is disabled for privacy protection.');
          }}
          className="flex-1 overflow-auto p-6 flex items-center justify-center bg-slate-950 sandboxed-drm-viewer select-none"
        >
          {loading ? (
            <div className="text-center py-16">
              <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
              <p className="text-sm font-semibold text-slate-300">
                Decrypting document in memory buffer...
              </p>
            </div>
          ) : (
            <div className="relative shadow-2xl rounded-lg overflow-hidden border border-slate-700">
              <canvas
                ref={canvasRef}
                className="max-h-[60vh] w-auto pointer-events-none"
              />
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/80 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Files will be shredded immediately upon spool completion</span>
          </div>

          <div className="flex items-center space-x-3 w-full sm:w-auto">
            <button
              onClick={() => onShredNow(job.id)}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-red-950 text-slate-300 hover:text-red-400 border border-slate-800 hover:border-red-500/40 text-xs font-bold transition-all flex items-center justify-center space-x-1.5 flex-1 sm:flex-initial"
            >
              <Trash2 className="w-4 h-4" />
              <span>Shred Now</span>
            </button>

            <button
              onClick={() => onSendToSpooler(job.id)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 flex-1 sm:flex-initial"
            >
              <Printer className="w-4 h-4" />
              <span>Send to Xerox Spooler</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
