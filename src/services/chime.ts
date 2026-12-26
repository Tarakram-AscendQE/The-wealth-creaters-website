/** Notes of the launch film, in Hz: one for each service, then the arrow and the name. */
const NOTES = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98] as const;

/** Overtones of a small bell: [multiple of the note, loudness, seconds until silent]. */
const PARTIALS = [
  [1, 0.2, 1.8],
  [2, 0.07, 1.2],
  [3.01, 0.03, 0.8],
] as const;

const SILENCE = 0.0001;

let context: AudioContext | undefined;

/** Plays one soft chime. Browsers allow sound only after the visitor has tapped or pressed a key. */
export function chime(note: number): void {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime;
    for (const [multiple, loudness, seconds] of PARTIALS) {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = (NOTES[note] ?? 880) * multiple;
      gain.gain.setValueAtTime(SILENCE, start);
      gain.gain.exponentialRampToValueAtTime(loudness, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(SILENCE, start + seconds);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + seconds + 0.05);
    }
  } catch {
    /* The film is complete without sound. */
  }
}
