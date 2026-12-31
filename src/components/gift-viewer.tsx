"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { clip } from "@/lib/engine/clip";
import { gift as createGift } from "@/lib/engine/gift";
import { tune } from "@/lib/engine/tune";
import type { Gift } from "@/lib/engine/types";
import type { SharedGift } from "@/lib/shared-gift";
import { Envelope } from "./envelope";
import { SpotifyPlayer } from "./spotify-player";
import { buttonBase } from "./ui";

interface Loaded {
  gift: SharedGift;
  photo: HTMLCanvasElement;
  song: ArrayBuffer | null;
}

async function loadGift(id: string, signal: AbortSignal): Promise<Loaded | "missing"> {
  const base = `/api/gifts/${encodeURIComponent(id)}`;
  const res = await fetch(base, { signal });
  if (res.status === 404) return "missing";
  if (!res.ok) throw new Error("The gift could not be loaded");
  const gift = (await res.json()) as SharedGift;

  const [bitmap, song] = await Promise.all([
    fetch(`${base}/photo`, { signal })
      .then((r) => r.blob())
      .then((blob) => createImageBitmap(blob)),
    gift.music.kind === "song"
      ? fetch(`${base}/song`, { signal }).then((r) => (r.ok ? r.arrayBuffer() : null))
      : null,
  ]);
  const photo = document.createElement("canvas");
  photo.width = bitmap.width;
  photo.height = bitmap.height;
  photo.getContext("2d")!.drawImage(bitmap, 0, 0);
  bitmap.close();
  return { gift, photo, song };
}

const viewerButton =
  "min-h-11 rounded-xl bg-[#4b1024] px-4 text-[15px] font-semibold text-[#fff3e6] focus-visible:outline-blush";

export function GiftViewer({ id }: { id: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const giftRef = useRef<Gift | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);
  const [loaded, setLoaded] = useState<Loaded | "loading" | "missing" | "failed">("loading");
  const [stage, setStage] = useState<"sealed" | "opening" | "open">("sealed");
  const [musicOn, setMusicOn] = useState(false);
  const [report, setReport] = useState<"idle" | "asking" | "sent" | "failed">("idle");

  useEffect(() => {
    const abort = new AbortController();
    loadGift(id, abort.signal).then(setLoaded, () => {
      if (!abort.signal.aborted) setLoaded("failed");
    });
    return () => abort.abort();
  }, [id]);

  const ready = typeof loaded === "object" ? loaded : null;

  // Start the reveal once the envelope has opened.
  useEffect(() => {
    if (stage !== "open" || !ready) return;
    const box = boxRef.current!;
    const canvas = canvasRef.current!;
    const ratio = ready.photo.width / ready.photo.height;
    const fit = () => {
      const width = Math.min(box.clientWidth, box.clientHeight * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${width / ratio}px`;
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    const gift = createGift(canvas, ready.photo, ready.gift.options);
    giftRef.current = gift;
    gift.play(0);
    return () => {
      observer.disconnect();
      gift.stop();
    };
  }, [stage, ready]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) void audioRef.current?.suspend();
      else void audioRef.current?.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      stopMusicRef.current?.();
    };
  }, []);

  const startMusic = () => {
    if (!ready) return;
    const { music } = ready.gift;
    if (music.kind !== "tune" && !(music.kind === "song" && ready.song)) return;
    const audio = (audioRef.current ??= new AudioContext());
    void audio.resume();
    stopMusicRef.current =
      music.kind === "tune"
        ? tune(audio, audio.destination, music.name)
        : clip(audio, audio.destination, ready.song!);
    setMusicOn(true);
  };

  const sendReport = async () => {
    const res = await fetch(`/api/gifts/${encodeURIComponent(id)}/report`, {
      method: "POST",
    }).catch(() => null);
    setReport(res?.ok ? "sent" : "failed");
  };

  const toggleMusic = () => {
    if (!stopMusicRef.current) return startMusic();
    stopMusicRef.current();
    stopMusicRef.current = null;
    setMusicOn(false);
  };

  const open = () => {
    if (stage !== "sealed" || !ready) return;
    startMusic();
    setStage("opening");
    setTimeout(() => setStage("open"), 900);
  };

  const shell =
    "grid h-svh bg-[radial-gradient(circle_at_50%_42%,#6b1230,#22040f_68%)] text-[#fff3e6]";

  if (loaded === "missing" || loaded === "failed")
    return (
      <main className={`${shell} place-content-center justify-items-center gap-6 p-6 text-center`}>
        <h1 className="text-[clamp(28px,8vw,42px)]">
          {loaded === "missing" ? "This gift is no longer here" : "The gift could not be opened"}
        </h1>
        <p className="max-w-[36ch]">
          {loaded === "missing"
            ? "Links last 30 days, and whoever made one can delete it sooner."
            : "Check your connection, then reload the page."}
        </p>
        {loaded === "missing" && (
          <Link href="/" className={`${buttonBase} border-blush text-blush`}>
            Make one yourself
          </Link>
        )}
      </main>
    );

  if (stage !== "open")
    return (
      <main
        className={`${shell} place-content-center justify-items-center gap-[30px] p-6 transition-opacity delay-500 duration-400 ${stage === "opening" ? "opacity-0" : ""}`}
      >
        <h1 className="max-w-[92vw] text-center font-serif text-[clamp(28px,8vw,42px)] leading-[1.15] italic [overflow-wrap:anywhere]">
          {/* A blank line until the name is known, so nothing jumps. */}
          {ready ? `For ${ready.gift.recipient || "you"}` : "\u00a0"}
        </h1>
        <Envelope open={stage === "opening"} onOpen={open} />
        <p role="status">{ready ? "Tap to open" : "Your gift is on its way…"}</p>
      </main>
    );

  const { music } = ready!.gift;
  return (
    <main className={`${shell} grid-rows-[minmax(0,1fr)_auto]`}>
      <div ref={boxRef} className="grid place-items-center overflow-hidden">
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label="A photo made of loving words. Hold Space to bring back its colour."
          className="block touch-none select-none [-webkit-touch-callout:none] focus-visible:outline-blush"
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 p-3">
        <div className="mr-auto flex flex-wrap items-center gap-x-3 text-[15px]" role="status">
          {report === "idle" && (
            <button
              type="button"
              className="min-h-11 underline opacity-70 focus-visible:outline-blush"
              onClick={() => setReport("asking")}
            >
              Report
            </button>
          )}
          {report === "asking" && (
            <>
              <span>Report this gift as harmful?</span>
              <button type="button" className={viewerButton} onClick={sendReport}>
                Yes, report it
              </button>
              <button
                type="button"
                className="min-h-11 underline focus-visible:outline-blush"
                onClick={() => setReport("idle")}
              >
                Cancel
              </button>
            </>
          )}
          {report === "sent" && <span>Reported. Thank you.</span>}
          {report === "failed" && <span>The report did not send. Try again later.</span>}
        </div>
        {music.kind === "spotify" && (
          <div className="mx-auto w-full max-w-[520px]">
            <SpotifyPlayer item={music} height={80} />
          </div>
        )}
        {(music.kind === "tune" || music.kind === "song") && (
          <button type="button" className={viewerButton} onClick={toggleMusic}>
            {musicOn ? "Music off" : "Music on"}
          </button>
        )}
        <button type="button" className={viewerButton} onClick={() => giftRef.current?.play(0)}>
          Play again
        </button>
      </div>
    </main>
  );
}
