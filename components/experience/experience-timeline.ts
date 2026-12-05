export type CinematicBeatId = 'inicio' | 'atender' | 'explicar' | 'construir' | 'projetos' | 'contato'
import { getMascotPose } from './ponto-mascot-pose'
export type Point3 = readonly [number, number, number]

export const CINEMATIC_BEATS = [
  { id: 'inicio', start: 0, end: 0.18, scene: 'core' },
  { id: 'atender', start: 0.18, end: 0.44, scene: 'operation' },
  { id: 'explicar', start: 0.44, end: 0.64, scene: 'printers' },
  { id: 'construir', start: 0.64, end: 0.82, scene: 'restaurant' },
  { id: 'projetos', start: 0.82, end: 0.94, scene: 'gallery' },
  { id: 'contato', start: 0.94, end: 1, scene: 'signature' },
] as const

export const clamp01 = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
export const easeBetween = (value: number, from: number, to: number) => {
  const t = clamp01((value - from) / (to - from))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const point = (a: Point3, b: Point3, t: number): Point3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]

// Editable camera cue sheet. Section anchors determine progress; these numbers
// never impose a scroll speed, snap or timeout on the visitor.
const CAMERA_TRACK: ReadonlyArray<{ at: number; position: Point3; target: Point3; fov: number }> = [
  { at: 0, position: [3.3, 1.65, 7.5], target: [-0.7, 0, 0], fov: 34 },
  { at: 0.09, position: [2.5, 1, 6.2], target: [-0.75, 0, -0.3], fov: 36 },
  { at: 0.17, position: [2.4, 1, 7.2], target: [0, 0, -0.7], fov: 36 },
  { at: 0.25, position: [1.2, 0.6, 8.4], target: [0, 0, -0.5], fov: 36 },
  { at: 0.36, position: [-1.8, 1, 8.6], target: [0, 0, -0.5], fov: 36 },
  { at: 0.435, position: [0.5, 0.3, 4.8], target: [0, 0, -1], fov: 40 },
  { at: 0.48, position: [4.6, 1.3, 8.5], target: [0, 0, -0.6], fov: 36 },
  { at: 0.59, position: [3, 0.6, 5.8], target: [0, 0, -0.4], fov: 37 },
  { at: 0.635, position: [0.8, 0.18, 2.6], target: [0, 0, -2], fov: 43 },
  { at: 0.68, position: [2.5, 1, 9.3], target: [0, 0, -1], fov: 34 },
  { at: 0.77, position: [1.2, 0.4, 6], target: [0, 0, -0.5], fov: 36 },
  { at: 0.815, position: [0.05, 0.12, 3.6], target: [0, 0, -3], fov: 44 },
  { at: 0.86, position: [3.4, 1.9, 14], target: [0, 0, -2], fov: 39 },
  { at: 0.935, position: [2.5, 1, 12], target: [0, 0, -2], fov: 37 },
  { at: 0.97, position: [0, 1.2, 15], target: [0, 0, -1.2], fov: 34 },
  { at: 1, position: [0, 1.5, 19], target: [0, 0, -3], fov: 34 },
]

function cameraAt(progress: number) {
  const end = CAMERA_TRACK.findIndex(key => key.at >= progress)
  const to = CAMERA_TRACK[end < 0 ? CAMERA_TRACK.length - 1 : end]
  const from = CAMERA_TRACK[Math.max(0, end - 1)]
  const t = to.at === from.at ? 0 : easeBetween(progress, from.at, to.at)
  return { position: point(from.position, to.position, t), target: point(from.target, to.target, t), fov: lerp(from.fov, to.fov, t) }
}

