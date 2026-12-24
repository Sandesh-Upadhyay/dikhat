import type { Gift } from "./engine/types";
import { FriendlyError } from "./friendly-error";
import type { StartMusic } from "./music";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function pickMimeType(withSound: boolean) {
  if (typeof MediaRecorder === "undefined") return undefined;
  const mp4 = withSound
    ? ["video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4;codecs=avc1.640028,opus"]
    : ["video/mp4;codecs=avc1.640028"];
  return [...mp4, "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((type) =>
    MediaRecorder.isTypeSupported(type),
  );
}

interface RecordOptions {
  hasNote: boolean;
  /** Leave out for a silent video. */
  sound: { audio: AudioContext; start: StartMusic } | null;
  onSecond: (secondsLeft: number) => void;
}

/** Plays the gift onto an off-screen canvas in real time and records it. */
export async function recordVideo(gift: Gift, { hasNote, sound, onSecond }: RecordOptions) {
  const width = gift.AR < 1 ? Math.min(1080, 1920 * gift.AR) : 1080;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width / 2) * 2;
  canvas.height = Math.round(width / gift.AR / 2) * 2;
  const ctx = canvas.getContext("2d")!;

  const mimeType = pickMimeType(!!sound);
  if (!mimeType || !canvas.captureStream) throw new Error("Video recording is not supported");

  const duration = hasNote ? 20.5 : 18;
  const paint = (t: number) => {
    const held = t - 11.4;
    const touch = {
      x: 0.5,
      y: 0.45,
      r: clamp(held * 0.4),
      a: clamp(held * 3),
      // A gentler lean-in than a real hold, so the whole face stays in the frame.
      z: 0.4 * clamp(held * 1.1) * (1 - clamp((held - 2.8) * 1.2)),
      h: Math.max(0, held),
    };
    gift.draw(ctx, canvas.width, canvas.height, t, t, touch, false);
  };
  paint(0);

  const stream = canvas.captureStream(30);
  let stopMusic: (() => void) | null = null;
  if (sound) {
    const destination = sound.audio.createMediaStreamDestination();
    destination.stream.getAudioTracks().forEach((track) => stream.addTrack(track));
    stopMusic = sound.start(sound.audio, destination);
  }

  try {
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 12e6,
      audioBitsPerSecond: 16e4,
    });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    const finished = new Promise<void>((resolve, reject) => {
      recorder.onstop = () => resolve();
      recorder.onerror = () => reject(new Error("Recording failed"));
    });
    recorder.start(500);

    await new Promise<void>((done, fail) => {
      const start = performance.now();
      let shownSecond = -1;
      let last = 0;
      const step = () => {
        const t = (performance.now() - start) / 1000;
        // Browsers stop drawing a page in the background, which would ruin the video.
        if (t - last > 2) {
          fail(
            new FriendlyError(
              "The recording stopped because you left the page. Try again and stay here until it saves.",
            ),
          );
          return;
        }
        last = t;
        try {
          paint(Math.min(duration, t));
        } catch (error) {
          fail(error);
          return;
        }
        if (stopMusic && t > duration - 1.2) {
          stopMusic();
          stopMusic = null;
        }
        const left = Math.ceil(duration - t);
        if (left !== shownSecond && left >= 0) {
          shownSecond = left;
          onSecond(left);
        }
        if (t < duration) requestAnimationFrame(step);
        else done();
      };
      step();
    });
    recorder.stop();
    await finished;

    const isMp4 = mimeType.includes("mp4");
    return {
      extension: isMp4 ? "mp4" : "webm",
      blob: new Blob(parts, { type: isMp4 ? "video/mp4" : "video/webm" }),
    };
  } finally {
    stopMusic?.();
    stream.getTracks().forEach((track) => track.stop());
  }
}
