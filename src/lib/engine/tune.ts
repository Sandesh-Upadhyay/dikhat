/** A small original music-box piece, played live. Returns a stop function. */
export function tune(ac: AudioContext, out: AudioNode): () => void {
  const g = ac.createGain(),
    d = ac.createDelay(1),
    fb = ac.createGain(),
    lp = ac.createBiquadFilter();
  g.gain.value = 0.32;
  d.delayTime.value = 0.36;
  fb.gain.value = 0.36;
  lp.frequency.value = 2600;
  g.connect(out);
  g.connect(d);
  d.connect(lp);
  lp.connect(fb);
  fb.connect(d);
  lp.connect(out);
  const beat = 0.36,
    ch = [
      [50, 57, 62, 66],
      [47, 54, 62, 66],
      [43, 55, 59, 62],
      [45, 57, 61, 64],
    ],
    mel = [
      78, 0, 81, 0, 76, 78, 0, 0, 74, 0, 78, 0, 73, 74, 0, 0, 71, 0, 74, 76, 0, 78, 0, 0, 76, 0, 0,
      73, 69, 0, 0, 0, 81, 0, 83, 0, 78, 0, 81, 0, 78, 76, 74, 0, 73, 0, 74, 0, 71, 0, 74, 0, 79, 0,
      78, 0, 76, 0, 73, 0, 74, 0, 0, 0,
    ];
  const note = (m: number, t: number, v: number, l: number) => {
    for (const [h, a] of [
      [1, 1],
      [2, 0.22],
      [4.02, 0.07],
    ]) {
      const o = ac.createOscillator(),
        e = ac.createGain();
      o.frequency.value = 440 * 2 ** ((m - 69) / 12) * h;
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(v * a, t + 0.012);
      e.gain.exponentialRampToValueAtTime(0.0004, t + l / h ** 0.4);
      o.connect(e);
      e.connect(g);
      o.start(t);
      o.stop(t + l + 0.05);
    }
  };
  let i = 0,
    t0 = ac.currentTime + 0.15;
  const run = () => {
    if (t0 < ac.currentTime) t0 = ac.currentTime + 0.05;
    while (t0 < ac.currentTime + 1.3) {
      const c = ch[(i >> 3) % 4],
        s = i % 8;
      note(c[[0, 1, 2, 3, 2, 1, 2, 1][s]], t0, s ? 0.13 : 0.24, s ? 1.6 : 2.8);
      const m = mel[i % 64];
      if (m && i > 7) note(m, t0, 0.34, 2.4);
      i++;
      t0 += beat;
    }
  };
  run();
  const id = setInterval(run, 300);
  return () => {
    clearInterval(id);
    g.gain.setTargetAtTime(0, ac.currentTime, 0.25);
    fb.gain.setTargetAtTime(0, ac.currentTime, 0.3);
    setTimeout(() => {
      g.disconnect();
      lp.disconnect();
    }, 1600);
  };
}
