export type SiteJourneyPose = { x: number; y: number; z: number; yaw: number; pitch: number; scale: number; occlusion: number }

// Stage fractions in X/Y, scene units in Z, radians for the physical rotation.
// The reading interval stays open; only the departing frame briefly crosses the lens.
const CUES: ReadonlyArray<SiteJourneyPose & { at: number }> = [
  { at: 0, x: 0.15, y: 0.045, z: -0.8, yaw: -0.34, pitch: 0.07, scale: 0.78, occlusion: 0 },
  { at: 0.14, x: 0.028, y: 0.004, z: -0.12, yaw: -0.09, pitch: 0.02, scale: 0.98, occlusion: 0 },
  { at: 0.28, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, scale: 1, occlusion: 0 },
  { at: 0.68, x: -0.012, y: 0.006, z: 0.08, yaw: 0.028, pitch: -0.01, scale: 1.015, occlusion: 0 },
  { at: 0.82, x: -0.025, y: 0.012, z: 0.12, yaw: 0.06, pitch: -0.02, scale: 1.03, occlusion: 0 },
  { at: 0.94, x: -0.115, y: 0.02, z: 0.69, yaw: 0.36, pitch: -0.035, scale: 1.11, occlusion: 0.54 },
  { at: 0.975, x: -0.145, y: 0.028, z: 0.79, yaw: 0.48, pitch: -0.05, scale: 1.17, occlusion: 0.75 },
  { at: 1, x: -0.15, y: 0.032, z: 0.8, yaw: 0.5, pitch: -0.06, scale: 1.2, occlusion: 0.08 },
]

export function getSiteJourneyPose(caseId: 'printers' | 'restaurant', local: number, reduced: boolean): SiteJourneyPose {
  if (reduced) return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, scale: 1, occlusion: 0 }
  const p = Number.isFinite(local) ? Math.max(0, Math.min(1, local)) : 0
  const index = Math.max(0, CUES.findIndex(cue => cue.at >= p))
  const from = CUES[Math.max(0, index - 1)], to = CUES[index]
  const t = Math.max(0, Math.min(1, (p - from.at) / (to.at - from.at || 1)))
  const eased = t * t * t * (t * (t * 6 - 15) + 10)
  const mix = (key: keyof SiteJourneyPose) => from[key] + (to[key] - from[key]) * eased
  const side = caseId === 'printers' ? 1 : -1
  return { x: mix('x') * side, y: mix('y'), z: mix('z'), yaw: mix('yaw') * side, pitch: mix('pitch'), scale: mix('scale'), occlusion: mix('occlusion') }
}
