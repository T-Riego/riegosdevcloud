export type LocalNotebookWorldOptions = { video: HTMLVideoElement | null; poster: string; asset: string; signal: AbortSignal; onPick: (hit: 'screen' | 'outside') => void; onInteraction: () => void; onReady?: () => void; onError?: (error: unknown) => void }
import type { NotebookScreenProjection } from './notebook-viewer-types'
export type LocalNotebookWorld = { canvas: HTMLCanvasElement; setActive: (active: boolean) => void; inspect: (expanded: boolean, reducedMotion: boolean) => void; rotate: (yaw: number, pitch: number) => void; reset: () => void; setVideo: (video: HTMLVideoElement | null) => void; getScreenProjection: () => NotebookScreenProjection | null; dispose: () => void }

type CameraPose = { position: THREE.Vector3; target: THREE.Vector3; up: THREE.Vector3; quaternion?: THREE.Quaternion; aspect?: number }

function resourcesOf(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>()
  root.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return
    geometries.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      Object.values(material).forEach(value => { if (value instanceof THREE.Texture) textures.add(value) })
    }
  })
  return { geometries, materials, textures }
}
function releaseLateModel(root: THREE.Object3D) {
  const owned = resourcesOf(root)
  owned.textures.forEach(value => value.dispose()); owned.materials.forEach(value => value.dispose()); owned.geometries.forEach(value => value.dispose())
  root.removeFromParent(); root.clear()
}
function abortError() { return new DOMException('Notebook loading was aborted', 'AbortError') }

