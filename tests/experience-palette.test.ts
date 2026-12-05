import { describe, expect, it } from 'vitest'
import { Mesh, ShaderMaterial, type MeshStandardMaterial } from 'three'
import { getExperiencePalette } from '@/components/experience/experience-palette'
import { createPersistentProcessor } from '@/components/experience/persistent-processor'

describe('experience palette on existing resources', () => {
  it('keeps the Ponto backdrop caps opaque brand orange in both themes from the first frame', () => {
    const backdrop = createPersistentProcessor()
    const caps = new Set<ShaderMaterial>()
    backdrop.group.traverse(node => {
      if (!(node instanceof Mesh)) return
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
        if (material instanceof ShaderMaterial && material.uniforms.brandTint) caps.add(material)
      }
    })
    expect(caps.size).toBeGreaterThan(0)
    const check = () => caps.forEach(material => {
      expect(material.uniforms.brandTint.value.getHexString()).toBe('ff713d')
      expect(material.opacity).toBe(1)
      expect(material.transparent).toBe(false)
    })
    check()
    for (const theme of ['light', 'dark', 'light'] as const) { backdrop.setTheme(theme); check() }
    backdrop.dispose()
  })
  it('uses a light studio by default and returns stable immutable palette identities', () => {
    expect(getExperiencePalette().background).toBe('#f6f4ef')
    expect(getExperiencePalette('dark').background).toBe('#030406')
    expect(getExperiencePalette('light')).toBe(getExperiencePalette('light'))
    expect(Object.isFrozen(getExperiencePalette('light'))).toBe(true)
  })
  it('recolors the existing backdrop reversibly without accumulating tint or recreating meshes', () => {
    const backdrop = createPersistentProcessor()
    const meshes: Mesh[] = []
    backdrop.group.traverse(node => { if (node instanceof Mesh) meshes.push(node) })
    const board = backdrop.group.getObjectByName('motherboard-pcb')!.children[0] as Mesh
    const boardMaterial = board.material as MeshStandardMaterial
    const originalGeometry = board.geometry
    const face = meshes.flatMap(mesh => Array.isArray(mesh.material) ? mesh.material : [mesh.material]).find(material => material instanceof ShaderMaterial && material.uniforms.brandTint) as ShaderMaterial
    backdrop.setTheme('light')
    const color = boardMaterial.color.clone(), tint = face.uniforms.brandTint.value.clone()
    expect(boardMaterial.transparent).toBe(true)
    expect(boardMaterial.opacity).toBeCloseTo(0.4)
    expect(boardMaterial.depthWrite).toBe(false)
    backdrop.setTheme('dark')
    expect(boardMaterial.color.equals(color)).toBe(false)
    expect(boardMaterial.opacity).toBe(1)
    expect(boardMaterial.transparent).toBe(false)
    expect(boardMaterial.depthWrite).toBe(true)
    backdrop.setTheme('light'); backdrop.setTheme('light')
    expect(boardMaterial.color.equals(color)).toBe(true)
    expect(face.uniforms.brandTint.value.equals(tint)).toBe(true)
    expect(board.geometry).toBe(originalGeometry)
    const after: Mesh[] = []; backdrop.group.traverse(node => { if (node instanceof Mesh) after.push(node) })
    expect(after).toEqual(meshes)
    expect(backdrop.scene.fog!.color.getHexString()).toBe('f6f4ef')
    backdrop.dispose()
  })
})
