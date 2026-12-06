// A tiny Web Audio synth that generates calm, loopable ambient beds entirely in
// the browser. No network requests, no CORS issues, always audible.

type Engine = {
  ctx: AudioContext;
  master: GainNode;
  stop: () => void;
};

const SCALES: Record<string, number[]> = {
  calm: [220, 261.63, 293.66, 329.63, 392],
  focus: [196, 233.08, 261.63, 311.13, 349.23],
  relax: [174.61, 207.65, 233.08, 261.63, 311.13],
};

function moodFor(id: string): keyof typeof SCALES {
  if (["piano", "lofi", "keys", "library", "midnight", "paper", "late"].includes(id)) return "focus";
  if (["waves", "hearth", "thunder", "tide"].includes(id)) return "relax";
  return "calm";
}

function safeRamp(param: AudioParam, value: number, ctx: AudioContext, time: number) {
  const v = Number.isFinite(value) && value > 0 ? value : 0.0001;
  const t = Number.isFinite(time) && time > 0 ? time : ctx.currentTime + 0.1;
  try {
    param.exponentialRampToValueAtTime(v, t);
  } catch {
    param.value = v;
  }
}

function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.5;
  }
  return buf;
}

export function startEngine(id: string): Engine {
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctor();
  const now = ctx.currentTime;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.connect(ctx.destination);
  safeRamp(master.gain, 0.5, ctx, now + 1.2);

  const nodes: { stop: () => void }[] = [];
  const scale = SCALES[moodFor(id)];

  // Pad: slow evolving chord tones.
  const padGain = ctx.createGain();
  padGain.gain.value = 0.16;
  padGain.connect(master);
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  filter.connect(padGain);

  scale.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? "sine" : "triangle";
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = 0.22 / (i + 1);
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05 + i * 0.017;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.12 / (i + 1);
    lfo.connect(lfoGain);
    lfoGain.connect(g.gain);
    osc.connect(g);
    g.connect(filter);
    osc.start();
    lfo.start();
    nodes.push({
      stop: () => {
        try {
          osc.stop();
          lfo.stop();
        } catch {
          /* noop */
        }
      },
    });
  });

  // Texture: filtered noise bed (rain / waves / forest feel).
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx, 4);
  src.loop = true;
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = "bandpass";
  nFilter.frequency.value = id === "rain" || id === "thunder" ? 1400 : 500;
  nFilter.Q.value = 0.7;
  const nGain = ctx.createGain();
  nGain.gain.value = id === "waves" || id === "tide" ? 0.09 : 0.045;
  src.connect(nFilter);
  nFilter.connect(nGain);
  nGain.connect(master);
  src.start();
  nodes.push({
    stop: () => {
      try {
        src.stop();
      } catch {
        /* noop */
      }
    },
  });

  // Gentle melodic pings for focus moods.
  let pingTimer: number | undefined;
  if (moodFor(id) === "focus") {
    const ping = () => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = scale[Math.floor(Math.random() * scale.length)] * 2;
      const g = ctx.createGain();
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0.0001, t);
      safeRamp(g.gain, 0.09, ctx, t + 0.05);
      safeRamp(g.gain, 0.0001, ctx, t + 2.4);
      osc.connect(g);
      g.connect(master);
      osc.start();
      osc.stop(t + 2.5);
    };
    pingTimer = window.setInterval(ping, 4200);
  }

  return {
    ctx,
    master,
    stop: () => {
      if (pingTimer) window.clearInterval(pingTimer);
      safeRamp(master.gain, 0.0001, ctx, ctx.currentTime + 0.4);
      window.setTimeout(() => {
        nodes.forEach((n) => n.stop());
        void ctx.close();
      }, 500);
    },
  };
}