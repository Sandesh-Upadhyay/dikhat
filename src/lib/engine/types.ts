export type Tone = "gold" | "rose" | "moon" | "col";
export type Effect = "petals" | "hearts" | "sparks" | "none";

export interface GiftOptions {
  words: string[];
  first: string;
  l1: string;
  l2: string;
  /** Hidden message, shown once all the colour has returned. */
  note: string;
  /** Row height of the words, in picture pixels. */
  size: number;
  /** How strongly the photo shows behind the words, 0 to 1. */
  clear: number;
  tone: Tone;
  fx: Effect;
}

/** Where and how the picture is being held. All values run 0 to 1 except `h`. */
export interface Touch {
  x: number;
  y: number;
  /** How far the colour has spread. */
  r: number;
  /** How strong the colour is. */
  a: number;
  /** How far the view leans in. */
  z: number;
  /** Seconds held. */
  h: number;
  /** How far the magnifying glass has opened. Leave out for no glass. */
  lens?: number;
}

export interface Gift {
  /** Width divided by height. */
  AR: number;
  /** Full-size picture in the mood colour. */
  LG: HTMLCanvasElement;
  /** Full-size picture in the photo's own colours. */
  LC: HTMLCanvasElement;
  /** Story time, in seconds, at which the reveal is complete. */
  END: number;
  /** Number of phrases in the picture. */
  count: number;
  draw(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    storyTime: number,
    clock: number,
    touch: Touch,
    hint: boolean,
  ): void;
  play(from?: number): void;
  stop(): void;
}
