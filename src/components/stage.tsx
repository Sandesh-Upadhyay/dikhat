"use client";

import { useEffect, useState, type ComponentProps, type RefObject } from "react";

function StageButton(props: ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="min-h-11 rounded-xl border-2 border-blush/40 px-3.5 py-1.5 text-[15px] leading-tight font-bold text-blush focus-visible:outline-blush disabled:opacity-45 aria-pressed:bg-blush aria-pressed:text-[#3b0718]"
      {...props}
    />
  );
}

interface StageProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  caption: string;
  dimmed: boolean;
  musicOn: boolean;
  canPlayMusic: boolean;
  onReplay: () => void;
  onToggleMusic: () => void;
  onResize: () => void;
}

export function Stage({
  canvasRef,
  caption,
  dimmed,
  musicOn,
  canPlayMusic,
  onReplay,
  onToggleMusic,
  onResize,
}: StageProps) {
  const [big, setBig] = useState(false);

  useEffect(() => {
    onResize();
    if (!big) return;
    onReplay();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBig(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
    // Only entering or leaving full screen should replay the reveal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [big]);

  const place = big
    ? "fixed inset-0 z-10 gap-3.5 p-5"
    : "sticky top-0 z-[2] h-[52svh] gap-[7px] p-2.5 split:h-svh split:gap-3.5 split:p-5";

  return (
    <div
      data-big={big}
      className={`grid place-content-center justify-items-center bg-[radial-gradient(circle_at_50%_42%,#6b1230,#22040f_68%)] ${place}`}
    >
      <canvas
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label="A photo made of loving words in many languages. Hold Space to bring back its colour."
        className={`block cursor-pointer touch-none rounded-xl bg-[#17050b] shadow-[0_0_0_1px_#ffffff2e,0_24px_60px_#0009] select-none [-webkit-touch-callout:none] focus-visible:outline-blush ${dimmed ? "opacity-45" : ""}`}
      />
      <p className={`text-center text-[15px] text-[#ffd9dc] ${big ? "" : "hidden split:block"}`}>
        {caption}
      </p>
      <div className="flex gap-2">
        <StageButton onClick={onReplay}>Play again</StageButton>
        <StageButton aria-pressed={musicOn} disabled={!canPlayMusic} onClick={onToggleMusic}>
          Music
        </StageButton>
        <StageButton aria-pressed={big} onClick={() => setBig(!big)}>
          {big ? "Close" : "Full screen"}
        </StageButton>
      </div>
    </div>
  );
}
