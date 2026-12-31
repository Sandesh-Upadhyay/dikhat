import type { Effect, Tone } from "./engine/types";
import type { GiftLink } from "./gift-link";
import { isTune } from "./music";
import { OCCASIONS } from "./occasions";
import type { Languages, Settings } from "./settings";
import { LINK_DAYS } from "./shared-gift";

const SETTINGS_KEY = "dilkhat:settings";
const LINKS_KEY = "dilkhat:links";

/** A gift link this device made, kept so its sender can find or delete it later. */
export interface SavedLink extends GiftLink {
  recipient: string;
  createdAt: number;
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private windows and full storage: carry on without remembering.
  }
}

const TONES: Tone[] = ["gold", "rose", "moon", "col"];
const EFFECTS: Effect[] = ["petals", "hearts", "sparks", "fireworks", "confetti", "stars", "none"];
const LANGUAGES: Languages[] = ["all", "in", "own"];

const text = (v: unknown, max: number) =>
  typeof v === "string" && v.length <= max ? v : undefined;
const number = (v: unknown, min: number, max: number) =>
  typeof v === "number" && v >= min && v <= max ? v : undefined;
const oneOf = <T>(v: unknown, list: readonly T[]) => (list.includes(v as T) ? (v as T) : undefined);

/** What was remembered from the last visit. The photo, its framing and the song are not kept. */
export function loadSettings(): Partial<Settings> {
  const v = read(SETTINGS_KEY);
  if (typeof v !== "object" || v === null) return {};
  const s = v as Record<string, unknown>;
  const found: Partial<Settings> = {
    occasion: oneOf(s.occasion, Object.keys(OCCASIONS) as Settings["occasion"][]),
    shape: number(s.shape, 0, 3),
    recipient: text(s.recipient, 30),
    ownWords: text(s.ownWords, 2000),
    line1: text(s.line1, 60),
    line2: text(s.line2, 60),
    note: text(s.note, 160),
    tone: oneOf(s.tone, TONES),
    effect: oneOf(s.effect, EFFECTS),
    languages: oneOf(s.languages, LANGUAGES),
    music: isTune(s.music) ? s.music : oneOf(s.music, ["spotify", "none"] as const),
    spotifyLink: text(s.spotifyLink, 300),
    wordSize: number(s.wordSize, 9, 22),
    clarity: number(s.clarity, 0, 80),
  };
  for (const key of Object.keys(found) as (keyof Settings)[])
    if (found[key] === undefined) delete found[key];
  return found;
}

export function saveSettings({ zoom, panX, panY, songStart, ...kept }: Settings) {
  void [zoom, panX, panY, songStart];
  write(SETTINGS_KEY, kept);
}

export function loadLinks(): SavedLink[] {
  const v = read(LINKS_KEY);
  if (!Array.isArray(v)) return [];
  const oldest = Date.now() - LINK_DAYS * 86_400_000;
  return v
    .filter(
      (l): l is Omit<SavedLink, "url"> =>
        typeof l === "object" &&
        l !== null &&
        /^[A-Za-z0-9_-]{16}$/.test(l.id) &&
        typeof l.deleteToken === "string" &&
        typeof l.recipient === "string" &&
        typeof l.createdAt === "number" &&
        l.createdAt > oldest,
    )
    .map((l) => ({ ...l, url: `${location.origin}/g/${l.id}` }));
}

export function saveLinks(links: SavedLink[]) {
  write(
    LINKS_KEY,
    links.map(({ id, deleteToken, recipient, createdAt }) => ({
      id,
      deleteToken,
      recipient,
      createdAt,
    })),
  );
}
