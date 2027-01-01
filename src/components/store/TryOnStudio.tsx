"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Camera,
  Upload,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Download,
  Move,
} from "lucide-react";
import galleryData from "@/data/gallery.json";
import { useStore } from "@/components/store/StoreProvider";
import { calculatePriceBreakdown, formatINR, getProductPricingSpec } from "@/lib/pricing";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "necklaces", label: "Necklaces" },
  { id: "earrings", label: "Earrings" },
  { id: "rings", label: "Rings" },
  { id: "nosepins", label: "Nath / Nosepin" },
  { id: "mangalsutra", label: "Mangalsutra" },
  { id: "pendants", label: "Lockets" },
  { id: "bangles", label: "Bangles" },
];

function presetForCategory(cat: string): { x: number; y: number; scale: number } {
  switch (cat.toLowerCase()) {
    case "necklaces":
    case "mangalsutra":
      return { x: 50, y: 66, scale: 0.95 };
    case "earrings":
      return { x: 34, y: 48, scale: 0.42 };
    case "nosepins":
      return { x: 50, y: 47, scale: 0.36 };
    case "rings":
      return { x: 52, y: 58, scale: 0.42 };
    case "pendants":
      return { x: 50, y: 64, scale: 0.45 };
    default:
      return { x: 50, y: 55, scale: 0.65 };
  }
}

