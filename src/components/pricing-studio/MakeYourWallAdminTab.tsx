import React, { useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Copy,
  Sliders,
  Trash2,
  Upload,
} from 'lucide-react';
import type { SavedWallDesignEnquiry, WallEnquiryStatus } from '@/types/makeYourWall';
import { useMakeYourWallStore } from '@/utils/makeYourWallStore';

export const MakeYourWallAdminTab: React.FC = () => {
  const { rules, enquiries, persistRules, persistEnquiries } = useMakeYourWallStore();
  const [subTab, setSubTab] = useState<'enquiries' | 'rules'>('enquiries');
  const [inspectTarget, setInspectTarget] = useState<SavedWallDesignEnquiry | null>(null);
  const [newRoomName, setNewRoomName] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const updateEnquiryStatus = (designId: string, status: WallEnquiryStatus) => {
    persistEnquiries(
      enquiries.map((e) =>
        e.designId === designId ? { ...e, status, updatedAt: new Date().toISOString() } : e
      )
    );
    if (inspectTarget?.designId === designId) {
      setInspectTarget({ ...inspectTarget, status });
    }
  };

  const handleUploadNewRoom = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const nextRoom = {
          id: `room-${Date.now()}`,
          name: newRoomName.trim() || file.name.replace(/\.[^.]+$/, ''),
          roomStyle: 'Custom Room Template',
          imageUrl: reader.result,
          active: true,
        };
        persistRules({
          ...rules,
          roomTemplates: [...rules.roomTemplates, nextRoom],
        });
        setNewRoomName('');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const copyResumeUrl = (designId: string) => {
    const url = `${window.location.origin}/make-your-wall?design=${designId}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(designId);
    setTimeout(() => setCopiedId(''), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#171717]">
            Make Your Wall — Admin Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#777777]">
            Review customer-submitted wall designs, convert enquiries to confirmed orders, and configure studio limits, colors &amp; room backgrounds.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSubTab('enquiries')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-[4px] border inline-flex items-center gap-1.5 ${
              subTab === 'enquiries'
                ? 'bg-[#171717] text-white border-[#171717]'
                : 'bg-white text-[#555555] border-[#E5E5E0]'
            }`}
          >
            <ClipboardList size={13} />
            <span>Saved Enquiries ({enquiries.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('rules')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-[4px] border inline-flex items-center gap-1.5 ${
              subTab === 'rules'
                ? 'bg-[#171717] text-white border-[#171717]'
                : 'bg-white text-[#555555] border-[#E5E5E0]'
            }`}
          >
            <Sliders size={13} />
            <span>Studio Rules &amp; Rooms</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: ENQUIRIES & ORDER CONVERSION */}
      {subTab === 'enquiries' && (
        <div className="space-y-6">
          {enquiries.length === 0 ? (
            <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-10 text-center text-xs text-[#777777]">
              No customer Make Your Wall enquiries saved yet. Submitted designs from `/make-your-wall` appear here automatically.
            </div>
          ) : (
            <div className="bg-white border border-[#E5E5E0] rounded-[6px] overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[820px]">
                <thead>
                  <tr className="bg-[#FAF9F6] border-b border-[#E5E5E0] text-[10px] uppercase text-[#777777]">
                    <th className="py-3 px-4">Design ID &amp; Preview</th>
                    <th className="py-3 px-3">Customer</th>
                    <th className="py-3 px-3">Channel</th>
                    <th className="py-3 px-3 text-center">Frames</th>
                    <th className="py-3 px-3 text-right">Estimated Total</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE6]">
                  {enquiries.map((enq) => (
                    <tr key={enq.designId} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          {enq.exportedPreviewDataUrl ? (
                            <img
                              src={enq.exportedPreviewDataUrl}
                              alt={enq.designId}
                              className="w-16 h-10 object-cover rounded border border-[#E5E5E0]"
                            />
                          ) : (
                            <div className="w-16 h-10 bg-[#F5F3EF] rounded border border-[#E5E5E0]" />
                          )}
                          <div>
                            <p className="font-semibold text-[#171717]">{enq.designId}</p>
                            <p className="text-[10px] text-[#777777]">
                              {new Date(enq.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-[#171717]">{enq.customerName}</p>
                        <p className="text-[11px] text-[#777777]">{enq.customerPhone}</p>
                      </td>
                      <td className="py-3 px-3 uppercase text-[11px] text-[#555555]">
                        {enq.channel}
                      </td>
                      <td className="py-3 px-3 text-center font-medium">
                        {enq.pricing.frameCount} Pcs
                      </td>
                      <td className="py-3 px-3 text-right font-semibold tabular-nums">
                        ₹{enq.pricing.estimatedTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <select
                          value={enq.status}
                          onChange={(e) =>
                            updateEnquiryStatus(enq.designId, e.target.value as WallEnquiryStatus)
                          }
                          className={`px-2 py-1 rounded text-[11px] font-semibold border ${
                            enq.status === 'confirmed_order'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : enq.status === 'cancelled'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-white text-[#171717] border-[#E5E5E0]'
                          }`}
                        >
                          <option value="new_enquiry">New Enquiry</option>
                          <option value="contacted">Contacted</option>
                          <option value="confirmed_order">Confirmed Order</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectTarget(enq)}
                            className="px-2.5 py-1 border border-[#E5E5E0] hover:border-[#171717] rounded text-[11px] font-medium"
                          >
                            View Design
                          </button>
                          <button
                            type="button"
                            onClick={() => copyResumeUrl(enq.designId)}
                            className="p-1.5 border border-[#E5E5E0] rounded text-[#555555]"
                            title="Copy Resume Studio Link"
                          >
                            {copiedId === enq.designId ? (
                              <CheckCircle2 size={13} className="text-emerald-600" />
                            ) : (
                              <Copy size={13} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Design Inspection Panel */}
          {inspectTarget && (
            <div className="bg-white border-2 border-[#171717] rounded-[6px] p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#EFECE6] pb-3">
                <div>
                  <h3 className="text-base font-semibold text-[#171717]">
                    Design Details: {inspectTarget.designId}
                  </h3>
                  <p className="text-[#777777]">
                    {inspectTarget.customerName} ({inspectTarget.customerPhone})
                  </p>
                </div>
                <div className="flex gap-2">
                  {inspectTarget.status !== 'confirmed_order' && (
                    <button
                      type="button"
                      onClick={() => updateEnquiryStatus(inspectTarget.designId, 'confirmed_order')}
                      className="px-3.5 py-1.5 bg-emerald-700 text-white font-semibold rounded-[4px]"
                    >
                      Convert to Confirmed Order
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInspectTarget(null)}
                    className="px-3 py-1.5 border border-[#E5E5E0] rounded-[4px]"
                  >
                    Close
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  {inspectTarget.exportedPreviewDataUrl && (
                    <img
                      src={inspectTarget.exportedPreviewDataUrl}
                      alt="Wall preview"
                      className="w-full rounded border border-[#E5E5E0]"
                    />
                  )}
                </div>
                <div className="space-y-3">
                  <div className="border border-[#E5E5E0] rounded divide-y divide-[#EFECE6]">
                    {inspectTarget.frames.map((f, i) => (
                      <div key={f.id} className="p-2 flex justify-between">
                        <span>
                          #{i + 1} • {f.sizeLabel} ({f.sheet} •{' '}
                          {f.withPoster ? 'Poster' : 'Empty'}) • Rot {f.rotationDeg}°
                        </span>
                        <span className="font-medium">
                          Pos ({f.xPct}%, {f.yPct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="p-3 bg-[#FAF9F6] rounded border border-[#E5E5E0] font-semibold flex justify-between">
                    <span>Total Order Value</span>
                    <span>₹{inspectTarget.pricing.estimatedTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: STUDIO RULES, COLOURS & ROOM TEMPLATES */}
      {subTab === 'rules' && (
        <div className="space-y-6">
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2">
              Quantity Limits &amp; Studio Surcharges (Central Pricing Add-ons)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-xs">
              <div>
                <label className="text-[11px] text-[#555555] block mb-1">Min Frames</label>
                <input
                  type="number"
                  min={1}
                  value={rules.minFrames}
                  onChange={(e) =>
                    persistRules({ ...rules, minFrames: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#555555] block mb-1">Max Frames</label>
                <input
                  type="number"
                  min={1}
                  value={rules.maxFrames}
                  onChange={(e) =>
                    persistRules({ ...rules, maxFrames: Math.max(1, Number(e.target.value) || 1) })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded font-semibold"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#555555] block mb-1">
                  Customization Fee / Frame
                </label>
                <input
                  type="number"
                  min={0}
                  value={rules.customizationSurchargePerFrame}
                  onChange={(e) =>
                    persistRules({
                      ...rules,
                      customizationSurchargePerFrame: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#555555] block mb-1">
                  Glass Surcharge (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={rules.glassBaseAdjustment}
                  onChange={(e) =>
                    persistRules({
                      ...rules,
                      glassBaseAdjustment: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded"
                />
              </div>
              <div>
                <label className="text-[11px] text-[#555555] block mb-1">
                  No-Poster Discount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={rules.posterDeductionDefault}
                  onChange={(e) =>
                    persistRules({
                      ...rules,
                      posterDeductionDefault: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full px-3 py-2 border border-[#E5E5E0] rounded"
                />
              </div>
            </div>
          </div>

          {/* Frame Colours & Surcharges */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-3 text-xs">
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] border-b border-[#EFECE6] pb-2">
              Frame Colours &amp; Price Surcharges
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {rules.frameColors.map((col) => (
                <div
                  key={col.id}
                  className="p-3 border border-[#E5E5E0] rounded flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-5 h-5 rounded-full border border-black/15"
                      style={{ backgroundColor: col.hex }}
                    />
                    <span className="font-medium">{col.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={col.surcharge}
                      onChange={(e) =>
                        persistRules({
                          ...rules,
                          frameColors: rules.frameColors.map((c) =>
                            c.id === col.id ? { ...c, surcharge: Number(e.target.value) || 0 } : c
                          ),
                        })
                      }
                      className="w-16 px-2 py-1 border border-[#E5E5E0] rounded text-right"
                      title="Color surcharge (₹)"
                    />
                    <input
                      type="checkbox"
                      checked={col.active}
                      onChange={(e) =>
                        persistRules({
                          ...rules,
                          frameColors: rules.frameColors.map((c) =>
                            c.id === col.id ? { ...c, active: e.target.checked } : c
                          ),
                        })
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Room Background Templates */}
          <div className="bg-white border border-[#E5E5E0] rounded-[6px] p-5 space-y-4 text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EFECE6] pb-2">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                Admin Room Background Templates
              </h3>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Room name..."
                  className="px-2.5 py-1.5 border border-[#E5E5E0] rounded text-xs"
                />
                <label className="px-3 py-1.5 bg-[#171717] text-white rounded cursor-pointer inline-flex items-center gap-1">
                  <Upload size={12} /> Add Room
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadNewRoom}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {rules.roomTemplates.map((room) => (
                <div key={room.id} className="border border-[#E5E5E0] rounded overflow-hidden">
                  <div className="aspect-[16/10] bg-[#F5F3EF]">
                    {room.imageUrl && (
                      <img
                        src={room.imageUrl}
                        alt={room.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="p-2 flex items-center justify-between">
                    <span className="font-medium truncate">{room.name}</span>
                    {rules.roomTemplates.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          persistRules({
                            ...rules,
                            roomTemplates: rules.roomTemplates.filter((r) => r.id !== room.id),
                          })
                        }
                        className="text-rose-600"
                      >
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MakeYourWallAdminTab;
