import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Mesh, Raycaster, Vector3 } from 'three'
import { createPontoSymbol, PONTO_SYMBOL_SVG } from '@/components/experience/ponto-symbol'

describe('official Ponto extrusion', () => {
  it('uses the exact approved SVG rather than an approximate logo on a plate', () => {
    const official = readFileSync('public/marca/simbolo-ponto.svg', 'utf8').replace(/\s+/g, ' ').trim()
    expect(PONTO_SYMBOL_SVG.replace(/\s+/g, ' ').trim()).toBe(official)
    const symbol = createPontoSymbol()
    expect(symbol.group.children.filter(child => child instanceof Mesh)).toHaveLength(2)
    symbol.dispose()
  })

  it('preserves the open center and separated point with real beveled depth', () => {
    const symbol = createPontoSymbol()
    symbol.group.updateMatrixWorld(true)
    const hit = (x: number, y: number) => new Raycaster(new Vector3(x, y, 2), new Vector3(0, 0, -1)).intersectObject(symbol.group, true)
    expect(hit(0, 0)).toHaveLength(0)
    expect(hit(-0.57, 0).length).toBeGreaterThan(0)
    expect(hit(27 / 82 * 1.8, 27 / 82 * 1.8).length).toBeGreaterThan(0)
    for (const child of symbol.group.children) if (child instanceof Mesh) {
      child.geometry.computeBoundingBox()
      expect(child.geometry.boundingBox!.max.z - child.geometry.boundingBox!.min.z).toBeGreaterThan(0.25)
    }
    symbol.dispose()
  })

  it('keeps cap triangle winding aligned with its normals before applying the SVG coordinate reflection', () => {
    const symbol = createPontoSymbol()
    const mesh = symbol.group.children[0] as Mesh
    const vertices = mesh.geometry.getAttribute('position')
    const normals = mesh.geometry.getAttribute('normal')
    const cap = mesh.geometry.groups.find(group => group.materialIndex === 0)!
    const a = new Vector3().fromBufferAttribute(vertices, cap.start)
    const b = new Vector3().fromBufferAttribute(vertices, cap.start + 1)
    const c = new Vector3().fromBufferAttribute(vertices, cap.start + 2)
    const triangleNormal = b.sub(a).cross(c.sub(a)).normalize()
    expect(triangleNormal.dot(new Vector3().fromBufferAttribute(normals, cap.start))).toBeGreaterThan(0.95)
    symbol.dispose()
  })
})
