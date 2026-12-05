import { describe, expect, it } from 'vitest'
import { getProofTransferPose } from '@/components/experience/proof-transfer-pose'
import { Mesh, MeshBasicMaterial, Plane, PlaneGeometry, Vector3 } from 'three'
import { updateScreenClipPlanes } from '@/components/experience/screen-clipping'
import { createPontoSymbol } from '@/components/experience/ponto-symbol'

describe('Ponto enters the real proof surface through native scroll', () => {
  it('clips every character material to the actual tilted glass and clears the clip on reverse', () => {
    const screen = new Mesh(new PlaneGeometry(3.2, 1.8), new MeshBasicMaterial())
    screen.position.set(1, 2, -5); screen.rotation.set(0.15, 0.4, 0); screen.scale.setScalar(1.3)
    const planes: Plane[] = updateScreenClipPlanes([], screen)
    const inside = screen.localToWorld(new Vector3(0, 0, 0))
    expect(planes.every(plane => plane.distanceToPoint(inside) > 0)).toBe(true)
    const outside = screen.localToWorld(new Vector3(1.8, 0, 0))
    expect(planes.some(plane => plane.distanceToPoint(outside) < 0)).toBe(true)
    const symbol = createPontoSymbol(); symbol.setClipping(planes)
    symbol.group.traverse(object => { if (object instanceof Mesh) for (const material of Array.isArray(object.material) ? object.material : [object.material]) expect(material.clippingPlanes).toBe(planes) })
    symbol.setClipping([])
    symbol.group.traverse(object => { if (object instanceof Mesh) for (const material of Array.isArray(object.material) ? object.material : [object.material]) expect(material.clippingPlanes).toHaveLength(0) })
    symbol.dispose(); screen.geometry.dispose(); screen.material.dispose()
  })
  it('travels from the board edge through flight into WA, disappears, then repeats toward CRM', () => {
    const standing = getProofTransferPose(0.02), flying = getProofTransferPose(0.17), inside = getProofTransferPose(0.34), hidden = getProofTransferPose(0.49)
    expect(standing.target).toBe('conecta-whatsapp')
    expect(flying.jump).toBeGreaterThan(0.3)
    expect(inside.clip).toBe(true)
    expect(inside.scale).toBeLessThan(0.4)
    expect(inside.depth).toBeLessThan(0)
    expect(hidden.scale).toBeLessThan(0.01)
    expect(getProofTransferPose(0.67).target).toBe('conecta-kanban')
    for (const p of [0.02, 0.17, 0.34, 0.49, 0.67, 0.9, 0.67, 0.34, 0.02]) expect(getProofTransferPose(p)).toEqual(getProofTransferPose(p))
  })
  it('keeps a stable external pose without automatic flight or clipping for reduced motion', () => {
    const a = getProofTransferPose(0.1, true), b = getProofTransferPose(0.4, true)
    expect(a).toEqual(b)
    expect(a.clip).toBe(false)
    expect(a.jump).toBe(0)
  })
})
