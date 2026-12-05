import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { getTemporalScenePose, type TemporalSceneAnchor } from './temporal-scene-timeline'
import type { createVideoSurface } from './video-surface'

type Config = { caseId: string; direction: 1 | -1; duration: number; scenes: readonly TemporalSceneAnchor[] }

/** Three reusable physical plates; only the protagonist borrows the one decoder. */
export function createTemporalSceneRig(surface: ReturnType<typeof createVideoSurface>, config: Config, invalidate: () => void) {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = `temporal-sequence-${config.caseId}`
  group.visible = false
  surface.screen.geometry.computeBoundingBox()
  const size = surface.screen.geometry.boundingBox!.getSize(new THREE.Vector3())
  const width = size.x, height = size.y
  const plane = resources.geometry(new THREE.PlaneGeometry(width, height))
  const box = resources.geometry(new THREE.BoxGeometry(1, 1, 1))
  const posters = new Map<string, { texture: THREE.Texture; ready: boolean }>()
  const releasedTextures = new Set<THREE.Texture>()
  function releaseTexture(texture: THREE.Texture) {
    if (releasedTextures.has(texture)) return
    releasedTextures.add(texture)
    texture.dispose()
  }
  let disposed = false
  const cards = Array.from({ length: 3 }, (_, slotIndex) => {
    const plate = new THREE.Group()
    plate.name = `temporal-plate-${config.caseId}-${slotIndex}`
    const material = resources.material(new THREE.MeshBasicMaterial({ color: 0x0c1720, side: THREE.DoubleSide, toneMapped: false, transparent: true }))
    const metal = resources.material(new THREE.MeshStandardMaterial({ color: 0x1d2b36, metalness: 0.72, roughness: 0.35, transparent: true }))
    const edge = resources.material(new THREE.MeshBasicMaterial({ color: 0xff713d, transparent: true }))
    const screen = new THREE.Mesh(plane, material)
    screen.name = 'temporal-scene-image'
    screen.position.z = 0.095
    plate.add(screen)
    const margin = width * 0.055
    function block(w: number, h: number, x: number, y: number, z: number, depth: number, face: THREE.Material) {
      const mesh = new THREE.Mesh(box, face)
      mesh.scale.set(w, h, depth)
      mesh.position.set(x, y, z)
      plate.add(mesh)
    }
    block(width + margin * 2.5, height + margin * 2.5, 0, 0, -0.035, 0.16, metal)
    block(width + margin * 2, margin, 0, height / 2 + margin / 2, 0.045, 0.09, metal)
    block(width + margin * 2, margin, 0, -height / 2 - margin / 2, 0.045, 0.09, metal)
    block(margin, height, -width / 2 - margin / 2, 0, 0.045, 0.09, metal)
    block(margin, height, width / 2 + margin / 2, 0, 0.045, 0.09, metal)
    block(width * 0.35, 0.018, width * 0.22, -height / 2 - margin / 2, 0.105, 0.015, edge)
    group.add(plate)
    return { group: plate, screen, material, metal, edge, sceneIndex: -1, usingVideo: false }
  })
  function loadPoster(url: string) {
    const existing = posters.get(url)
    if (existing) return existing
    const entry = { texture: undefined as unknown as THREE.Texture, ready: false }
    posters.set(url, entry)
    entry.texture = new THREE.TextureLoader().load(url, texture => {
      if (disposed) { releaseTexture(texture); return }
      entry.texture = texture
      entry.ready = true
      texture.colorSpace = THREE.SRGBColorSpace
      for (const card of cards) if (config.scenes[card.sceneIndex]?.poster === url) {
        card.material.map = texture
        card.material.needsUpdate = true
      }
      invalidate()
    })
    entry.texture.colorSpace = THREE.SRGBColorSpace
    return entry
  }
  surface.video.dataset.sceneCase = config.caseId
  surface.video.dataset.sequenceSlots = '3'
  surface.video.dataset.sequenceReady = 'false'
  return {
    group, cards,
    setFrame(progress: number, reducedMotion: boolean, allowVideo: boolean, aspect: number, inspection?: string, playback = false) {
      const requestedIndex = inspection && inspection !== 'current' ? config.scenes.findIndex(scene => scene.id === inspection) : -1
      const pose = getTemporalScenePose(requestedIndex >= 0 ? requestedIndex / Math.max(1, config.scenes.length - 1) : progress, config.scenes, config.direction, reducedMotion)
      const mobile = aspect < 0.8 || window.innerWidth < 768
      const presented = Number(surface.video.dataset.presentedTime)
      const videoReady = allowVideo && surface.video.hasAttribute('src') && surface.video.dataset.frameState === 'presented' && Number.isFinite(presented) && (playback || Math.abs(presented - pose.targetTime) < 0.15)
      for (const slot of pose.slots) {
        const card = cards[slot.slotIndex]
        card.group.visible = slot.sceneIndex !== null && slot.opacity > 0.035 && (!inspection || slot.sceneIndex === pose.frontIndex)
        if (!card.group.visible || slot.sceneIndex === null) { card.screen.material = card.material; continue }
        card.sceneIndex = slot.sceneIndex
        const scene = config.scenes[slot.sceneIndex]
        const poster = loadPoster(scene.poster)
        if (card.material.map !== poster.texture) { card.material.map = poster.texture; card.material.needsUpdate = true }
        card.material.color.setScalar(slot.opacity * slot.opacity)
        card.material.opacity = Math.min(1, slot.opacity / 0.7)
        card.metal.opacity = card.edge.opacity = Math.min(1, slot.opacity / 0.7)
        card.group.position.set(slot.x * width * (mobile ? 0.32 : 1), 0, slot.z * width)
        card.group.rotation.y = slot.yaw
        card.group.scale.setScalar(slot.scale)
        card.usingVideo = slot.sceneIndex === pose.frontIndex && videoReady
        card.screen.material = card.usingVideo ? surface.screen.material : card.material
        card.group.userData.sceneId = scene.id
        card.group.userData.sceneTime = scene.time
        card.group.userData.display = card.usingVideo ? 'video' : 'poster'
      }
      const front = cards[pose.frontIndex % 3]
      const frontPoster = posters.get(config.scenes[pose.frontIndex].poster)
      surface.video.dataset.protagonistScene = config.scenes[pose.frontIndex].id
      surface.video.dataset.sequenceActive = 'true'
      surface.video.dataset.visibleScenes = pose.slots.filter(slot => slot.sceneIndex !== null && slot.opacity > 0.035 && (!inspection || slot.sceneIndex === pose.frontIndex)).map(slot => config.scenes[slot.sceneIndex!].id).join(',')
      surface.video.dataset.traversalPhase = pose.transition.toFixed(3)
      surface.video.dataset.sequenceDirection = String(pose.direction)
      surface.video.dataset.sceneTargetTime = pose.targetTime.toFixed(3)
      surface.video.dataset.sceneDisplay = front.usingVideo ? 'video' : 'poster'
      surface.video.dataset.sequenceReady = String(Boolean(front.usingVideo || frontPoster?.ready))
      return pose
    },
    dispose() {
      if (disposed) return
      disposed = true
      posters.forEach(poster => releaseTexture(poster.texture))
      posters.clear()
      group.removeFromParent()
      group.clear()
      resources.dispose()
    },
  }
}