export default function TryOnStudio() {
  const params = useSearchParams();
  const initialProductId = params.get("product") || "";
  const { rates, addToCart } = useStore();

  const items = galleryData.items;
  const initialItem =
    items.find((i) => i.id === initialProductId) ||
    items.find((i) => i.category === "necklaces") ||
    items[0];

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [catFilter, setCatFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(initialItem?.id || "");
  const initialPreset = presetForCategory(initialItem?.category || "necklaces");

  const [posX, setPosX] = useState(initialPreset.x);
  const [posY, setPosY] = useState(initialPreset.y);
  const [scale, setScale] = useState(initialPreset.scale);
  const [rotate, setRotate] = useState(0);
  const [opacity, setOpacity] = useState(0.92);
  const [blendMode, setBlendMode] = useState<"normal" | "multiply" | "screen">("normal");
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(
    () => items.find((i) => i.id === selectedId) || initialItem,
    [items, selectedId, initialItem]
  );

  const filteredItems = useMemo(() => {
    if (catFilter === "all") return items;
    return items.filter((i) => i.category.toLowerCase() === catFilter);
  }, [items, catFilter]);

  const spec = selected ? getProductPricingSpec(selected) : null;
  const liveTotal = spec ? calculatePriceBreakdown(spec, rates).total : 0;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    setPhotoUrl(URL.createObjectURL(file));
  };

  const selectProduct = (id: string, category: string) => {
    setSelectedId(id);
    const p = presetForCategory(category);
    setPosX(p.x);
    setPosY(p.y);
    setScale(p.scale);
    setRotate(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 100;
    const ny = ((e.clientY - rect.top) / rect.height) * 100;
    setPosX(Math.max(5, Math.min(95, nx)));
    setPosY(Math.max(5, Math.min(95, ny)));
  };

  const downloadLook = async () => {
    if (!photoUrl || !selected) return;
    const canvas = document.createElement("canvas");
    const size = 1080;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new window.Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    try {
      const base = await loadImg(photoUrl);
      const ratio = Math.max(size / base.width, size / base.height);
      const bw = base.width * ratio;
      const bh = base.height * ratio;
      ctx.drawImage(base, (size - bw) / 2, (size - bh) / 2, bw, bh);

      const overlaySrc = selected.realImage || selected.image;
      const jewel = await loadImg(overlaySrc);
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.globalCompositeOperation = blendMode === "normal" ? "source-over" : blendMode;
      ctx.translate((posX / 100) * size, (posY / 100) * size);
      ctx.rotate((rotate * Math.PI) / 180);
      const jw = size * 0.42 * scale;
      const jh = (jewel.height / jewel.width) * jw;
      ctx.drawImage(jewel, -jw / 2, -jh / 2, jw, jh);
      ctx.restore();

      const link = document.createElement("a");
      link.download = `shri-swami-tryon-${selected.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      alert("Could not export combined image due to cross-origin image headers. Try using a local photo.");
    }
  };

  return (
    <main className="min-h-screen bg-[#fbf6ee] py-10 text-[#241B19]">
      <div className="mx-auto max-w-[1440px] px-3 sm:px-8 xl:px-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5d4ba] pb-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[.2em] text-[#986530]">
              <Sparkles className="h-3.5 w-3.5" /> Interactive Try-On Studio
            </p>
            <h1 className="mt-1 font-serif text-4xl font-semibold text-[#590f1e]">
              Try Jewellery on Your Photo
            </h1>
            <p className="mt-1 text-xs text-[#6e5245]">
              Upload a selfie or hand/ear photo (stays 100% private in your browser) and drag, resize &amp; rotate any ornament.
            </p>
          </div>
          <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#590f1e] px-5 text-sm font-semibold text-white hover:bg-[#410a15]">
            <Upload className="h-4 w-4 text-[#f5d69e]" />
            {photoUrl ? "Change Photo" : "Upload Your Photo"}
            <input type="file" accept="image/*" capture="user" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.15fr_.85fr] lg:items-start">
          {/* Interactive Try-On Stage */}
          <div className="space-y-4">
            <div
              ref={stageRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDragging(false)}
              onPointerLeave={() => setDragging(false)}
              className="relative aspect-square w-full max-w-[640px] overflow-hidden rounded-3xl border-2 border-[#d8b88a] bg-[#f1ece4] shadow-md select-none touch-none mx-auto"
            >
              {photoUrl ? (
                <img src={photoUrl} alt="Your uploaded photo" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                  <Camera className="h-14 w-14 text-[#b57828]" strokeWidth={1.3} />
                  <p className="mt-3 font-serif text-2xl font-semibold text-[#590f1e]">Upload a Photo to Start</p>
                  <p className="mt-1 max-w-sm text-xs text-[#6e5245]">
                    Take a front selfie for necklaces, earrings, mangalsutra &amp; nath — or a hand photo for rings &amp; bangles.
                  </p>
                </div>
              )}

              {selected && (
                <div
                  onPointerDown={() => setDragging(true)}
                  style={{
                    left: `${posX}%`,
                    top: `${posY}%`,
                    transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
                    opacity,
                    mixBlendMode: blendMode,
                  }}
                  className="absolute w-[42%] cursor-grab active:cursor-grabbing"
                >
                  <img
                    src={selected.realImage || selected.image}
                    alt={selected.title}
                    draggable={false}
                    className="w-full h-auto drop-shadow-2xl rounded-xl pointer-events-none"
                  />
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-[11px] font-medium text-white">
                <Move className="h-3 w-3" /> Drag jewellery to align
              </div>
            </div>

            {/* Adjustment Controls */}
            <div className="rounded-2xl border border-[#e5d4ba] bg-white p-5 space-y-3">
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="text-xs font-semibold text-[#590f1e]">
                  Size ({Math.round(scale * 100)}%)
                  <input type="range" min="0.2" max="2.0" step="0.02" value={scale} onChange={(e) => setScale(Number(e.target.value))} className="mt-1 w-full accent-[#590f1e]" />
                </label>
                <label className="text-xs font-semibold text-[#590f1e]">
                  Rotate ({rotate}°)
                  <input type="range" min="-45" max="45" step="1" value={rotate} onChange={(e) => setRotate(Number(e.target.value))} className="mt-1 w-full accent-[#590f1e]" />
                </label>
                <label className="text-xs font-semibold text-[#590f1e]">
                  Opacity ({Math.round(opacity * 100)}%)
                  <input type="range" min="0.35" max="1" step="0.02" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="mt-1 w-full accent-[#590f1e]" />
                </label>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f2e8d7] pt-3">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-semibold text-[#7a5b4e]">Blend:</span>
                  {(["normal", "multiply", "screen"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setBlendMode(mode)}
                      className={`rounded-full px-3 py-1 text-[11px] font-semibold capitalize ${
                        blendMode === mode ? "bg-[#590f1e] text-white" : "bg-[#f6efe4] text-[#590f1e]"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const p = presetForCategory(selected?.category || "necklaces");
                      setPosX(p.x);
                      setPosY(p.y);
                      setScale(p.scale);
                      setRotate(0);
                    }}
                    className="inline-flex items-center gap-1 rounded-full border border-[#decbb0] px-3 py-1.5 text-xs font-semibold text-[#590f1e]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                  {photoUrl && (
                    <button
                      type="button"
                      onClick={downloadLook}
                      className="inline-flex items-center gap-1 rounded-full bg-[#b57828] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> Save Look
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Selected Piece + Catalog Picker */}
          <div className="space-y-4">
            {selected && (
              <div className="rounded-2xl border border-[#dfc8a0] bg-white p-5">
                <p className="text-[11px] font-bold uppercase tracking-[.15em] text-[#986530]">Currently Trying</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[#590f1e]">{selected.title}</h2>
                <p className="mt-1 text-lg font-bold text-[#590f1e]">{formatINR(liveTotal)} <span className="text-xs font-normal text-[#7a5b4e]">(incl. GST)</span></p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => addToCart(selected.id, 1)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#590f1e] px-4 py-2.5 text-xs font-semibold text-white"
                  >
                    <ShoppingBag className="h-4 w-4" /> Add to Cart
                  </button>
                  <Link
                    href={`/product/${selected.id}`}
                    className="inline-flex flex-1 items-center justify-center rounded-full border border-[#C18A32] px-4 py-2.5 text-xs font-semibold text-[#590f1e]"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#e5d4ba] bg-white p-4">
              <div className="mb-3 flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCatFilter(c.id)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      catFilter === c.id ? "bg-[#590f1e] text-white" : "bg-[#f6efe4] text-[#590f1e]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="grid max-h-[420px] grid-cols-3 gap-2.5 overflow-y-auto pr-1">
                {filteredItems.slice(0, 60).map((it) => (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => selectProduct(it.id, it.category)}
                    className={`rounded-xl border-2 p-1.5 text-left transition ${
                      it.id === selectedId ? "border-[#590f1e] bg-[#fffaf0]" : "border-[#efe1c8]"
                    }`}
                  >
                    <div className="aspect-square overflow-hidden rounded-lg bg-[#f6efe4] p-1">
                      <img src={it.image} alt={it.title} className="h-full w-full object-contain" />
                    </div>
                    <p className="mt-1 line-clamp-1 text-[10px] font-semibold text-[#590f1e]">{it.title}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
