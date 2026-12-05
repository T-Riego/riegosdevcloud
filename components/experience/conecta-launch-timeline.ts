export const CONECTA_LAUNCH_DURATION = 2.5
export type ConectaLaunchPhase = 'idle' | 'beginning' | 'airborne' | 'landing' | 'complete' | 'static' | 'fallback'
export type ConectaLaunchPose = { phase: ConectaLaunchPhase; elapsed: number; needsAnimation: boolean; car: { x: number; y: number; z: number; pitch: number; yaw: number; squash: number; wheelRotation: number }; glass: { scatter: number; opacity: number }; headlights: number }

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const smooth = (value: number, start: number, end: number) => {
  const t = clamp((value - start) / (end - start), 0, 1)
  return t * t * (3 - 2 * t)
}

/** The shot runs on elapsed seconds. Scroll only adjusts the arriving headlights. */
export function getConectaLaunchPose(elapsed: number, progress = 0, reducedMotion = false, lateral = 2.2): ConectaLaunchPose {
  if (reducedMotion) return { phase: 'static', elapsed: 0, needsAnimation: false, car: { x: lateral, y: 0, z: 2.2, pitch: 0, yaw: 0.16, squash: 1, wheelRotation: 0 }, glass: { scatter: 0, opacity: 0 }, headlights: 0.7 }
  const t = Number.isFinite(elapsed) ? clamp(elapsed, 0, CONECTA_LAUNCH_DURATION) : 0
  const approach = smooth(t, 0, 0.95)
  const flight = clamp((t - 0.95) / 1.1, 0, 1)
  const road = smooth(t, 0.95, 2.05)
  const z = -18 + approach * 13.8 + road * 6.4
  const impact = Math.sin(Math.PI * clamp((t - 2.05) / 0.3, 0, 1))
  const scatter = clamp((z + 2.109 - 0.4) / 3, 0, 1)
  const arrival = smooth(Number.isFinite(progress) ? progress : 0, 0, 0.12)
  return {
    phase: t >= CONECTA_LAUNCH_DURATION ? 'complete' : t < 0.95 ? 'beginning' : t < 2.05 ? 'airborne' : 'landing',
    elapsed: t,
    needsAnimation: t < CONECTA_LAUNCH_DURATION,
    car: { x: lateral * smooth(t, lateral < 1 ? 2.05 : 1.35, CONECTA_LAUNCH_DURATION), y: flight > 0 && flight < 1 ? 1.13 * Math.sin(Math.PI * flight) : 0, z, pitch: flight > 0 && flight < 1 ? -0.22 * Math.sin(2 * Math.PI * flight) : 0, yaw: 0.06 + 0.1 * smooth(t, 2, CONECTA_LAUNCH_DURATION), squash: 1 - 0.075 * impact, wheelRotation: (z + 18) / 0.326 },
    glass: { scatter, opacity: 1 - smooth(scatter, 0.2, 1) },
    headlights: 0.7 + 0.15 * arrival + 0.15 * road,
  }
}

/** The camera travels in the existing corridor's world coordinates. */
export function getConectaLaunchCamera(elapsed: number, aspect: number) {
  const t = smooth(elapsed, 0.7, 2.3), mobile = aspect < 1
  return { position: [1.8 + t * (mobile ? -0.6 : 0.8), 0.8 - t * 0.6, 11.5 - t * (mobile ? 1 : 2.5)] as [number, number, number], target: [0.15, -1.7 - (mobile ? 0 : t * 0.9), -8 + t * 9.1] as [number, number, number] }
}
