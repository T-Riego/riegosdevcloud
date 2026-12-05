import * as THREE from 'three'
import type { createVideoSurface } from './video-surface'
import { SceneResources } from './scene-resources'

export type ConectaOperationSurface = ReturnType<typeof createVideoSurface>
export type ConectaOperationFrame = { progress: number; yaw: number; pitch: number; animate?: boolean; inspect?: 'conecta-whatsapp' | 'conecta-kanban' }
export type ConectaOperationOptions = { surfaces: { whatsapp: ConectaOperationSurface; kanban: ConectaOperationSurface }; image: string; invalidate: () => void }

/** Borrows the two physical surfaces. Their media, texture and lifecycle remain with the caller. */
export function createConectaOperationRig(host: HTMLElement, options: ConectaOperationOptions) {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = 'conecta-operation-rig'
  const brandMaterial = resources.material(new THREE.MeshBasicMaterial({ color: 0x101a24, toneMapped: false, side: THREE.DoubleSide }))
  const brand = new THREE.Mesh(resources.geometry(new THREE.PlaneGeometry(6.6, 3.7)), brandMaterial)
  brand.name = 'conecta-operation-brand'
  brand.position.set(0, 0.65, -0.8)
  const backing = new THREE.Mesh(resources.geometry(new THREE.BoxGeometry(6.72, 3.82, 0.11)), resources.material(new THREE.MeshStandardMaterial({ color: 0x111d26, metalness: 0.75, roughness: 0.35 })))
  backing.position.copy(brand.position); backing.position.z -= 0.09
  const { whatsapp, kanban } = options.surfaces
  const whatsappSize = 3.1 / whatsapp.screen.geometry.parameters.width
  const kanbanSize = 3.7 / kanban.screen.geometry.parameters.width
  group.add(backing, brand, whatsapp.group, kanban.group)
  let disposed = false
  let requested = false
  let texture: THREE.Texture | null = null
  let brandAspectScale = 1
  const imageUrl = options.image.startsWith('/') ? options.image : new URL(options.image, host.ownerDocument.baseURI).href

  return {
    group,
    nominalHeight: 6.9,
    setFrame(frame: ConectaOperationFrame, aspect: number) {
      if (disposed) return
      // The rejected flat car cover is retained as an asset, never as scenery.
      brand.visible = backing.visible = false
      whatsapp.group.visible = !frame.inspect || frame.inspect === 'conecta-whatsapp'
      kanban.group.visible = !frame.inspect || frame.inspect === 'conecta-kanban'
      if (frame.inspect) {
        const selected = frame.inspect === 'conecta-whatsapp' ? whatsapp : kanban
        selected.group.position.set(0, 0, 0); selected.group.rotation.set(0, 0, 0); selected.group.scale.setScalar(1)
        group.rotation.set(frame.pitch, frame.yaw, 0)
        return
      }
      if (brand.visible && !requested) {
        requested = true
        new THREE.TextureLoader().load(imageUrl, loaded => {
          if (disposed) { loaded.dispose(); return }
          texture = loaded
          texture.colorSpace = THREE.SRGBColorSpace
          brandMaterial.map = texture
          brandMaterial.color.setHex(0xffffff)
          brandMaterial.needsUpdate = true
          const image = texture.image as { width?: number; height?: number }
          if (image.width && image.height) brandAspectScale = 6.6 / (image.width / image.height) / 3.7
          options.invalidate()
        })
      }
      const progress = Number.isFinite(frame.progress) ? THREE.MathUtils.clamp(frame.progress, 0, 1) : 0
      const phase = THREE.MathUtils.smoothstep(progress, 0.3, 0.76)
      const mobile = aspect < 0.95
      const brandScale = mobile ? 0.58 : 1
      brand.scale.set(brandScale, brandAspectScale * brandScale, 1)
      backing.scale.set(brandScale, brandAspectScale * brandScale, 1)
      brand.position.y = backing.position.y = mobile ? 1 : 0.65
      group.rotation.set(frame.pitch - 0.025, frame.yaw + (progress - 0.5) * 0.16, 0)
      whatsapp.group.position.set(mobile ? -0.2 - phase * 0.75 : -1.95, mobile ? 0.35 - phase * 0.35 : -0.15, 0.35 - phase * 0.6)
      kanban.group.position.set(mobile ? 0.8 - phase * 0.68 : 1.98, mobile ? -0.72 + phase * 0.56 : -0.72, -0.05 + phase * 0.75)
      whatsapp.group.rotation.y = 0.29 - phase * 0.08
      kanban.group.rotation.y = -0.29 + phase * 0.1
      whatsapp.group.scale.setScalar(whatsappSize * (mobile ? 1.2 - phase * 0.58 : 1.04 - phase * 0.1))
      kanban.group.scale.setScalar(kanbanSize * (mobile ? 0.62 + phase * 0.54 : 0.93 + phase * 0.1))
    },
    dispose() {
      if (disposed) return
      disposed = true
      whatsapp.group.removeFromParent()
      kanban.group.removeFromParent()
      texture?.dispose()
      resources.dispose()
      group.clear()
      group.removeFromParent()
    },
  }
}
