/** Loops a song softly. Takes an encoded file or a decoded buffer. Returns a stop function. */
export function clip(
  ac: AudioContext,
  out: AudioNode,
  song: ArrayBuffer | AudioBuffer,
  start = 0,
  length?: number,
): () => void {
  const level = ac.createGain();
  let source: AudioBufferSourceNode | null = null;
  let stopped = false;
  level.connect(out);

  const play = (buffer: AudioBuffer) => {
    if (stopped) return;
    source = ac.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = start;
    source.loopEnd = Math.min(buffer.duration, start + (length ?? buffer.duration));
    source.connect(level);
    level.gain.setValueAtTime(0, ac.currentTime);
    level.gain.linearRampToValueAtTime(0.8, ac.currentTime + 0.8);
    source.start(0, start);
  };

  if (song instanceof ArrayBuffer) {
    // Decoding empties the array, so hand over a copy.
    ac.decodeAudioData(song.slice(0)).then(play, () => {});
  } else play(song);

  return () => {
    stopped = true;
    level.gain.cancelScheduledValues(ac.currentTime);
    level.gain.setTargetAtTime(0, ac.currentTime, 0.25);
    setTimeout(() => {
      source?.stop();
      level.disconnect();
    }, 1600);
  };
}