/** Imported only by the visible viewer. Media playback always belongs to its caller. */
export async function createLocalNotebookWorld(host: HTMLElement, options: LocalNotebookWorldOptions): Promise<LocalNotebookWorld> {
  if (options.signal.aborted) throw abortError()
  const doc = host.ownerDocument, view = doc.defaultView!
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
  const canvas = renderer.domElement
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, 0.02, 100)
  const raycaster = new THREE.Raycaster()
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>(), textures = new Set<THREE.Texture>()
  const releasedTextures = new WeakSet<THREE.Texture>()
  const lights: THREE.DirectionalLight[] = []
  const modelBounds = new THREE.Box3()
  let model: THREE.Group | null = null
  let controls: OrbitControls | null = null
  let environment: THREE.WebGLRenderTarget | null = null
  let resizeObserver: ResizeObserver | null = null
  let disposed = false, active = false, expanded = false, interacting = false, drawing = false
  let frame: number | null = null, videoFrame: number | null = null, videoEpoch = 0
  let currentVideo: HTMLVideoElement | null = null, videoTexture: THREE.VideoTexture | null = null, posterTexture: THREE.Texture | null = null
  let screenMaterial: THREE.MeshBasicMaterial | null = null
  let fullPoints: THREE.Vector3[] = [], screenPoints: THREE.Vector3[] = []
  const inspectionPoints: THREE.Vector3[] = []
  let fullCenter = new THREE.Vector3(), screenCenter = new THREE.Vector3(), faceNormal = new THREE.Vector3(0, 0, 1), faceUp = new THREE.Vector3(0, 1, 0), defaultDirection = new THREE.Vector3(0.3, 0.3, 1).normalize()
  let beforeInspect: CameraPose | null = null
  let restoreOnResize: CameraPose | null = null
  let tween: { start: number; from: CameraPose; to: CameraPose } | null = null
  let gesture: { id: number; x: number; y: number; moved: boolean; button: number } | null = null
  let renderCount = 0
  let rejectAbort: ((error: unknown) => void) | null = null
  const canRender = () => !disposed && active && !doc.hidden
  const videoReady = () => Boolean(currentVideo && currentVideo.readyState >= 2 && !currentVideo.seeking)
  function releaseTexture(texture: THREE.Texture) { if (!releasedTextures.has(texture)) { releasedTextures.add(texture); texture.dispose() } }
  function cancelVideoFrame() {
    videoEpoch++
    if (videoFrame !== null) currentVideo?.cancelVideoFrameCallback?.(videoFrame)
    videoFrame = null
  }
  function stop() {
    if (frame !== null) view.cancelAnimationFrame(frame)
    frame = null; interacting = false; gesture = null
    cancelVideoFrame()
    if (controls) { controls.enabled = false; controls.enableDamping = false }
  }
  function invalidate() { if (canRender() && !drawing && frame === null) frame = view.requestAnimationFrame(draw) }
  function chooseTexture() {
    if (!screenMaterial) return
    const texture = videoReady() ? videoTexture : posterTexture
    if (screenMaterial.map !== texture) { screenMaterial.map = texture; screenMaterial.needsUpdate = true }
    canvas.dataset.notebookScreenSource = texture === videoTexture && texture ? 'video' : 'poster'
  }
  function videoChanged() {
    if (!canRender()) return
    if (videoTexture && videoReady()) videoTexture.needsUpdate = true
    chooseTexture(); invalidate()
  }
  function armVideoFrame() {
    if (!canRender() || !currentVideo || videoFrame !== null || typeof currentVideo.requestVideoFrameCallback !== 'function') return
    const epoch = videoEpoch, source = currentVideo
    videoFrame = source.requestVideoFrameCallback(() => {
      if (!canRender() || epoch !== videoEpoch || source !== currentVideo) return
      videoFrame = null; videoChanged(); armVideoFrame()
    })
  }
  function setVideo(video: HTMLVideoElement | null) {
    if (disposed || video === currentVideo) return
    cancelVideoFrame()
    for (const event of ['loadeddata', 'seeked', 'timeupdate']) currentVideo?.removeEventListener(event, videoChanged)
    if (videoTexture) releaseTexture(videoTexture)
    currentVideo = video; videoTexture = null
    if (video) {
      videoTexture = new THREE.VideoTexture(video)
      videoTexture.colorSpace = THREE.SRGBColorSpace; videoTexture.flipY = false
      videoTexture.minFilter = videoTexture.magFilter = THREE.LinearFilter; videoTexture.generateMipmaps = false
      textures.add(videoTexture)
      for (const event of ['loadeddata', 'seeked', 'timeupdate']) video.addEventListener(event, videoChanged)
    }
    chooseTexture(); armVideoFrame(); invalidate()
  }
  function snapshot(): CameraPose { return { position: camera.position.clone(), target: controls!.target.clone(), up: camera.up.clone(), quaternion: camera.quaternion.clone(), aspect: camera.aspect } }
  function apply(pose: CameraPose) {
    camera.position.copy(pose.position); camera.up.copy(pose.up); controls!.target.copy(pose.target)
    camera.lookAt(pose.target); controls!.update()
    camera.position.copy(pose.position)
    if (pose.quaternion) camera.quaternion.copy(pose.quaternion)
    camera.updateMatrixWorld(true)
  }
  function fit(points: THREE.Vector3[], target: THREE.Vector3, direction: THREE.Vector3, up: THREE.Vector3, margin = 1.14, region = { left: -1, right: 1, bottom: -1, top: 1 }): CameraPose {
    const d = direction.clone().normalize(), right = new THREE.Vector3().crossVectors(up, d).normalize(), vertical = new THREE.Vector3().crossVectors(d, right).normalize()
    const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), tanX = tanY * camera.aspect
    const centerX = (region.left + region.right) / 2, centerY = (region.bottom + region.top) / 2
    const halfX = (region.right - region.left) / (2 * margin), halfY = (region.top - region.bottom) / (2 * margin)
    const left = centerX - halfX, edgeRight = centerX + halfX, bottom = centerY - halfY, top = centerY + halfY
    let distance = 0.1
    for (const point of points) {
      const offset = point.clone().sub(target), depth = offset.dot(d), x = offset.dot(right) / tanX, y = offset.dot(vertical) / tanY
      distance = Math.max(distance, (x + edgeRight * depth) / halfX, (-x - left * depth) / halfX, (y + top * depth) / halfY, (-y - bottom * depth) / halfY)
    }
    distance += 0.04
    const aim = target.clone().addScaledVector(right, -centerX * distance * tanX).addScaledVector(vertical, -centerY * distance * tanY)
    return { position: aim.clone().addScaledVector(d, distance), target: aim, up: up.clone() }
  }
  function inspectionPose(direction = faceNormal, up = faceUp): CameraPose {
    const bounds = host.getBoundingClientRect(), width = Math.max(1, bounds.width), height = Math.max(1, bounds.height)
    const edge = Math.min(16, width * 0.04, height * 0.04)
    const header = doc.querySelector('.tc-header')?.getBoundingClientRect(), hud = doc.querySelector('#cinematic-scene-controls .tc-controls')?.getBoundingClientRect()
    const top = header?.height ? THREE.MathUtils.clamp(header.bottom - bounds.top + 16, edge, height * 0.4) : edge
    const bottom = hud?.height ? THREE.MathUtils.clamp(hud.top - bounds.top - 16, height * 0.55, height - edge) : height - edge
    const d = direction.clone().normalize(), right = new THREE.Vector3().crossVectors(up, d).normalize(), vertical = new THREE.Vector3().crossVectors(d, right).normalize()
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const point of inspectionPoints) {
      const offset = point.clone().sub(screenCenter), x = offset.dot(right), y = offset.dot(vertical)
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y)
    }
    const center = screenCenter.clone().addScaledVector(right, (minX + maxX) / 2).addScaledVector(vertical, (minY + maxY) / 2)
    // Fit the entry pose inside the actual header/HUD gap, not behind their pixels.
    // The pixel insets already reserve breathing room; a second scale margin
    // would shrink the display again, especially in the portrait viewport.
    return fit(inspectionPoints, center, direction, up, 1, { left: edge / width * 2 - 1, right: 1 - edge / width * 2, bottom: 1 - bottom / height * 2, top: 1 - top / height * 2 })
  }
  function resize() {
    if (disposed) return
    const bounds = host.getBoundingClientRect(), width = Math.max(1, bounds.width), height = Math.max(1, bounds.height)
    renderer.setPixelRatio(Math.min(2, Math.max(1, view.devicePixelRatio || 1)))
    renderer.setSize(width, height, false)
    camera.aspect = width / height; camera.updateProjectionMatrix()
    if (controls && fullPoints.length) {
      const direction = camera.position.clone().sub(controls.target).normalize()
      const enteringInspection = expanded && Boolean(tween)
      tween = null
      const restore = restoreOnResize
      restoreOnResize = null
      if (restore && restore.aspect !== undefined && Math.abs(restore.aspect - camera.aspect) < 1e-6) apply(restore)
      else if (expanded) apply(inspectionPose(enteringInspection ? faceNormal : direction, enteringInspection ? faceUp : camera.up))
      else apply(fit(fullPoints, controls.target, direction.lengthSq() ? direction : defaultDirection, camera.up))
    }
    invalidate()
  }
  function paint() {
    renderer.render(scene, camera)
    canvas.dataset.notebookRenderFrames = String(++renderCount)
    if (currentVideo && Number.isFinite(currentVideo.currentTime)) canvas.dataset.notebookVideoTime = currentVideo.currentTime.toFixed(3)
  }
  function draw(timestamp: number) {
    frame = null
    if (!canRender() || !controls) return
    drawing = true
    try {
      if (tween) {
        const t = Math.max(0, Math.min(1, (timestamp - tween.start) / 350)), easing = t * t * (3 - 2 * t)
        const pose = { position: tween.from.position.clone().lerp(tween.to.position, easing), target: tween.from.target.clone().lerp(tween.to.target, easing), up: tween.from.up.clone().lerp(tween.to.up, easing).normalize() }
        apply(pose)
        if (t >= 1) { const destination = tween.to; tween = null; apply(destination) }
      }
      const changed = controls.update()
      chooseTexture(); paint()
      drawing = false
      if (tween || interacting || changed && controls.enableDamping) invalidate()
      else controls.enableDamping = false
    } catch (error) { drawing = false; dispose(); options.onError?.(error) }
  }
  function visibilityChanged() {
    if (!canRender()) { stop(); return }
    controls!.enabled = true; armVideoFrame(); videoChanged(); invalidate()
  }
  function controlStart() { if (canRender()) { tween = null; interacting = true; controls!.enableDamping = true; invalidate() } }
  function controlEnd() { interacting = false; invalidate() }
  function controlChange() { invalidate() }
  function pointerDown(event: PointerEvent) {
    if (!canRender() || event.button !== 0) return
    restoreOnResize = null
    if (gesture) { gesture.moved = true; return }
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, button: event.button }
    if (!expanded && event.pointerType === 'touch') controls!.enabled = false
    options.onInteraction()
  }
  function pointerMove(event: PointerEvent) { if (gesture && gesture.id === event.pointerId && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 7) gesture.moved = true }
  function pointerEnd(event: PointerEvent) {
    const start = gesture
    if (!start || start.id !== event.pointerId) return
    gesture = null
    if (controls) controls.enabled = canRender()
    if (!canRender() || event.type !== 'pointerup' || start.moved || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 7) return
    const bounds = canvas.getBoundingClientRect()
    if (!bounds.width || !bounds.height || !model) return
    camera.updateMatrixWorld(true); model.updateMatrixWorld(true)
    raycaster.setFromCamera(new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, 1 - (event.clientY - bounds.top) / bounds.height * 2), camera)
    options.onPick(raycaster.intersectObject(model, true).length ? 'screen' : 'outside')
  }
  function contextLost(event: Event) { event.preventDefault(); dispose(); options.onError?.(new Error('Notebook WebGL context was lost')) }
  function onAbort() { rejectAbort?.(abortError()); dispose() }
  function dispose() {
    if (disposed) return
    disposed = true; active = false; stop(); tween = null; gesture = null; beforeInspect = restoreOnResize = null
    options.signal.removeEventListener('abort', onAbort)
    doc.removeEventListener('visibilitychange', visibilityChanged); view.removeEventListener('resize', resize)
    resizeObserver?.disconnect()
    for (const event of ['loadeddata', 'seeked', 'timeupdate']) currentVideo?.removeEventListener(event, videoChanged)
    canvas.removeEventListener('pointerdown', pointerDown, true); canvas.removeEventListener('pointermove', pointerMove, true)
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.removeEventListener(event, pointerEnd as EventListener, true)
    canvas.removeEventListener('webglcontextlost', contextLost)
    controls?.removeEventListener('start', controlStart); controls?.removeEventListener('end', controlEnd); controls?.removeEventListener('change', controlChange); controls?.dispose()
    textures.forEach(releaseTexture); materials.forEach(value => value.dispose()); geometries.forEach(value => value.dispose())
    environment?.dispose(); lights.forEach(light => light.dispose())
    scene.clear(); renderer.renderLists.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove()
    currentVideo = null; videoTexture = posterTexture = null
  }
  try {
    renderer.setClearColor(0x030406, 0); renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
    scene.background = null
    canvas.style.display = 'block'; canvas.style.width = canvas.style.height = '100%'; canvas.dataset.notebookRenderer = 'local'; host.appendChild(canvas)
    const room = new RoomEnvironment(), pmrem = new THREE.PMREMGenerator(renderer)
    try { environment = pmrem.fromScene(room, 0.04); scene.environment = environment.texture } catch { /* Direct studio lights remain usable. */ }
    finally { room.dispose(); pmrem.dispose() }
    const cancelled = new Promise<never>((_resolve, reject) => { rejectAbort = reject })
    options.signal.addEventListener('abort', onAbort, { once: true })
    const loading = fetch(options.asset, { signal: options.signal }).then(response => {
      if (!response.ok) throw new Error(`Notebook model request failed: ${response.status}`)
      return response.arrayBuffer()
    }).then(buffer => {
      if (disposed || options.signal.aborted) throw abortError()
      return new GLTFLoader().parseAsync(buffer, new URL('.', new URL(options.asset, doc.baseURI)).href)
    }).then(asset => {
      if (disposed || options.signal.aborted) { releaseLateModel(asset.scene); throw abortError() }
      return asset
    })
    const asset = await Promise.race([loading, cancelled])
    model = asset.scene; model.updateMatrixWorld(true)
    const owned = resourcesOf(model)
    owned.geometries.forEach(value => geometries.add(value)); owned.materials.forEach(value => materials.add(value)); owned.textures.forEach(value => textures.add(value))
    let screen: THREE.Mesh | null = null
    model.traverse(node => {
      if (!(node instanceof THREE.Mesh)) return
      node.castShadow = true; node.receiveShadow = true
      node.geometry.computeBoundingBox()
      const bounds = node.geometry.boundingBox
      if (bounds) for (const x of [bounds.min.x, bounds.max.x]) for (const y of [bounds.min.y, bounds.max.y]) for (const z of [bounds.min.z, bounds.max.z]) inspectionPoints.push(new THREE.Vector3(x, y, z).applyMatrix4(node.matrixWorld))
      const list = Array.isArray(node.material) ? node.material : [node.material]
      if (node.name === 'notebook-live-screen' || node.name === 'ScreenMesh' || list.some(material => material.name === 'RiegosScreen')) screen = node
    })
    if (!screen) throw new Error('Notebook model has no RiegosScreen display')
    const display = screen as THREE.Mesh
    const positions = display.geometry.getAttribute('position'), uv = display.geometry.getAttribute('uv')
    if (!positions || !uv) throw new Error('Notebook display has no UV geometry')
    screenPoints = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([u, v]) => {
      let nearest = 0, distance = Infinity
      for (let index = 0; index < positions.count; index++) { const next = Math.hypot(uv.getX(index) - u, uv.getY(index) - v); if (next < distance) { distance = next; nearest = index } }
      return new THREE.Vector3().fromBufferAttribute(positions, nearest).applyMatrix4(display.matrixWorld)
    })
    screenCenter = screenPoints.reduce((sum, point) => sum.add(point), new THREE.Vector3()).multiplyScalar(0.25)
    const right = screenPoints[1].clone().sub(screenPoints[0]).normalize()
    faceUp = screenPoints[0].clone().sub(screenPoints[3]).normalize(); faceNormal = new THREE.Vector3().crossVectors(right, faceUp).normalize()
    if (faceNormal.z < 0) faceNormal.negate()
    defaultDirection = faceNormal.clone().addScaledVector(right, 0.28).add(new THREE.Vector3(0, 0.2, 0)).normalize()
    screenMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, side: THREE.DoubleSide }); screenMaterial.name = 'RiegosScreen'; materials.add(screenMaterial)
    display.material = screenMaterial; display.castShadow = false
    modelBounds.setFromObject(model)
    if (modelBounds.isEmpty()) throw new Error('Notebook model is empty')
    fullCenter = modelBounds.getCenter(new THREE.Vector3())
    fullPoints = []
    for (const x of [modelBounds.min.x, modelBounds.max.x]) for (const y of [modelBounds.min.y, modelBounds.max.y]) for (const z of [modelBounds.min.z, modelBounds.max.z]) fullPoints.push(new THREE.Vector3(x, y, z))
    scene.add(model, camera, new THREE.AmbientLight(0xc4d0dc, 0.55))
    const size = modelBounds.getSize(new THREE.Vector3()), radius = size.length() / 2
    const floorGeometry = new THREE.PlaneGeometry(size.x * 3.4, size.z * 4), floorMaterial = new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.16, depthWrite: false })
    geometries.add(floorGeometry); materials.add(floorMaterial)
    const floor = new THREE.Mesh(floorGeometry, floorMaterial); floor.rotation.x = -Math.PI / 2; floor.position.set(fullCenter.x, modelBounds.min.y - 0.012, fullCenter.z); floor.receiveShadow = true; scene.add(floor)
    const key = new THREE.DirectionalLight(0xf4f7ff, 3), fill = new THREE.DirectionalLight(0x94b3ce, 1.4), rim = new THREE.DirectionalLight(0xffba91, 1)
    key.position.copy(fullCenter).add(new THREE.Vector3(-4, 7, 5)); fill.position.copy(fullCenter).add(new THREE.Vector3(5, 3, 4)); rim.position.copy(fullCenter).add(new THREE.Vector3(1, 4, -5))
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0003
    key.shadow.camera.left = key.shadow.camera.bottom = -radius * 1.4; key.shadow.camera.right = key.shadow.camera.top = radius * 1.4
    lights.push(key, fill, rim); scene.add(key, fill, rim)
    controls = new OrbitControls(camera, canvas); controls.enabled = false; controls.enablePan = false; controls.enableZoom = false; controls.rotateSpeed = 0.7; controls.dampingFactor = 0.09; controls.enableDamping = false
    controls.minDistance = radius * 0.2; controls.maxDistance = radius * 20; controls.minPolarAngle = 0.06; controls.maxPolarAngle = Math.PI - 0.06
    resize(); apply(fit(fullPoints, fullCenter, defaultDirection, new THREE.Vector3(0, 1, 0)))
    canvas.style.touchAction = 'pan-y pinch-zoom'
    controls.addEventListener('start', controlStart); controls.addEventListener('end', controlEnd); controls.addEventListener('change', controlChange)
    canvas.addEventListener('pointerdown', pointerDown, true); canvas.addEventListener('pointermove', pointerMove, true)
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(event, pointerEnd as EventListener, true)
    canvas.addEventListener('webglcontextlost', contextLost)
    resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize); resizeObserver?.observe(host)
    view.addEventListener('resize', resize, { passive: true }); doc.addEventListener('visibilitychange', visibilityChanged)
    const initialPoster = new THREE.TextureLoader().load(options.poster, texture => {
      textures.add(texture)
      if (disposed) { releaseTexture(texture); return }
      posterTexture = texture; texture.colorSpace = THREE.SRGBColorSpace; texture.flipY = false; chooseTexture(); invalidate()
    })
    textures.add(initialPoster); posterTexture ??= initialPoster
    setVideo(options.video); chooseTexture(); paint(); options.onReady?.()
    return {
      canvas,
      getScreenProjection() {
        if (disposed || !model || screenPoints.length !== 4) return null
        const rect = host.getBoundingClientRect()
        camera.updateMatrixWorld(true)
        const corners = screenPoints.map(point => {
          const projected = point.clone().project(camera)
          return { x: rect.left + (projected.x + 1) * rect.width / 2, y: rect.top + (1 - projected.y) * rect.height / 2 }
        })
        return { corners, frontFacing: faceNormal.dot(camera.position.clone().sub(screenCenter)) > 0 }
      },
      setActive(value) { if (disposed) return; active = value; visibilityChanged() },
      inspect(value, reducedMotion) {
        if (disposed || !controls || value === expanded) return
        const current = snapshot(); controls.enableDamping = false; controls.update(); apply(current); tween = null
        expanded = value; controls.enableZoom = value; canvas.style.touchAction = value ? 'none' : 'pan-y pinch-zoom'; canvas.dataset.notebookInspection = String(value)
        if (value) {
          restoreOnResize = null
          beforeInspect = current
          const target = inspectionPose()
          if (reducedMotion) apply(target)
          else tween = { start: view.performance.now(), from: current, to: target }
        } else if (beforeInspect) { restoreOnResize = beforeInspect; apply(beforeInspect); beforeInspect = null }
        invalidate()
      },
      rotate(yaw, pitch) {
        if (disposed || !controls) return
        tween = null; restoreOnResize = null; controls.enableDamping = false; controls.update()
        const spherical = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
        spherical.theta += Number.isFinite(yaw) ? yaw : 0; spherical.phi = THREE.MathUtils.clamp(spherical.phi + (Number.isFinite(pitch) ? pitch : 0), 0.06, Math.PI - 0.06)
        camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical)); camera.lookAt(controls.target); controls.update(); options.onInteraction(); invalidate()
      },
      reset() {
        if (disposed || !controls) return
        tween = null; beforeInspect = restoreOnResize = null; expanded = false; controls.enableDamping = false; controls.enableZoom = false; controls.update(); canvas.style.touchAction = 'pan-y pinch-zoom'; canvas.dataset.notebookInspection = 'false'
        apply(fit(fullPoints, fullCenter, defaultDirection, new THREE.Vector3(0, 1, 0))); options.onInteraction(); invalidate()
      },
      setVideo,
      dispose,
    }
  } catch (error) { dispose(); throw error }
}
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
