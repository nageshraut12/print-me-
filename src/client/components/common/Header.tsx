import React from 'react';
import { ShieldCheck, Printer, Smartphone, LayoutDashboard, HelpCircle, Lock } from 'lucide-react';

interface HeaderProps {
  activeTab: 'user' | 'admin' | 'qr-stand' | 'architecture';
  setActiveTab: (tab: 'user' | 'admin' | 'qr-stand' | 'architecture') => void;
  isConnected: boolean;
  shreddedCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  isConnected,
  shreddedCount = 0,
}) => {
  return (
    <header className="border-b border-slate-800 bg-[#0b0f19]/90 backdrop-blur-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Privacy Badge */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('user')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Printer className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-lg tracking-tight text-white font-mono">
                  PRINT<span className="text-emerald-400">ME</span>
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3 mr-1" />
                  Zero Retention
                </span>
              </div>
              <p className="text-[10px] text-slate-400 hidden sm:block">
                Secure. Simple. Print.
              </p>
            </div>
          </div>

          {/* Navigation Mode Switcher */}
          <nav className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('user')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'user'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Customer Mobile</span>
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'admin'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Shop Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('qr-stand')}
              className={`hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'qr-stand'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Shop Standee QR</span>
            </button>

            <button
              onClick={() => setActiveTab('architecture')}
              className={`hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'architecture'
                  ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Security Flow</span>
            </button>
          </nav>

          {/* Right Status */}
          <div className="flex items-center space-x-3">
            <div className="hidden lg:flex items-center space-x-2 text-xs text-slate-400 border border-slate-800 bg-slate-900/60 px-2.5 py-1 rounded-lg">
              <Lock className="w-3 h-3 text-emerald-400" />
              <span>AES-256 Encrypted</span>
            </div>

            <div className="flex items-center space-x-1.5">
              <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`}></span>
              <span className="text-xs text-slate-400 font-mono hidden sm:inline">
                {isConnected ? 'LIVE WS' : 'OFFLINE'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
