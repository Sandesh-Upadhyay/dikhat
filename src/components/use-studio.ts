"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canvasToPng, download } from "@/lib/download";
import { gift as createGift } from "@/lib/engine/gift";
import { tune } from "@/lib/engine/tune";
import type { Gift } from "@/lib/engine/types";
import { createGiftPage } from "@/lib/gift-page";
import { OCCASIONS, type Occasion } from "@/lib/occasions";
import { framePhoto, loadPhoto, type FramedPhoto } from "@/lib/photo";
import { sampleScene } from "@/lib/sample-scene";
import { DEFAULT_SETTINGS, tidy, toGiftOptions, type Settings } from "@/lib/settings";
import { recordVideo } from "@/lib/video";

/** Story times, in seconds, to resume the preview from after an edit. */
export const START = 0;
export const FIRST_LINE = 2;
export const SECOND_LINE = 6.4;
export const FINISHED = 11;

export interface Rebuild {
  from: number;
  delay?: number;
}

const nextPaint = () => new Promise((resolve) => setTimeout(resolve, 40));

/** Everything drawn on canvas lives in refs; React state holds only what the page shows. */
export function useStudio() {
  const stageRef = useRef<HTMLCanvasElement>(null);
  const cropRef = useRef<HTMLCanvasElement>(null);
  const sourceRef = useRef<HTMLCanvasElement | null>(null);
  const cropInfoRef = useRef<FramedPhoto | null>(null);
  const giftRef = useRef<Gift | null>(null);
  const settingsRef = useRef<Settings>(DEFAULT_SETTINGS);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const busyRef = useRef(false);
  const audioRef = useRef<AudioContext | null>(null);
  const stopMusicRef = useRef<(() => void) | null>(null);

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [wordCount, setWordCount] = useState<number | null>(null);
  const [hasOwnPhoto, setHasOwnPhoto] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");

  const fitStage = useCallback(() => {
    const stage = stageRef.current;
    const gift = giftRef.current;
    if (!stage || !gift) return;
    const box = stage.parentElement!;
    const compact = box.dataset.big !== "true" && window.matchMedia("(width < 701px)").matches;
    const { width, height } = box.getBoundingClientRect();
    const w = Math.max(
      80,
      Math.min(width - (compact ? 20 : 40), (height - (compact ? 72 : 130)) * gift.AR),
    );
    stage.style.width = `${w}px`;
    stage.style.height = `${w / gift.AR}px`;
  }, []);

  const drawCrop = useCallback(() => {
    const view = cropRef.current;
    if (!view || !sourceRef.current) return;
    const framed = framePhoto(sourceRef.current, settingsRef.current, 375);
    view.width = framed.canvas.width;
    view.height = framed.canvas.height;
    view.getContext("2d")!.drawImage(framed.canvas, 0, 0);
    cropInfoRef.current = framed;
  }, []);

  /** Rebuilds the picture at once and returns it with the framed photo it was made from. */
  const build = useCallback(
    (from: number) => {
      giftRef.current?.stop();
      const photo = framePhoto(sourceRef.current!, settingsRef.current, 1200).canvas;
      const gift = createGift(stageRef.current!, photo, toGiftOptions(settingsRef.current));
      giftRef.current = gift;
      fitStage();
      setWordCount(gift.count);
      gift.play(from);
      return { gift, photo };
    },
    [fitStage],
  );

  const scheduleBuild = useCallback(
    ({ from, delay = 450 }: Rebuild) => {
      const run = async () => {
        if (busyRef.current) {
          timerRef.current = setTimeout(run, delay);
          return;
        }
        setRebuilding(true);
        // Let the dimmed stage paint before the heavy work starts.
        timerRef.current = setTimeout(() => {
          if (!busyRef.current) build(from);
          setRebuilding(false);
        }, 30);
      };
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(run, delay);
    },
    [build],
  );

  const update = useCallback(
    (patch: Partial<Settings>, rebuild?: Rebuild) => {
      const next = { ...settingsRef.current, ...patch };
      settingsRef.current = next;
      setSettings(next);
      if ("shape" in patch || "zoom" in patch || "panX" in patch || "panY" in patch) drawCrop();
      if (rebuild) scheduleBuild(rebuild);
    },
    [drawCrop, scheduleBuild],
  );

  const changeOccasion = (occasion: Occasion) => {
    const current = settingsRef.current;
    const before = OCCASIONS[current.occasion];
    const after = OCCASIONS[occasion];
    // Swap the suggested lines, but never overwrite something they typed.
    update(
      {
        occasion,
        line1: current.line1 === before.line1 ? after.line1 : current.line1,
        line2: current.line2 === before.line2 ? after.line2 : current.line2,
      },
      { from: START, delay: 60 },
    );
  };

  /** Moves the crop by a distance in on-screen pixels of the crop preview. */
  const panFrom = (start: { panX: number; panY: number }, dx: number, dy: number) => {
    const info = cropInfoRef.current;
    const view = cropRef.current;
    if (!info || !view) return;
    const scale = info.cropWidth / view.clientWidth;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const { panX, panY } = settingsRef.current;
    update({
      panX: info.spareX > 1 ? clamp(start.panX - (dx * scale) / info.spareX) : panX,
      panY: info.spareY > 1 ? clamp(start.panY - (dy * scale) / info.spareY) : panY,
    });
  };

  const pickPhoto = async (file: File) => {
    if (busyRef.current) return;
    setPhotoMessage("Writing your photo…");
    await nextPaint();
    try {
      sourceRef.current = await loadPhoto(file);
      clearTimeout(timerRef.current);
      setRebuilding(false);
      update({ panX: 0.5, panY: 0.35, zoom: 1 });
      build(START);
      setHasOwnPhoto(true);
      setPhotoMessage("Done. Hold the photo to see its colour.");
    } catch {
      setPhotoMessage("That file could not be opened as a photo. Try a JPG or PNG.");
    }
  };

  const audio = () => {
    audioRef.current ??= new AudioContext();
    void audioRef.current.resume();
    return audioRef.current;
  };

  const toggleMusic = () => {
    if (stopMusicRef.current) {
      stopMusicRef.current();
      stopMusicRef.current = null;
    } else {
      const context = audio();
      stopMusicRef.current = tune(context, context.destination);
    }
    setMusicOn(!!stopMusicRef.current);
  };

  const save = async (label: string, make: () => Promise<[filename: string, data: Blob]>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setSaveMessage(label);
    await nextPaint();
    try {
      download(...(await make()));
      setSaveMessage(
        hasOwnPhoto ? "Saved." : "Saved. This is the sample picture. Pick a photo to make yours.",
      );
    } catch (error) {
      console.error(error);
      setSaveMessage("That did not save. Try again, or use the latest Chrome, Edge or Safari.");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const saveGiftPage = () =>
    save("Preparing the gift page…", async () => {
      const current = settingsRef.current;
      const page = await createGiftPage({
        photo: build(FINISHED).photo,
        options: toGiftOptions(current),
        recipient: tidy(current.recipient),
        music: current.music,
      });
      return ["dilkhat-gift.html", page];
    });

  const saveVideo = () => {
    // Audio may only start from the click itself, so open it before any waiting.
    const context = settingsRef.current.music ? audio() : null;
    const label = "Recording the video. Keep this page open.";
    return save(label, async () => {
      const { blob, extension } = await recordVideo(build(FINISHED).gift, {
        hasNote: !!tidy(settingsRef.current.note),
        audio: context,
        onSecond: (left) => setSaveMessage(`${label} ${left} s left`),
      });
      return [`dilkhat-video.${extension}`, blob];
    });
  };

  const savePicture = (colours: "mood" | "photo") =>
    save("Preparing the picture…", async () => {
      const { gift } = build(FINISHED);
      return colours === "photo"
        ? ["dilkhat-picture-colour.png", await canvasToPng(gift.LC)]
        : ["dilkhat-picture.png", await canvasToPng(gift.LG)];
    });

  useEffect(() => {
    sourceRef.current ??= sampleScene();
    drawCrop();
    const first = requestAnimationFrame(() => build(START));
    const observer = new ResizeObserver(fitStage);
    observer.observe(stageRef.current!.parentElement!);
    return () => {
      cancelAnimationFrame(first);
      clearTimeout(timerRef.current);
      observer.disconnect();
      giftRef.current?.stop();
      giftRef.current = null;
      stopMusicRef.current?.();
      stopMusicRef.current = null;
    };
  }, [build, drawCrop, fitStage]);

  return {
    stageRef,
    cropRef,
    settings,
    wordCount,
    hasOwnPhoto,
    rebuilding,
    busy,
    musicOn,
    photoMessage,
    saveMessage,
    update,
    scheduleBuild,
    changeOccasion,
    panFrom,
    pickPhoto,
    toggleMusic,
    saveGiftPage,
    saveVideo,
    savePicture,
    fitStage,
    replay: () => giftRef.current?.play(START),
  };
}
