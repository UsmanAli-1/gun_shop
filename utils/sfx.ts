// Synthesized sound for the hero shot (no audio files). The pistol shot is built the way a real one sounds: a hard muzzle
// transient, a noisy blast body, a low pressure thump, the bullet's supersonic zip, the slide's metal clacks, the spent case
// ringing on the floor, and a room reverb on all of it. The glass is modelled as an impact crack, a pane thud, a spreading
// crackle and bell-like tinkles of falling shards. The audio context is created on the first click (browsers need that).
let live: AudioContext | null = null
let liveRig: Rig | null = null
const KEY = 'salaar.sfx'

export const sfxOn = () => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export const setSfx = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

function audio() {
  if (!live) {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (!AC) return null
    live = new AC()
  }
  if (live.state === 'suspended') void live.resume()
  return live
}
export const warmAudio = () => { audio() }

// ── shared pieces ──────────────────────────────────────────────
interface Rig { master: GainNode; reverb: ConvolverNode; noise: AudioBuffer; curve: Float32Array }

/** A synthetic room: early reflections, then a diffuse tail that gets darker as it decays. */
function roomImpulse(c: BaseAudioContext) {
  const sr = c.sampleRate
  const len = Math.floor(sr * 1.8)
  const buf = c.createBuffer(2, len, sr)
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch)
    let lp = 0
    for (let i = 0; i < len; i++) {
      const t = i / sr
      const fc = 9000 * Math.exp(-t * 3.4) + 500
      const a = Math.exp((-2 * Math.PI * fc) / sr)
      lp = lp * a + (1 - a) * (Math.random() * 2 - 1)
      d[i] = t < 0.014 ? 0 : lp * Math.exp(-t / 0.4) * 1.6
    }
    for (const [dt, g] of [[0.017, 0.7], [0.026, -0.55], [0.039, 0.45], [0.058, -0.35], [0.083, 0.25]] as const) d[Math.floor((dt + ch * 0.0035) * sr)] += g
  }
  return buf
}

function makeRig(c: BaseAudioContext): Rig {
  const comp = c.createDynamicsCompressor()
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 6; comp.attack.value = 0.002; comp.release.value = 0.2
  const master = c.createGain()
  master.gain.value = 0.85
  master.connect(comp).connect(c.destination)
  const reverb = c.createConvolver()
  reverb.buffer = roomImpulse(c)
  const wet = c.createGain()
  wet.gain.value = 0.55
  reverb.connect(wet).connect(comp)
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate)
  const nd = nb.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1
  const curve = new Float32Array(1024)
  for (let i = 0; i < curve.length; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(x * 4.5) }
  return { master, reverb, noise: nb, curve }
}

/** An output bus: `dry` straight to the master, `send` into the room. */
function bus(c: BaseAudioContext, r: Rig, dry = 1, send = 0.5, pan = 0) {
  const g = c.createGain()
  g.gain.value = dry
  let tail: AudioNode = g
  if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p }
  tail.connect(r.master)
  const s = c.createGain()
  s.gain.value = send
  tail.connect(s).connect(r.reverb)
  return g
}

function noiseSrc(c: BaseAudioContext, r: Rig, at: number, dur: number) {
  const s = c.createBufferSource()
  s.buffer = r.noise
  s.loop = true
  s.start(at, Math.random() * 1.5)
  s.stop(at + dur + 0.05)
  return s
}

const env = (g: AudioParam, at: number, peak: number, attack: number, decayTo: number, end: number) => {
  g.setValueAtTime(0.0001, at)
  g.linearRampToValueAtTime(peak, at + attack)
  g.exponentialRampToValueAtTime(Math.max(0.0001, decayTo), end)
}

/** Filtered noise with a sweeping cutoff and a fast exponential decay: the body of blasts, ticks and sprinkles. */
function noiseHit(c: BaseAudioContext, r: Rig, out: AudioNode, at: number, o: { dur: number; gain: number; type?: BiquadFilterType; f0: number; f1?: number; q?: number; attack?: number; sat?: boolean }) {
  const s = noiseSrc(c, r, at, o.dur)
  const f = c.createBiquadFilter()
  f.type = o.type ?? 'lowpass'
  f.Q.value = o.q ?? 0.7
  f.frequency.setValueAtTime(o.f0, at)
  if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, at + o.dur)
  const g = c.createGain()
  env(g.gain, at, o.gain, o.attack ?? 0.001, 0.0002, at + o.dur)
  let chain: AudioNode = s.connect(f)
  if (o.sat) { const w = c.createWaveShaper(); w.curve = r.curve; chain = chain.connect(w) }
  chain.connect(g).connect(out)
}

