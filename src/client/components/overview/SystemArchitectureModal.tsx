import React from 'react';
import { ShieldCheck, Lock, Trash2, Smartphone, LayoutDashboard, Cpu, CheckCircle2, AlertOctagon, Sparkles, ArrowRight } from 'lucide-react';

export const SystemArchitectureModal: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-8 py-4">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-950 border border-emerald-500/30 rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
        <div className="max-w-2xl">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>CYBER-SECURITY ARCHITECTURE SPECIFICATION</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
            Print Me: Secure. Simple. Print.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
            A zero-knowledge, zero-retention printing bridge connecting mobile users directly to physical Xerox spoolers without exposing files to shop computers or leaving permanent digital footprints.
          </p>
        </div>
      </div>

      {/* Problem vs Solution Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Problem Card */}
        <div className="bg-red-950/20 border border-red-500/30 rounded-3xl p-6 shadow-xl">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 text-red-400 border border-red-500/30 flex items-center justify-center font-black">
              <AlertOctagon className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">
              The Traditional Problem
            </h3>
          </div>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-bold">•</span>
              <span>Users email or WhatsApp sensitive Aadhaar/PAN/passports/contracts to shop operators.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-bold">•</span>
              <span>Shop computers download and permanently store thousands of customer files in "Downloads" folders.</span>
            </li>
            <li className="flex items-start space-x-2">
              <span className="text-red-400 font-bold">•</span>
              <span>Unencrypted local disks create severe identity theft and data leak vulnerabilities.</span>
            </li>
          </ul>
        </div>

        {/* Solution Card */}
        <div className="bg-emerald-950/20 border border-emerald-500/40 rounded-3xl p-6 shadow-xl glow-emerald-sm">
          <div className="flex items-center space-x-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white">
              The "Print Me" Solution
            </h3>
          </div>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-300">
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Direct QR code scan unlocks a browser session without app downloads or contact sharing.</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>AES-256-GCM encryption in transit and ephemeral in-memory buffering at rest.</span>
            </li>
            <li className="flex items-start space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>Automatic DoD 3-pass file shredding upon spool completion or 10-minute timeout.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* 6-Step Workflow Diagram Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <h3 className="font-extrabold text-white text-lg mb-6 flex items-center">
          <Cpu className="w-5 h-5 mr-2 text-emerald-400" />
          End-to-End Cryptographic Workflow
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              step: '01',
              title: 'Scan Shop QR',
              desc: 'Customer scans dynamic shop standee to connect to the verified Xerox center.',
            },
            {
              step: '02',
              title: 'AES-256 Upload',
              desc: 'Document is encrypted in memory and staged in a secure ephemeral vault.',
            },
            {
              step: '03',
              title: '6-Digit Token OTP',
              desc: 'System generates single-use 10-minute token displayed on user screen.',
            },
            {
              step: '04',
              title: 'Operator Verification',
              desc: 'Operator inputs token to unlock a sandboxed, watermarked DRM canvas preview.',
            },
            {
              step: '05',
              title: 'Direct OS Spooling',
              desc: 'Payload streams directly to physical printer driver without browser "Save As".',
            },
            {
              step: '06',
              title: '3-Pass DoD Shred',
              desc: 'Zeros, ones, & crypto noise overwrite raw bytes before unlink. User receives safety alert.',
            },
          ].map((item) => (
            <div key={item.step} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 relative">
              <span className="font-mono text-2xl font-black text-emerald-500/40 absolute top-3 right-3">
                {item.step}
              </span>
              <h4 className="font-bold text-white text-sm mb-1">
                {item.title}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
