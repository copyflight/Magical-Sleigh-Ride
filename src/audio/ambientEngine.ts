export type SoundMood =
  | 'cozy_mall'
  | 'midnight_mystery'
  | 'soaring_flight'
  | 'bavarian_market'
  | 'quiet_wonder';

export interface AmbientLayers {
  wind: boolean;
  crowds: boolean;
  sleighBells: boolean;
  chimes: boolean;
}

export const DEFAULT_AMBIENT_LAYERS: AmbientLayers = {
  wind: true,
  crowds: true,
  sleighBells: true,
  chimes: true,
};

interface MoodRecipe {
  chords: number[][];
  melodyNotes: number[];
  stepMs: number;
  windCutoff: number;
  windLevel: number;
  crowdLevel: number;
  bellChance: number;
  padFilterHz: number;
}

const MOOD_RECIPES: Record<SoundMood, MoodRecipe> = {
  cozy_mall: {
    // Warm F major 7 -> Dm9 -> Bbmaj7 -> C9sus4
    chords: [
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 220.0, 261.63, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 233.08, 293.66],
    ],
    melodyNotes: [523.25, 587.33, 659.25, 698.46, 783.99, 880.0],
    stepMs: 900,
    windCutoff: 340,
    windLevel: 0.016,
    crowdLevel: 0.032,
    bellChance: 0.25,
    padFilterHz: 750,
  },
  midnight_mystery: {
    // Crystalline Em9 -> Cmaj7 -> Am9 -> Bsus4
    chords: [
      [164.81, 246.94, 293.66, 369.99],
      [130.81, 196.0, 246.94, 329.63],
      [110.0, 164.81, 246.94, 293.66],
      [123.47, 185.0, 246.94, 329.63],
    ],
    melodyNotes: [493.88, 587.33, 659.25, 739.99, 987.77, 1174.66],
    stepMs: 1150,
    windCutoff: 580,
    windLevel: 0.04,
    crowdLevel: 0.012,
    bellChance: 0.45,
    padFilterHz: 620,
  },
  soaring_flight: {
    // Sweeping Lydian Gmaj7 -> D/F# -> Em9 -> Cmaj7#11
    chords: [
      [196.0, 246.94, 293.66, 369.99],
      [185.0, 220.0, 293.66, 369.99],
      [164.81, 246.94, 293.66, 392.0],
      [130.81, 196.0, 246.94, 369.99],
    ],
    melodyNotes: [587.33, 659.25, 739.99, 783.99, 987.77, 1174.66],
    stepMs: 650,
    windCutoff: 850,
    windLevel: 0.055,
    crowdLevel: 0.01,
    bellChance: 0.6,
    padFilterHz: 1100,
  },
  bavarian_market: {
    // Festive warm carol cadence C -> G/B -> Am7 -> Fmaj7
    chords: [
      [130.81, 196.0, 261.63, 329.63],
      [123.47, 196.0, 246.94, 293.66],
      [110.0, 164.81, 261.63, 329.63],
      [174.61, 220.0, 261.63, 329.63],
    ],
    melodyNotes: [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5],
    stepMs: 740,
    windCutoff: 420,
    windLevel: 0.022,
    crowdLevel: 0.038,
    bellChance: 0.35,
    padFilterHz: 920,
  },
  quiet_wonder: {
    // Tender music box & strings Dmaj9 -> A/C# -> Bm7 -> Gmaj7
    chords: [
      [146.83, 220.0, 277.18, 329.63],
      [138.59, 220.0, 277.18, 329.63],
      [123.47, 185.0, 220.0, 293.66],
      [196.0, 246.94, 293.66, 369.99],
    ],
    melodyNotes: [554.37, 587.33, 659.25, 739.99, 880.0, 1108.73],
    stepMs: 1200,
    windCutoff: 300,
    windLevel: 0.014,
    crowdLevel: 0.014,
    bellChance: 0.2,
    padFilterHz: 680,
  },
};

