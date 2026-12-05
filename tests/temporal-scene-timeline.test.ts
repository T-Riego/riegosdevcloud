import { describe, expect, it } from 'vitest'
import { getTemporalScenePose, type TemporalSceneSlot } from '@/components/experience/temporal-scene-timeline'

const scenes = Object.freeze(Array.from({ length: 5 }, (_, index) => Object.freeze({ id: `scene-${index}`, time: index * 2, poster: `/scene-${index}.webp` })))
const byScene = (progress: number, sceneIndex: number, direction: 1 | -1 = 1) => getTemporalScenePose(progress, scenes, direction).slots.find(slot => slot.sceneIndex === sceneIndex)!

describe('three-slot temporal scene choreography', () => {
  it('enters Printers from the right and the restaurant from the left, alternating each passage', () => {
    const right = getTemporalScenePose(0.05, scenes, 1)
    const left = getTemporalScenePose(0.05, scenes, -1)
    expect(right.direction).toBe(1)
    expect(left.direction).toBe(-1)
    expect(right.slots.find(slot => slot.sceneIndex === 1)?.x).toBeGreaterThan(0)
    expect(left.slots.find(slot => slot.sceneIndex === 1)?.x).toBeLessThan(0)
    expect(getTemporalScenePose(0.3, scenes, 1).direction).toBe(-1)
    expect(getTemporalScenePose(0.55, scenes, 1).direction).toBe(1)
  })

  it('brings the incoming card ahead of the front plane, then settles it at the next anchor', () => {
    const incoming = byScene(0.55 / 4, 1)
    expect(incoming.z).toBeCloseTo(0.18)
    expect(incoming.x).toBeGreaterThan(0)
    expect(byScene(0.25, 1)).toEqual(expect.objectContaining({ x: 0, z: 0, scale: 1, yaw: 0, opacity: 1, role: 'front' }))
    const outgoing = byScene((1 - 0.000001) / 4, 0)
    expect(outgoing.x).toBeCloseTo(-1.05)
    expect(outgoing.z).toBeCloseTo(-0.65)
    expect(outgoing.scale).toBeCloseTo(0.74)
    expect(outgoing.opacity).toBeCloseTo(0.7)
  })

  it('clamps endpoints and invalid progress, keeping finite data and the final front anchor', () => {
    expect(getTemporalScenePose(Number.NaN, scenes, 1)).toEqual(getTemporalScenePose(0, scenes, 1))
    expect(getTemporalScenePose(-3, scenes, 1).progress).toBe(0)
    expect(getTemporalScenePose(Number.POSITIVE_INFINITY, scenes, 1).progress).toBe(1)
    expect(getTemporalScenePose(1, scenes, 1)).toEqual(expect.objectContaining({ progress: 1, frontIndex: 4, targetTime: 8, transition: 1 }))
    for (const progress of [0, 1, Number.NaN]) for (const slot of getTemporalScenePose(progress, scenes, -1).slots) {
      expect([slot.x, slot.z, slot.scale, slot.yaw, slot.opacity].every(Number.isFinite)).toBe(true)
      if (slot.sceneIndex === null) expect(slot.opacity).toBe(0)
    }
  })

  it('uses only three physical slots and never duplicates a scene or changes the modulo assignment', () => {
    for (let step = 0; step <= 200; step++) {
      const pose = getTemporalScenePose(step / 200, scenes, 1)
      expect(pose.slots.map(slot => slot.slotIndex)).toEqual([0, 1, 2])
      const indexes = pose.slots.flatMap(slot => slot.sceneIndex === null ? [] : [slot.sceneIndex])
      expect(indexes.length).toBeGreaterThanOrEqual(2)
      expect(new Set(indexes).size).toBe(indexes.length)
      for (const slot of pose.slots) if (slot.sceneIndex !== null) expect(slot.sceneIndex % 3).toBe(slot.slotIndex)
    }
  })

  it('recycles a past card into its future scene only in the invisible interval', () => {
    const before = getTemporalScenePose((1 + 0.49) / 4, scenes, 1).slots[0]
    const after = getTemporalScenePose((1 + 0.51) / 4, scenes, 1).slots[0]
    expect(before).toEqual(expect.objectContaining({ sceneIndex: 0, opacity: 0, role: 'past' }))
    expect(after).toEqual(expect.objectContaining({ sceneIndex: 3, opacity: 0, role: 'future' }))
    let previous = getTemporalScenePose(0, scenes, 1)
    for (let step = 1; step <= 1000; step++) {
      const next = getTemporalScenePose(step / 1000, scenes, 1)
      next.slots.forEach((slot, index) => {
        if (previous.slots[index].sceneIndex !== slot.sceneIndex) {
          expect(previous.slots[index].opacity).toBe(0)
          expect(slot.opacity).toBe(0)
        }
      })
      previous = next
    }
  })

  it('keeps every physical pose continuous across scene boundaries despite the alternating direction', () => {
    const keys = ['x', 'z', 'scale', 'yaw', 'opacity'] as const satisfies readonly (keyof TemporalSceneSlot)[]
    for (const direction of [1, -1] as const) for (const progress of [0.25, 0.5, 0.75]) {
      const before = getTemporalScenePose(progress - 1e-7, scenes, direction)
      const after = getTemporalScenePose(progress + 1e-7, scenes, direction)
      before.slots.forEach((slot, index) => {
        expect(slot.sceneIndex).toBe(after.slots[index].sceneIndex)
        for (const key of keys) expect(Math.abs(slot[key] - after.slots[index][key])).toBeLessThan(0.0001)
      })
      expect(before.frontIndex).toBe(after.frontIndex)
      expect(before.targetTime).toBeCloseTo(after.targetTime, 5)
    }
  })

  it('produces exactly the same pose while reversing the scroll and does not mutate the anchors', () => {
    const positions = [0, 0.05, 0.14, 0.3, 0.5, 0.71, 0.9, 1]
    const forward = positions.map(progress => getTemporalScenePose(progress, scenes, -1))
    const reverse = [...positions].reverse().map(progress => getTemporalScenePose(progress, scenes, -1)).reverse()
    expect(reverse).toEqual(forward)
    expect(scenes.map(scene => scene.time)).toEqual([0, 2, 4, 6, 8])
  })

  it('samples short chronological shots around distinct anchors and never regresses on forward scroll', () => {
    expect(getTemporalScenePose(0.1, scenes, 1).frontIndex).toBe(0)
    expect(getTemporalScenePose(0.1, scenes, 1).targetTime).toBeCloseTo(0.3)
    expect(getTemporalScenePose(0.2, scenes, 1).targetTime).toBeCloseTo(1.85)
    expect(getTemporalScenePose(0.15 - 0.000001, scenes, 1).frontIndex).toBe(0)
    expect(getTemporalScenePose(0.15, scenes, 1).frontIndex).toBe(1)
    const samples = Array.from({ length: 1001 }, (_, index) => getTemporalScenePose(index / 1000, scenes, 1).targetTime)
    expect(samples.every((time, index) => time >= (samples[index - 1] ?? 0))).toBe(true)
    expect(new Set([0, 0.25, 0.5, 0.75, 1].map(progress => getTemporalScenePose(progress, scenes, 1).targetTime)).size).toBe(5)
    expect(getTemporalScenePose(0, [{ ...scenes[0], time: -2 }, ...scenes.slice(1)], 1).targetTime).toBe(0)
  })

  it('uses static, distinct neighboring triptychs and exact anchor frames for reduced motion', () => {
    const first = getTemporalScenePose(0.24, scenes, 1, true)
    const next = getTemporalScenePose(0.26, scenes, 1, true)
    expect(first.frontIndex).toBe(1)
    expect(first.targetTime).toBe(2)
    expect(first.transition).toBe(0)
    expect(next.slots).toEqual(first.slots)
    expect(first.slots.find(slot => slot.sceneIndex === 1)).toEqual(expect.objectContaining({ x: 0, z: 0, scale: 1, role: 'front' }))
    const sides = first.slots.filter(slot => slot.role !== 'front')
    expect(sides.map(slot => slot.x).sort()).toEqual([-1.05, 1.05])
    expect(sides.every(slot => slot.z === -0.65)).toBe(true)
    for (const progress of [0, 0.5, 1]) {
      const indexes = getTemporalScenePose(progress, scenes, -1, true).slots.flatMap(slot => slot.sceneIndex === null ? [] : [slot.sceneIndex])
      expect(new Set(indexes).size).toBe(indexes.length)
    }
  })

  it('handles empty and single-anchor collections without inventing scene indexes', () => {
    const empty = getTemporalScenePose(0.5, [], 1)
    expect(empty.frontIndex).toBe(-1)
    expect(empty.slots.every(slot => slot.sceneIndex === null && slot.opacity === 0)).toBe(true)
    const single = getTemporalScenePose(0.7, [scenes[2]], -1)
    expect(single.frontIndex).toBe(0)
    expect(single.targetTime).toBe(4)
    expect(single.slots.filter(slot => slot.sceneIndex !== null)).toHaveLength(1)
  })
})
