import { easeBetween } from './experience-timeline'

const keys = [
  { at: 0, x: 1.16, y: 0.8, depth: 0.35, scale: 1, jump: 0 },
  { at: 0.16, x: 1.13, y: 0.72, depth: 0.38, scale: 1, jump: 0.12 },
  { at: 0.35, x: 1.04, y: -0.18, depth: 0.32, scale: 0.92, jump: 0.45 },
  { at: 0.6, x: 0.91, y: 0.12, depth: -0.075, scale: 0.28, jump: 0.82 },
  { at: 0.8, x: 0.91, y: 0.16, depth: -0.08, scale: 0.23, jump: 1 },
  { at: 0.94, x: 0.91, y: 0.18, depth: -0.09, scale: 0, jump: 1 },
  { at: 1, x: 0.91, y: 0.18, depth: -0.09, scale: 0, jump: 1 },
]
export function getProofTransferPose(value: number, reducedMotion = false) {
  const local = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
  const second = local >= 0.5, target = second ? 'conecta-kanban' as const : 'conecta-whatsapp' as const
  if (reducedMotion) return { target, x: second ? -0.1 : 1.1, y: -0.3, depth: 0.35, scale: 0.8, jump: 0, clip: false }
  const p = second ? (local - 0.5) * 2 : local * 2
  const index = Math.max(1, keys.findIndex(key => key.at >= p))
  const a = keys[index - 1], b = keys[index], mix = easeBetween(p, a.at, b.at)
  const lerp = (name: 'x' | 'y' | 'depth' | 'scale' | 'jump') => a[name] + (b[name] - a[name]) * mix
  return { target, x: second ? 1 - lerp('x') : lerp('x'), y: lerp('y'), depth: lerp('depth'), scale: lerp('scale') * (second ? easeBetween(p, 0, 0.1) : 1), jump: lerp('jump'), clip: p >= 0.52 }
}
