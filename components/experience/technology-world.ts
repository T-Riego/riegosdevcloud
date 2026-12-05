import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createPersistentProcessor } from './persistent-processor'
import { createThiagoPontoCompanion } from './thiago-ponto-companion'
import { createPontoStudio } from './ponto-studio'
import { getCompanionScrollPose, getHeroCompanionDock } from './companion-scroll-pose'
import { resolveCompanionDock, type DockRect, usableRect } from './companion-docking'
import { measureCompanionObstacles } from './companion-obstacles'
import { projectedBounds } from './projected-frame'
import type { CompanionPointerSample } from './companion-pointer'
import type { NotebookScreenProjection } from './notebook-viewer-types'
import { getExperiencePalette } from './experience-palette'
import type { ExperienceTheme } from '@/lib/theme'
import { composeTechnologyFrame, type ForegroundViewport } from './scene-compositor'
import { createCinematicSets } from './cinematic-sets'
import { getCinematicPose } from './experience-timeline'
import type { SafeFrame } from './projected-frame'
import type { SurfaceId } from './surface-assets'
import { createConectaLaunchRig } from './conecta-launch-rig'
import { CONECTA_LAUNCH_DURATION, getConectaLaunchCamera } from './conecta-launch-timeline'
import { getHeroLayer } from './hero-visibility'

export { createTechnologyAssembly } from './technology-machine'
export type TechnologyScreenTarget = { id: 'notebook' | SurfaceId; sceneId?: string }
export type TechnologyFrame = {
  theme?: ExperienceTheme
  progress: number
  yaw: number
  pitch: number
  time: number
  animate: boolean
  reducedMotion?: boolean
  expanded?: boolean
  safeFrame?: SafeFrame
  mediaDock?: { x: number; y: number; width: number; height: number }
  mascotAmount?: number
  mascotReach?: number
  pointPulse?: boolean
  mascotJump?: number
  reaction?: number
  inspectionTarget?: TechnologyScreenTarget
  inspectionPlaying?: boolean
  inspectionMediaAuthorized?: boolean
  externalNotebookReady?: boolean
  notebookPlaying?: boolean
  foregroundViewport?: ForegroundViewport
  dataRestricted?: boolean
  companionReaction?: number
  companionPointer?: CompanionPointerSample
  notebookScreen?: NotebookScreenProjection | null
}

export type TechnologyWorld = {
  canvas: HTMLCanvasElement
  notebookVideo?: HTMLVideoElement
  resize: (width: number, height: number, pixelRatio: number) => void
  render: (frame: TechnologyFrame) => void
  dispose: () => void
  suspend?: () => void
  hitTest?: (x: number, y: number) => 'screen' | 'mascot' | TechnologyScreenTarget | null
  needsAnimation?: () => boolean
}


