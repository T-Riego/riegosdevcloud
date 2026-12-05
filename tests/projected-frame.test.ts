import { describe, expect, it } from 'vitest'
import { BoxGeometry, Group, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { dockProjectedObject, fitProjectedObject, projectedBounds, setProjectedHeight } from '@/components/experience/projected-frame'

describe('safe projected media bounds', () => {
  it('can fill the real screen during inspection while allowing the notebook deck beyond the viewport', () => {
    const camera = new PerspectiveCamera(36, 1.6, 0.05, 110)
    const root = new Group(), screen = new Mesh(new BoxGeometry(3.2, 1.8, 0.02))
    const deck = new Mesh(new BoxGeometry(3.8, 1.7, 0.2)); deck.position.y = -1.65
    root.add(screen, deck); camera.add(root); root.position.z = -5
    setProjectedHeight(root, screen, camera, 0.8)
    const safe = { left: 0.04, right: 0.96, top: 0.1, bottom: 0.9 }
    fitProjectedObject(root, camera, safe, screen)
    const face = projectedBounds(screen, camera), all = projectedBounds(root, camera)
    expect(face.right - face.left).toBeGreaterThan(0.8)
    expect(face.top).toBeGreaterThanOrEqual(safe.top - 0.005)
    expect(face.bottom).toBeLessThanOrEqual(safe.bottom + 0.005)
    expect(all.bottom).toBeGreaterThan(safe.bottom)
  })
  it('keeps the character above the media corner when the authored camera or parent moves', () => {
    const camera = new PerspectiveCamera(36, 1.6, 0.05, 110)
    const parent = new Group()
    parent.position.set(0.2, 0.4, -0.3)
    parent.rotation.y = 0.2
    const root = new Group()
    const character = new Mesh(new BoxGeometry(1.8, 2.5, 0.4))
    root.add(character)
    parent.add(root)
    for (const x of [1.2, -1.8, 1.2]) {
      camera.position.set(x, 1, 8.4)
      camera.lookAt(0, 0, -0.5)
      dockProjectedObject(root, character, camera, { x: 0.58, y: 0.25, height: 0.16, distance: 3.8 })
      const cameraSpace = camera.worldToLocal(root.getWorldPosition(new Vector3()))
      expect(cameraSpace.z).toBeCloseTo(-3.8, 2)
      const bounds = projectedBounds(character, camera)
      expect((bounds.left + bounds.right) / 2).toBeCloseTo(0.58, 2)
      expect((bounds.top + bounds.bottom) / 2).toBeCloseTo(0.25, 2)
      expect(bounds.bottom - bounds.top).toBeCloseTo(0.16, 2)
      expect(bounds.bottom).toBeLessThan(0.35)
    }
  })
  it('returns to the same visible height despite the transition camera moving closer', () => {
    const camera = new PerspectiveCamera(36, 1.6, 0.05, 110)
    const root = new Group()
    const mark = new Mesh(new BoxGeometry(1.8, 1.8, 0.3))
    mark.position.z = 0.72
    root.add(mark)
    for (const distance of [8, 6, 3, 2.35, 8]) {
      camera.position.set(1.2, 0.3, distance)
      camera.lookAt(0, 0, 0)
      root.scale.setScalar(1)
      setProjectedHeight(root, mark, camera, 0.3)
      const bounds = projectedBounds(mark, camera)
      expect(bounds.bottom - bounds.top).toBeCloseTo(0.3, 2)
    }
  })
  it.each([1.6, 0.46])('keeps the entire tilted frame inside safe area at viewport aspect %s', aspect => {
    const camera = new PerspectiveCamera(36, aspect, 0.05, 110)
    const group = new Group()
    group.add(new Mesh(new BoxGeometry(2, 3.55, 0.25)))
    camera.add(group)
    const safe = { left: 0.08, right: 0.92, top: 0.14, bottom: 0.87 }
    for (const yaw of [0, 0.9, 2.4, -1.2]) {
      group.position.set(2, 4, -5)
      group.scale.setScalar(2.1)
      group.rotation.set(0.6, yaw, 0)
      fitProjectedObject(group, camera, safe)
      const bounds = projectedBounds(group, camera)
      expect(bounds.left).toBeGreaterThanOrEqual(safe.left - 0.002)
      expect(bounds.right).toBeLessThanOrEqual(safe.right + 0.002)
      expect(bounds.top).toBeGreaterThanOrEqual(safe.top - 0.002)
      expect(bounds.bottom).toBeLessThanOrEqual(safe.bottom + 0.002)
    }
  })
})
