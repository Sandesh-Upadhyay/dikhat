export type TuneName = "box" | "canon" | "lullaby" | "birthday" | "auld";

interface Tune {
  /** Seconds per step. */
  beat: number;
  /** One chord per bar, as MIDI notes. */
  chords: number[][];
  /** Which chord note to play on each step of a bar; -1 rests. */
  pattern: number[];
  /** One entry per step, as MIDI notes; 0 rests. */
  melody: number[];
  /** Steps of accompaniment before the melody first enters. */
  intro: number;
  /** Overtones: frequency ratio and strength. */
  tone: [ratio: number, strength: number][];
}

const G = [43, 55, 59, 62];
const D = [50, 57, 62, 66];
const C = [48, 55, 60, 64];
const G7 = [43, 55, 59, 65];
const F = [41, 53, 57, 60];
const BELL: Tune["tone"] = [
  [1, 1],
  [2, 0.22],
  [4.02, 0.07],
];

/** One original piece and three melodies that are long out of copyright. */
// prettier-ignore
const TUNES: Record<TuneName, Tune> = {
  box: {
    beat: 0.36,
    chords: [D, [47, 54, 62, 66], G, [45, 57, 61, 64]],
    pattern: [0, 1, 2, 3, 2, 1, 2, 1],
    melody: [
      78, 0, 81, 0, 76, 78, 0, 0, 74, 0, 78, 0, 73, 74, 0, 0, 71, 0, 74, 76, 0, 78, 0, 0, 76, 0, 0, 73, 69, 0, 0, 0,
      81, 0, 83, 0, 78, 0, 81, 0, 78, 76, 74, 0, 73, 0, 74, 0, 71, 0, 74, 0, 79, 0, 78, 0, 76, 0, 73, 0, 74, 0, 0, 0,
    ],
    intro: 8,
    tone: BELL,
  },
  // Pachelbel, Canon in D
  canon: {
    beat: 0.4,
    chords: [D, [45, 57, 61, 64], [47, 54, 59, 62], [42, 54, 57, 61], G, D, G, [45, 57, 61, 64]],
    pattern: [0, 1, 2, 3],
    melody: [
      78, 0, 0, 0, 76, 0, 0, 0, 74, 0, 0, 0, 73, 0, 0, 0, 71, 0, 0, 0, 69, 0, 0, 0, 71, 0, 0, 0, 73, 0, 0, 0,
      74, 0, 78, 0, 81, 0, 79, 0, 78, 0, 74, 0, 78, 0, 76, 0, 74, 0, 71, 0, 74, 0, 81, 0, 79, 0, 83, 0, 81, 0, 79, 0,
    ],
    intro: 0,
    tone: [[1, 1], [2, 0.42], [3, 0.16], [5, 0.04]],
  },
  // Brahms, Wiegenlied
  lullaby: {
    beat: 0.36,
    chords: [C, C, C, C, C, G7, G7, G7, C],
    pattern: [0, -1, 2, -1, 3, -1],
    melody: [
      0, 0, 0, 0, 76, 76, 79, 0, 0, 76, 76, 0, 79, 0, 0, 0, 76, 79, 84, 0, 83, 0, 0, 81, 81, 0, 79, 0, 74, 76,
      77, 0, 74, 0, 74, 76, 77, 0, 0, 0, 74, 77, 83, 81, 79, 0, 83, 0, 84, 0, 0, 0, 0, 0,
    ],
    intro: 0,
    tone: BELL,
  },
  // Traditional, Auld Lang Syne
  auld: {
    beat: 0.3,
    chords: [C, C, G, C, F, C, G, F, C],
    pattern: [0, -1, 2, -1, 3, -1, 2, -1],
    melody: [
      0, 0, 0, 0, 0, 0, 67, 0, 72, 0, 0, 72, 72, 0, 76, 0, 74, 0, 0, 72, 74, 0, 76, 0, 72, 0, 0, 72, 76, 0, 79, 0,
      81, 0, 0, 0, 0, 0, 81, 0, 79, 0, 0, 76, 76, 0, 72, 0, 74, 0, 0, 72, 74, 0, 76, 0, 72, 0, 0, 69, 69, 0, 67, 0,
      72, 0, 0, 0, 0, 0, 0, 0,
    ],
    intro: 0,
    tone: BELL,
  },
  // Traditional, Happy Birthday
  birthday: {
    beat: 0.3,
    chords: [G, G, [50, 57, 60, 66], [50, 57, 60, 66], G, G, C, G, G],
    pattern: [0, -1, 2, -1, 3, -1],
    melody: [
      0, 0, 0, 0, 74, 74, 76, 0, 74, 0, 79, 0, 78, 0, 0, 0, 74, 74, 76, 0, 74, 0, 81, 0, 79, 0, 0, 0, 74, 74,
      86, 0, 83, 0, 79, 0, 78, 0, 76, 0, 84, 84, 83, 0, 79, 0, 81, 0, 79, 0, 0, 0, 0, 0,
    ],
    intro: 0,
    tone: BELL,
  },
};

/** Plays a small music-box piece live, on repeat. Returns a stop function. */
export function tune(ac: AudioContext, out: AudioNode, name: TuneName = "box"): () => void {
  const { beat, chords, pattern, melody, intro, tone } = TUNES[name] ?? TUNES.box;
  const level = ac.createGain();
  const delay = ac.createDelay(1);
  const feedback = ac.createGain();
  const soften = ac.createBiquadFilter();
  level.gain.value = 0.32;
  delay.delayTime.value = 0.36;
  feedback.gain.value = 0.36;
  soften.frequency.value = 2600;
  level.connect(out);
  level.connect(delay);
  delay.connect(soften);
  soften.connect(feedback);
  feedback.connect(delay);
  soften.connect(out);

  const note = (midi: number, time: number, volume: number, length: number) => {
    for (const [ratio, strength] of tone) {
      const oscillator = ac.createOscillator();
      const envelope = ac.createGain();
      oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12) * ratio;
      envelope.gain.setValueAtTime(0, time);
      envelope.gain.linearRampToValueAtTime(volume * strength, time + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0004, time + length / ratio ** 0.4);
      oscillator.connect(envelope);
      envelope.connect(level);
      oscillator.start(time);
      oscillator.stop(time + length + 0.05);
    }
  };

  let step = 0;
  let next = ac.currentTime + 0.15;
  const schedule = () => {
    if (next < ac.currentTime) next = ac.currentTime + 0.05;
    while (next < ac.currentTime + 1.3) {
      const place = step % pattern.length;
      const chord = chords[Math.floor(step / pattern.length) % chords.length];
      if (pattern[place] >= 0)
        note(chord[pattern[place]], next, place ? 0.13 : 0.24, place ? 1.6 : 2.8);
      const sung = melody[step % melody.length];
      if (sung && step >= intro) note(sung, next, 0.34, 2.4);
      step++;
      next += beat;
    }
  };
  schedule();
  const timer = setInterval(schedule, 300);

  return () => {
    clearInterval(timer);
    level.gain.setTargetAtTime(0, ac.currentTime, 0.25);
    feedback.gain.setTargetAtTime(0, ac.currentTime, 0.3);
    setTimeout(() => {
      level.disconnect();
      soften.disconnect();
    }, 1600);
  };
}
