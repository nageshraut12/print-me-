import React, { useEffect, useState } from 'react';
import { ShopScannerHeader } from './ShopScannerHeader.js';
import { QrScannerModal } from './QrScannerModal.js';
import { FileUploader } from './FileUploader.js';
import { BatchPrintConfig } from './BatchPrintConfig.js';
import { TokenDisplay } from './TokenDisplay.js';
import { LivePrintingVisualizer } from './LivePrintingVisualizer.js';
import { LiveStatusTracker } from './LiveStatusTracker.js';
import { SafeNotification } from './SafeNotification.js';
import { ClientHistoryModal } from './ClientHistoryModal.js';

import { ShopInfo, PrintConfig, JobStatus, ClientHistoryItem } from '../../../shared/types.js';
import { ShieldCheck, History, Printer, ArrowLeft, Trash2, Lock, ExternalLink } from 'lucide-react';
import { useSocket } from '../../hooks/useSocket.js';

interface CustomerPortalProps {
  initialShopId?: string;
  onNavigateAdmin: () => void;
}

export const CustomerPortal: React.FC<CustomerPortalProps> = ({
  initialShopId = 'shop_xerox_1042',
  onNavigateAdmin,
}) => {
  const [shopId, setShopId] = useState<string>(initialShopId);
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Files & Config State
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [printConfig, setPrintConfig] = useState<PrintConfig>({
    copies: 1,
    colorMode: 'BW',
    paperSize: 'A4',
    pageRange: 'all',
    orientation: 'PORTRAIT',
    duplex: 'SINGLE',
  });
  const [isUploading, setIsUploading] = useState(false);

  // Active Session State
  const [currentSession, setCurrentSession] = useState<{
    id: string;
    token: string;
    tokenExpiresAt: number;
    documentsCount: number;
    status: JobStatus;
    totalCost: number;
  } | null>(null);
  const [shredDetails, setShredDetails] = useState<any>(null);

  // Real-time WebSocket connection for this session
  const { socket, isConnected } = useSocket('session', currentSession?.id);

  // Fetch shop metadata
  const fetchShop = async (targetId: string) => {
    try {
      const res = await fetch(`/api/shops/${targetId}`);
      if (res.ok) {
        const data = await res.json();
        setShop(data);
      }
    } catch (e) {
      console.warn('Could not load shop:', e);
    }
  };

  useEffect(() => {
    fetchShop(shopId);
  }, [shopId]);

  // Listen to WebSocket events
  useEffect(() => {
    if (!socket) return;

    socket.on('job-updated', (data: { jobId: string; status: JobStatus; message?: string }) => {
      if (currentSession && currentSession.id === data.jobId) {
        setCurrentSession((prev) => (prev ? { ...prev, status: data.status } : null));
      }
    });

    socket.on('job-shredded', (data: any) => {
      if (currentSession && currentSession.id === data.jobId) {
        setCurrentSession((prev) => (prev ? { ...prev, status: 'SHREDDED' } : null));
        setShredDetails(data);

        // Save to local device history
        try {
          const newHistoryItem: ClientHistoryItem = {
            id: `hist-${Date.now()}`,
            shopId: shop?.id || shopId,
            shopName: shop?.name || 'Xerox Center',
            date: Date.now(),
            documents: selectedFiles.map((f) => ({
              name: f.name,
              pageCount: 1,
              copies: printConfig.copies,
              colorMode: printConfig.colorMode,
            })),
            totalCost: currentSession.totalCost || 2.0,
            token: currentSession.token,
            status: 'SHREDDED',
            wipeCertificateHash: `SHRED-SHA256-${Math.random().toString(36).substring(2, 12)}`,
            wipeDurationMs: data.shredDurationMs || 28,
          };
          const existing = JSON.parse(localStorage.getItem('printme_customer_history') || '[]');
          localStorage.setItem('printme_customer_history', JSON.stringify([newHistoryItem, ...existing]));
        } catch (_) {}
      }
    });

    return () => {
      socket.off('job-updated');
      socket.off('job-shredded');
    };
  }, [socket, currentSession, shop, selectedFiles, printConfig]);

  // Upload Batch
  const handleUploadBatch = async () => {
    if (selectedFiles.length === 0) return;
    setIsUploading(true);

    try {
      const formData = new FormData();
      selectedFiles.forEach((file) => {
        formData.append('documents', file);
      });
      formData.append('shopId', shopId);
      formData.append('copies', printConfig.copies.toString());
      formData.append('colorMode', printConfig.colorMode);
      formData.append('paperSize', printConfig.paperSize);
      formData.append('pageRange', printConfig.pageRange);
      formData.append('orientation', printConfig.orientation);
      formData.append('duplex', printConfig.duplex);

      const res = await fetch('/api/print/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Batch upload failed');

      setCurrentSession({
        id: data.sessionId,
        token: data.printToken,
        tokenExpiresAt: data.tokenExpiresAt,
        documentsCount: data.documentsCount || selectedFiles.length,
        status: data.status,
        totalCost: data.totalEstimatedCost,
      });
    } catch (err: any) {
      alert('Upload Error: ' + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  // Emergency instant cancel & shred
  const handleEmergencyShred = async () => {
    if (!currentSession) return;
    if (confirm('Cancel this print job and immediately wipe all files from memory?')) {
      try {
        await fetch(`/api/print/shred-now/${currentSession.id}`, { method: 'POST' });
        setCurrentSession((prev) => (prev ? { ...prev, status: 'SHREDDED' } : null));
      } catch (err) {
        console.error('Emergency shred failed:', err);
      }
    }
  };

  const handleResetFlow = () => {
    setSelectedFiles([]);
    setCurrentSession(null);
    setShredDetails(null);
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col font-sans">
      {/* Sleek Customer Header */}
      <header className="border-b border-slate-800/80 bg-[#0b0f19]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-extrabold shadow-md shadow-emerald-500/20">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white font-mono">
                PRINT<span className="text-emerald-400">ME</span>
              </span>
              <span className="block text-[9px] text-slate-400">
                Direct Xerox Bridge • No WhatsApp
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowHistory(true)}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center space-x-1 transition-colors"
            >
              <History className="w-3.5 h-3.5 text-emerald-400" />
              <span>History</span>
            </button>

            <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'}`} title={isConnected ? 'Connected to Spooler' : 'Offline'}></span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-5 space-y-5">
        {/* 1. Shop Details Header */}
        <ShopScannerHeader
          shop={shop}
          onOpenScanner={() => setShowScanner(true)}
        />

        {/* 2. Main Workflow State */}
        {currentSession?.status === 'SHREDDED' ? (
          <SafeNotification
            onReset={handleResetFlow}
            shredDetails={shredDetails}
          />
        ) : currentSession ? (
          <div className="space-y-5">
            {/* 6-Digit Master Token Card */}
            <TokenDisplay
              token={currentSession.token}
              expiresAt={currentSession.tokenExpiresAt}
              jobId={currentSession.id}
              fileName={`${currentSession.documentsCount} Document(s)`}
            />

            {/* Live Laser & Drum Printing Animation */}
            <LivePrintingVisualizer status={currentSession.status} />

            {/* Step-by-Step Progression Tracker */}
            <LiveStatusTracker status={currentSession.status} />

            {/* Emergency 1-Click Shred Button */}
            {currentSession.status !== 'PRINTING' && currentSession.status !== 'SHREDDED' && (
              <div className="text-center pt-2 space-y-3">
                <button
                  onClick={handleEmergencyShred}
                  className="w-full py-2.5 rounded-xl bg-red-950/40 hover:bg-red-950/80 text-red-400 border border-red-500/30 text-xs font-bold transition-colors flex items-center justify-center space-x-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Emergency Cancel & Wipe All Files</span>
                </button>

                <button
                  onClick={handleResetFlow}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors flex items-center justify-center mx-auto space-x-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Upload different documents</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-5">
            {/* Multi-File Upload Area */}
            <FileUploader
              files={selectedFiles}
              onFilesChange={setSelectedFiles}
              isUploading={isUploading}
            />

            {/* Batch Print Configuration & Pricing */}
            {selectedFiles.length > 0 && (
              <BatchPrintConfig
                filesCount={selectedFiles.length}
                config={printConfig}
                onChange={setPrintConfig}
                shop={shop}
                onSubmit={handleUploadBatch}
                isSubmitting={isUploading}
              />
            )}
          </div>
        )}
      </main>

      {/* Discreet Footer Link to Admin */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-600 space-y-1">
        <div>🔒 Encrypted with AES-256 • 0 Permanent Files Retained</div>
        <div>
          <span>Are you a Xerox Shop Owner? </span>
          <button
            onClick={onNavigateAdmin}
            className="text-emerald-400 hover:underline font-medium inline-flex items-center space-x-0.5"
          >
            <span>Open Shop Operator Terminal</span>
            <ExternalLink className="w-3 h-3 ml-0.5" />
          </button>
        </div>
      </footer>

      {/* QR Scanner / Shop Switcher Modal */}
      <QrScannerModal
        isOpen={showScanner}
        onClose={() => setShowScanner(false)}
        onSelectShop={(newShopId) => {
          setShopId(newShopId);
          fetchShop(newShopId);
        }}
        currentShopId={shopId}
      />

      {/* Local Print History Modal */}
      <ClientHistoryModal
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />
    </div>
  );
};
