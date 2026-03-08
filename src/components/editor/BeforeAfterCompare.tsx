"use client";
import { useState, useRef, useEffect } from "react";

interface Props {
  beforeUrl: string;
  afterUrl: string;
}

const BeforeAfterCompare = ({ beforeUrl, afterUrl }: Props) => {
  const [position, setPosition] = useState(50);
  const [dragging, setDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setPosition((x / rect.width) * 100);
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      updatePosition(clientX);
    };
    const handleUp = () => setDragging(false);
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleMove);
    window.addEventListener("mouseup", handleUp);
    window.addEventListener("touchend", handleUp);
    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("mouseup", handleUp);
      window.removeEventListener("touchend", handleUp);
    };
  }, [dragging]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[400px] max-h-[800px] rounded-lg overflow-hidden cursor-col-resize select-none bg-muted flex items-center justify-center"
      onMouseDown={(e) => {
        setDragging(true);
        updatePosition(e.clientX);
      }}
      onTouchStart={(e) => {
        setDragging(true);
        updatePosition(e.touches[0].clientX);
      }}
    >
      {/* After (full background) */}
      <img
        src={afterUrl}
        alt="After"
        className="absolute w-full h-full object-contain pointer-events-none"
      />

      {/* Before (clipped) */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ width: `${position}%` }}
      >
        <img
          src={beforeUrl}
          alt="Before"
          className="absolute w-full h-full object-contain pointer-events-none origin-left"
          style={{ width: containerRef.current?.offsetWidth || "100%", maxWidth: "none" }}
        />
      </div>

      {/* Slider line */}
      <div
        className="absolute top-0 bottom-0 z-10"
        style={{ left: `${position}%`, transform: "translateX(-50%)" }}
      >
        <div className="w-0.5 h-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
        <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 bg-white ring-[4px] ring-white/20 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95">
          <div className="flex gap-1">
            <div className="w-[2px] h-4 bg-foreground/30 rounded-full" />
            <div className="w-[2px] h-4 bg-foreground/30 rounded-full" />
          </div>
        </div>
      </div>

      {/* Labels */}
      <div className="absolute top-3 left-3 bg-black/60 text-white font-body text-[10px] px-2 py-1 rounded-full z-20">
        Before
      </div>
      <div className="absolute top-3 right-3 bg-black/60 text-white font-body text-[10px] px-2 py-1 rounded-full z-20">
        After
      </div>
    </div>
  );
};

export default BeforeAfterCompare;