function heroDepthAt(progress: number, reducedMotion: boolean) {
  if (reducedMotion || progress >= 0.18) return { scale: 1, mobileScale: 1, z: 0 }
  const local = clamp01(progress / 0.18)
  const keys = [
    { at: 0, scale: 0.55, mobileScale: 0.7, z: -0.7 },
    { at: 0.25, scale: 0.85, mobileScale: 0.9, z: -0.25 },
    { at: 0.48, scale: 1.2, mobileScale: 1.1, z: 0.35 },
    { at: 0.7, scale: 1.08, mobileScale: 1.04, z: 0.1 },
    { at: 0.8, scale: 1, mobileScale: 1, z: 0 },
    { at: 0.92, scale: 1, mobileScale: 1, z: 0 },
    { at: 1, scale: 1, mobileScale: 1, z: 0 },
  ]
  const index = Math.max(1, keys.findIndex(key => key.at >= local))
  const from = keys[index - 1], to = keys[index]
  const t = easeBetween(local, from.at, to.at)
  return { scale: lerp(from.scale, to.scale, t), mobileScale: lerp(from.mobileScale, to.mobileScale, t), z: lerp(from.z, to.z, t) }
}

export function getCinematicPose(value: number, reducedMotion = false) {
  const progress = clamp01(value)
  const beat = CINEMATIC_BEATS.find(item => progress >= item.start && progress < item.end) ?? CINEMATIC_BEATS.at(-1)!
  const local = clamp01((progress - beat.start) / (beat.end - beat.start))
  const p = reducedMotion ? (beat.start + beat.end) / 2 : progress
  const pulse = (at: number, width: number) => reducedMotion ? 0 : easeBetween(1 - Math.abs(p - at) / width, 0, 1)
  const cuts = [
    { at: 0.177, width: 0.012, kind: 'rail' },
    { at: 0.635, width: 0.015, kind: 'glass' },
    { at: 0.815, width: 0.014, kind: 'portal' },
    { at: 0.44, width: 0.012, kind: 'warm' },
    { at: 0.955, width: 0.014, kind: 'iris' },
  ] as const
  const cut = cuts.reduce((best, current) => pulse(current.at, current.width) > pulse(best.at, best.width) ? current : best)
  const machineProgress = p < 0.18 ? lerp(0, 0.12, p / 0.18) : p < 0.44 ? lerp(0.12, 0.34, (p - 0.18) / 0.26) : p < 0.64 ? lerp(0.38, 0.64, (p - 0.44) / 0.2) : p < 0.82 ? lerp(0.7, 0.94, (p - 0.64) / 0.18) : 1
  return {
    progress, beat, local, camera: cameraAt(p), machineProgress, heroDepth: heroDepthAt(progress, reducedMotion), mascot: getMascotPose(progress, reducedMotion),
    occlusion: pulse(cut.at, cut.width), transition: cut.kind, cutPhase: clamp01((p - cut.at + cut.width) / (cut.width * 2)),
    warm: easeBetween(p, 0.7, 0.78) * (1 - easeBetween(p, 0.94, 0.985)),
    weights: {
      core: clamp01(1 - easeBetween(p, 0.41, 0.48) + easeBetween(p, 0.94, 0.985) * 0.7),
      routing: 0,
      blades: 0,
      portal: 0,
      gallery: 0,
    },
  }
}

export type CinematicPose = ReturnType<typeof getCinematicPose>
export type BeatAnchor = { id: string; top: number; height: number }

export function getAnchoredProgress(anchors: readonly BeatAnchor[], scrollY: number, viewportHeight: number) {
  const sorted = CINEMATIC_BEATS.map(beat => ({ beat, anchor: anchors.find(anchor => anchor.id === beat.id) })).filter((item): item is { beat: typeof CINEMATIC_BEATS[number]; anchor: BeatAnchor } => Boolean(item.anchor))
  if (!sorted.length) return 0
  if (scrollY <= 0) return 0
  for (let index = sorted.length - 1; index >= 0; index--) {
    const { beat, anchor } = sorted[index]
    const start = index === 0 ? 0 : anchor.top - viewportHeight * 0.15
    if (scrollY >= start) {
      const next = sorted[index + 1]
      const end = next ? next.anchor.top - viewportHeight * 0.15 : Math.max(start + 1, anchor.top + anchor.height - viewportHeight)
      return lerp(beat.start, beat.end, clamp01((scrollY - start) / Math.max(1, end - start)))
    }
  }
  return 0
}
