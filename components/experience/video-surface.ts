import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { createScrollVideoController } from './scroll-video-controller'

export type VideoSurfaceConfig = { id: string; src: string; poster: string; aspect: number; width: number }
export type VideoCrop = { u: number; v: number; width: number; height: number }

export function createVideoSurface(host: HTMLElement, config: VideoSurfaceConfig, invalidate: () => void) {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = `video-surface-${config.id}`
  const width = config.width
  const height = width / config.aspect
  const face = resources.material(new THREE.MeshBasicMaterial({ color: 0x09121b, side: THREE.DoubleSide, toneMapped: false }))
  const metal = resources.material(new THREE.MeshStandardMaterial({ color: 0x17222c, metalness: 0.8, roughness: 0.3 }))
  const accent = resources.material(new THREE.MeshBasicMaterial({ color: 0xff713d }))
  const backing = resources.material(new THREE.MeshStandardMaterial({ color: 0x071018, metalness: 0.55, roughness: 0.46 }))
  const plane = resources.geometry(new THREE.PlaneGeometry(width, height))
  const box = resources.geometry(new THREE.BoxGeometry(1, 1, 1))
  const screen = new THREE.Mesh(plane, face)
  screen.name = 'real-video-plane'
  screen.position.z = 0.07
  group.add(screen)
  function frame(parent: THREE.Group, w: number, h: number) {
    const margin = Math.min(w, h) * 0.055
    const plate = new THREE.Mesh(box, backing)
    plate.scale.set(w + margin * 2.5, h + margin * 2.5, 0.12)
    plate.position.z = -0.095
    parent.add(plate)
    for (const [edgeWidth, edgeHeight, x, y] of [[w + margin * 2, margin, 0, h / 2 + margin / 2], [w + margin * 2, margin, 0, -h / 2 - margin / 2], [margin, h, -w / 2 - margin / 2, 0], [margin, h, w / 2 + margin / 2, 0]]) {
      const edge = new THREE.Mesh(box, metal)
      edge.scale.set(edgeWidth, edgeHeight, 0.16)
      edge.position.set(x, y, 0)
      parent.add(edge)
    }
    const line = new THREE.Mesh(box, accent)
    line.scale.set(w * 0.4, 0.018, 0.018)
    line.position.set(w * 0.2, -h / 2 - margin / 2, 0.09)
    parent.add(line)
  }
  frame(group, width, height)
  const replicas = new Set<THREE.Group>()
  const video = document.createElement('video')
  video.hidden = true
  video.muted = video.defaultMuted = true
  video.playsInline = true
  video.preload = 'none'
  video.setAttribute('aria-hidden', 'true')
  video.dataset.surfaceId = config.id
  video.dataset.scrubState = 'poster'
  video.dataset.replicaCount = '0'
  video.dataset.frameState = 'poster'
  host.appendChild(video)
  const texture = new THREE.VideoTexture(video)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.minFilter = texture.magFilter = THREE.LinearFilter
  texture.generateMipmaps = false
  let poster: THREE.Texture | null = null
  let disposed = false
  let posterRequested = false
  let active = false
  let generation = 0
  let presentedCallback = 0
  let decodedFrame = 0
  let lastPresentedTime = Number.NaN
  const hasPresentedCallback = typeof video.requestVideoFrameCallback === 'function'
  function cancelFrames() {
    if (presentedCallback) video.cancelVideoFrameCallback?.(presentedCallback)
    if (decodedFrame) cancelAnimationFrame(decodedFrame)
    presentedCallback = decodedFrame = 0
  }
  function valid(epoch: number) {
    return !disposed && active && epoch === generation && !video.ownerDocument.hidden && video.getAttribute('src') === config.src
  }
  function paint(time: number, presented: boolean) {
    if (!valid(generation) || video.readyState < 2) return
    texture.needsUpdate = true
    face.map = texture
    face.color.setHex(0xffffff)
    face.needsUpdate = true
    lastPresentedTime = time
    video.dataset.frameState = presented ? 'presented' : 'decoded'
    if (presented) video.dataset.presentedTime = time.toFixed(3)
    video.dataset.currentTime = video.currentTime.toFixed(3)
    invalidate()
  }
  function armPresentedFrame() {
    if (!hasPresentedCallback || presentedCallback || !valid(generation)) return
    const epoch = generation
    presentedCallback = video.requestVideoFrameCallback((_now, metadata) => {
      if (epoch !== generation || disposed) return
      presentedCallback = 0
      if (!valid(epoch)) return
      // A seeked event can precede the compositor's frame. Present only the
      // matching decoded frame, then wake the idle renderer from this callback.
      if (!video.seeking && Number.isFinite(metadata.mediaTime) && Math.abs(metadata.mediaTime - video.currentTime) < 0.12) paint(metadata.mediaTime, true)
      armPresentedFrame()
    })
  }
  function loadPoster() {
    if (posterRequested) return
    posterRequested = true
    new THREE.TextureLoader().load(config.poster, next => {
      if (disposed) { next.dispose(); return }
      poster = next
      poster.colorSpace = THREE.SRGBColorSpace
      if (!Number.isFinite(lastPresentedTime)) face.map = poster
      face.color.setHex(0xffffff)
      face.needsUpdate = true
      invalidate()
    })
  }
  const controller = createScrollVideoController(video, {
    src: config.src,
    onState(snapshot) {
      video.dataset.scrubState = snapshot.state
      video.dataset.targetTime = snapshot.targetTime.toFixed(3)
      video.dataset.currentTime = snapshot.currentTime.toFixed(3)
      if (active && (!Number.isFinite(lastPresentedTime) || Math.abs(snapshot.targetTime - lastPresentedTime) > 0.12)) video.dataset.frameState = 'awaiting'
      if (snapshot.state === 'poster' || snapshot.state === 'blocked') {
        face.map = poster
        face.needsUpdate = true
        video.dataset.frameState = snapshot.state
      }
    },
    onFrame() {
      if (disposed) return
      if (hasPresentedCallback) { armPresentedFrame(); return }
      const epoch = generation
      if (decodedFrame) cancelAnimationFrame(decodedFrame)
      decodedFrame = requestAnimationFrame(() => {
        decodedFrame = 0
        if (valid(epoch)) paint(video.currentTime, false)
      })
    },
  })
  return {
    group, screen, video,
    createReplica(crop: VideoCrop, heightRatio = 0.8) {
      const replica = new THREE.Group()
      replica.name = `shared-video-wing-${config.id}`
      const h = height * heightRatio
      const w = h * config.aspect * crop.width / crop.height
      const geometry = resources.geometry(new THREE.PlaneGeometry(w, h))
      const uv = geometry.getAttribute('uv')
      for (let index = 0; index < uv.count; index++) uv.setXY(index, crop.u + uv.getX(index) * crop.width, crop.v + uv.getY(index) * crop.height)
      const fragment = new THREE.Mesh(geometry, face)
      fragment.name = 'shared-video-fragment'
      fragment.position.z = 0.07
      replica.add(fragment)
      const shade = resources.material(new THREE.MeshBasicMaterial({ color: 0x02070b, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }))
      const veil = new THREE.Mesh(geometry, shade)
      veil.position.z = 0.073
      replica.add(veil)
      frame(replica, w, h)
      replica.userData.width = w
      replica.userData.height = h
      replicas.add(replica)
      video.dataset.replicaCount = String(replicas.size)
      return replica
    },
    update(progress: number, eligible: boolean, visible = eligible, playback = false, paused = false) {
      if (visible) loadPoster()
      if (active !== eligible) {
        active = eligible
        generation++
        cancelFrames()
        lastPresentedTime = Number.NaN
        delete video.dataset.presentedTime
        video.dataset.frameState = eligible ? 'awaiting' : 'poster'
      }
      video.dataset.playbackMode = playback ? 'muted-loop' : 'scroll'
      video.dataset.playbackState = playback ? paused ? 'paused' : 'playing' : 'scroll'
      controller.update(progress, eligible, playback, paused)
      if (eligible) armPresentedFrame()
    },
    dispose() {
      if (disposed) return
      disposed = true
      generation++
      active = false
      cancelFrames()
      controller.dispose()
      video.remove()
      texture.dispose()
      poster?.dispose()
      replicas.forEach(replica => { replica.removeFromParent(); replica.clear() })
      group.removeFromParent()
      group.clear()
      resources.dispose()
    },
  }
}
