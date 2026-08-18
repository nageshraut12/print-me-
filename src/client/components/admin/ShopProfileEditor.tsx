import React, { useState } from 'react';
import { ShopInfo } from '../../../shared/types.js';
import { Store, MapPin, Phone, DollarSign, Clock, CreditCard, Save, CheckCircle2, AlertCircle } from 'lucide-react';

interface ShopProfileEditorProps {
  shop: ShopInfo | null;
  onProfileUpdated: (updatedShop: ShopInfo) => void;
}

export const ShopProfileEditor: React.FC<ShopProfileEditorProps> = ({
  shop,
  onProfileUpdated,
}) => {
  const [name, setName] = useState(shop?.name || 'Campus Express Xerox & Cyber-Print');
  const [phoneNumber, setPhoneNumber] = useState(shop?.phoneNumber || '+1 (800) 555-0199');
  const [address, setAddress] = useState(shop?.address || 'Building 4B, Innovation Plaza, Tech District');
  const [pricePerBwPage, setPricePerBwPage] = useState(shop?.pricePerBwPage?.toString() || '2.00');
  const [pricePerColorPage, setPricePerColorPage] = useState(shop?.pricePerColorPage?.toString() || '10.00');
  const [operatingHours, setOperatingHours] = useState(shop?.operatingHours || '08:00 AM - 10:00 PM (Mon - Sat)');
  const [upiPaymentId, setUpiPaymentId] = useState(shop?.upiPaymentId || 'campusprint@upi');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shop) return;
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/shops/${shop.id}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phoneNumber,
          address,
          pricePerBwPage: parseFloat(pricePerBwPage),
          pricePerColorPage: parseFloat(pricePerColorPage),
          operatingHours,
          upiPaymentId,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      setSuccessMsg('Shop profile and printing rates saved successfully!');
      onProfileUpdated(data.shop);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl max-w-3xl">
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-5 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
          <Store className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-lg font-black text-white">
            Shop Information & Pricing Rates
          </h3>
          <p className="text-xs text-slate-400">
            Configure how your print center appears to mobile customers and set per-page tariffs
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Row 1: Shop Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <Store className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Shop / Print Center Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <Phone className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Admin Phone Number (OTP Login)
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
              required
            />
          </div>
        </div>

        {/* Row 2: Address & Operating Hours */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Store Address & Landmark
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
              Operating Hours
            </label>
            <input
              type="text"
              value={operatingHours}
              onChange={(e) => setOperatingHours(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
              required
            />
          </div>
        </div>

        {/* Row 3: Pricing Rates (B&W vs Color) */}
        <div className="p-4 bg-slate-950 border border-slate-800/80 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center">
            <DollarSign className="w-4 h-4 mr-1 text-emerald-400" />
            Customer Pricing Tariffs ($ / Page)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Black & White Rate (per side):
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-xs text-slate-500">$</span>
                <input
                  type="number"
                  step="0.10"
                  min="0.10"
                  value={pricePerBwPage}
                  onChange={(e) => setPricePerBwPage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-4 py-2 text-xs text-white font-mono font-bold focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Color Rate (per side):
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-xs text-slate-500">$</span>
                <input
                  type="number"
                  step="0.50"
                  min="0.50"
                  value={pricePerColorPage}
                  onChange={(e) => setPricePerColorPage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-4 py-2 text-xs text-emerald-400 font-mono font-bold focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Row 4: Settlement / Payment ID */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center">
            <CreditCard className="w-3.5 h-3.5 mr-1.5 text-emerald-400" />
            UPI / Instant Payment ID (Optional for Digital Settlements)
          </label>
          <input
            type="text"
            value={upiPaymentId}
            onChange={(e) => setUpiPaymentId(e.target.value)}
            placeholder="e.g. yourshop@upi"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 p-3.5 rounded-xl">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-950/40 border border-red-500/30 p-3.5 rounded-xl">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Save Button */}
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-extrabold text-xs shadow-lg shadow-emerald-500/20 transition-all flex items-center space-x-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{saving ? 'Saving Profile...' : 'Save Changes & Update Rates'}</span>
        </button>
      </form>
    </div>
  );
};
