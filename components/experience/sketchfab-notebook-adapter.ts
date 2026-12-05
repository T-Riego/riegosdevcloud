export const NOTEBOOK_MODEL_ID = '84b86be7dbf142b89483a9657ea4fe8d'
export const NOTEBOOK_MODEL_URL = `https://sketchfab.com/3d-models/lenovo-${NOTEBOOK_MODEL_ID}`
const SDK_URL = 'https://static.sketchfab.com/api/sketchfab-viewer-1.12.1.js'
type Vector = number[]
type Camera = { position: Vector; target: Vector }
type Channel = { enable?: boolean; factor?: number; color?: number[]; texture?: { uid: string } }
type ViewerMaterial = { name: string; stateSetID?: number; channels: Record<string, Channel> }
type Pick = { instanceID?: number | null; material?: { name?: string; stateSetID?: number }; position2D?: { [index: number]: number } }
type Callback<T = void> = (error?: unknown, value?: T) => void

export type SketchfabApi = {
  addEventListener: (event: string, callback: (value?: unknown) => void, options?: { pick: string }) => void
  start: () => void
  stop: () => void
  setUserInteraction: (enabled: boolean) => void
  setBackground: (options: { transparent: boolean; color?: number[] }) => void
  getMaterialList: (callback: Callback<ViewerMaterial[]>) => void
  addTexture: (data: string, callback: Callback<string>) => void
  updateTexture: (data: string, uid: string, callback: Callback<string>) => void
  setMaterial: (material: ViewerMaterial, callback: Callback) => void
  getCameraLookAt: (callback: Callback<Camera>) => void
  setCameraLookAt: (position: Vector, target: Vector, duration: number) => void
}
export type SketchfabConstructor = new (frame: HTMLIFrameElement) => {
  init: (model: string, options: Record<string, unknown> & { success: (api: SketchfabApi) => void; error: (error: unknown) => void }) => void
}
export type NotebookViewerHandle = {
  upload: (data: string, callback: Callback) => void
  setActive: (active: boolean) => void
  inspect: (expanded: boolean, reduced: boolean) => void
  rotate: (yaw: number, pitch: number) => void
  reset: () => void
  dispose: () => void
}
const initialCamera: Camera = { position: [-517.4231659802044, -335.4850496303865, 218.08256490615565], target: [-44.62213333963371, -4.860996797370371, 28.860161288778706] }
/** Screen 38 uses inset picks, plus the 25% visual fit correction measured on the real model. */
export function getNotebookInspectionCamera(viewportAspect: number): Camera {
  const topLeft = [87.96250578821508, 138.12373351690798, 179.51458331137405]
  const topRight = [90.3350717912022, -143.83566076485388, 184.61384647463004]
  const bottomLeft = [13.568455808053018, 141.02266878973188, 19.622366129094896]
  const normal = [-0.9066656445083576, 0, 0.4218499840799391]
  const aspect = Number.isFinite(viewportAspect) && viewportAspect > 0 ? viewportAspect : 16 / 9
  const horizontal = topRight.map((value, index) => value - topLeft[index])
  const vertical = bottomLeft.map((value, index) => value - topLeft[index])
  const dot = (a: Vector, b: Vector) => a.reduce((sum, value, index) => sum + value * b[index], 0)
  const extent = (axis: Vector) => Math.abs(dot(horizontal, axis)) + Math.abs(dot(vertical, axis))
  // Screen picks are slightly skewed; fit their projected bounds, not edge lengths alone.
  const width = extent([0, -1, 0]), height = extent([normal[2], 0, -normal[0]])
  const target = topRight.map((value, index) => (value + bottomLeft[index]) / 2)
  const distance = Math.max(width / aspect, height) * 1.2 * 1.25 / (2 * Math.tan(45 * Math.PI / 360))
  return { target, position: target.map((value, index) => value + normal[index] * distance) }
}
let sdkPromise: Promise<SketchfabConstructor> | undefined