export function createTechnologyWorld(host: HTMLElement, options: { invalidate?: () => void } = {}): TechnologyWorld {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
  let backdrop: ReturnType<typeof createPersistentProcessor> | null = null
  let companion: ReturnType<typeof createThiagoPontoCompanion> | null = null
  let companionStudio: ReturnType<typeof createPontoStudio> | null = null
  let environment: THREE.WebGLRenderTarget | null = null
  let sets: ReturnType<typeof createCinematicSets> | null = null
  let launch: ReturnType<typeof createConectaLaunchRig> | null = null
  let disposed = false
  let aspect = 1
  let width = 0
  let height = 0
  let ratio = 0
  try {
    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18
    renderer.localClippingEnabled = true
    renderer.domElement.setAttribute('aria-hidden', 'true')
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    scene.name = 'technology-foreground'
    scene.fog = new THREE.FogExp2(0x06090d, 0.032)
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 110)
    camera.position.set(0, 0.2, 10)
    camera.lookAt(0, 0, 0)
    const room = new RoomEnvironment()
    const pmrem = new THREE.PMREMGenerator(renderer)
    try {
      environment = pmrem.fromScene(room, 0.05)
      scene.environment = environment.texture
    } catch { /* Direct lighting still provides a usable scene on limited GPUs. */ }
    finally { pmrem.dispose(); room.dispose() }
    scene.add(new THREE.AmbientLight(0xffffff, 0.5))
    const key = new THREE.DirectionalLight(0xf4f8ff, 3.6)
    key.position.set(-3, 5, 7)
    const rim = new THREE.DirectionalLight(0xff8d54, 2.7)
    rim.position.set(5, 2, -4)
    const fill = new THREE.DirectionalLight(0x9fbbd1, 1.7)
    fill.position.set(-4, -2, 4)
    scene.add(key, rim, fill)
    backdrop = createPersistentProcessor()
    backdrop.scene.environment = scene.environment
    companionStudio = createPontoStudio()
    companionStudio.captureEnvironment(renderer)
    const { scene: companionScene, camera: companionCamera } = companionStudio
    renderer.domElement.dataset.companionStudio = companionScene.environment ? 'original-probe' : 'direct-fallback'
    companion = createThiagoPontoCompanion({ invalidate: options.invalidate || (() => {}) })
    const companionAnchor = new THREE.Group(); companionAnchor.name = 'thiago-companion-anchor'; companionAnchor.add(companion.group, companion.effectsGroup); companionScene.add(companionAnchor)
    sets = createCinematicSets(host, options.invalidate || (() => {}))
    scene.add(sets.root, camera)
    launch = createConectaLaunchRig(options.invalidate || (() => {}))
    scene.add(launch.group)
    const target = new THREE.Vector3()
    const view = new THREE.Vector3()
    const coldLight = new THREE.Color(0xf4f8ff)
    const warmLight = new THREE.Color(0xffc28a)
    let reactionStart = Number.NaN, lastCompanionReaction = 0, lastReaction = 0
    let companionAnimating = false, backdropAnimating = true, processorFrames = 0
    let lastTheme: ExperienceTheme | undefined
    let lastNotebookScreen: NotebookScreenProjection | null = null
    let lastViewport: ForegroundViewport | null = null
    let launchAnimating = false
    let launchWasActive = false, launchEntryTime = 0
    const launchCameraFrom = new THREE.Vector3(), launchTargetFrom = new THREE.Vector3()
    const raycaster = new THREE.Raycaster()
    function companionProjectedBounds() {
      const bounds = new THREE.Box2(), point = new THREE.Vector3(), screenPoint = new THREE.Vector2()
      companion!.group.traverseVisible(object => {
        if (!(object instanceof THREE.Mesh) || object.userData.companionEffect) return
        if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
        const box = object.geometry.boundingBox
        if (!box) return
        for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
          point.set(x, y, z).applyMatrix4(object.matrixWorld).project(companionCamera)
          screenPoint.set((point.x + 1) * width / 2, (1 - point.y) * height / 2); bounds.expandByPoint(screenPoint)
        }
      })
      return bounds
    }

    return {
      canvas: renderer.domElement,
      notebookVideo: sets.notebookVideo,
      resize(nextWidth, nextHeight, pixelRatio) {
        const nextRatio = Math.max(1, Math.min(pixelRatio, 1.5))
        if (nextRatio !== ratio) { ratio = nextRatio; renderer.setPixelRatio(ratio) }
        if (nextWidth !== width || nextHeight !== height) {
          width = Math.max(1, nextWidth)
          height = Math.max(1, nextHeight)
          aspect = width / height
          camera.aspect = aspect
          camera.updateProjectionMatrix()
          companionCamera.aspect = aspect
          companionCamera.updateProjectionMatrix()
          renderer.setSize(width, height, false)
        }
      },
      render(frame) {
        if (disposed) return
        if (frame.notebookScreen) lastNotebookScreen = frame.notebookScreen
        const theme = frame.theme || 'light'
        if (theme !== lastTheme) {
          const palette = getExperiencePalette(theme)
          scene.fog!.color.set(palette.fog)
          backdrop!.setTheme(theme); sets!.setTheme(theme)
          renderer.domElement.dataset.experienceTheme = theme
          lastTheme = theme
        }
        const viewport = frame.foregroundViewport || { left: 0, top: 0, width, height }
        lastViewport = viewport
        aspect = Math.max(1, viewport.width) / Math.max(1, viewport.height)
        camera.aspect = aspect
        const pose = getCinematicPose(frame.progress, frame.reducedMotion)
        const reacted = (frame.reaction || 0) !== lastReaction
        lastReaction = frame.reaction || 0
        const backdropVisible = !(frame.expanded && frame.inspectionTarget?.id === 'notebook' && frame.externalNotebookReady)
        backdropAnimating = backdropVisible && !frame.reducedMotion && !frame.dataRestricted
        backdrop!.update(frame, width, height)
        backdrop!.scene.visible = backdropVisible
        const heroRest = 1 - THREE.MathUtils.smoothstep(frame.progress, 0.12, 0.17)
        const mobile = Math.max(Math.max(0, Math.min(1, (1 - aspect) / 0.45)), window.innerWidth < 768 ? Math.min(1, (768 - window.innerWidth) / 400) : 0)
        target.set(...pose.camera.target)
        target.x += mobile * heroRest * 0.7
        view.set(...pose.camera.position).sub(target)
        // Preserve authored dolly shots on desktop. On small viewports, widen
        // canonical poses while retaining the short, deliberate foreground cuts.
        view.multiplyScalar(1 + mobile * (0.42 + heroRest * 0.08) * (1 - pose.occlusion))
        if (frame.expanded) view.multiplyScalar(0.64)
        camera.position.copy(target).add(view)
        camera.fov = pose.camera.fov + mobile * 3
        camera.updateProjectionMatrix()
        camera.lookAt(target)
        key.color.lerpColors(coldLight, warmLight, pose.warm * 0.55)
        rim.intensity = 2.7 + pose.warm * 0.7
        const launchFrame = { time: frame.time, progress: pose.local, globalProgress: frame.progress, mobile: aspect < 1, yaw: frame.yaw * 0.45, pitch: frame.pitch * 0.3, reducedMotion: Boolean(frame.reducedMotion), active: pose.beat.id === 'projetos' }
        if (reacted && launchFrame.active) launch!.setFrame({ ...launchFrame, active: false })
        const launchState = launch!.setFrame(launchFrame)
        launchAnimating = launchState.needsAnimation
        launch!.group.position.set(0, -2, 0)
        launch!.group.scale.setScalar(1)
        renderer.domElement.dataset.launchPhase = launchState.phase
        renderer.domElement.dataset.launchElapsed = launchState.elapsed.toFixed(3)
        renderer.domElement.dataset.launchAsset = String(launch!.group.userData.assetStatus)
        if (launchFrame.active) {
          if (!launchWasActive) { launchEntryTime = frame.time; launchCameraFrom.copy(camera.position); launchTargetFrom.copy(target) }
          const shot = getConectaLaunchCamera(frame.reducedMotion ? CONECTA_LAUNCH_DURATION : launchState.elapsed, aspect)
          const blend = frame.reducedMotion ? 1 : THREE.MathUtils.smoothstep(frame.time - launchEntryTime, 0, 0.45)
          camera.position.lerpVectors(launchCameraFrom, new THREE.Vector3(...shot.position), blend)
          target.lerpVectors(launchTargetFrom, new THREE.Vector3(...shot.target), blend)
          camera.fov = aspect < 1 ? 43 : 38
          camera.updateProjectionMatrix(); camera.lookAt(target)
        }
        launchWasActive = launchFrame.active
        sets!.setFrame(pose, frame, camera, aspect)
        // Continue on the same world-space road; only the departing glass
        // shutter is retired when the vehicle shot takes over.
        sets!.root.visible = true
        if (pose.beat.id === 'projetos') sets!.foreground.visible = false
        scene.visible = !(frame.externalNotebookReady && getHeroLayer(frame.progress) === 'notebook')
        const companionPose = getCompanionScrollPose(frame.progress)
        if ((frame.companionReaction || 0) !== lastCompanionReaction) reactionStart = frame.time
        lastCompanionReaction = frame.companionReaction || 0
        const reaction = Number.isFinite(reactionStart) ? Math.max(0, Math.min(1, (frame.time - reactionStart) / 0.9)) : 0
        companionAnimating = reaction > 0 && reaction < 1
        const companionFrame = { active: !frame.expanded && companionPose.active && (!frame.dataRestricted || companion!.status === 'ready'), time: frame.time, morph: frame.reducedMotion ? Number(companionPose.morph >= 0.5) : companionPose.morph, reaction: reaction < 1 ? reaction : 0, gazeX: frame.companionPointer?.gazeX || 0, gazeY: frame.companionPointer?.gazeY || 0, hoverAmount: frame.companionPointer?.hoverAmount || 0, reducedMotion: Boolean(frame.reducedMotion || frame.dataRestricted) }
        let distance = companionPose.depth, viewHeight = 2 * Math.tan(companionCamera.fov * Math.PI / 360) * distance
        let companionTravel = 0
        const short = width < 768
        let desiredHeight = (short ? 52 : Math.max(64, Math.min(76, height * companionPose.height))) / Math.max(1, height)
        let x = short ? Math.min(0.8, companionPose.x) : pose.beat.id === 'contato' ? 0.85 : companionPose.x
        let y = short ? Math.max(0.18, companionPose.y) : companionPose.y
        let dockCenterY: number | undefined
        let dockHeight: number | undefined
        let dockSide = 'authored'
        if (frame.progress < 0.455) {
          const headerBottom = document.querySelector('.tc-header')?.getBoundingClientRect().bottom || (short ? 76 : 96)
          const copy = short ? document.querySelector<HTMLElement>('#inicio .tc-hero-copy') : null
          const rect = copy?.getBoundingClientRect()
          const veil = copy ? window.getComputedStyle(copy, '::before') : null
          const hasVeil = veil && veil.backgroundImage !== 'none' && veil.backgroundImage !== ''
          const copyBounds = rect ? { top: rect.top + (hasVeil ? Math.min(0, Number.parseFloat(veil.top) || 0) : 0), bottom: rect.bottom - (hasVeil ? Math.min(0, Number.parseFloat(veil.bottom) || 0) : 0) } : undefined
          const notebookBottom = short && frame.externalNotebookReady && getHeroLayer(frame.progress) === 'notebook' ? document.querySelector('.tc-notebook-local[data-notebook-active="true"]')?.getBoundingClientRect().bottom : undefined
          const hudTop = document.querySelector('#cinematic-scene-controls .tc-controls')?.getBoundingClientRect().top || height - 120
          const dock = getHeroCompanionDock({ progress: frame.progress, width, height, headerBottom, copyBounds, notebookBottom, screen: frame.notebookScreen || lastNotebookScreen, reducedMotion: Boolean(frame.reducedMotion || frame.dataRestricted), hudTop })
          distance = dock.depth; viewHeight = 2 * Math.tan(companionCamera.fov * Math.PI / 360) * distance
          companionTravel = dock.travel
          x = dock.x / Math.max(1, width); y = dock.y / Math.max(1, height); desiredHeight = dock.scalePixels / Math.max(1, height)
          if (companionPose.morph > 0.995) { dockCenterY = dock.centerY; dockHeight = dock.visibleHeight }
          dockSide = dock.side
        }
        companion!.setFrame({ ...companionFrame, pointerPresent: frame.companionPointer?.pointerPresent, stage: pose.beat.id === 'inicio' ? 'hero' : pose.beat.id === 'atender' ? 'conecta' : pose.beat.id === 'explicar' ? 'features' : pose.beat.id === 'contato' ? 'final' : 'projects', hoverAmount: 0, travel: companionTravel, reactionIndex: frame.companionReaction || 0, effectsEnabled: pose.beat.id === 'inicio' && width >= 1200 && companionPose.morph < 0.01 && !frame.expanded, follow: pose.beat.id === 'inicio' ? 1 : 0.66 })
        companionAnchor.position.set((x * 2 - 1) * viewHeight * width / Math.max(1, height) / 2, (1 - y * 2) * viewHeight / 2, companionCamera.position.z - distance)
        companionAnchor.scale.setScalar(viewHeight * desiredHeight)
        companionAnchor.rotation.set(0, 0, 0)
        companionAnchor.visible = companionPose.active && !frame.expanded
        companionScene.updateMatrixWorld(true)
        if (dockHeight !== undefined && dockCenterY !== undefined && companionPose.morph > 0.995 && companion!.status === 'ready') {
          // Absolute pose is reset above each frame; fit only the visible Turbo,
          // never the hidden C or its clips, and never accumulate a scroll delta.
          for (let attempt = 0; attempt < 2; attempt++) {
            let bounds = companionProjectedBounds()
            if (bounds.isEmpty()) break
            companionAnchor.scale.multiplyScalar(dockHeight / Math.max(0.001, bounds.max.y - bounds.min.y))
            companionScene.updateMatrixWorld(true); bounds = companionProjectedBounds()
            companionAnchor.position.x += (x * width - (bounds.min.x + bounds.max.x) / 2) * viewHeight / Math.max(1, height)
            companionAnchor.position.y -= (dockCenterY - (bounds.min.y + bounds.max.y) / 2) * viewHeight / Math.max(1, height)
            companionScene.updateMatrixWorld(true)
          }
        }
        if (short && pose.beat.id === 'inicio' && companion!.status === 'ready') {
          const bounds = companionProjectedBounds(), headerBottom = document.querySelector('.tc-header')?.getBoundingClientRect().bottom || 76
          if (!bounds.isEmpty()) {
            const shiftX = bounds.min.x < 8 ? 8 - bounds.min.x : bounds.max.x > width - 8 ? width - 8 - bounds.max.x : 0
            companionAnchor.position.x += shiftX * viewHeight / Math.max(1, height)
            if (bounds.min.y < headerBottom + 6) companionAnchor.position.y -= (headerBottom + 6 - bounds.min.y) * viewHeight / Math.max(1, height)
            companionScene.updateMatrixWorld(true)
          }
        }
        const headerBottom = document.querySelector('.tc-header')?.getBoundingClientRect().bottom || (short ? 76 : 96)
        const hudBox = document.querySelector('#cinematic-scene-controls .tc-controls')?.getBoundingClientRect()
        const useful = { left: 8, top: headerBottom + 8, right: width - 8, bottom: hudBox && hudBox.height > 0 ? hudBox.top - 8 : height - 20 }
        const obstacles = measureCompanionObstacles(document, { left: 0, top: 0, right: width, bottom: height })
        const mediaRects: DockRect[] = []
        const project = (object: THREE.Object3D | undefined, view: THREE.PerspectiveCamera, clip: ForegroundViewport) => {
          if (!object?.visible) return undefined
          const box = projectedBounds(object, view)
          if (box.near) return undefined
          const result = { left: Math.max(clip.left, clip.left + box.left * clip.width), right: Math.min(clip.left + clip.width, clip.left + box.right * clip.width), top: Math.max(clip.top, clip.top + box.top * clip.height), bottom: Math.min(clip.top + clip.height, clip.top + box.bottom * clip.height) }
          return usableRect(result) ? result : undefined
        }
        const addMedia = (object: THREE.Object3D | undefined) => { const box = project(object, camera, viewport); if (box) mediaRects.push(box) }
        if (pose.beat.id === 'atender') addMedia(sets!.commerce)
        if (pose.beat.id === 'explicar') addMedia(sets!.temporal.printers.group)
        if (pose.beat.id === 'construir') addMedia(sets!.temporal.restaurant.group)
        if (pose.beat.id === 'projetos') addMedia(launch!.group.getObjectByName('ConectaSUV'))
        if (frame.externalNotebookReady && getHeroLayer(frame.progress) === 'notebook' && frame.notebookScreen?.corners.length === 4) {
          const points = frame.notebookScreen.corners
          if (short) {
            const notebook = document.querySelector('.tc-notebook-local[data-notebook-active="true"]')?.getBoundingClientRect()
            if (notebook && usableRect(notebook)) mediaRects.push(notebook)
          } else {
            // Vertical strips follow the sloping glass edge; its axis-aligned
            // union alone would incorrectly block the space above the low rim.
            for (let index = 0; index < 16; index++) {
              const quad = [index / 16, (index + 1) / 16].flatMap(t => [
                { x: points[0].x + (points[1].x - points[0].x) * t, y: points[0].y + (points[1].y - points[0].y) * t },
                { x: points[3].x + (points[2].x - points[3].x) * t, y: points[3].y + (points[2].y - points[3].y) * t },
              ])
              mediaRects.push({ left: Math.min(...quad.map(point => point.x)), right: Math.max(...quad.map(point => point.x)), top: Math.min(...quad.map(point => point.y)), bottom: Math.max(...quad.map(point => point.y)) })
            }
            const screenWidth = Math.max(...points.map(point => point.x)) - Math.min(...points.map(point => point.x)), screenHeight = Math.max(...points.map(point => point.y)) - Math.min(...points.map(point => point.y))
            mediaRects.push({ left: Math.min(points[2].x, points[3].x) - screenWidth * 0.15, right: Math.max(points[2].x, points[3].x) + screenWidth * 0.15, top: Math.min(points[2].y, points[3].y), bottom: Math.max(points[2].y, points[3].y) + screenHeight * 0.4 })
          }
        }
        obstacles.push(...mediaRects)
        const backgroundViewport = { left: 0, top: 0, width, height }
        for (const name of ['ponto-curve', 'ponto-dot']) {
          const brand = project(backdrop!.group.getObjectByName(name), backdrop!.camera, backgroundViewport)
          if (brand) obstacles.push(brand)
        }
        const media = mediaRects.length ? { left: Math.min(...mediaRects.map(rect => rect.left)), right: Math.max(...mediaRects.map(rect => rect.right)), top: Math.min(...mediaRects.map(rect => rect.top)), bottom: Math.max(...mediaRects.map(rect => rect.bottom)) } : undefined
        let dockVisible = companionPose.active && !frame.expanded, overlaps = 0
        if (dockVisible && companion!.status === 'ready') {
          const bounds = companionProjectedBounds(), anchor = companionAnchor.getWorldPosition(new THREE.Vector3()).project(companionCamera)
          if (!bounds.isEmpty()) {
            const origin = { x: (anchor.x + 1) * width / 2, y: (1 - anchor.y) * height / 2 }, requestedHeight = dockHeight || desiredHeight * height
            const reserve = companionPose.morph < 0.995
            const body = { left: Math.min(bounds.min.x - origin.x, reserve ? -requestedHeight * 0.72 : 0), right: Math.max(bounds.max.x - origin.x, reserve ? requestedHeight * 0.72 : 0), top: Math.min(bounds.min.y - origin.y, reserve ? -requestedHeight * 0.85 : 0), bottom: Math.max(bounds.max.y - origin.y, reserve ? requestedHeight * 0.60 : 0) }
            const minimumScale = Math.min(1, Math.max(frame.progress < 0.02 ? 0.8 : 0, (short ? 44 : 52) / Math.max(1, requestedHeight)))
            const dock = resolveCompanionDock({ viewport: useful, preferred: origin, body, obstacles, media, preferBelow: ['explicar', 'construir'].includes(pose.beat.id), minimumScale })
            dockVisible = dock.visible; dockSide = dock.dock; overlaps = dock.overlapCount
            if (dock.visible) {
              companionAnchor.scale.multiplyScalar(dock.scale)
              companionAnchor.position.x += (dock.anchor.x - origin.x) * viewHeight / Math.max(1, height)
              companionAnchor.position.y -= (dock.anchor.y - origin.y) * viewHeight / Math.max(1, height)
              companionScene.updateMatrixWorld(true)
            }
          }
        }
        companionAnchor.visible = dockVisible
        if (!dockVisible) { companion!.group.visible = false; companion!.effectsGroup.visible = false }
        renderer.domElement.dataset.companionVisible = String(dockVisible && companion!.status === 'ready')
        renderer.domElement.dataset.companionOverlap = String(overlaps)
        renderer.domElement.dataset.companionMediaBounds = media ? JSON.stringify(media) : 'null'
        renderer.domElement.dataset.companionAvoidRects = JSON.stringify(obstacles.map(rect => ({ left: +rect.left.toFixed(1), top: +rect.top.toFixed(1), right: +rect.right.toFixed(1), bottom: +rect.bottom.toFixed(1) })))
        composeTechnologyFrame(renderer, { width, height, viewport, background: backdrop!.scene, foreground: scene, companion: companionScene, backgroundCamera: backdrop!.camera, foregroundCamera: camera, companionCamera })
        const data = renderer.domElement.dataset
        data.processorVisible = String(backdropVisible)
        data.processorLoopActive = String(backdropAnimating && frame.animate)
        data.processorTime = frame.time.toFixed(3)
        if (backdropVisible) data.processorFrame = String(++processorFrames)
        data.companionStatus = companion!.status
        data.companionForm = companionPose.morph > 0.995 ? 'Turbo' : companionPose.morph < 0.005 ? 'C' : 'morph'
        data.companionMorph = companionPose.morph.toFixed(3)
        data.companionGaze = JSON.stringify({ x: +(frame.companionPointer?.gazeX || 0).toFixed(3), y: +(frame.companionPointer?.gazeY || 0).toFixed(3) })
        data.companionHover = (frame.companionPointer?.hoverAmount || 0).toFixed(3)
        data.companionTravel = companionTravel.toFixed(3)
        data.companionDepth = distance.toFixed(3)
        data.companionNotebookRim = frame.notebookScreen ? JSON.stringify(frame.notebookScreen.corners.slice(0, 2)) : 'null'
        data.companionDock = dockSide
        data.companionPixelHeight = (desiredHeight * height * 1.1).toFixed(1)
        const anchor = companionAnchor.getWorldPosition(new THREE.Vector3()).project(companionCamera)
        data.companionAnchor = JSON.stringify({ x: +((anchor.x + 1) * width / 2).toFixed(1), y: +((1 - anchor.y) * height / 2).toFixed(1) })
        data.companionHitCenter = JSON.stringify({ x: +((anchor.x + 1) * width / 2).toFixed(1), y: +(dockCenterY ?? (1 - anchor.y) * height / 2).toFixed(1) })
        const projected = companionProjectedBounds()
        data.companionBounds = projected.isEmpty() ? 'null' : JSON.stringify({ left: +projected.min.x.toFixed(1), top: +projected.min.y.toFixed(1), right: +projected.max.x.toFixed(1), bottom: +projected.max.y.toFixed(1), width: +(projected.max.x - projected.min.x).toFixed(1), height: +(projected.max.y - projected.min.y).toFixed(1) })
      },
      hitTest(x, y) {
        raycaster.setFromCamera(new THREE.Vector2(x, y), companionCamera)
        const companionMeshes: THREE.Mesh[] = []
        companion!.group.traverseVisible(object => { if (object instanceof THREE.Mesh && !object.userData.companionEffect) companionMeshes.push(object) })
        if (companionAnchor.visible && companion!.group.visible && raycaster.intersectObjects(companionMeshes, false).length) return 'mascot'
        const viewport = lastViewport || { left: 0, top: 0, width, height }
        x = ((x + 1) * width / 2 - viewport.left) / Math.max(1, viewport.width) * 2 - 1
        y = 1 - ((1 - y) * height / 2 - viewport.top) / Math.max(1, viewport.height) * 2
        raycaster.setFromCamera(new THREE.Vector2(x, y), camera)
        const meshes: THREE.Object3D[] = []
        scene.traverseVisible(object => { if (object instanceof THREE.Mesh) meshes.push(object) })
        const hit = raycaster.intersectObjects(meshes, false)[0]?.object
        if (!hit) return null
        let object: THREE.Object3D | null = hit
        while (object) { if (object.userData.interaction === 'mascot') return 'mascot'; object = object.parent }
        if (hit.name === 'notebook-live-screen') return { id: 'notebook' }
        if (!['real-video-plane', 'temporal-scene-image'].includes(hit.name)) return null
        object = hit
        let sceneId: string | undefined
        while (object) {
          if (typeof object.userData.sceneId === 'string') sceneId = object.userData.sceneId
          if (object.name.startsWith('video-surface-')) return { id: object.name.slice(14) as SurfaceId }
          if (object.name.startsWith('temporal-sequence-')) return { id: object.name.slice(18) as SurfaceId, sceneId }
          object = object.parent
        }
        return null
      },
      needsAnimation() { return backdropAnimating || launchAnimating || companionAnimating },
      suspend() { sets?.suspend() },
      dispose() {
        if (disposed) return
        disposed = true
        backdrop?.dispose()
        companion?.dispose()
        companionStudio?.dispose()
        sets?.dispose()
        launch?.dispose()
        environment?.dispose()
        renderer.renderLists.dispose()
        renderer.dispose()
        renderer.forceContextLoss()
        renderer.domElement.remove()
        scene.clear()
      },
    }
  } catch (error) {
    backdrop?.dispose()
    companion?.dispose()
    companionStudio?.dispose()
    sets?.dispose()
    launch?.dispose()
    environment?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
    throw error
  }
}
