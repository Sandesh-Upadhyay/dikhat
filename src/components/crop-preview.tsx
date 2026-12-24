"use client";

import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

const ARROWS: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-0.04, 0],
  ArrowRight: [0.04, 0],
  ArrowUp: [0, -0.04],
  ArrowDown: [0, 0.04],
};

interface Pan {
  panX: number;
  panY: number;
}

interface CropPreviewProps extends Pan {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onDrag: (start: Pan, dx: number, dy: number) => void;
  onDragEnd: () => void;
  onNudge: (pan: Pan) => void;
}

export function CropPreview({
  canvasRef,
  panX,
  panY,
  onDrag,
  onDragEnd,
  onNudge,
}: CropPreviewProps) {
  const drag = useRef<(Pan & { x: number; y: number }) | null>(null);

  const start = (e: PointerEvent<HTMLCanvasElement>) => {
    drag.current = { x: e.clientX, y: e.clientY, panX, panY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (drag.current) onDrag(drag.current, e.clientX - drag.current.x, e.clientY - drag.current.y);
  };
  const end = () => {
    if (!drag.current) return;
    drag.current = null;
    onDragEnd();
  };
  const nudge = (e: KeyboardEvent) => {
    const step = ARROWS[e.key];
    if (!step) return;
    e.preventDefault();
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    onNudge({ panX: clamp(panX + step[0]), panY: clamp(panY + step[1]) });
  };

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={375}
      tabIndex={0}
      role="img"
      aria-label="Crop preview. Drag to move the photo, or use the arrow keys."
      className="block w-full cursor-move touch-none rounded-[10px] bg-night"
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={nudge}
    />
  );
}
