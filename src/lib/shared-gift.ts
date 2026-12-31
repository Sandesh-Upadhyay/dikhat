import type { TuneName } from "./engine/tune";
import type { Effect, GiftOptions, Tone } from "./engine/types";
import { isSpotifyItem, isTune, type SpotifyItem } from "./music";

export const LINK_DAYS = 30;
export const MAX_PHOTO_BYTES = 2_000_000;
export const MAX_SONG_BYTES = 1_500_000;

export type SharedMusic =
  | { kind: "none" }
  | { kind: "song" }
  | { kind: "tune"; name: TuneName }
  | ({ kind: "spotify" } & SpotifyItem);

/** Everything a gift link needs besides its photo and song files. */
export interface SharedGift {
  recipient: string;
  options: GiftOptions;
  music: SharedMusic;
}

export interface CreatedLink {
  id: string;
  /** Lets whoever made the link delete it. */
  deleteToken: string;
}

const TONES: Tone[] = ["gold", "rose", "moon", "col"];
const EFFECTS: Effect[] = ["petals", "hearts", "sparks", "fireworks", "confetti", "stars", "none"];

type Loose = Record<string, unknown>;
const isObject = (v: unknown): v is Loose => typeof v === "object" && v !== null;
const isText = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max;
const isNumber = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && v >= min && v <= max;

function readMusic(v: unknown): SharedMusic | null {
  if (!isObject(v)) return null;
  if (v.kind === "none" || v.kind === "song") return { kind: v.kind };
  if (v.kind === "tune" && isTune(v.name)) return { kind: "tune", name: v.name };
  if (v.kind === "spotify" && isSpotifyItem(v.type, v.id))
    return { kind: "spotify", type: v.type as SpotifyItem["type"], id: v.id as string };
  return null;
}

/** Checks untrusted input and copies only the known fields. */
export function readSharedGift(v: unknown): SharedGift | null {
  if (!isObject(v) || !isText(v.recipient, 30) || !isObject(v.options)) return null;
  const o = v.options;
  const music = readMusic(v.music);
  if (
    !music ||
    !Array.isArray(o.words) ||
    o.words.length < 1 ||
    o.words.length > 300 ||
    !o.words.every((w): w is string => isText(w, 120) && w.trim() !== "") ||
    !isText(o.first, 120) ||
    !o.first.trim() ||
    !isText(o.l1, 60) ||
    !isText(o.l2, 60) ||
    !isText(o.note, 160) ||
    !isNumber(o.size, 9, 22) ||
    !isNumber(o.clear, 0, 0.8) ||
    !TONES.includes(o.tone as Tone) ||
    !EFFECTS.includes(o.fx as Effect)
  )
    return null;
  return {
    recipient: v.recipient,
    music,
    options: {
      words: o.words,
      first: o.first,
      l1: o.l1,
      l2: o.l2,
      note: o.note,
      size: o.size,
      clear: o.clear,
      tone: o.tone as Tone,
      fx: o.fx as Effect,
    },
  };
}