/** A struck, ringing object (a shard, a brass case): a handful of decaying inharmonic partials. */
function ping(c: BaseAudioContext, out: AudioNode, at: number, f: number, gain: number, decay: number, ratios = [1, 2.32, 4.25, 6.63], amps = [1, 0.55, 0.3, 0.16]) {
  ratios.forEach((ra, i) => {
    const o = c.createOscillator()
    o.type = 'sine'
    o.frequency.value = f * ra * (1 + (Math.random() - 0.5) * 0.01)
    const g = c.createGain()
    g.gain.setValueAtTime(gain * amps[i], at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay / (1 + i * 0.7))
    o.connect(g).connect(out)
    o.start(at); o.stop(at + decay + 0.02)
  })
}

// ── the pistol shot ────────────────────────────────────────────
function buildShot(c: BaseAudioContext, r: Rig, t: number) {
  const out = bus(c, r, 1, 0.55)
  // 1. the muzzle transient: a few milliseconds of hard, bright, clipped noise
  noiseHit(c, r, out, t, { dur: 0.014, gain: 1, type: 'highpass', f0: 1400, attack: 0.0004, sat: true })
  // 2. the blast: bright noise that collapses in pitch, with a harder mid punch underneath
  noiseHit(c, r, out, t, { dur: 0.3, gain: 0.95, type: 'lowpass', f0: 9500, f1: 700, q: 0.5, attack: 0.0008, sat: true })
  noiseHit(c, r, out, t, { dur: 0.2, gain: 0.7, type: 'bandpass', f0: 1500, f1: 600, q: 0.9, attack: 0.001 })
  // 3. the pressure thump: the part you feel more than hear
  const th = c.createOscillator()
  th.type = 'sine'
  th.frequency.setValueAtTime(165, t); th.frequency.exponentialRampToValueAtTime(42, t + 0.16)
  const tg = c.createGain()
  env(tg.gain, t, 0.95, 0.002, 0.0002, t + 0.24)
  th.connect(tg).connect(out)
  th.start(t); th.stop(t + 0.26)
  noiseHit(c, r, out, t, { dur: 0.12, gain: 0.8, type: 'lowpass', f0: 260, f1: 90, q: 0.6, attack: 0.001 })
  // 4. a long, dark rumble that only the room adds to
  const rumble = bus(c, r, 0.0, 1.0)
  noiseHit(c, r, rumble, t + 0.005, { dur: 0.35, gain: 0.7, type: 'lowpass', f0: 1800, f1: 300, q: 0.4, attack: 0.002 })
  // 5. the bullet's supersonic zip, rising towards the glass
  const zip = bus(c, r, 0.7, 0.2, 0.1)
  const zs = noiseSrc(c, r, t + 0.03, 0.34)
  const zf = c.createBiquadFilter()
  zf.type = 'bandpass'; zf.Q.value = 2.5
  zf.frequency.setValueAtTime(1300, t + 0.03); zf.frequency.exponentialRampToValueAtTime(6200, t + 0.34)
  const zg = c.createGain()
  zg.gain.setValueAtTime(0.0001, t + 0.03)
  zg.gain.exponentialRampToValueAtTime(0.3, t + 0.28)
  zg.gain.linearRampToValueAtTime(0.0001, t + 0.36)
  zs.connect(zf).connect(zg).connect(zip)
  // 6. the slide cycling: two sharp metallic clacks (back, then forward)
  const mech = bus(c, r, 0.7, 0.35)
  for (const [dt, g] of [[0.048, 0.65], [0.135, 0.5]] as const) {
    noiseHit(c, r, mech, t + dt, { dur: 0.03, gain: g, type: 'bandpass', f0: 2900, f1: 2300, q: 5, attack: 0.0005 })
    noiseHit(c, r, mech, t + dt, { dur: 0.012, gain: g * 0.7, type: 'highpass', f0: 4500, attack: 0.0003 })
    const k = c.createOscillator()
    k.type = 'sine'; k.frequency.setValueAtTime(210, t + dt); k.frequency.exponentialRampToValueAtTime(110, t + dt + 0.04)
    const kg = c.createGain()
    env(kg.gain, t + dt, g * 0.8, 0.001, 0.0002, t + dt + 0.05)
    k.connect(kg).connect(mech)
    k.start(t + dt); k.stop(t + dt + 0.06)
  }
  // 7. the spent case bouncing on the floor
  const floor = bus(c, r, 0.55, 0.5, 0.45)
  const f0 = 3900 + Math.random() * 700
  for (const [dt, g, k] of [[0.38, 0.5, 1], [0.46, 0.32, 1.04], [0.52, 0.2, 0.97], [0.555, 0.1, 1.02]] as const) {
    ping(c, floor, t + dt, f0 * k, g, 0.16, [1, 2.4, 4.1], [1, 0.4, 0.18])
    noiseHit(c, r, floor, t + dt, { dur: 0.006, gain: g * 0.6, type: 'highpass', f0: 5000, attack: 0.0003 })
  }
}

