const MASTER_LEVEL = 0.8;
const CHORD_SECONDS = 8;

// A slow D-major progression, voiced high enough for phone and laptop speakers.
const CHORDS = [
  [146.83, 220, 277.18, 369.99],
  [123.47, 220, 293.66, 369.99],
  [196, 246.94, 293.66, 440],
  [110, 246.94, 293.66, 329.63],
];

// D-major pentatonic: any two notes sound good together.
const NOTES = [587.33, 659.25, 739.99, 880, 987.77, 1174.66];

type Ambient = { stop: () => void };

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private reverb: ConvolverNode | null = null;
  private ambient: Ambient | null = null;
  private enabled = false;
  private noteIndex = 0;
  private lastTick = 0;
  private lastWhoosh = 0;

  get isEnabled() {
    return this.enabled;
  }

  async enable() {
    const { ctx, master } = this.ensure();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    this.enabled = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(MASTER_LEVEL, ctx.currentTime, 0.15);
    this.startAmbient();
    this.chime();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  disable() {
    this.enabled = false;
    document.removeEventListener("visibilitychange", this.onVisibility);
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.2);
    }
    this.ambient?.stop();
    this.ambient = null;
  }

  /** Hover: one soft bell, stepping through the scale. */
  tick() {
    const now = performance.now();
    if (now - this.lastTick < 70) return;
    this.lastTick = now;
    this.noteIndex = (this.noteIndex + 1) % NOTES.length;
    this.bell(NOTES[this.noteIndex], 0.05, 0.5);
  }

  /** Press: a warm two-note rise. */
  click() {
    this.bell(440, 0.08, 0.5);
    this.bell(659.25, 0.06, 0.8, 0.07);
  }

  /** Section change: a breath of filtered air. */
  whoosh() {
    const now = performance.now();
    if (now - this.lastWhoosh < 500) return;
    this.lastWhoosh = now;
    this.air();
  }

  dispose() {
    this.disable();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.reverb = null;
  }

  // Go quiet while the tab is in the background.
  private onVisibility = () => {
    if (!this.ctx || !this.enabled) return;
    if (document.hidden) void this.ctx.suspend();
    else void this.ctx.resume();
  };

  private ensure() {
    if (this.ctx && this.master) return { ctx: this.ctx, master: this.master };

    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.value = 0;
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 6;
    master.connect(limiter);
    limiter.connect(ctx.destination);

    const reverb = ctx.createConvolver();
    reverb.buffer = this.roomImpulse(ctx);
    reverb.connect(master);

    this.ctx = ctx;
    this.master = master;
    this.reverb = reverb;
    return { ctx, master };
  }

  /** Decaying stereo noise that works as a soft hall reverb. */
  private roomImpulse(ctx: AudioContext) {
    const length = Math.floor(ctx.sampleRate * 2.4);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel += 1) {
      const data = buffer.getChannelData(channel);
      let smooth = 0;
      for (let i = 0; i < length; i += 1) {
        // Low-passed so the tail stays warm instead of hissing.
        smooth += (Math.random() * 2 - 1 - smooth) * 0.35;
        data[i] = smooth * (1 - i / length) ** 3;
      }
    }
    return buffer;
  }

  /** Connects a node to the output, dry and through the reverb. */
  private send(node: AudioNode, wet: number) {
    if (!this.ctx || !this.master || !this.reverb) return;
    const wetGain = this.ctx.createGain();
    wetGain.gain.value = wet;
    node.connect(this.master);
    node.connect(wetGain);
    wetGain.connect(this.reverb);
  }

  private chime() {
    [587.33, 739.99, 880].forEach((freq, i) => this.bell(freq, 0.06, 1.4, i * 0.11));
  }

  private bell(freq: number, level: number, duration: number, delay = 0) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const start = ctx.currentTime + delay;
    const out = ctx.createGain();
    this.send(out, 0.6);

    // A fundamental plus a quiet, faster-fading octave gives the bell its shine.
    [
      { ratio: 1, gain: level, length: duration },
      { ratio: 2, gain: level * 0.22, length: duration * 0.5 },
    ].forEach((partial) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.frequency.value = freq * partial.ratio;
      env.gain.setValueAtTime(0.0001, start);
      env.gain.exponentialRampToValueAtTime(partial.gain, start + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, start + partial.length);
      osc.connect(env);
      env.connect(out);
      osc.start(start);
      osc.stop(start + partial.length + 0.02);
    });
  }

  private air() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled) return;
    const duration = 0.9;
    const now = ctx.currentTime;
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 0.9;
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(950, now + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(0.06, now + duration * 0.4);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    source.connect(filter);
    filter.connect(env);
    this.send(env, 0.5);
    source.start(now);
  }

  /** A slow pad that drifts between chords, with a distant bell now and then. */
  private startAmbient() {
    const ctx = this.ctx;
    if (this.ambient || !ctx) return;

    const bus = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 900;
    filter.connect(bus);
    this.send(bus, 0.5);

    const drift = ctx.createOscillator();
    const driftDepth = ctx.createGain();
    drift.frequency.value = 0.06;
    driftDepth.gain.value = 350;
    drift.connect(driftDepth);
    driftDepth.connect(filter.frequency);
    drift.start();

    const voices = new Set<OscillatorNode>();
    let step = 0;
    const playChord = () => {
      const start = ctx.currentTime;
      const end = start + CHORD_SECONDS + 3;
      CHORDS[step % CHORDS.length].forEach((freq) => {
        const env = ctx.createGain();
        env.gain.setValueAtTime(0, start);
        env.gain.linearRampToValueAtTime(0.02, start + 3);
        env.gain.setValueAtTime(0.02, start + CHORD_SECONDS);
        env.gain.linearRampToValueAtTime(0, end);
        env.connect(filter);
        [-5, 5].forEach((cents) => {
          const osc = ctx.createOscillator();
          osc.type = "triangle";
          osc.frequency.value = freq;
          osc.detune.value = cents;
          osc.connect(env);
          osc.start(start);
          osc.stop(end);
          voices.add(osc);
          osc.onended = () => voices.delete(osc);
        });
      });
      if (step > 0) {
        const note = NOTES[Math.floor(Math.random() * NOTES.length)];
        this.bell(note, 0.018, 2.4, 1 + Math.random() * 4);
      }
      step += 1;
    };

    playChord();
    const timer = window.setInterval(() => {
      if (ctx.state === "running") playChord();
    }, CHORD_SECONDS * 1000);

    this.ambient = {
      stop: () => {
        window.clearInterval(timer);
        const now = ctx.currentTime;
        bus.gain.setTargetAtTime(0, now, 0.2);
        voices.forEach((osc) => osc.stop(now + 1.2));
        drift.stop(now + 1.2);
      },
    };
  }
}