export class AmbientSoundscapeEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private crowdFilter: BiquadFilterNode | null = null;
  private crowdGain: GainNode | null = null;
  private crowdLfo: OscillatorNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private crowdSource: AudioBufferSourceNode | null = null;

  private isPlaying = false;
  private isDucked = false;
  private volume = 0.45;
  private mood: SoundMood = 'cozy_mall';
  private layers: AmbientLayers = { ...DEFAULT_AMBIENT_LAYERS };
  private chordIndex = 0;
  private stepCount = 0;
  private timerId: number | null = null;

  public start(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      // Soft winter air / snowfall noise bed (Wind layer)
      const sampleRate = this.ctx.sampleRate;
      const bufferSize = sampleRate * 3;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.025 * white) / 1.025;
        lastOut = output[i];
        output[i] *= 2.8;
      }

      this.windSource = this.ctx.createBufferSource();
      this.windSource.buffer = noiseBuffer;
      this.windSource.loop = true;

      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'lowpass';
      this.windFilter.frequency.setValueAtTime(
        MOOD_RECIPES[this.mood].windCutoff,
        this.ctx.currentTime
      );

      this.windGain = this.ctx.createGain();
      this.windGain.gain.setValueAtTime(
        this.layers.wind ? MOOD_RECIPES[this.mood].windLevel : 0,
        this.ctx.currentTime
      );

      this.windSource.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.masterGain);
      this.windSource.start();

      // Distant warm crowd murmur / festive hall chatter (Crowds layer)
      const crowdBuffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
      const crowdData = crowdBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        // Subtle organic cadence modulation so murmur ebbs and flows like voices
        const cadence = 0.65 + 0.35 * Math.sin((i / sampleRate) * 2.4);
        crowdData[i] = (b0 + b1 + b2) * 1.45 * cadence;
      }

      this.crowdSource = this.ctx.createBufferSource();
      this.crowdSource.buffer = crowdBuffer;
      this.crowdSource.loop = true;

      this.crowdFilter = this.ctx.createBiquadFilter();
      this.crowdFilter.type = 'bandpass';
      this.crowdFilter.frequency.setValueAtTime(520, this.ctx.currentTime);
      this.crowdFilter.Q.setValueAtTime(0.85, this.ctx.currentTime);

      this.crowdGain = this.ctx.createGain();
      this.crowdGain.gain.setValueAtTime(
        this.layers.crowds ? MOOD_RECIPES[this.mood].crowdLevel : 0,
        this.ctx.currentTime
      );

      this.crowdLfo = this.ctx.createOscillator();
      this.crowdLfo.type = 'sine';
      this.crowdLfo.frequency.setValueAtTime(0.22, this.ctx.currentTime);
      const crowdLfoGain = this.ctx.createGain();
      crowdLfoGain.gain.setValueAtTime(110, this.ctx.currentTime);
      this.crowdLfo.connect(crowdLfoGain);
      crowdLfoGain.connect(this.crowdFilter.frequency);
      this.crowdLfo.start();

      this.crowdSource.connect(this.crowdFilter);
      this.crowdFilter.connect(this.crowdGain);
      this.crowdGain.connect(this.masterGain);
      this.crowdSource.start();

      // Warm harmonic pad voices (Chimes & Chords layer)
      this.padFilter = this.ctx.createBiquadFilter();
      this.padFilter.type = 'lowpass';
      this.padFilter.frequency.setValueAtTime(
        MOOD_RECIPES[this.mood].padFilterHz,
        this.ctx.currentTime
      );
      this.padFilter.connect(this.masterGain);

      const initialChord = MOOD_RECIPES[this.mood].chords[0];
      const padLevel = this.layers.chimes && !this.isDucked ? 0.032 : 0;
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = i % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(initialChord[i], this.ctx.currentTime);
        g.gain.setValueAtTime(padLevel, this.ctx.currentTime);
        osc.connect(g);
        g.connect(this.padFilter);
        osc.start();
        this.padOscs.push(osc);
        this.padGains.push(g);
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    this.isPlaying = true;
    this.updateLayerGains();
    this.updateMasterGain();
    this.scheduleNextTick();
  }

  public stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.updateMasterGain();
  }

  public setDucked(ducked: boolean): void {
    this.isDucked = ducked;
    this.updateLayerGains();
    this.updateMasterGain();
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.updateMasterGain();
  }

  public setLayers(nextLayers: AmbientLayers): void {
    const bellJustEnabled = !this.layers.sleighBells && nextLayers.sleighBells;
    this.layers = { ...nextLayers };
    this.updateLayerGains();

    if (bellJustEnabled && this.isPlaying && this.ctx) {
      this.playSleighBellShimmer(this.ctx.currentTime);
    }
  }

  public setMood(nextMood: SoundMood): void {
    if (this.mood === nextMood) return;
    this.mood = nextMood;
    this.chordIndex = 0;
    this.stepCount = 0;

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const recipe = MOOD_RECIPES[nextMood];

    this.windFilter?.frequency.setTargetAtTime(recipe.windCutoff, now, 0.8);
    this.padFilter?.frequency.setTargetAtTime(recipe.padFilterHz, now, 0.8);
    this.updateLayerGains();

    const chord = recipe.chords[0];
    this.padOscs.forEach((osc, i) => {
      if (chord[i]) {
        osc.frequency.setTargetAtTime(chord[i], now, 0.7);
      }
    });
  }

  private updateLayerGains(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const recipe = MOOD_RECIPES[this.mood];

    this.windGain?.gain.setTargetAtTime(
      this.layers.wind ? recipe.windLevel : 0,
      now,
      0.35
    );
    this.crowdGain?.gain.setTargetAtTime(
      this.layers.crowds ? recipe.crowdLevel : 0,
      now,
      0.35
    );
    const padTarget = this.layers.chimes && !this.isDucked ? 0.032 : 0;
    this.padGains.forEach((g) => {
      g.gain.setTargetAtTime(padTarget, now, 0.35);
    });
  }

  private updateMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const target = !this.isPlaying ? 0 : this.volume * 0.7;
    this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
  }

  private scheduleNextTick(): void {
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
    }
    if (!this.isPlaying) return;

    const recipe = MOOD_RECIPES[this.mood];
    this.timerId = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.tick();
      this.scheduleNextTick();
    }, recipe.stepMs);
  }

  private tick(): void {
    if (!this.ctx || !this.masterGain) return;
    const recipe = MOOD_RECIPES[this.mood];
    const now = this.ctx.currentTime;

    this.stepCount += 1;

    // Advance warm chord pad every 4 beats
    if (this.layers.chimes && !this.isDucked && this.stepCount % 4 === 0) {
      this.chordIndex = (this.chordIndex + 1) % recipe.chords.length;
      const chord = recipe.chords[this.chordIndex];
      this.padOscs.forEach((osc, i) => {
        if (chord[i]) {
          osc.frequency.setTargetAtTime(chord[i], now, 0.85);
        }
      });
    }

    // Play a delicate celesta / music-box note gently
    if (this.layers.chimes && !this.isDucked && Math.random() < 0.72) {
      const freq =
        recipe.melodyNotes[Math.floor(Math.random() * recipe.melodyNotes.length)];
      this.playCelestaNote(freq, now);
    }

    // Occasional crystalline sleigh-bell shimmer
    if (this.layers.sleighBells && Math.random() < recipe.bellChance) {
      this.playSleighBellShimmer(now);
    }
  }

  private playCelestaNote(freq: number, startTime: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, startTime);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(0.048, startTime + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.4);

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(this.masterGain);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + 2.5);
    overtone.stop(startTime + 2.5);
  }

  private playSleighBellShimmer(startTime: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bellFreqs = [2637.02, 3135.96, 3951.07];
    bellFreqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      const t = startTime + idx * 0.045;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f + Math.random() * 12, t);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.linearRampToValueAtTime(0.009, t + 0.01);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  public dispose(): void {
    this.stop();
    try {
      this.windSource?.stop();
      this.crowdSource?.stop();
      this.crowdLfo?.stop();
      this.padOscs.forEach((o) => o.stop());
      void this.ctx?.close();
    } catch {
      // Ignore cleanup errors
    }
    this.ctx = null;
    this.padOscs = [];
    this.padGains = [];
  }
}
