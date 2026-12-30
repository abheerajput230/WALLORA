import React, { useState } from 'react';
import { Check, KeyRound, Lock, RotateCcw, Save, ShieldCheck } from 'lucide-react';
import type { GlobalPricingSettings, RoundingRule } from '@/types/pricingStudio';
import {
  getOwnerEmail,
  PRIVATE_RATES_PATH,
  PRIVATE_STUDIO_PATH,
  saveOwnerEmail,
  updateAdminPassword,
} from '@/utils/adminSecurity';

interface SettingsTabProps {
  settings: GlobalPricingSettings;
  onSaveSettings: (next: GlobalPricingSettings) => void;
  onResetAllStudio: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onSaveSettings,
  onResetAllStudio,
}) => {
  const [form, setForm] = useState<GlobalPricingSettings>(settings);
  const [savedToast, setSavedToast] = useState(false);

  // Owner Security Controls
  const [ownerEmailInput, setOwnerEmailInput] = useState(() => getOwnerEmail());
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [securityMsg, setSecurityMsg] = useState<{ text: string; ok: boolean } | null>(null);

  const handleSaveSecurity = async () => {
    setSecurityMsg(null);
    if (newPasswordInput.trim()) {
      const res = await updateAdminPassword(newPasswordInput);
      if (!res.ok) {
        setSecurityMsg({ text: res.error || 'Could not update password.', ok: false });
        return;
      }
      setNewPasswordInput('');
    }
    saveOwnerEmail(ownerEmailInput);
    setSecurityMsg({
      text: 'Owner security settings updated. Bookmark your private URLs below.',
      ok: true,
    });
    setTimeout(() => setSecurityMsg(null), 3500);
  };

  const setNum = (key: keyof GlobalPricingSettings, raw: string) => {
    setForm((prev) => ({ ...prev, [key]: Math.max(0, Number(raw) || 0) }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(form);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Global Margin, Packing &amp; Overhead Settings
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Applies to all SKUs unless individually overridden, plus global Combo Profit Protection rules.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onResetAllStudio();
            }}
            className="px-4 py-2 bg-white border border-[#E5E5E0] hover:border-[#171717] text-xs font-medium rounded-[4px] inline-flex items-center gap-1.5"
          >
            <RotateCcw size={13} />
            <span>Reset Studio Defaults</span>
          </button>
          <button
            type="submit"
            className="px-5 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] inline-flex items-center gap-1.5"
          >
            {savedToast ? <Check size={14} className="text-emerald-400" /> : <Save size={14} />}
            <span>{savedToast ? 'Settings Saved' : 'Save Settings'}</span>
          </button>
        </div>
      </div>

      {/* Profit & Rounding */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2">
          Margin Targets &amp; Price Rounding
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Default Online Margin (%)
            </label>
            <input
              type="number"
              min={0}
              max={85}
              value={form.defaultOnlineMarginPct}
              onChange={(e) => setNum('defaultOnlineMarginPct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Default Offline Margin (%)
            </label>
            <input
              type="number"
              min={0}
              max={85}
              value={form.defaultOfflineMarginPct}
              onChange={(e) => setNum('defaultOfflineMarginPct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-semibold tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Minimum Acceptable Margin (%)
            </label>
            <input
              type="number"
              min={0}
              max={75}
              value={form.minAcceptableMarginPct}
              onChange={(e) => setNum('minAcceptableMarginPct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm font-semibold text-rose-700 tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Price Rounding Rule
            </label>
            <select
              value={form.roundingRule}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, roundingRule: e.target.value as RoundingRule }))
              }
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm bg-white"
            >
              <option value="none">Exact (No Rounding)</option>
              <option value="nearest1">Nearest ₹1</option>
              <option value="nearest5">Nearest ₹5</option>
              <option value="charm9">Psychological ₹_9 Ending (e.g. ₹249)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Packing & Shipping Costs */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2">
          Packaging, Glass Protection &amp; Delivery Costs (₹)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Online Packing Cost (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.onlinePackingCost}
              onChange={(e) => setNum('onlinePackingCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Offline Packing Cost (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.offlinePackingCost}
              onChange={(e) => setNum('offlinePackingCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Acrylic Packaging Cost (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.acrylicPackingCost}
              onChange={(e) => setNum('acrylicPackingCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Glass Protective Surcharge (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.glassPackingSurcharge}
              onChange={(e) => setNum('glassPackingSurcharge', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Online Shipping Cost (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.shippingCost}
              onChange={(e) => setNum('shippingCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Offline Home Delivery (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.homeDeliveryCost}
              onChange={(e) => setNum('homeDeliveryCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Platform Fees & Combo Parcel Rules */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2">
          Marketplace Fees, RTO &amp; Combo Parcel Overheads
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Platform Commission (%)
            </label>
            <input
              type="number"
              min={0}
              max={40}
              value={form.platformCommissionPct}
              onChange={(e) => setNum('platformCommissionPct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Payment Gateway (%)
            </label>
            <input
              type="number"
              min={0}
              max={15}
              value={form.paymentFeePct}
              onChange={(e) => setNum('paymentFeePct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Return / RTO Reserve (%)
            </label>
            <input
              type="number"
              min={0}
              max={30}
              value={form.rtoReservePct}
              onChange={(e) => setNum('rtoReservePct', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Combo Per-Frame Pack (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.comboPerItemPackCost}
              onChange={(e) => setNum('comboPerItemPackCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Combo Base Shipping (₹)
            </label>
            <input
              type="number"
              min={0}
              value={form.comboBaseShippingCost}
              onChange={(e) => setNum('comboBaseShippingCost', e.target.value)}
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm tabular-nums"
            />
          </div>
        </div>
      </div>

      {/* Owner Access & Security Settings */}
      <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[#EFECE6] pb-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-[#B69A78]" />
            <span>Owner Access &amp; Security Lock</span>
          </h3>
          <span className="text-[10px] text-[#777777]">5-attempt lockout • 15-min idle auto-lock</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Owner Email Verification (Optional)
            </label>
            <input
              type="email"
              value={ownerEmailInput}
              onChange={(e) => setOwnerEmailInput(e.target.value)}
              placeholder="e.g. owner@wallora.in (leave blank for password only)"
              className="w-full px-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm"
            />
            <p className="text-[10px] text-[#777777] mt-1">
              Once set, unlocking Admin requires both this email and your password.
            </p>
          </div>

          <div>
            <label className="text-[11px] font-medium text-[#555555] block mb-1">
              Change Admin Password (min 6 chars)
            </label>
            <div className="relative">
              <KeyRound size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777]" />
              <input
                type="password"
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Enter new strong password"
                className="w-full pl-8 pr-3 py-2 border border-[#E5E5E0] rounded-[4px] text-sm"
              />
            </div>
            <p className="text-[10px] text-[#777777] mt-1">
              Applies to both Studio and Offline Rate Vault.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="text-[11px] text-[#555555] space-y-0.5">
            <p>
              Private Studio URL:{' '}
              <code className="bg-[#F5F3EF] px-1.5 py-0.5 rounded font-mono text-[#171717]">
                {PRIVATE_STUDIO_PATH}
              </code>
            </p>
            <p>
              Private Offline Rates URL:{' '}
              <code className="bg-[#F5F3EF] px-1.5 py-0.5 rounded font-mono text-[#171717]">
                {PRIVATE_RATES_PATH}
              </code>
            </p>
          </div>

          <button
            type="button"
            onClick={handleSaveSecurity}
            className="px-4 py-2 bg-[#171717] hover:bg-black text-white text-xs font-semibold uppercase tracking-wider rounded-[4px] inline-flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Lock size={13} />
            <span>Update Security</span>
          </button>
        </div>

        {securityMsg && (
          <p
            className={`text-xs font-medium ${
              securityMsg.ok ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {securityMsg.text}
          </p>
        )}
      </div>
    </form>
  );
};

export default SettingsTab;
