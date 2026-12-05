import { describe, expect, it } from 'vitest'
import { Vector3 } from 'three'
import { createPersistentProcessor } from '@/components/experience/persistent-processor'

describe('persistent processor backdrop', () => {
  it('keeps its parent and projected pose across all chapters, boundary reversals and foreground drag', () => {
    const backdrop = createPersistentProcessor()
    const points = [0, 0.129, 0.131, 0.214, 0.216, 0.3, 0.5, 0.75, 0.87, 0.97, 0.214, 0.129]
    let matrix: number[] | undefined, projected: number[] | undefined
    for (const progress of points) {
      backdrop.update({ progress, yaw: progress * 3, pitch: progress * 0.5, time: 1, animate: true }, 1440, 900)
      backdrop.scene.updateMatrixWorld(true); backdrop.camera.updateMatrixWorld(true)
      const point = backdrop.group.getWorldPosition(new Vector3()).project(backdrop.camera).toArray()
      matrix ??= Array.from(backdrop.group.matrixWorld.toArray()); projected ??= point
      expect(backdrop.group.parent).toBe(backdrop.scene)
      expect(backdrop.group.visible).toBe(true)
      expect(backdrop.group.matrixWorld.toArray()).toEqual(matrix)
      expect(point).toEqual(projected)
    }
    backdrop.dispose()
  })
  it('moves six signals with a clock while the CPU is still, and preserves a frozen clock frame', () => {
    const backdrop = createPersistentProcessor()
    const frame = { progress: 0.75, yaw: 0, pitch: 0, time: 0.4, animate: true }
    backdrop.update(frame, 1440, 900)
    const packets: import('three').Object3D[] = []
    backdrop.group.traverse(node => { if (node.name === 'symbol-signal-packet') packets.push(node) })
    expect(packets).toHaveLength(6)
    const before = packets.map(packet => packet.position.clone())
    backdrop.update({ ...frame, time: 1.2 }, 1440, 900)
    expect(packets.every((packet, index) => packet.visible && packet.position.distanceTo(before[index]) > 0.1)).toBe(true)
    const paused = packets.map(packet => packet.position.clone())
    backdrop.update({ ...frame, time: 1.2, animate: false }, 1440, 900)
    packets.forEach((packet, index) => expect(packet.position.toArray()).toEqual(paused[index].toArray()))
    backdrop.dispose(); backdrop.dispose()
  })
})
