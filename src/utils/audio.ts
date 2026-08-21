/**
 * Web Audio API synthesizer for Windows XP sound effects and retro audio.
 * Zero external audio file dependencies - completely self-contained.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSound(type: 'startup' | 'error' | 'click' | 'hardware' | 'balloon' | 'tada' | 'pinball_hit' | 'pinball_flipper') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  switch (type) {
    case 'startup': {
      // Iconic 4-chord harmonized ambient chime
      const chords = [
        { freq: 261.63, start: 0, dur: 2.5, gain: 0.2 },    // C4
        { freq: 392.00, start: 0.1, dur: 2.4, gain: 0.18 }, // G4
        { freq: 523.25, start: 0.25, dur: 2.2, gain: 0.22 },// C5
        { freq: 659.25, start: 0.45, dur: 2.0, gain: 0.25 },// E5
        { freq: 783.99, start: 0.7, dur: 2.6, gain: 0.22 }, // G5
        { freq: 1046.50, start: 1.0, dur: 2.8, gain: 0.15 } // C6
      ];

      chords.forEach(({ freq, start, dur, gain }) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + start);

        g.gain.setValueAtTime(0, now + start);
        g.gain.linearRampToValueAtTime(gain, now + start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);

        osc.connect(g);
        g.connect(ctx.destination);

        osc.start(now + start);
        osc.stop(now + start + dur);
      });
      break;
    }

    case 'error': {
      // Windows Ding / Chord
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const g = ctx.createGain();

      osc1.type = 'triangle';
      osc2.type = 'sine';
      osc1.frequency.setValueAtTime(440, now);
      osc2.frequency.setValueAtTime(880, now);

      g.gain.setValueAtTime(0.3, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc1.connect(g);
      osc2.connect(g);
      g.connect(ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.6);
      osc2.stop(now + 0.6);
      break;
    }

    case 'click': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

      g.gain.setValueAtTime(0.12, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
      break;
    }

    case 'hardware': {
      // Hardware insert tone (low to high beep)
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(659.25, now + 0.12);

      g.gain.setValueAtTime(0.15, now);
      g.gain.setValueAtTime(0.15, now + 0.24);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
      break;
    }

    case 'balloon': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);

      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
      break;
    }

    case 'tada': {
      // Winmine win / Solitaire tada
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        g.gain.setValueAtTime(0.2, now + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.5);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.5);
      });
      break;
    }

    case 'pinball_hit': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(520 + Math.random() * 200, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.1);

      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    }

    case 'pinball_flipper': {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(140, now + 0.05);

      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
      break;
    }
  }
}

/**
 * Windows XP Installation Music Synth (Title.wma tribute)
 */
class TitleMusicSynth {
  private isPlaying = false;
  private timer: any = null;
  private step = 0;

  start(onBeat?: (frequencyData: number[]) => void) {
    if (this.isPlaying) return;
    this.isPlaying = true;
    const ctx = getAudioContext();
    if (!ctx) return;

    // Iconic chord sequence of Title.wma
    const progression = [
      [220, 277.18, 329.63, 440], // A maj
      [196, 246.94, 293.66, 392], // G maj
      [174.61, 220, 261.63, 349.23], // F maj
      [196, 246.94, 293.66, 392] // G maj
    ];

    const leadNotes = [
      440, 493.88, 554.37, 659.25, 554.37, 493.88, 440, 329.63,
      392, 440, 493.88, 587.33, 493.88, 440, 392, 293.66
    ];

    const tick = () => {
      if (!this.isPlaying || !ctx) return;
      const now = ctx.currentTime;
      const chord = progression[Math.floor(this.step / 4) % progression.length];

      // Bass pad
      if (this.step % 4 === 0) {
        chord.forEach((freq) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq / 2, now);
          g.gain.setValueAtTime(0.08, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 1.8);
        });
      }

      // Synth lead
      const leadFreq = leadNotes[this.step % leadNotes.length];
      const leadOsc = ctx.createOscillator();
      const leadGain = ctx.createGain();
      leadOsc.type = 'triangle';
      leadOsc.frequency.setValueAtTime(leadFreq, now);
      leadGain.gain.setValueAtTime(0.1, now);
      leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
      leadOsc.connect(leadGain);
      leadGain.connect(ctx.destination);
      leadOsc.start(now);
      leadOsc.stop(now + 0.4);

      if (onBeat) {
        const dummySpectrum = [
          Math.sin(this.step) * 40 + 50,
          Math.cos(this.step) * 50 + 60,
          Math.sin(this.step * 1.5) * 60 + 70,
          Math.cos(this.step * 0.7) * 45 + 55,
          Math.sin(this.step * 2) * 35 + 40,
          Math.cos(this.step * 1.2) * 55 + 65,
          Math.sin(this.step * 0.9) * 30 + 40,
          Math.cos(this.step * 2.5) * 25 + 30
        ];
        onBeat(dummySpectrum);
      }

      this.step++;
      this.timer = setTimeout(tick, 380);
    };

    tick();
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  getStatus() {
    return this.isPlaying;
  }
}

export const titleMusicPlayer = new TitleMusicSynth();
