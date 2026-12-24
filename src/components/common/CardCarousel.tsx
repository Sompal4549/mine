"use client";

import React, { useCallback, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type CardCarouselProps<T> = {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  className?: string;
};

export function CardCarousel<T>({ items, renderItem, className }: CardCarouselProps<T>) {
  const [scrollLeft, setScrollLeft] = useState(0);
  const CARD_WIDTH_PERCENT = 20; // 5 cards per row => each card ~20%

  const canScrollLeft = scrollLeft > 0;
  const totalWidth = items.length * CARD_WIDTH_PERCENT;
  const visibleWidth = 100;
  const canScrollRight = scrollLeft < totalWidth - visibleWidth - 0.01;

  const handleScroll = useCallback((delta: number) => {
    setScrollLeft((prev) => {
      const next = prev + delta;
      return Math.max(0, Math.min(next, totalWidth - visibleWidth));
    });
  }, [totalWidth]);

  const trackStyle = useMemo(
    () => ({
      transform: `translateX(-${scrollLeft}%)`,
      width: `${totalWidth}%`,
      display: "flex",
      transition: "transform 300ms ease",
    }),
    [scrollLeft, totalWidth],
  );

  const isCarousel = items.length > 5;

  return (
    <div className={`relative w-full ${className ?? ""}`}>
      {isCarousel && (
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => handleScroll(-CARD_WIDTH_PERCENT)}
            disabled={!canScrollLeft}
            className={`p-2 rounded-lg transition-colors ${
              !canScrollLeft
                ? "text-[#C18A32]/30 border border-[#C18A32]/20"
                : "text-[#650D1B] bg-[#FFF8ED] border border-[#C18A32]/40 hover:bg-[#F3E8D1]"
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => handleScroll(CARD_WIDTH_PERCENT)}
            disabled={!canScrollRight}
            className={`p-2 rounded-lg transition-colors ${
              !canScrollRight
                ? "text-[#C18A32]/30 border border-[#C18A32]/20"
                : "text-[#650D1B] bg-[#FFF8ED] border border-[#C18A32]/40 hover:bg-[#F3E8D1]"
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <div
        className="overflow-hidden"
        style={isCarousel ? trackStyle : undefined}
      >
        <div
          className={`flex gap-5 ${isCarousel ? "flex-nowrap min-w-[max-content]" : "flex-wrap"}`}
          style={isCarousel ? { width: `${totalWidth}%` } : undefined}
        >
          {items.map((item, index) => (
            <div
              key={index}
              className="flex-1 shrink-0"
              style={isCarousel ? { flexBasis: `${CARD_WIDTH_PERCENT}%` } : undefined}
            >
              {renderItem(item, index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
