// Procedural Web Audio API arrangement for "Bu mening onam"
// Warm Uzbek lyrical ballad progression in D Minor (Dm - Bb - F - C / A7)

type Listener = (state: { isPlaying: boolean; volume: number; isDucked: boolean }) => void;

const MELODY_NOTES: Array<{ freq: number; beat: number; dur: number }> = [
  // Phrase 1 (Bars 1-2: Dm -> Bb)
  { freq: 587.33, beat: 0, dur: 1.5 }, // D5
  { freq: 659.25, beat: 1.5, dur: 0.5 }, // E5
  { freq: 698.46, beat: 2.0, dur: 1.0 }, // F5
  { freq: 659.25, beat: 3.0, dur: 1.0 }, // E5
  { freq: 587.33, beat: 4.0, dur: 1.5 }, // D5
  { freq: 523.25, beat: 5.5, dur: 0.5 }, // C5
  { freq: 466.16, beat: 6.0, dur: 2.0 }, // Bb4

  // Phrase 2 (Bars 3-4: F -> C/A7)
  { freq: 523.25, beat: 8.0, dur: 1.0 }, // C5
  { freq: 587.33, beat: 9.0, dur: 1.0 }, // D5
  { freq: 698.46, beat: 10.0, dur: 1.5 }, // F5
  { freq: 659.25, beat: 11.5, dur: 0.5 }, // E5
  { freq: 587.33, beat: 12.0, dur: 1.5 }, // D5
  { freq: 523.25, beat: 13.5, dur: 0.5 }, // C5
  { freq: 440.0, beat: 14.0, dur: 2.0 }, // A4

  // Phrase 3 (Bars 5-6: Gm -> Dm)
  { freq: 466.16, beat: 16.0, dur: 1.0 }, // Bb4
  { freq: 523.25, beat: 17.0, dur: 1.0 }, // C5
  { freq: 587.33, beat: 18.0, dur: 1.5 }, // D5
  { freq: 698.46, beat: 19.5, dur: 0.5 }, // F5
  { freq: 783.99, beat: 20.0, dur: 1.5 }, // G5
  { freq: 698.46, beat: 21.5, dur: 0.5 }, // F5
  { freq: 659.25, beat: 22.0, dur: 2.0 }, // E5

  // Phrase 4 (Bars 7-8: Bb -> A7 -> Dm)
  { freq: 587.33, beat: 24.0, dur: 1.0 }, // D5
  { freq: 523.25, beat: 25.0, dur: 1.0 }, // C5
  { freq: 466.16, beat: 26.0, dur: 1.0 }, // Bb4
  { freq: 440.0, beat: 27.0, dur: 1.0 }, // A4
  { freq: 392.0, beat: 28.0, dur: 1.0 }, // G4
  { freq: 440.0, beat: 29.0, dur: 1.0 }, // A4
  { freq: 587.33, beat: 30.0, dur: 2.0 }, // D5
];

const CHORD_BARS: Array<{ beat: number; bass: number; pad: number[]; arp: number[] }> = [
  { beat: 0, bass: 146.83, pad: [293.66, 349.23, 440.0], arp: [293.66, 440.0, 523.25, 440.0] }, // Dm9
  { beat: 4, bass: 116.54, pad: [233.08, 293.66, 349.23], arp: [233.08, 349.23, 440.0, 349.23] }, // Bbmaj7
  { beat: 8, bass: 174.61, pad: [261.63, 349.23, 440.0], arp: [261.63, 440.0, 523.25, 440.0] }, // Fmaj7
  { beat: 12, bass: 130.81, pad: [261.63, 329.63, 392.0], arp: [261.63, 392.0, 440.0, 329.63] }, // C6
  { beat: 16, bass: 196.0, pad: [293.66, 349.23, 466.16], arp: [196.0, 349.23, 466.16, 349.23] }, // Gm7
  { beat: 20, bass: 146.83, pad: [293.66, 349.23, 440.0], arp: [293.66, 440.0, 587.33, 440.0] }, // Dm
  { beat: 24, bass: 116.54, pad: [233.08, 293.66, 392.0], arp: [233.08, 293.66, 392.0, 293.66] }, // Gm/Bb
  { beat: 28, bass: 110.0, pad: [220.0, 277.18, 329.63], arp: [220.0, 329.63, 440.0, 587.33] }, // A7 -> Dm
];

class MotherSongEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private streamDest: MediaStreamAudioDestinationNode | null = null;
  private isPlaying = false;
  private volume = 0.48;
  private isDucked = false;
  private schedulerId: number | null = null;
  private nextLoopStart = 0;
  private listeners = new Set<Listener>();
  private readonly beatDur = 0.68; // ~88 BPM gentle ballad
  private readonly loopBeats = 32;

  private notify() {
    const state = {
      isPlaying: this.isPlaying,
      volume: this.volume,
      isDucked: this.isDucked,
    };
    this.listeners.forEach((cb) => cb(state));
  }

  public subscribe(cb: Listener): () => void {
    this.listeners.add(cb);
    cb({
      isPlaying: this.isPlaying,
      volume: this.volume,
      isDucked: this.isDucked,
    });
    return () => {
      this.listeners.delete(cb);
    };
  }

  private createImpulseResponse(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2.2;
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.8);
      }
    }
    return impulse;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.getEffectiveGain();

      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createImpulseResponse(this.ctx);

      const wetGain = this.ctx.createGain();
      wetGain.gain.value = 0.34;
      const dryGain = this.ctx.createGain();
      dryGain.gain.value = 0.82;

      this.masterGain.connect(dryGain);
      this.masterGain.connect(this.reverbNode);
      this.reverbNode.connect(wetGain);

      dryGain.connect(this.ctx.destination);
      wetGain.connect(this.ctx.destination);

      if (typeof this.ctx.createMediaStreamDestination === "function") {
        this.streamDest = this.ctx.createMediaStreamDestination();
        dryGain.connect(this.streamDest);
        wetGain.connect(this.streamDest);
      }
    }
    return this.ctx;
  }

  private getEffectiveGain(): number {
    return this.isDucked ? this.volume * 0.18 : this.volume;
  }

  private scheduleNote(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    cutoff = 2400
  ) {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, startTime);
    filter.Q.value = 0.8;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.12, duration * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private scheduleLoop(loopOrigin: number) {
    // 1. Warm Bass & String Pads
    for (const bar of CHORD_BARS) {
      const barTime = loopOrigin + bar.beat * this.beatDur;
      const barLen = 4 * this.beatDur;

      this.scheduleNote(bar.bass, barTime, barLen * 0.96, "sine", 0.16, 480);

      for (const padFreq of bar.pad) {
        this.scheduleNote(padFreq, barTime + 0.03, barLen * 0.95, "triangle", 0.055, 1100);
      }

      // Plucked rubab / harp arpeggio
      bar.arp.forEach((arpFreq, idx) => {
        const arpTime = barTime + idx * this.beatDur;
        this.scheduleNote(arpFreq, arpTime, this.beatDur * 1.35, "triangle", 0.09, 1900);
      });
    }

    // 2. Expressive Flute / Vocal Lead ("Bu mening onam")
    for (const note of MELODY_NOTES) {
      const noteTime = loopOrigin + note.beat * this.beatDur;
      const noteLen = note.dur * this.beatDur;
      this.scheduleNote(note.freq, noteTime, noteLen * 0.98, "sine", 0.16, 2800);
      this.scheduleNote(note.freq * 2, noteTime, noteLen * 0.65, "sine", 0.025, 3200);
    }
  }

  private startScheduler() {
    if (this.schedulerId !== null || !this.ctx) return;
    const loopDuration = this.loopBeats * this.beatDur;
    this.nextLoopStart = this.ctx.currentTime + 0.08;
    this.scheduleLoop(this.nextLoopStart);
    this.nextLoopStart += loopDuration;

    this.schedulerId = window.setInterval(() => {
      if (!this.ctx || !this.isPlaying) return;
      while (this.nextLoopStart < this.ctx.currentTime + 2.5) {
        this.scheduleLoop(this.nextLoopStart);
        this.nextLoopStart += loopDuration;
      }
    }, 500);
  }

  public async start(): Promise<boolean> {
    try {
      const ctx = this.ensureContext();
      if (ctx.state === "suspended") {
        await ctx.resume();
      }
      if (ctx.state !== "running") {
        return false;
      }
      if (!this.isPlaying) {
        this.isPlaying = true;
        this.startScheduler();
        this.notify();
      }
      return true;
    } catch {
      return false;
    }
  }

  public pause(): void {
    this.isPlaying = false;
    if (this.schedulerId !== null) {
      clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.ctx && this.ctx.state === "running") {
      void this.ctx.suspend();
    }
    this.notify();
  }

  public async toggle(): Promise<void> {
    if (this.isPlaying) {
      this.pause();
    } else {
      await this.start();
    }
  }

  public setVolume(nextVol: number): void {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.getEffectiveGain(),
        this.ctx.currentTime,
        0.08
      );
    }
    this.notify();
  }

  public setDucking(ducked: boolean): void {
    this.isDucked = ducked;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.getEffectiveGain(),
        this.ctx.currentTime,
        0.15
      );
    }
    this.notify();
  }

  public getAudioStream(): MediaStream | null {
    this.ensureContext();
    return this.streamDest ? this.streamDest.stream : null;
  }

  public getState() {
    return {
      isPlaying: this.isPlaying,
      volume: this.volume,
      isDucked: this.isDucked,
    };
  }
}

export const motherSong = new MotherSongEngine();