// ── breaking glass ─────────────────────────────────────────────
function buildGlass(c: BaseAudioContext, r: Rig, t: number) {
  const out = bus(c, r, 1, 0.45)
  // 1. impact: a sharp, bright smack…
  noiseHit(c, r, out, t, { dur: 0.012, gain: 1, type: 'highpass', f0: 2500, attack: 0.0004, sat: true })
  noiseHit(c, r, out, t, { dur: 0.1, gain: 0.8, type: 'lowpass', f0: 11000, f1: 2600, q: 0.5, attack: 0.0006 })
  // …on a pane that flexes and rings
  const thud = c.createOscillator()
  thud.type = 'sine'
  thud.frequency.setValueAtTime(230, t); thud.frequency.exponentialRampToValueAtTime(95, t + 0.12)
  const tg = c.createGain()
  env(tg.gain, t, 0.5, 0.002, 0.0002, t + 0.16)
  thud.connect(tg).connect(out)
  thud.start(t); thud.stop(t + 0.18)
  noiseHit(c, r, out, t, { dur: 0.3, gain: 0.35, type: 'bandpass', f0: 720, f1: 640, q: 9, attack: 0.001 })
  // 2. the fracture running outwards: a dense burst of tiny ticks that thins out (matches the crack drawing in)
  for (let i = 0; i < 80; i++) {
    const at = t + 0.006 + Math.pow(Math.random(), 1.9) * 0.55
    const loud = 0.07 + Math.random() * 0.2 * (1 - (at - t) * 0.9)
    const pan = (Math.random() - 0.5) * 0.9
    const tb = bus(c, r, 1, 0.3, pan)
    noiseHit(c, r, tb, at, { dur: 0.004 + Math.random() * 0.012, gain: loud, type: 'bandpass', f0: 2200 + Math.random() * 7800, q: 1.4, attack: 0.0003 })
    if (Math.random() < 0.3) ping(c, tb, at, 2600 + Math.random() * 3800, loud * 0.35, 0.03 + Math.random() * 0.05, [1, 2.7], [1, 0.4])
  }
  // 3. glass chips falling and tinkling: bell-like pings at random pitches, a few big ones early, then a sprinkle
  for (let i = 0; i < 34; i++) {
    const at = t + 0.12 + Math.pow(Math.random(), 1.35) * 1.4
    const big = Math.random() < 0.2
    const g = (big ? 0.11 : 0.03) + Math.random() * (big ? 0.08 : 0.06)
    const pan = (Math.random() - 0.5) * 1.2
    ping(c, bus(c, r, 1, 0.5, pan), at, big ? 1900 + Math.random() * 1600 : 3200 + Math.random() * 4800, g, big ? 0.35 : 0.1 + Math.random() * 0.12)
  }
  for (let i = 0; i < 18; i++) {
    const at = t + 0.3 + Math.random() * 0.9
    noiseHit(c, r, bus(c, r, 1, 0.3, (Math.random() - 0.5) * 1.2), at, { dur: 0.03, gain: 0.03 + Math.random() * 0.05, type: 'bandpass', f0: 5000 + Math.random() * 4000, q: 1.2, attack: 0.001 })
  }
}

function liveRigFor(c: AudioContext) {
  if (!liveRig) liveRig = makeRig(c)
  return liveRig
}

export function playShot() {
  if (!sfxOn()) return
  const c = audio()
  if (!c) return
  buildShot(c, liveRigFor(c), c.currentTime + 0.005)
}

export function playGlass() {
  if (!sfxOn()) return
  const c = audio()
  if (!c) return
  buildGlass(c, liveRigFor(c), c.currentTime + 0.005)
}

/** Renders a sound offline (used to inspect the waveform in tests). */
export async function renderSfx(kind: 'shot' | 'glass', seconds = 3) {
  const c = new OfflineAudioContext(2, Math.floor(44100 * seconds), 44100)
  const r = makeRig(c)
  if (kind === 'shot') buildShot(c, r, 0.05); else buildGlass(c, r, 0.05)
  const buf = await c.startRendering()
  return { sampleRate: buf.sampleRate, left: Array.from(buf.getChannelData(0)), right: Array.from(buf.getChannelData(1)) }
}
