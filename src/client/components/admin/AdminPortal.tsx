import React, { useEffect, useState } from 'react';
import { IncomingJobQueue } from './IncomingJobQueue.js';
import { TokenUnlockModal } from './TokenUnlockModal.js';
import { SandboxedPreview } from './SandboxedPreview.js';
import { PrinterSelector } from './PrinterSelector.js';
import { EphemeralAuditLogs } from './EphemeralAuditLogs.js';
import { PrivacyMetrics } from './PrivacyMetrics.js';
import { ShopProfileEditor } from './ShopProfileEditor.js';
import { PrintAnalyticsCard } from './PrintAnalyticsCard.js';
import { ShopQrCard } from './ShopQrCard.js';
import { AdminAuthModal } from './AdminAuthModal.js';

import { ShopInfo, SystemHealthStats } from '../../../shared/types.js';
import { useSocket } from '../../hooks/useSocket.js';
import {
  Printer,
  LayoutDashboard,
  BarChart3,
  Store,
  QrCode,
  Cpu,
  History,
  LogOut,
  Bell,
  BellOff,
  ShieldCheck,
  Smartphone,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

interface AdminPortalProps {
  initialShopId?: string;
  onNavigateCustomer: () => void;
}

export const AdminPortal: React.FC<AdminPortalProps> = ({
  initialShopId = 'shop_xerox_1042',
  onNavigateCustomer,
}) => {
  const [shopId, setShopId] = useState<string>(initialShopId);
  const [shop, setShop] = useState<ShopInfo | null>(null);
  const [activeTab, setActiveTab] = useState<'queue' | 'analytics' | 'profile' | 'standee' | 'spoolers' | 'audit'>('queue');

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [operatorName, setOperatorName] = useState<string>('Master Xerox Operator');

  // Queue & Print Actions State
  const [jobs, setJobs] = useState<any[]>([]);
  const [selectedPrinter, setSelectedPrinter] = useState<string>('Xerox WorkCentre 7845 (Direct Spooler)');
  const [activeUnlockJobId, setActiveUnlockJobId] = useState<string | null>(null);
  const [previewJob, setPreviewJob] = useState<any | null>(null);
  const [audioAlerts, setAudioAlerts] = useState<boolean>(true);

  // WebSocket Subscription
  const { socket, isConnected, stats } = useSocket('shop', shopId);

  // Play audio chime for incoming requests
  const playAlertChime = () => {
    if (!audioAlerts) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (_) {}
  };

  // Fetch shop metadata
  const fetchShop = async () => {
    try {
      const res = await fetch(`/api/shops/${shopId}`);
      if (res.ok) {
        const data = await res.json();
        setShop(data);
      }
    } catch (e) {
      console.warn('Could not fetch shop metadata:', e);
    }
  };

  // Fetch shop queue
  const fetchQueue = async () => {
    try {
      const res = await fetch(`/api/print/shop-queue/${shopId}`);
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (e) {
      console.warn('Could not fetch queue:', e);
    }
  };

  useEffect(() => {
    fetchShop();
    fetchQueue();
    const interval = setInterval(fetchQueue, 4000);
    return () => clearInterval(interval);
  }, [shopId]);

  // WebSocket listeners
  useEffect(() => {
    if (!socket) return;

    socket.on('job-created', () => {
      fetchQueue();
      playAlertChime();
    });

    socket.on('job-updated', () => {
      fetchQueue();
    });

    socket.on('job-shredded', (data: any) => {
      fetchQueue();
      if (previewJob && previewJob.id === data.jobId) {
        setPreviewJob(null);
      }
    });

    socket.on('shop-profile-updated', (updatedShop: ShopInfo) => {
      setShop(updatedShop);
    });

    return () => {
      socket.off('job-created');
      socket.off('job-updated');
      socket.off('job-shredded');
      socket.off('shop-profile-updated');
    };
  }, [socket, previewJob, audioAlerts]);

  // Unlock with 6-digit OTP Token
  const handleUnlockWithToken = async (token: string): Promise<boolean> => {
    const res = await fetch('/api/print/verify-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shopId, token }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to unlock token');
    }

    await fetchQueue();
    setPreviewJob(data.job);
    return true;
  };

  // Send Direct to Spooler
  const handleSendToSpooler = async (jobId: string) => {
    try {
      const res = await fetch(`/api/print/send-spooler/${jobId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ printerName: selectedPrinter }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Spooler failed');

      await fetchQueue();
      await fetchShop();
      if (previewJob && previewJob.id === jobId) {
        setPreviewJob(null);
      }
    } catch (err: any) {
      alert('Spooler Error: ' + err.message);
    }
  };

  // Immediate Shred
  const handleShredNow = async (jobId: string) => {
    try {
      const res = await fetch(`/api/print/shred-now/${jobId}`, { method: 'POST' });
      if (res.ok) {
        await fetchQueue();
        await fetchShop();
        if (previewJob && previewJob.id === jobId) {
          setPreviewJob(null);
        }
      }
    } catch (err: any) {
      alert('Shred Error: ' + err.message);
    }
  };

  const handleLogout = () => {
    if (confirm('Log out from Xerox Shop Operator Terminal?')) {
      setIsAuthenticated(false);
      setShowAuthModal(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex font-sans">
      {/* Desktop Left Sidebar */}
      <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col shrink-0 hidden md:flex">
        {/* Brand Banner */}
        <div className="p-5 border-b border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-black font-black shadow-lg shadow-emerald-500/20">
            <Printer className="w-5 h-5" />
          </div>
          <div>
            <span className="font-mono font-black text-lg tracking-tight text-white">
              PRINT<span className="text-emerald-400">ME</span>
            </span>
            <span className="block text-[10px] text-emerald-400 font-bold uppercase tracking-wider">
              Operator Terminal
            </span>
          </div>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="p-3 space-y-1.5 flex-1">
          <button
            onClick={() => setActiveTab('queue')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'queue'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <div className="flex items-center space-x-2.5">
              <LayoutDashboard className="w-4 h-4" />
              <span>Live Print Queue</span>
            </div>
            {jobs.filter((j) => j.status !== 'SHREDDED').length > 0 && (
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${activeTab === 'queue' ? 'bg-black text-emerald-300' : 'bg-emerald-500/20 text-emerald-400'}`}>
                {jobs.filter((j) => j.status !== 'SHREDDED').length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'analytics'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Print Analytics (B&W/Color)</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'profile'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>Shop Profile & Rates</span>
          </button>

          <button
            onClick={() => setActiveTab('standee')}
            className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'standee'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <QrCode className="w-4 h-4" />
            <span>Permanent QR Standee</span>
          </button>

          <button
            onClick={() => setActiveTab('spoolers')}
            className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'spoolers'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>Printer Drivers & Spoolers</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`w-full flex items-center space-x-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'audit'
                ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-black'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>DoD 3-Pass Audit Trail</span>
          </button>
        </nav>

        {/* Customer View Quick Switcher in Sidebar */}
        <div className="p-3 border-t border-slate-900 space-y-2">
          <button
            onClick={onNavigateCustomer}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-between border border-slate-800 transition-colors"
          >
            <div className="flex items-center space-x-2">
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Customer Mobile Tab</span>
            </div>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </button>

          <button
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl text-slate-500 hover:text-red-400 hover:bg-red-950/30 text-xs font-semibold flex items-center space-x-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-3">
            <h2 className="font-extrabold text-white text-base truncate">
              {shop?.name || 'Campus Express Xerox'}
            </h2>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <ShieldCheck className="w-3.5 h-3.5 mr-1" />
              Direct Driver Spooler
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {/* Audio Alert Toggle */}
            <button
              onClick={() => setAudioAlerts(!audioAlerts)}
              className={`p-2 rounded-xl border text-xs font-semibold transition-colors flex items-center space-x-1.5 ${
                audioAlerts
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30'
                  : 'bg-slate-900 text-slate-500 border-slate-800'
              }`}
              title={audioAlerts ? 'Audio alert chime ON' : 'Audio chime MUTED'}
            >
              {audioAlerts ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
              <span className="hidden sm:inline">{audioAlerts ? 'Chime ON' : 'Muted'}</span>
            </button>

            {/* Live Socket Status */}
            <div className="flex items-center space-x-1.5 text-xs font-mono text-slate-400">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></span>
              <span className="hidden sm:inline">{isConnected ? 'SPOOLER LIVE' : 'OFFLINE'}</span>
            </div>

            {/* Mobile Tab Switcher */}
            <div className="flex md:hidden items-center space-x-1 bg-slate-900 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('queue')}
                className={`p-1.5 rounded-lg text-xs ${activeTab === 'queue' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400'}`}
              >
                Queue
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`p-1.5 rounded-lg text-xs ${activeTab === 'analytics' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400'}`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('profile')}
                className={`p-1.5 rounded-lg text-xs ${activeTab === 'profile' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400'}`}
              >
                Profile
              </button>
            </div>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-6 overflow-y-auto space-y-6 max-w-7xl w-full mx-auto">
          {/* Tab 1: Live Incoming Queue */}
          {activeTab === 'queue' && (
            <div className="space-y-6">
              <PrivacyMetrics stats={stats} />

              <IncomingJobQueue
                jobs={jobs}
                onOpenUnlockModal={(jobId) => setActiveUnlockJobId(jobId)}
                onOpenPreview={(job) => setPreviewJob(job)}
                onSendToSpooler={handleSendToSpooler}
                onShredNow={handleShredNow}
                selectedPrinter={selectedPrinter}
              />
            </div>
          )}

          {/* Tab 2: Print Analytics & Counters */}
          {activeTab === 'analytics' && (
            <PrintAnalyticsCard
              analytics={shop?.stats || null}
              stats={stats}
            />
          )}

          {/* Tab 3: Shop Profile & Rates */}
          {activeTab === 'profile' && (
            <ShopProfileEditor
              shop={shop}
              onProfileUpdated={(updated) => setShop(updated)}
            />
          )}

          {/* Tab 4: Standee QR Card */}
          {activeTab === 'standee' && (
            <div className="max-w-md mx-auto py-4">
              <ShopQrCard shop={shop} />
            </div>
          )}

          {/* Tab 5: Spoolers & Drivers */}
          {activeTab === 'spoolers' && (
            <div className="max-w-3xl space-y-6">
              <PrinterSelector
                shopId={shopId}
                selectedPrinter={selectedPrinter}
                onSelectPrinter={setSelectedPrinter}
              />
            </div>
          )}

          {/* Tab 6: Audit Logs */}
          {activeTab === 'audit' && (
            <div className="max-w-4xl space-y-6">
              <EphemeralAuditLogs shopId={shopId} />
            </div>
          )}
        </main>
      </div>

      {/* 6-Digit Token Unlock Modal */}
      <TokenUnlockModal
        isOpen={Boolean(activeUnlockJobId)}
        onClose={() => setActiveUnlockJobId(null)}
        onUnlock={handleUnlockWithToken}
        shopId={shopId}
      />

      {/* Sandboxed DRM Preview */}
      {previewJob && (
        <SandboxedPreview
          job={previewJob}
          onClose={() => setPreviewJob(null)}
          onSendToSpooler={handleSendToSpooler}
          onShredNow={handleShredNow}
          shopId={shopId}
          selectedPrinter={selectedPrinter}
        />
      )}

      {/* Phone OTP Login Modal */}
      <AdminAuthModal
        isOpen={showAuthModal}
        onSuccess={(auth) => {
          setIsAuthenticated(true);
          setShowAuthModal(false);
          setShopId(auth.shopId);
        }}
      />
    </div>
  );
};
