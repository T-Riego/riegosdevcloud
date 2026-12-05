import type { BufferGeometry, Material } from 'three'

export class SceneResources {
  private geometries = new Set<BufferGeometry>()
  private materials = new Set<Material>()
  private releases = new Set<() => void>()
  private released = false

  geometry<T extends BufferGeometry>(value: T) { this.geometries.add(value); return value }
  material<T extends Material>(value: T) { this.materials.add(value); return value }
  own(release: () => void) { this.releases.add(release) }
  dispose() {
    if (this.released) return
    this.released = true
    this.releases.forEach(release => release())
    this.geometries.forEach(geometry => geometry.dispose())
    this.materials.forEach(material => material.dispose())
  }
}
