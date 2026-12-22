// Tiny synthesized sound effects for the hero shot (no audio files). The context is created on the first click,
// which is also what browsers require before they will play anything.
let ctx: AudioContext | null = null
const KEY = 'salaar.sfx'

export const sfxOn = () => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export const setSfx = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as any).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

export const warmAudio = () => { audio() }

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * seconds), c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const src = c.createBufferSource()
  src.buffer = buf
  return src
}

export function playShot() {
  if (!sfxOn()) return
  const c = audio()
  if (!c) return
  const t = c.currentTime
  const master = c.createGain(); master.gain.value = 0.55; master.connect(c.destination)
  // crack: a burst of noise whose brightness collapses
  const n = noise(c, 0.7)
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'
  lp.frequency.setValueAtTime(9000, t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.3)
  const g = c.createGain(); g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45)
  n.connect(lp).connect(g).connect(master)
  n.start(t); n.stop(t + 0.7)
  // thump
  const o = c.createOscillator(); o.type = 'sine'
  o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.18)
  const og = c.createGain(); og.gain.setValueAtTime(0.9, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
  o.connect(og).connect(master)
  o.start(t); o.stop(t + 0.3)
  // the room: a quieter, darker second burst
  const tail = noise(c, 0.9)
  const tf = c.createBiquadFilter(); tf.type = 'lowpass'; tf.frequency.value = 900
  const tg = c.createGain(); tg.gain.setValueAtTime(0.0001, t + 0.03); tg.gain.exponentialRampToValueAtTime(0.18, t + 0.07); tg.gain.exponentialRampToValueAtTime(0.0005, t + 0.8)
  tail.connect(tf).connect(tg).connect(master)
  tail.start(t); tail.stop(t + 0.9)
}

export function playGlass() {
  if (!sfxOn()) return
  const c = audio()
  if (!c) return
  const t = c.currentTime
  const master = c.createGain(); master.gain.value = 0.5; master.connect(c.destination)
  // the first hit: a sharp, bright smack
  const hit = noise(c, 0.12)
  const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200
  const hg = c.createGain(); hg.gain.setValueAtTime(0.9, t); hg.gain.exponentialRampToValueAtTime(0.001, t + 0.1)
  hit.connect(hp).connect(hg).connect(master)
  hit.start(t); hit.stop(t + 0.12)
  // the crack spreading: dozens of tiny ticks and tinkles
  for (let i = 0; i < 22; i++) {
    const at = t + 0.02 + Math.pow(Math.random(), 1.6) * 0.6
    const s = noise(c, 0.04)
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000 + Math.random() * 7000; f.Q.value = 2
    const gg = c.createGain(); gg.gain.setValueAtTime(0.18 + Math.random() * 0.25, at); gg.gain.exponentialRampToValueAtTime(0.001, at + 0.035)
    s.connect(f).connect(gg).connect(master)
    s.start(at); s.stop(at + 0.04)
  }
  for (let i = 0; i < 5; i++) {
    const at = t + 0.08 + Math.random() * 0.7
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = 2400 + Math.random() * 3600
    const gg = c.createGain(); gg.gain.setValueAtTime(0.07, at); gg.gain.exponentialRampToValueAtTime(0.0005, at + 0.16)
    o.connect(gg).connect(master)
    o.start(at); o.stop(at + 0.2)
  }
}
