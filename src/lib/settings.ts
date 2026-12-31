import type { Effect, GiftOptions, Tone } from "./engine/types";
import type { MusicChoice } from "./music";
import { OCCASIONS, type Occasion } from "./occasions";

export type Languages = "all" | "in" | "own";

export interface Settings {
  occasion: Occasion;
  /** Width divided by height, or 0 for the whole photo. */
  shape: number;
  zoom: number;
  panX: number;
  panY: number;
  recipient: string;
  ownWords: string;
  line1: string;
  line2: string;
  note: string;
  tone: Tone;
  effect: Effect;
  languages: Languages;
  music: MusicChoice;
  spotifyLink: string;
  /** Second of their own song at which the clip begins. */
  songStart: number;
  wordSize: number;
  /** Photo strength behind the words, 0 to 80. */
  clarity: number;
}

export const DEFAULT_SETTINGS: Settings = {
  occasion: "love",
  shape: 0.8,
  zoom: 1,
  panX: 0.5,
  panY: 0.4,
  recipient: "",
  ownWords: "",
  line1: OCCASIONS.love.line1,
  line2: OCCASIONS.love.line2,
  note: "",
  tone: "gold",
  effect: "petals",
  languages: "all",
  music: "box",
  spotifyLink: "https://open.spotify.com/playlist/0zc6Hq9OIAengtGG6a3lfs",
  songStart: 0,
  wordSize: 13,
  clarity: 46,
};

export const tidy = (s: string) => s.trim().replace(/\s+/g, " ");

/** The year a New Year greeting welcomes: next year from July on, this year before that. */
function yearToWelcome() {
  const now = new Date();
  return now.getFullYear() + (now.getMonth() >= 6 ? 1 : 0);
}

/** The words set at the centre of the picture, such as "Happy New Year 2027". */
export function greetingFor(name: Occasion) {
  const occasion = OCCASIONS[name];
  return occasion.withYear ? `${occasion.first} ${yearToWelcome()}` : occasion.first;
}

export function toGiftOptions(s: Settings): GiftOptions {
  const occasion = OCCASIONS[s.occasion];
  const greeting = greetingFor(s.occasion);
  const own = s.ownWords.split(/[,\n]/).map(tidy).filter(Boolean);
  const onlyOwn = s.languages === "own" && own.length > 0;

  let words: string[];
  if (onlyOwn) {
    words = own;
  } else {
    words =
      s.languages === "in" ? occasion.words.slice(0, occasion.indianCount) : occasion.words.slice();
    // Scatter the dated greeting through the picture as well.
    if (occasion.withYear) words.unshift(greeting);
    if (s.languages !== "own" && own.length) {
      // Repeat their own words until they make up about a sixth of the picture.
      const times = Math.max(1, Math.ceil(words.length / 5 / own.length));
      for (let i = 0; i < times; i++) words.push(...own);
    }
  }

  return {
    words,
    first: onlyOwn ? own[0] : greeting,
    l1: tidy(s.line1),
    l2: tidy(s.line2),
    note: tidy(s.note),
    size: s.wordSize,
    clear: s.clarity / 100,
    tone: s.tone,
    fx: s.effect,
  };
}
