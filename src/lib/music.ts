import type { TuneName } from "./engine/tune";

export type MusicChoice = TuneName | "song" | "spotify" | "none";
export type StartMusic = (audio: AudioContext, out: AudioNode) => () => void;

export const TUNE_LABELS: Record<TuneName, string> = {
  box: "Soft music box",
  canon: "Canon in D",
  lullaby: "Lullaby",
  birthday: "Happy Birthday",
  auld: "Auld Lang Syne",
};

export const isTune = (value: unknown): value is TuneName =>
  typeof value === "string" && Object.hasOwn(TUNE_LABELS, value);

/** Longest piece of their own song that goes into a gift, in seconds. */
export const CLIP_SECONDS = 60;

export interface Song {
  name: string;
  buffer: AudioBuffer;
}

export async function loadSong(file: File): Promise<Song> {
  if (file.size > 40e6) throw new Error("The song file is too large");
  const audio = new OfflineAudioContext(2, 1, 44100);
  return { name: file.name, buffer: await audio.decodeAudioData(await file.arrayBuffer()) };
}

/** Cuts the chosen part out of the song and encodes it as a small MP3. */
export async function songClip({ buffer }: Song, start: number): Promise<Blob> {
  const rate = 44100;
  const seconds = Math.min(CLIP_SECONDS, buffer.duration - start);
  const offline = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
  const source = offline.createBufferSource();
  const level = offline.createGain();
  const fade = Math.min(1.5, seconds / 4);
  source.buffer = buffer;
  source.connect(level).connect(offline.destination);
  level.gain.setValueAtTime(0, 0);
  level.gain.linearRampToValueAtTime(1, fade / 3);
  level.gain.setValueAtTime(1, seconds - fade);
  level.gain.linearRampToValueAtTime(0, seconds);
  source.start(0, start, seconds);
  const cut = await offline.startRendering();

  const { Mp3Encoder } = await import("@breezystack/lamejs");
  const encoder = new Mp3Encoder(2, rate, 128);
  const [left, right] = [0, 1].map((channel) =>
    Int16Array.from(cut.getChannelData(channel), (v) => Math.max(-1, Math.min(1, v)) * 32767),
  );
  const parts: BlobPart[] = [];
  const block = 1152 * 100;
  for (let i = 0; i < left.length; i += block) {
    parts.push(
      new Uint8Array(
        encoder.encodeBuffer(left.subarray(i, i + block), right.subarray(i, i + block)),
      ),
    );
    // Let the page breathe between blocks.
    await new Promise((resolve) => setTimeout(resolve));
  }
  parts.push(new Uint8Array(encoder.flush()));
  return new Blob(parts, { type: "audio/mpeg" });
}

export interface SpotifyItem {
  type: "track" | "album" | "playlist";
  id: string;
}

export const isSpotifyItem = (type: unknown, id: unknown) =>
  typeof type === "string" &&
  /^(track|album|playlist)$/.test(type) &&
  typeof id === "string" &&
  /^[A-Za-z0-9]{22}$/.test(id);

export function parseSpotifyLink(link: string): SpotifyItem | null {
  const match = link
    .trim()
    .match(
      /^(?:https?:\/\/)?open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([A-Za-z0-9]{22})(?:[/?#].*)?$/,
    );
  return match ? { type: match[1] as SpotifyItem["type"], id: match[2] } : null;
}

export const spotifyEmbedUrl = ({ type, id }: SpotifyItem) =>
  `https://open.spotify.com/embed/${type}/${id}?theme=0`;
