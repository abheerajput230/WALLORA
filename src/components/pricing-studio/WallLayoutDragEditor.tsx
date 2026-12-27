import React, { useRef, useState, type ChangeEvent } from 'react';
import { Move, Upload, Trash2, Plus, Image as ImageIcon } from 'lucide-react';
import type {
  CollectionFrameSlot,
  FramePricingProduct,
  FrontSheetOption,
} from '@/types/pricingStudio';
import { generateGalleryPresetSlots } from '@/utils/collectionsStore';

interface WallLayoutDragEditorProps {
  slots: CollectionFrameSlot[];
  products: FramePricingProduct[];
  defaultSheet: FrontSheetOption;
  roomMockupImage: string;
  onChangeSlots: (next: CollectionFrameSlot[]) => void;
  onChangeRoomMockup: (url: string) => void;
}

export const WallLayoutDragEditor: React.FC<WallLayoutDragEditorProps> = ({
  slots,
  products,
  defaultSheet,
  roomMockupImage,
  onChangeSlots,
  onChangeRoomMockup,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(slots[0]?.id || '');
  const [showRoomBackdrop, setShowRoomBackdrop] = useState<boolean>(false);
  const [draggingState, setDraggingState] = useState<{
    slotId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const selectedSlot = slots.find((s) => s.id === selectedSlotId) || slots[0];

  const handlePointerDown = (e: React.PointerEvent, slot: CollectionFrameSlot) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedSlotId(slot.id);
    setDraggingState({
      slotId: slot.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: slot.xPct,
      origY: slot.yPct,
    });
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingState || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const dxPct = ((e.clientX - draggingState.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - draggingState.startClientY) / rect.height) * 100;

    onChangeSlots(
      slots.map((s) => {
        if (s.id !== draggingState.slotId) return s;
        const maxX = Math.max(0, 100 - s.widthPct);
        const maxY = Math.max(0, 100 - s.heightPct);
        return {
          ...s,
          xPct: Math.round(Math.min(maxX, Math.max(0, draggingState.origX + dxPct))),
          yPct: Math.round(Math.min(maxY, Math.max(0, draggingState.origY + dyPct))),
        };
      })
    );
  };

  const handlePointerUp = () => {
    setDraggingState(null);
  };

  const updateSelected = (patch: Partial<CollectionFrameSlot>) => {
    if (!selectedSlot) return;
    onChangeSlots(slots.map((s) => (s.id === selectedSlot.id ? { ...s, ...patch } : s)));
  };

  const handleUploadSlotImage = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSlot) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateSelected({ image: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleUploadRoomMockup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChangeRoomMockup(reader.result);
        setShowRoomBackdrop(true);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddSingleSlot = () => {
    const prod = products[0];
    if (!prod) return;
    const id = `slot-${Date.now()}`;
    const nextSlot: CollectionFrameSlot = {
      id,
      productId: prod.id,
      label: prod.name,
      image:
        prod.thumbnail ||
        'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=500&auto=format&fit=crop&q=80',
      sizeLabel: prod.frameSize,
      material: prod.material,
      sheet: defaultSheet,
      quantity: 1,
      xPct: 38,
      yPct: 24,
      widthPct: 18,
      heightPct: 48,
    };
    onChangeSlots([...slots, nextSlot]);
    setSelectedSlotId(id);
  };

  return (
    <div className="space-y-4">
      {/* Quick Mixed-Size Preset Generators + Canvas Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFECE6]">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#777777] mr-1">
            Auto Arrange:
          </span>
          {[
            { label: '7 Pcs (1B+2M+4S)', b: 1, m: 2, s: 4 },
            { label: '8 Pcs (2B+2M+4S)', b: 2, m: 2, s: 4 },
            { label: '10 Pcs (2B+3M+5S)', b: 2, m: 3, s: 5 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                onChangeSlots(generateGalleryPresetSlots(preset.b, preset.m, preset.s, products, defaultSheet))
              }
              className="px-2.5 py-1 bg-[#FAF9F6] hover:bg-[#EFECE6] border border-[#E5E5E0] rounded text-[11px] font-medium text-[#171717]"
            >
              {preset.label}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAddSingleSlot}
            className="px-2.5 py-1 bg-[#171717] text-white rounded text-[11px] font-medium inline-flex items-center gap-1"
          >
            <Plus size={11} /> Add Frame
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRoomBackdrop(!showRoomBackdrop)}
            className="px-2.5 py-1 border border-[#E5E5E0] rounded text-[11px] font-medium inline-flex items-center gap-1"
          >
            <ImageIcon size={12} />
            <span>{showRoomBackdrop ? 'Clean Wall' : 'Room Mockup Bg'}</span>
          </button>
          <label className="px-2.5 py-1 border border-dashed border-[#B69A78] bg-[#FAF9F6] rounded text-[11px] font-medium cursor-pointer inline-flex items-center gap-1">
            <Upload size={11} />
            <span>Upload Room Mockup</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadRoomMockup}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Interactive Drag-and-Drop Wall Canvas */}
      <div
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative w-full aspect-[16/10] rounded-[4px] border border-[#D8D3C8] bg-[#F5F3EF] overflow-hidden select-none touch-none"
      >
        {showRoomBackdrop && roomMockupImage && (
          <img
            src={roomMockupImage}
            alt="Room wall backdrop"
            className="absolute inset-0 w-full h-full object-cover opacity-35 pointer-events-none"
          />
        )}

        <div className="absolute top-2.5 left-3 z-10 text-[10px] uppercase tracking-[0.16em] text-[#777777] bg-white/85 px-2 py-0.5 rounded pointer-events-none flex items-center gap-1">
          <Move size={11} /> Drag any frame to arrange wall layout
        </div>

        {slots.map((slot, idx) => {
          const isSelected = selectedSlot?.id === slot.id;
          return (
            <div
              key={slot.id}
              onPointerDown={(e) => handlePointerDown(e, slot)}
              style={{
                left: `${slot.xPct}%`,
                top: `${slot.yPct}%`,
                width: `${slot.widthPct}%`,
                height: `${slot.heightPct}%`,
              }}
              className={`absolute cursor-grab active:cursor-grabbing bg-[#171717] p-[5px] sm:p-[7px] transition-shadow ${
                isSelected
                  ? 'ring-2 ring-[#B69A78] shadow-xl z-20'
                  : 'shadow-md hover:ring-1 hover:ring-[#171717] z-10'
              }`}
            >
              <div className="w-full h-full bg-white overflow-hidden relative">
                <img
                  src={slot.image}
                  alt={slot.label}
                  draggable={false}
                  className="w-full h-full object-cover pointer-events-none"
                />
                <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-semibold px-1 py-0.5 rounded">
                  #{idx + 1} • {slot.sizeLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Frame Slot Inspector */}
      {selectedSlot && (
        <div className="bg-[#FAF9F6] border border-[#E5E5E0] rounded-[4px] p-3.5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#171717]">
              Editing Frame Slot: {selectedSlot.label}
            </span>
            {slots.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  onChangeSlots(slots.filter((s) => s.id !== selectedSlot.id))
                }
                className="text-rose-600 hover:underline inline-flex items-center gap-1 text-[11px]"
              >
                <Trash2 size={12} /> Remove Slot
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="text-[10px] uppercase text-[#777777] block mb-1">
                Linked Product SKU
              </label>
              <select
                value={selectedSlot.productId}
                onChange={(e) => {
                  const chosen = products.find((p) => p.id === e.target.value);
                  if (chosen) {
                    updateSelected({
                      productId: chosen.id,
                      sizeLabel: chosen.frameSize,
                      material: chosen.material,
                    });
                  }
                }}
                className="w-full px-2 py-1.5 border border-[#E5E5E0] rounded bg-white text-xs"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.frameSize} • {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] uppercase text-[#777777] block mb-1">
                Frame Width ({selectedSlot.widthPct}%)
              </label>
              <input
                type="range"
                min={8}
                max={42}
                value={selectedSlot.widthPct}
                onChange={(e) => updateSelected({ widthPct: Number(e.target.value) })}
                className="w-full accent-[#171717]"
              />
            </div>

            <div>
              <label className="text-[10px] uppercase text-[#777777] block mb-1">
                Frame Height ({selectedSlot.heightPct}%)
              </label>
              <input
                type="range"
                min={18}
                max={85}
                value={selectedSlot.heightPct}
                onChange={(e) => updateSelected({ heightPct: Number(e.target.value) })}
                className="w-full accent-[#171717]"
              />
            </div>

            <div className="flex items-end">
              <label className="w-full py-1.5 px-2.5 bg-white border border-[#E5E5E0] hover:border-[#171717] rounded text-center text-[11px] font-medium cursor-pointer inline-flex items-center justify-center gap-1">
                <Upload size={12} />
                <span>Upload Slot Artwork</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadSlotImage}
                  className="sr-only"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WallLayoutDragEditor;