export function loadSketchfabSdk(): Promise<SketchfabConstructor> {
  const existing = (window as unknown as { Sketchfab?: SketchfabConstructor }).Sketchfab
  if (existing) return Promise.resolve(existing)
  if (!sdkPromise) sdkPromise = new Promise<SketchfabConstructor>((resolve, reject) => {
    const script = document.createElement('script')
    script.async = true; script.src = SDK_URL; script.dataset.notebookSdk = 'official'
    const timer = setTimeout(() => fail(), 15000)
    const fail = () => { clearTimeout(timer); script.remove(); sdkPromise = undefined; reject(new Error('Notebook SDK unavailable')) }
    script.onerror = fail
    script.onload = () => {
      clearTimeout(timer)
      const ctor = (window as unknown as { Sketchfab?: SketchfabConstructor }).Sketchfab
      if (ctor) resolve(ctor); else fail()
    }
    document.head.appendChild(script)
  })
  return sdkPromise
}

/** The embed owns its renderer; this adapter never owns a media decoder. */
export async function createSketchfabNotebookAdapter(frame: HTMLIFrameElement, options: {
  poster: string
  brand?: string
  signal: AbortSignal
  onPick: (hit: 'screen' | 'outside') => void
  onInteraction: () => void
  loadSdk?: () => Promise<SketchfabConstructor>
}): Promise<NotebookViewerHandle> {
  const Ctor = await (options.loadSdk || loadSketchfabSdk)()
  if (options.signal.aborted) throw new DOMException('Notebook cancelled', 'AbortError')
  return new Promise((resolve, reject) => {
    let api: SketchfabApi | undefined, closed = false, settled = false, active = true, expanded = false
    let uid = '', original: Camera | undefined, sdkClicks = 0
    let camera = structuredClone(initialCamera)
    const stop = () => { if (closed) return; closed = true; clearTimeout(timer); options.signal.removeEventListener('abort', abort); api?.stop(); frame.removeAttribute('src') }
    const fail = (error: unknown) => { if (closed) return; stop(); if (!settled) reject(error instanceof Error || error instanceof DOMException ? error : new Error(String(error))) }
    const abort = () => fail(new DOMException('Notebook cancelled', 'AbortError'))
    const timer = setTimeout(() => fail(new Error('Notebook viewer timeout')), 25000)
    options.signal.addEventListener('abort', abort, { once: true })
    const guarded = (action: () => void) => { if (!closed && active) action() }
    const move = (next: Camera, duration: number) => { camera = { position: [...next.position], target: [...next.target] }; api?.setCameraLookAt(camera.position, camera.target, duration) }
    const handle: NotebookViewerHandle = {
      upload(data, done) {
        if (closed || !active || !api) { done(new Error('Notebook inactive')); return }
        api.updateTexture(data, uid, error => { if (!closed) done(error) })
      },
      setActive(next) {
        if (closed || next === active) return
        active = next; api?.setUserInteraction(next)
        if (next) api?.start(); else api?.stop()
      },
      inspect(next, reduced) {
        if (closed || next === expanded) return
        expanded = next
        if (next) api?.getCameraLookAt((error, current) => {
          if (closed || !expanded || error || !current) return
          original = { position: [...current.position], target: [...current.target] }
          const bounds = frame.getBoundingClientRect()
          move(getNotebookInspectionCamera(bounds.width && bounds.height ? bounds.width / bounds.height : window.innerWidth / window.innerHeight), reduced ? 0 : 0.35)
        })
        else if (original) { move(original, reduced ? 0 : 0.25); original = undefined }
      },
      rotate(yaw, pitch) {
        if (closed) return
        api?.getCameraLookAt((error, current) => {
          if (closed || error || !current) return
          // This model uses Z-up. Orbit the whole device; its screen material stays attached.
          const [x, y, z] = current.position.map((value, index) => value - current.target[index])
          const radius = Math.hypot(x, y, z), theta = Math.atan2(x, y) + yaw
          const elevation = Math.max(-0.65, Math.min(0.65, Math.asin(z / Math.max(1, radius)) + pitch))
          move({ position: [current.target[0] + radius * Math.cos(elevation) * Math.sin(theta), current.target[1] + radius * Math.cos(elevation) * Math.cos(theta), current.target[2] + radius * Math.sin(elevation)], target: current.target }, 0)
        })
      },
      reset() { if (!closed) { expanded = false; original = undefined; move(initialCamera, 0.25) } },
      dispose: stop,
    }
    try {
      new Ctor(frame).init(NOTEBOOK_MODEL_ID, {
        // SDK init options are forwarded to the official embed. Wheel belongs to the page.
        // https://sketchfab.com/developers/viewer/initialization
        // Disable the vendor intro/autospin before our measured pose; no timed camera correction.
        // Vendor example: https://sketchfab.com/blogs/enterprise/embedding-with-ar-activated
        // V11 same-pose A/B: opaque initialization removes the hardware's dashed edges.
        // https://sketchfab.com/blogs/community/discover-our-new-embed-settings/
        autostart: 1, preload: 1, transparent: 0, ui_infos: 0, ui_controls: 1, ui_stop: 0, scrollwheel: 0, camera: 0, autospin: 0,
        success(viewer) {
          if (closed) { viewer.stop(); return }
          api = viewer
          viewer.addEventListener('click', raw => {
            if (closed) return
            const pick = raw as Pick | undefined
            const point = pick?.position2D
            // Raw SDK diagnostics precede interpretation/active gating; no media or user data.
            frame.dataset.notebookSdkPick = JSON.stringify({ instanceID: pick?.instanceID ?? null, material: pick?.material?.name ?? null, position2D: point && Number.isFinite(point[0]) && Number.isFinite(point[1]) ? [point[0], point[1]] : null, active })
            frame.dataset.notebookSdkClickCount = String(++sdkClicks)
            guarded(() => {
              options.onInteraction()
              // Camera start/stop also fire without movement; the native SDK classifies its click.
              options.onPick(pick?.instanceID != null ? 'screen' : 'outside')
            })
          }, { pick: 'slow' })
          viewer.addEventListener('camerastart', () => guarded(options.onInteraction))
          viewer.addEventListener('camerastop', () => guarded(options.onInteraction))
          viewer.addEventListener('viewerready', () => {
            if (closed || settled) return
            viewer.setBackground({ transparent: false, color: [6 / 255, 9 / 255, 13 / 255] })
            move(initialCamera, 0)
            viewer.getMaterialList((error, materials) => {
              if (closed) return
              if (error) { fail(error); return }
              const screen = materials?.find(item => item.name === 'Screen')
              if (!screen) { fail(new Error('Notebook Screen material missing')); return }
              viewer.addTexture(options.poster, (textureError, textureUid) => {
                if (closed) return
                if (textureError || !textureUid) { fail(textureError || new Error('Notebook poster unavailable')); return }
                uid = textureUid
                const next = structuredClone(screen)
                for (const name of ['AlbedoPBR', 'DiffusePBR']) if (next.channels[name]) next.channels[name] = { ...next.channels[name], enable: false, factor: 0 }
                next.channels.EmitColor = { ...next.channels.EmitColor, enable: true, factor: 0.65, color: [1, 1, 1], texture: { uid } }
                viewer.setMaterial(next, materialError => {
                  if (closed) return
                  if (materialError) { fail(materialError); return }
                  const complete = () => { if (closed) return; move(initialCamera, 0); clearTimeout(timer); settled = true; resolve(handle) }
                  if (!options.brand) { complete(); return }
                  const logo = materials?.find(item => item.name.toLowerCase() === 'logoglb')
                  if (!logo) { fail(new Error('Notebook brand plate missing')); return }
                  viewer.addTexture(options.brand, (brandError, brandUid) => {
                    if (closed) return
                    if (brandError || !brandUid) { fail(brandError || new Error('Notebook brand unavailable')); return }
                    const branded = structuredClone(logo)
                    // Lettering is baked into several maps, including the normal map.
                    // Replace only the plate; never alter hardware or the viewer's attribution.
                    for (const name of ['NormalMap', 'BumpMap', 'GlossinessPBR', 'MetalnessPBR', 'RoughnessPBR', 'AlbedoPBR', 'DiffusePBR']) {
                      if (branded.channels[name]) {
                        branded.channels[name] = { ...branded.channels[name], enable: false, factor: 0 }
                        delete branded.channels[name].texture
                      }
                    }
                    branded.channels.EmitColor = { enable: true, factor: 0.65, color: [1, 1, 1], texture: { uid: brandUid } }
                    viewer.setMaterial(branded, error => { if (closed) return; if (error) fail(error); else complete() })
                  })
                })
              })
            })
          })
          viewer.start()
        }, error: fail,
      })
    } catch (error) { fail(error) }
  })
}
