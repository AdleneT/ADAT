'use client'
// Son synthétisé en Web Audio : aucun fichier à charger. Coupé par défaut (toggle dans la barre système).
import { useOS } from '@/store/os'

let ctx: AudioContext | null = null

function ac(): AudioContext | null {
  if (!useOS.getState().sound) return null
  if (!ctx) {
    const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!C) return null
    ctx = new C()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(c: AudioContext, seconds: number): AudioBufferSourceNode {
  const b = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate)
  const d = b.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  const s = c.createBufferSource()
  s.buffer = b
  return s
}

/** Clic mécanique court : bruit filtré + petit transitoire. */
export function click(strength = 1): void {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  const s = noise(c, 0.03)
  const f = c.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = 3200
  f.Q.value = 2
  const g = c.createGain()
  g.gain.setValueAtTime(0.22 * strength, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.03)
  s.connect(f).connect(g).connect(c.destination)
  s.start(t)
}

/** Démarrage : montée sinusoïdale douce. */
export function bootTone(): void {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sine'
  o.frequency.setValueAtTime(110, t)
  o.frequency.exponentialRampToValueAtTime(440, t + 0.6)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.12, t + 0.08)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9)
  o.connect(g).connect(c.destination)
  o.start(t)
  o.stop(t + 1)
}

/** Souffle discret pour les grandes transitions. */
export function whoosh(): void {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  const s = noise(c, 0.7)
  const f = c.createBiquadFilter()
  f.type = 'lowpass'
  f.frequency.setValueAtTime(300, t)
  f.frequency.exponentialRampToValueAtTime(2400, t + 0.35)
  f.frequency.exponentialRampToValueAtTime(400, t + 0.7)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(0.09, t + 0.25)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7)
  s.connect(f).connect(g).connect(c.destination)
  s.start(t)
}

/** Refus (easter egg sudo) : deux bips descendants. */
export function deny(): void {
  const c = ac()
  if (!c) return
  const t = c.currentTime
  ;[0, 0.14].forEach((d, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = 'square'
    o.frequency.value = i ? 220 : 330
    g.gain.setValueAtTime(0.05, t + d)
    g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.12)
    o.connect(g).connect(c.destination)
    o.start(t + d)
    o.stop(t + d + 0.13)
  })
}
