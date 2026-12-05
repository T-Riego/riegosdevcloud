import { describe, expect, it, vi } from 'vitest'
import { Matrix4, Mesh, MeshBasicMaterial, Texture, Vector3, type BufferGeometry, type Material, type Object3D, type WebGLRenderer } from 'three'
import { createNotebookRig } from '@/components/experience/notebook-rig'

function fixture() { const texture = new Texture(); const material = new MeshBasicMaterial({ map: texture, color: 0xffffff, toneMapped: false }); return { texture, material, rig: createNotebookRig(material) } }
const relativeTo = (root: Object3D, child: Object3D) => new Matrix4().copy(root.matrixWorld).invert().multiply(child.matrixWorld).elements
const expectSameTransform = (actual: number[], expected: number[]) => actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index], 8))

describe('physical notebook with rigid whole-device interaction', () => {
  it('rotates the whole notebook without folding the lid or separating the video from its glass', () => {
    const { rig } = fixture()
    rig.setFrame(0.4, 0, 0); rig.group.updateMatrixWorld(true)
    const names = ['notebook-base', 'notebook-lid', 'notebook-deck', 'notebook-keyboard', 'notebook-trackpad', 'notebook-live-screen', 'notebook-contact-shadow']
    const before = names.map(name => rig.group.getObjectByName(name)!.matrixWorld.elements.slice())
    const relative = names.map(name => relativeTo(rig.group, rig.group.getObjectByName(name)!))
    const opening = rig.lid.rotation.x
    rig.setFrame(0.4, 0.55, -0.3); rig.group.updateMatrixWorld(true)
    names.forEach((name, index) => {
      const child = rig.group.getObjectByName(name)!
      expect(child.matrixWorld.elements).not.toEqual(before[index])
      expectSameTransform(relativeTo(rig.group, child), relative[index])
    })
    expect(rig.lid.rotation.x).toBe(opening)
    rig.dispose()
  })
  it('keeps the physical 16:9 hit target and full video UVs unchanged through drags', () => {
    const { rig } = fixture()
    expect(rig.screen.name).toBe('notebook-live-screen')
    expect(rig.screen.userData.interaction).toBe('screen')
    expect(rig.screen.geometry.parameters.width / rig.screen.geometry.parameters.height).toBeCloseTo(16 / 9)
    const originalUv = Array.from(rig.screen.geometry.getAttribute('uv').array)
    expect(originalUv).toEqual([0, 1, 1, 1, 0, 0, 1, 0])
    for (const yaw of [-Math.PI, -0.55, 0, 0.55, Math.PI]) for (const pitch of [-1, 0, 1]) {
      rig.setFrame(0.4, yaw, pitch)
      expect(Array.from(rig.screen.geometry.getAttribute('uv').array)).toEqual(originalUv)
    }
    rig.dispose()
  })
  it('supports half-turns, limits pitch, handles invalid input and resets to its authored pose', () => {
    const { rig } = fixture()
    rig.setFrame(0.4, 0, 0); rig.group.updateMatrixWorld(true)
    const restingYaw = rig.group.rotation.y
    const restingMatrix = rig.group.matrixWorld.elements.slice()
    for (const yaw of [-Math.PI, 0, Math.PI]) {
      rig.setFrame(0.4, yaw, 20)
      expect(rig.group.rotation.y - restingYaw).toBeCloseTo(yaw)
      expect(rig.group.rotation.x).toBeCloseTo(0.65)
      rig.setFrame(0.4, yaw, -20)
      expect(rig.group.rotation.x).toBeCloseTo(-0.65)
    }
    rig.setFrame(0.4, Number.NaN, Number.POSITIVE_INFINITY); rig.group.updateMatrixWorld(true)
    expectSameTransform(rig.group.matrixWorld.elements, restingMatrix)
    rig.setFrame(0.4, 20, -20)
    expect(rig.group.rotation.y - restingYaw).toBeCloseTo(Math.PI)
    rig.setFrame(0.4, 0, 0); rig.group.updateMatrixWorld(true)
    expectSameTransform(rig.group.matrixWorld.elements, restingMatrix)
    rig.dispose()
  })
  it('uses a 16–18mm satin base, 5–7mm bezel and an actually recessed trackpad at 350mm width', () => {
    const { rig } = fixture()
    const size = (name: string) => {
      const mesh = rig.group.getObjectByName(name) as Mesh
      mesh.geometry.computeBoundingBox()
      return { mesh, bounds: mesh.geometry.boundingBox!, dimensions: mesh.geometry.boundingBox!.getSize(new Vector3()).multiply(mesh.scale) }
    }
    const base = size('notebook-base'), lid = size('notebook-lid-back'), deck = size('notebook-deck'), trackpad = size('notebook-trackpad')
    expect(base.dimensions.y / base.dimensions.x * 350).toBeGreaterThanOrEqual(16)
    expect(base.dimensions.y / base.dimensions.x * 350).toBeLessThanOrEqual(18)
    const bezel = (lid.dimensions.x - rig.screen.geometry.parameters.width) / (2 * lid.dimensions.x) * 350
    expect(bezel).toBeGreaterThanOrEqual(5); expect(bezel).toBeLessThanOrEqual(7)
    const deckTop = deck.mesh.position.y + deck.bounds.max.y * deck.mesh.scale.y
    const trackpadTop = trackpad.mesh.position.y + trackpad.bounds.max.y * trackpad.mesh.scale.y
    expect(trackpadTop).toBeLessThan(deckTop)
    expect(rig.group.getObjectByName('notebook-contact-shadow')).toBeDefined()
    expect(rig.group.getObjectByName('notebook-keyboard')!.children.length).toBeGreaterThan(50)
    rig.dispose()
  })
  it('borrows changing textures, preserves brightness and video decode, and owns only its clone', () => {
    const { rig, material, texture } = fixture()
    expect(rig.screen.material).not.toBe(material)
    const display = rig.screen.material as MeshBasicMaterial
    expect(display.map).toBe(texture)
    const nextTexture = new Texture()
    material.map = nextTexture; material.color.setRGB(0.8, 0.9, 1)
    rig.setFrame(0.4, 0.4, 0.1)
    expect(display.map).toBe(nextTexture)
    expect(display.color).toEqual(material.color)
    expect(display.toneMapped).toBe(false)
    const shader = { uniforms: {}, vertexShader: '', fragmentShader: '#include <map_fragment>' } as Parameters<Material['onBeforeCompile']>[0]
    display.onBeforeCompile(shader, {} as WebGLRenderer)
    // Native MeshBasicMaterial mapping retains Three's video decoding without a second UV projection.
    expect(shader.fragmentShader).toBe('#include <map_fragment>')
    expect(shader.uniforms).not.toHaveProperty('notebookContentInverse')
    const originalDispose = vi.spyOn(material, 'dispose'), textureDispose = vi.spyOn(texture, 'dispose'), nextDispose = vi.spyOn(nextTexture, 'dispose')
    const cloneDispose = vi.spyOn(display, 'dispose')
    rig.dispose(); rig.dispose()
    expect(cloneDispose).toHaveBeenCalledTimes(1)
    expect(originalDispose).not.toHaveBeenCalled(); expect(textureDispose).not.toHaveBeenCalled(); expect(nextDispose).not.toHaveBeenCalled()
  })
  it('keeps a short attached shadow, one satin edge and matte dark glass behind individually separated keys', () => {
    const { rig } = fixture()
    rig.setFrame(0.4, 0, 0); rig.group.updateMatrixWorld(true)
    const shadow = rig.group.getObjectByName('notebook-contact-shadow') as Mesh
    const base = rig.group.getObjectByName('notebook-base') as Mesh
    shadow.geometry.computeBoundingBox(); base.geometry.computeBoundingBox()
    const shadowWidth = shadow.geometry.boundingBox!.getSize(new Vector3()).x
    const baseWidth = base.geometry.boundingBox!.getSize(new Vector3()).x
    expect(shadowWidth - baseWidth).toBeGreaterThan(0)
    expect(shadowWidth - baseWidth).toBeLessThan(0.2)
    const matrix = shadow.matrixWorld.elements.slice()
    const attached = relativeTo(rig.group, shadow)
    rig.setFrame(0.4, 0.6, -0.3); rig.group.updateMatrixWorld(true)
    expect(shadow.matrixWorld.elements).not.toEqual(matrix)
    expectSameTransform(relativeTo(rig.group, shadow), attached)
    expect(rig.group.getObjectByName('notebook-front-edge')).toBeUndefined()
    const bezel = (rig.group.getObjectByName('notebook-bezel') as Mesh).material as Material & { metalness: number; roughness: number }
    expect(bezel.metalness).toBeLessThanOrEqual(0.1)
    expect(bezel.roughness).toBeGreaterThanOrEqual(0.7)
    const key = rig.group.getObjectByName('notebook-key') as Mesh
    const well = rig.group.getObjectByName('notebook-keyboard-well') as Mesh
    expect(key.material).not.toBe(well.material)
    rig.dispose()
  })
  it('releases every owned geometry/material once when many keys share them', () => {
    const { rig, material } = fixture()
    const owned = new Set<BufferGeometry | Material>()
    rig.group.traverse(node => { if (node instanceof Mesh) { owned.add(node.geometry); for (const item of Array.isArray(node.material) ? node.material : [node.material]) if (item !== material) owned.add(item) } })
    const counts = new Map<object, number>()
    owned.forEach(resource => resource.addEventListener('dispose', () => counts.set(resource, (counts.get(resource) || 0) + 1)))
    rig.dispose(); rig.dispose()
    expect(counts.size).toBe(owned.size)
    expect([...counts.values()].every(count => count === 1)).toBe(true)
  })
})
