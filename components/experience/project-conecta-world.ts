import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { createVideoSurface } from './video-surface'
import { SURFACE_ASSETS } from './surface-assets'
import { fitProjectedObject } from './projected-frame'

export type ProjectConectaFrame = { progress: number; yaw: number; pitch: number; eligible: boolean; visible: boolean }
export type ProjectConectaWorld = { canvas: HTMLCanvasElement; render: (frame: ProjectConectaFrame) => void; resize: (width: number, height: number, dpr: number) => void; suspend: () => void; dispose: () => void }

/** One decoder per source: every physical mesh owned by a surface shares its texture. */
export function createProjectConectaRig(host: HTMLElement, options: { image: string; invalidate: () => void }) {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = 'project-conectaseguro-rig'
  const boardMaterial = resources.material(new THREE.MeshBasicMaterial({ color: 0x101a24, toneMapped: false, side: THREE.DoubleSide }))
  const board = new THREE.Mesh(resources.geometry(new THREE.PlaneGeometry(6.6, 3.7)), boardMaterial)
  board.name = 'project-brand-depth-plate'
  board.position.set(0, 0.65, -0.8)
  const backing = new THREE.Mesh(resources.geometry(new THREE.BoxGeometry(6.72, 3.82, 0.11)), resources.material(new THREE.MeshStandardMaterial({ color: 0x111d26, metalness: 0.75, roughness: 0.35 })))
  backing.position.copy(board.position); backing.position.z -= 0.09
  group.add(backing, board)
  const whatsapp = createVideoSurface(host, { ...SURFACE_ASSETS['conecta-whatsapp'], id: 'project-whatsapp', width: 3.1 }, options.invalidate)
  const kanban = createVideoSurface(host, { ...SURFACE_ASSETS['conecta-kanban'], id: 'project-kanban', width: 3.7 }, options.invalidate)
  group.add(whatsapp.group, kanban.group)
  let disposed = false
  let imageRequested = false
  let imageTexture: THREE.Texture | null = null
  let boardAspectScale = 1
  let lastProgress = 0
  return {
    group,
    setFrame(frame: ProjectConectaFrame, aspect: number) {
      lastProgress = frame.progress
      if (frame.visible && !imageRequested) {
        imageRequested = true
        new THREE.TextureLoader().load(options.image, texture => {
          if (disposed) { texture.dispose(); return }
          imageTexture = texture
          texture.colorSpace = THREE.SRGBColorSpace
          boardMaterial.map = texture
          boardMaterial.color.setHex(0xffffff)
          boardMaterial.needsUpdate = true
          const image = texture.image as { width?: number; height?: number }
          if (image.width && image.height) boardAspectScale = 6.6 / (image.width / image.height) / 3.7
          options.invalidate()
        })
      }
      const phase = THREE.MathUtils.smoothstep(frame.progress, 0.3, 0.76)
      const mobile = aspect < 0.95
      const boardScale = mobile ? 0.58 : 1
      board.scale.set(boardScale, boardAspectScale * boardScale, 1)
      backing.scale.set(boardScale, boardAspectScale * boardScale, 1)
      board.position.y = backing.position.y = mobile ? 1 : 0.65
      group.rotation.set(frame.pitch - 0.025, frame.yaw + (frame.progress - 0.5) * 0.16, 0)
      whatsapp.group.position.set(mobile ? -0.2 - phase * 0.75 : -1.95, mobile ? 0.35 - phase * 0.35 : -0.15, 0.35 - phase * 0.6)
      kanban.group.position.set(mobile ? 0.8 - phase * 0.68 : 1.98, mobile ? -0.72 + phase * 0.56 : -0.72, -0.05 + phase * 0.75)
      whatsapp.group.rotation.y = 0.29 - phase * 0.08
      kanban.group.rotation.y = -0.29 + phase * 0.1
      whatsapp.group.scale.setScalar(mobile ? 1.2 - phase * 0.58 : 1.04 - phase * 0.1)
      kanban.group.scale.setScalar(mobile ? 0.62 + phase * 0.54 : 0.93 + phase * 0.1)
      whatsapp.update(frame.progress, frame.eligible, frame.visible)
      kanban.update(frame.progress, frame.eligible, frame.visible)
    },
    suspend() { whatsapp.update(lastProgress, false, false); kanban.update(lastProgress, false, false) },
    dispose() {
      if (disposed) return
      disposed = true
      whatsapp.dispose(); kanban.dispose()
      imageTexture?.dispose()
      resources.dispose()
      group.clear()
      group.removeFromParent()
    },
  }
}

export function createProjectConectaWorld(host: HTMLElement, options: { image: string; invalidate: () => void }): ProjectConectaWorld {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  let rig: ReturnType<typeof createProjectConectaRig> | null = null
  let disposed = false
  let width = 0, height = 0, pixelRatio = 0
  try {
    renderer.setClearColor(0x060a0e, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.style.width = renderer.domElement.style.height = '100%'
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 50)
    scene.add(camera, new THREE.AmbientLight(0xc8daeb, 1.3))
    const key = new THREE.DirectionalLight(0xf1f7ff, 3)
    key.position.set(-3, 5, 5)
    const rim = new THREE.DirectionalLight(0xff713d, 1.4)
    rim.position.set(4, -2, 2)
    scene.add(key, rim)
    rig = createProjectConectaRig(host, options)
    camera.add(rig.group)
    return {
      canvas: renderer.domElement,
      resize(nextWidth, nextHeight, nextDpr) {
        const dpr = Math.min(1.5, Math.max(1, nextDpr))
        if (pixelRatio !== dpr) { pixelRatio = dpr; renderer.setPixelRatio(dpr) }
        if (width !== nextWidth || height !== nextHeight) {
          width = Math.max(1, nextWidth); height = Math.max(1, nextHeight)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          renderer.setSize(width, height, false)
        }
      },
      render(frame) {
        if (disposed) return
        rig!.setFrame(frame, camera.aspect)
        rig!.group.position.set(0, -0.15, -8.8)
        rig!.group.scale.setScalar(camera.aspect < 0.95 ? 0.85 : 1)
        fitProjectedObject(rig!.group, camera, { left: 0.045, right: 0.955, top: 0.045, bottom: 0.94 })
        renderer.render(scene, camera)
      },
      suspend() { rig?.suspend() },
      dispose() {
        if (disposed) return
        disposed = true
        rig?.dispose()
        renderer.renderLists.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
        renderer.domElement.remove()
        scene.clear()
      },
    }
  } catch (error) {
    rig?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
    throw error
  }
}
