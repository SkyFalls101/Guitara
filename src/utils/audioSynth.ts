// Web Audio Synthesizer for Classical/Acoustic Guitar Sounds & Metronome

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Standard guitar string base frequencies (Open frets 0)
// String 6 (Low E): 82.41 Hz (E2)
// String 5 (A): 110.00 Hz (A2)
// String 4 (D): 146.83 Hz (D3)
// String 3 (G): 196.00 Hz (G3)
// String 2 (B): 246.94 Hz (B3)
// String 1 (High E): 329.63 Hz (E4)
const BASE_STRING_FREQS: Record<number, number> = {
  6: 82.41,
  5: 110.00,
  4: 146.83,
  3: 196.00,
  2: 246.94,
  1: 329.63,
};

export function initAudio() {
  getAudioContext();
}

export function calculateNoteFrequency(stringNum: number, fret: number): number {
  const baseFreq = BASE_STRING_FREQS[stringNum] || 110;
  return baseFreq * Math.pow(2, fret / 12);
}

/**
 * Plays a warm acoustic guitar pluck sound using Karplus-Strong/Plucked String synthesis
 */
export function playGuitarNote(stringNum: number, fret: number, durationSec = 2.0, delaySec = 0) {
  try {
    const ctx = getAudioContext();
    const freq = calculateNoteFrequency(stringNum, fret);
    const now = ctx.currentTime + delaySec;

    // Pluck noise buffer for Karplus-Strong
    const bufferSize = Math.max(2, Math.floor(ctx.sampleRate / freq));
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Body Filter for classical nylon sound warmth (Low pass at 2800Hz)
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = 'lowpass';
    bodyFilter.frequency.setValueAtTime(Math.min(2800, freq * 8), now);
    bodyFilter.Q.setValueAtTime(1.5, now);

    // Warm string resonance oscillator
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    // Dynamic gain envelope
    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.001, now);
    gainNode.gain.linearRampToValueAtTime(0.3, now + 0.015); // Fast attack
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSec); // Decay

    whiteNoise.connect(bodyFilter);
    osc.connect(bodyFilter);
    bodyFilter.connect(gainNode);
    gainNode.connect(ctx.destination);

    whiteNoise.start(now);
    osc.start(now);

    whiteNoise.stop(now + durationSec);
    osc.stop(now + durationSec);
  } catch (err) {
    console.warn('Audio play error:', err);
  }
}

/**
 * Plays a chord strum with staggered delay across strings (mimicking hand strum)
 */
export function playChordStrum(
  positions: { stringNumber: number; fret: number; status: 'played' | 'open' | 'muted' }[],
  direction: 'down' | 'up' = 'down',
  capoFret = 0
) {
  const activeStrings = positions.filter((p) => p.status !== 'muted');
  const sorted = [...activeStrings].sort((a, b) =>
    direction === 'down' ? b.stringNumber - a.stringNumber : a.stringNumber - b.stringNumber
  );

  sorted.forEach((p, idx) => {
    const effectiveFret = p.status === 'open' ? capoFret : p.fret + capoFret;
    const strumDelay = idx * 0.035; // 35ms stagger per string
    playGuitarNote(p.stringNumber, effectiveFret, 2.5, strumDelay);
  });
}

/**
 * Metronome Click Sound
 */
export function playMetronomeClick(isAccent = false) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = isAccent ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isAccent ? 1200 : 800, now);

    gainNode.gain.setValueAtTime(0.3, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  } catch (err) {
    console.warn('Metronome audio error:', err);
  }
}
