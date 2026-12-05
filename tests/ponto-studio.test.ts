import { expect, it, vi } from 'vitest'
import { Color, HemisphereLight, Mesh, MeshBasicMaterial, Vector3 } from 'three'
import { createPontoStudio } from '@/components/experience/ponto-studio'

it('keeps the official optics and reflection cards separate from foreground assets', () => {
  const studio = createPontoStudio()
  expect(studio.camera.fov).toBe(30)
  expect(studio.camera.position.toArray()).toEqual([0, 0, 14])
  expect([studio.camera.near, studio.camera.far]).toEqual([0.1, 100])
  expect(studio.scene.environmentIntensity).toBe(1)
  expect(studio.scene.children).toHaveLength(3)
  expect(studio.scene.children.some(light => light instanceof HemisphereLight && light.intensity === 0.6)).toBe(true)
  expect((studio.probe.background as Color).getHexString()).toBe('9da1a8')
  expect(studio.probe.children).toHaveLength(4)
  for (const card of studio.probe.children as Mesh[]) {
    const finish = card.material as MeshBasicMaterial
    expect(finish.toneMapped).toBe(false)
    const facing = new Vector3(0, 0, 1).applyQuaternion(card.quaternion)
    expect(facing.dot(card.position.clone().negate().normalize())).toBeCloseTo(1)
  }
  expect((studio.probe.children[0] as Mesh).material).toHaveProperty('color.r', 2.6)
  const geometryDispose = vi.spyOn((studio.probe.children[0] as Mesh).geometry, 'dispose')
  const materialDispose = vi.spyOn((studio.probe.children[0] as Mesh).material as MeshBasicMaterial, 'dispose')
  studio.dispose(); studio.dispose()
  expect(geometryDispose).toHaveBeenCalledTimes(1)
  expect(materialDispose).toHaveBeenCalledTimes(1)
  expect(studio.scene.children).toHaveLength(0)
})
