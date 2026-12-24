"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  subtitle: string;
}

export default function BeforeAfterSlider({ beforeImage, afterImage, subtitle }: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(70);

  return (
    <figure className="w-full max-w-lg">
      <div className="relative aspect-[3/2] isolate select-none overflow-hidden rounded-lg bg-[#460b18] focus-within:ring-2 focus-within:ring-[#985f17] focus-within:ring-offset-4">
        <Image src={afterImage} alt="Gold chain with a closed centre link" fill unoptimized className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: "inset(0 " + (100 - position) + "% 0 0)" }}>
          <Image src={beforeImage} alt="The same chain with a broken centre link" fill unoptimized className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white/90" style={{ left: position + "%" }} />
        <span aria-hidden className="pointer-events-none absolute bottom-4 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-white text-[#590f1e] shadow"
          style={{ left: "clamp(22px, " + position + "%, 100% - 22px)" }}>
          <ChevronsLeftRight size={22} />
        </span>
        <input type="range" min={0} max={100} value={position}
          aria-label="Compare chain before and after repair"
          aria-valuetext={position + "% before, " + (100 - position) + "% after"}
          onChange={event => setPosition(event.currentTarget.valueAsNumber)}
          className="absolute inset-0 m-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
      <div className="mt-2 flex items-center justify-between text-sm font-semibold text-[#590f1e]">
        <button type="button" className="min-h-11 hover:underline" onClick={() => setPosition(100)}>Before</button>
        <span className="text-xs font-normal text-[#715747]">Drag to compare</span>
        <button type="button" className="min-h-11 hover:underline" onClick={() => setPosition(0)}>After</button>
      </div>
      <figcaption className="text-center text-sm text-[#715747]">{subtitle}</figcaption>
    </figure>
  );
}
