"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { canvasToBlob, download, toBase64 } from "@/lib/download";
import { clip } from "@/lib/engine/clip";
import { gift as createGift } from "@/lib/engine/gift";
import { tune } from "@/lib/engine/tune";
import type { Gift } from "@/lib/engine/types";
import { FriendlyError } from "@/lib/friendly-error";
import { createGiftLink, deleteGiftLink } from "@/lib/gift-link";
import { createGiftPage, type GiftPageMusic } from "@/lib/gift-page";
import {
  CLIP_SECONDS,
  loadSong,
  parseSpotifyLink,
  songClip,
  type MusicChoice,
  type Song,
  type StartMusic,
} from "@/lib/music";
import { OCCASIONS, type Occasion } from "@/lib/occasions";
import { framePhoto, loadPhoto, type FramedPhoto } from "@/lib/photo";
import { sampleScene } from "@/lib/sample-scene";
import { loadLinks, loadSettings, saveLinks, saveSettings, type SavedLink } from "@/lib/saved";
import { DEFAULT_SETTINGS, tidy, toGiftOptions, type Settings } from "@/lib/settings";
import type { SharedMusic } from "@/lib/shared-gift";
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
  const songRef = useRef<Song | null>(null);
  const songTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [wordCount, setWordCount] = useState<number | null>(null);
  const [hasOwnPhoto, setHasOwnPhoto] = useState(false);
  const [rebuilding, setRebuilding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [photoMessage, setPhotoMessage] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [songInfo, setSongInfo] = useState<{ name: string; duration: number } | null>(null);
  const [songMessage, setSongMessage] = useState("");
  const [links, setLinks] = useState<SavedLink[]>([]);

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
      saveSettings(next);
      if ("shape" in patch || "zoom" in patch || "panX" in patch || "panY" in patch) drawCrop();
      if (rebuild) scheduleBuild(rebuild);
    },
    [drawCrop, scheduleBuild],
  );

  const changeOccasion = (occasion: Occasion) => {
    const current = settingsRef.current;
    const before = OCCASIONS[current.occasion];
    const after = OCCASIONS[occasion];
    const fallback = DEFAULT_SETTINGS;
    const effect = after.effect ?? fallback.effect;
    const music =
      current.music === (before.music ?? fallback.music)
        ? (after.music ?? fallback.music)
        : current.music;
    // Swap the suggested lines, effect and tune, but never overwrite a choice of their own.
    update(
      {
        occasion,
        line1: current.line1 === before.line1 ? after.line1 : current.line1,
        line2: current.line2 === before.line2 ? after.line2 : current.line2,
        effect: current.effect === (before.effect ?? fallback.effect) ? effect : current.effect,
        music,
      },
      { from: START, delay: 60 },
    );
    if (music !== current.music && stopMusicRef.current) playMusic();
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

  const stopMusic = () => {
    stopMusicRef.current?.();
    stopMusicRef.current = null;
    setMusicOn(false);
  };

  /** The chosen music as something that can be played, or null for silence. */
  const chosenMusic = (): StartMusic | null => {
    const { music, songStart } = settingsRef.current;
    const song = songRef.current;
    if (music === "none") return null;
    // Spotify only plays in its own player, so files and videos fall back to the music box.
    if (music === "spotify") return (audio, out) => tune(audio, out);
    if (music !== "song") return (audio, out) => tune(audio, out, music);
    if (!song) throw new FriendlyError("Choose your song first, or pick another kind of music.");
    return (audio, out) => clip(audio, out, song.buffer, songStart, CLIP_SECONDS);
  };

  const playMusic = () => {
    stopMusic();
    const start = chosenMusic();
    if (!start) return;
    const context = audio();
    stopMusicRef.current = start(context, context.destination);
    setMusicOn(true);
  };

  const canPlayMusic =
    settings.music !== "none" &&
    settings.music !== "spotify" &&
    (settings.music !== "song" || songInfo !== null);

  const toggleMusic = () => (stopMusicRef.current ? stopMusic() : playMusic());

  const chooseMusic = (music: MusicChoice) => {
    const wasPlaying = !!stopMusicRef.current;
    update({ music });
    if (
      wasPlaying &&
      music !== "none" &&
      music !== "spotify" &&
      (music !== "song" || songRef.current)
    )
      playMusic();
    else stopMusic();
  };

  const pickSong = async (file: File) => {
    setSongMessage("Opening your song…");
    try {
      const song = await loadSong(file);
      songRef.current = song;
      setSongInfo({ name: song.name, duration: song.buffer.duration });
      update({ songStart: 0 });
      setSongMessage("");
      playMusic();
    } catch (error) {
      console.error(error);
      setSongMessage("That file could not be opened as a song. Try an MP3 or M4A under 40 MB.");
    }
  };

  const changeSongStart = (songStart: number) => {
    update({ songStart });
    clearTimeout(songTimerRef.current);
    if (stopMusicRef.current) songTimerRef.current = setTimeout(playMusic, 250);
  };

  /** Runs one slow job at a time and reports how it went. */
  const run = async (label: string, job: () => Promise<string>) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setSaveMessage(label);
    await nextPaint();
    try {
      const done = await job();
      setSaveMessage(
        hasOwnPhoto ? done : `${done} This is the sample picture. Pick a photo to make yours.`,
      );
    } catch (error) {
      if (!(error instanceof FriendlyError)) console.error(error);
      setSaveMessage(
        error instanceof FriendlyError
          ? error.message
          : "That did not work. Try again, or use the latest Chrome, Edge or Safari.",
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const save = (label: string, make: () => Promise<[filename: string, data: Blob]>) =>
    run(label, async () => {
      download(...(await make()));
      return "Saved.";
    });

  const ownSongClip = () => {
    if (!songRef.current)
      throw new FriendlyError("Choose your song first, or pick another kind of music.");
    return songClip(songRef.current, settingsRef.current.songStart);
  };

  const giftPageMusic = async (): Promise<GiftPageMusic> => {
    const { music } = settingsRef.current;
    if (music === "none") return null;
    if (music === "song") return { songBase64: await toBase64(await ownSongClip()) };
    return { tune: music === "spotify" ? "box" : music };
  };

  const saveGiftPage = () =>
    save("Preparing the gift page…", async () => {
      const current = settingsRef.current;
      const music = await giftPageMusic();
      const page = await createGiftPage({
        photo: build(FINISHED).photo,
        options: toGiftOptions(current),
        recipient: tidy(current.recipient),
        music,
      });
      return ["dilkhat-gift.html", page];
    });

  const sharedMusic = (): SharedMusic => {
    const { music, spotifyLink } = settingsRef.current;
    if (music === "none" || music === "song") return { kind: music };
    if (music !== "spotify") return { kind: "tune", name: music };
    const item = parseSpotifyLink(spotifyLink);
    if (!item) throw new FriendlyError("Paste a Spotify song, album or playlist link first.");
    return { kind: "spotify", ...item };
  };

  const createLink = () =>
    run("Making the link…", async () => {
      const current = settingsRef.current;
      const music = sharedMusic();
      const song = music.kind === "song" ? await ownSongClip() : null;
      const photo = await canvasToBlob(build(FINISHED).photo, "image/jpeg", 0.88);
      const gift = {
        recipient: tidy(current.recipient),
        options: toGiftOptions(current),
        music,
      };
      const made = await createGiftLink(gift, photo, song);
      const link: SavedLink = { ...made, recipient: gift.recipient, createdAt: Date.now() };
      setLinks((links) => {
        const all = [link, ...links];
        saveLinks(all);
        return all;
      });
      return "Your link is ready.";
    });

  const deleteLink = async (link: SavedLink) => {
    try {
      await deleteGiftLink(link);
      setLinks((links) => {
        const left = links.filter((l) => l.id !== link.id);
        saveLinks(left);
        return left;
      });
      setSaveMessage("Link deleted. It no longer opens.");
    } catch {
      setSaveMessage("The link could not be deleted. Try again.");
    }
  };

  const saveVideo = () => {
    // Audio may only start from the click itself, so open it before any waiting.
    const context = settingsRef.current.music === "none" ? null : audio();
    const label = "Recording the video. Keep this page open.";
    return save(label, async () => {
      const start = chosenMusic();
      const { blob, extension } = await recordVideo(build(FINISHED).gift, {
        hasNote: !!tidy(settingsRef.current.note),
        sound: context && start && { audio: context, start },
        onSecond: (left) => setSaveMessage(`${label} ${left} s left`),
      });
      return [`dilkhat-video.${extension}`, blob];
    });
  };

  const savePicture = (colours: "mood" | "photo") =>
    save("Preparing the picture…", async () => {
      const { gift } = build(FINISHED);
      return colours === "photo"
        ? ["dilkhat-picture-colour.png", await canvasToBlob(gift.LC, "image/png")]
        : ["dilkhat-picture.png", await canvasToBlob(gift.LG, "image/png")];
    });

  useEffect(() => {
    sourceRef.current ??= sampleScene();
    drawCrop();
    const first = requestAnimationFrame(() => {
      // Bring back what they chose last time. The photo itself is never kept.
      const saved = loadSettings();
      if (Object.keys(saved).length) {
        settingsRef.current = { ...settingsRef.current, ...saved };
        setSettings(settingsRef.current);
        drawCrop();
      }
      setLinks(loadLinks());
      // Something may already have built it if this frame came late.
      if (!giftRef.current) build(START);
    });
    const observer = new ResizeObserver(fitStage);
    observer.observe(stageRef.current!.parentElement!);
    return () => {
      cancelAnimationFrame(first);
      clearTimeout(timerRef.current);
      clearTimeout(songTimerRef.current);
      observer.disconnect();
      giftRef.current?.stop();
      giftRef.current = null;
      stopMusicRef.current?.();
      stopMusicRef.current = null;
    };
  }, [build, drawCrop, fitStage]);

  // Their photo is not saved anywhere, so warn before the page is closed or refreshed.
  useEffect(() => {
    if (!hasOwnPhoto) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasOwnPhoto]);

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
    canPlayMusic,
    toggleMusic,
    chooseMusic,
    songInfo,
    songMessage,
    pickSong,
    changeSongStart,
    links,
    createLink,
    deleteLink,
    saveGiftPage,
    saveVideo,
    savePicture,
    fitStage,
    replay: () => giftRef.current?.play(START),
  };
}
