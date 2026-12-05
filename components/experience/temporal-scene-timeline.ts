export type TemporalSceneAnchor = { id: string; time: number; poster: string }
export type TemporalSceneSlot = { slotIndex: number; sceneIndex: number | null; x: number; z: number; scale: number; yaw: number; opacity: number; role: 'front' | 'outgoing' | 'incoming' | 'past' | 'future' | 'hidden' }
export type TemporalScenePose = { progress: number; frontIndex: number; targetTime: number; direction: 1 | -1; transition: number; slots: [TemporalSceneSlot, TemporalSceneSlot, TemporalSceneSlot] }

function ease(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)))
  return t * t * (3 - 2 * t)
}

/**
 * Pure scroll pose: scene index modulo three is always the physical slot.
 * Times must be chronological and at least 0.75s apart for monotonic cut sampling.
 * The third card changes its poster only inside the fully transparent interval.
 */
export function getTemporalScenePose(progress: number, scenes: readonly TemporalSceneAnchor[], initialDirection: 1 | -1, reducedMotion = false): TemporalScenePose {
  const p = Number.isNaN(progress) ? 0 : Math.max(0, Math.min(1, progress))
  const hidden = (slotIndex: number): TemporalSceneSlot => ({ slotIndex, sceneIndex: null, x: 0, z: -1.3, scale: 0.5, yaw: 0, opacity: 0, role: 'hidden' })
  const slots: TemporalScenePose['slots'] = [hidden(0), hidden(1), hidden(2)]
  function put(sceneIndex: number, pose: Omit<TemporalSceneSlot, 'slotIndex' | 'sceneIndex'>) {
    if (sceneIndex < 0 || sceneIndex >= scenes.length) return
    const slotIndex = sceneIndex % 3
    slots[slotIndex] = { slotIndex, sceneIndex, ...pose, x: pose.x || 0, z: pose.z || 0, yaw: pose.yaw || 0 }
  }
  const timeAt = (index: number) => Number.isFinite(scenes[index]?.time) ? scenes[index].time : 0
  if (!scenes.length) return { progress: p, frontIndex: -1, targetTime: 0, direction: initialDirection, transition: 0, slots }
  const position = p * (scenes.length - 1)
  const index = Math.min(Math.max(0, scenes.length - 2), Math.floor(position))
  const fraction = position - index
  const direction = (initialDirection * (index % 2 ? -1 : 1)) as 1 | -1

  if (reducedMotion || scenes.length === 1) {
    const frontIndex = Math.min(scenes.length - 1, Math.floor(position + 0.5))
    put(frontIndex, { x: 0, z: 0, scale: 1, yaw: 0, opacity: 1, role: 'front' })
    put(frontIndex - 1, { x: -1.05, z: -0.65, scale: 0.74, yaw: 0.25, opacity: 0.7, role: 'past' })
    put(frontIndex + 1, { x: 1.05, z: -0.65, scale: 0.74, yaw: -0.25, opacity: 0.7, role: 'future' })
    return { progress: p, frontIndex, targetTime: Math.max(0, timeAt(frontIndex)), direction, transition: 0, slots }
  }

  const frontIndex = index + (fraction >= 0.6 ? 1 : 0)
  const outgoing = ease(fraction, 0.25, 0.8)
  const incoming = ease(fraction, 0.25, 0.75)
  const incomingZ = fraction <= 0.55 ? -0.95 + 1.13 * ease(fraction, 0, 0.55) : 0.18 * (1 - ease(fraction, 0.55, 1))
  put(index, { x: -direction * 1.05 * outgoing, z: -0.65 * outgoing, scale: 1 - 0.26 * outgoing, yaw: direction * 0.25 * outgoing, opacity: 1 - 0.3 * outgoing, role: frontIndex === index ? 'front' : 'outgoing' })
  put(index + 1, { x: direction * 1.05 * (1 - incoming), z: incomingZ, scale: 0.7 + 0.3 * incoming, yaw: -direction * 0.25 * (1 - incoming), opacity: 0.7 + 0.3 * incoming, role: frontIndex === index + 1 ? 'front' : 'incoming' })
  if (fraction < 0.5) {
    const leaving = ease(fraction, 0, 0.35)
    put(index - 1, { x: direction * (1.05 + 0.65 * leaving), z: -0.65 - 0.65 * leaving, scale: 0.74 - 0.24 * leaving, yaw: -direction * 0.25, opacity: 0.7 * (1 - leaving), role: 'past' })
  } else {
    put(index + 2, { x: -direction * 1.05, z: -0.95, scale: 0.7, yaw: direction * 0.25, opacity: 0.7 * ease(fraction, 0.65, 1), role: 'future' })
  }
  return { progress: p, frontIndex, targetTime: Math.max(0, timeAt(frontIndex) + (position - frontIndex) * 0.75), direction, transition: fraction, slots }
}
