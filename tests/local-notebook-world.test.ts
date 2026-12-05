import { waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'
import { createLocalNotebookWorld, type LocalNotebookWorld } from '@/components/experience/local-notebook-world'

const runtime = vi.hoisted(() => ({ renderers: [] as Array<{ options: THREE.WebGLRendererParameters; domElement: HTMLCanvasElement; setClearColor: ReturnType<typeof vi.fn>; render: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn>; forceContextLoss: ReturnType<typeof vi.fn>; setPixelRatio: ReturnType<typeof vi.fn>; renderLists: { dispose: ReturnType<typeof vi.fn> } }>, controls: [] as Array<{ object: THREE.PerspectiveCamera; target: THREE.Vector3; dispose: ReturnType<typeof vi.fn>; enabled: boolean; emit: (type: string) => void }>, parse: vi.fn(), failRenderer: false, resize: undefined as undefined | (() => void) }))
vi.mock('three', async importOriginal => {
  const real = await importOriginal<typeof import('three')>()
  return { ...real, WebGLRenderer: class {
    domElement = document.createElement('canvas'); shadowMap = {}; render = vi.fn(); dispose = vi.fn(); forceContextLoss = vi.fn(); renderLists = { dispose: vi.fn() }; setPixelRatio = vi.fn(); setSize = vi.fn(); setClearColor = vi.fn()
    constructor(public options: THREE.WebGLRendererParameters) { if (runtime.failRenderer) throw new Error('WebGL unavailable'); runtime.renderers.push(this) }
  }, PMREMGenerator: class { dispose = vi.fn(); fromScene() { return { texture: new real.Texture(), dispose: vi.fn() } } } }
})
vi.mock('three/addons/loaders/GLTFLoader.js', () => ({ GLTFLoader: class { parseAsync(...args: unknown[]) { return runtime.parse(...args) } } }))
vi.mock('three/addons/controls/OrbitControls.js', async () => {
  const { EventDispatcher, Vector3 } = await import('three')
  return { OrbitControls: class extends EventDispatcher {
    target = new Vector3(); enabled = false; enableDamping = false; update = vi.fn(() => false); dispose = vi.fn(); saveState = vi.fn()
    constructor(public object: THREE.PerspectiveCamera) { super(); runtime.controls.push(this) }
    emit(type: string) { this.dispatchEvent({ type } as never) }
  } }
})
vi.mock('three/addons/environments/RoomEnvironment.js', async () => { const { Scene } = await import('three'); return { RoomEnvironment: class extends Scene { dispose() {} } } })

let hidden = false, clock = 0, frameId = 0
let frames: Map<number, FrameRequestCallback>
const worlds: LocalNotebookWorld[] = []
function tick(ms = 16) { clock += ms; const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback(clock)) }
function asset() {
  const scene = new THREE.Group(); scene.name = 'riegos-notebook'
  const texture = new THREE.Texture(), bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x66717b, roughness: 0.45, map: texture })
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 2.45), bodyMaterial); body.position.y = 0.09
  const originalScreen = new THREE.MeshStandardMaterial(); originalScreen.name = 'RiegosScreen'
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.632, 2.043), originalScreen); screen.name = 'ScreenMesh'; screen.rotation.x = -0.244; screen.position.set(0, 1.22, -1.2926)
  const uv = screen.geometry.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i))
  scene.add(body, screen)
  return { scene, body, bodyMaterial, screen, originalScreen, texture }
}
function video() {
  const media = document.createElement('video'); media.src = '/borrowed.mp4'
  Object.defineProperties(media, { readyState: { value: 2 }, videoWidth: { value: 960 }, videoHeight: { value: 540 }, seeking: { value: false } })
  return media
}
async function fixture() {
  const model = asset(); runtime.parse.mockResolvedValue({ scene: model.scene })
  const host = document.createElement('div'); document.body.appendChild(host)
  const media = video(), abort = new AbortController(), onPick = vi.fn(), onInteraction = vi.fn(), onReady = vi.fn(), onError = vi.fn()
  const world = await createLocalNotebookWorld(host, { video: media, poster: '/poster.webp', asset: '/Imagens/vitrine/riegos-notebook.glb', signal: abort.signal, onPick, onInteraction, onReady, onError })
  worlds.push(world)
  return { world, host, media, abort, model, onPick, onInteraction, onReady, onError, renderer: runtime.renderers.at(-1)!, controls: runtime.controls.at(-1)! }
}

beforeEach(() => {
  runtime.renderers.length = runtime.controls.length = 0; runtime.parse.mockReset(); runtime.failRenderer = false
  hidden = false; clock = frameId = 0; frames = new Map()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ x: 0, y: 0, top: 0, left: 0, right: 800, bottom: 500, width: 800, height: 500, toJSON() {} }))
  vi.spyOn(THREE.TextureLoader.prototype, 'load').mockImplementation((_url, loaded) => { const texture = new THREE.Texture<HTMLImageElement>(document.createElement('img')); loaded?.(texture); return texture })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined); vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}); vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.stubGlobal('devicePixelRatio', 3)
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }))
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { const id = ++frameId; frames.set(id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  vi.stubGlobal('ResizeObserver', class { constructor(callback: () => void) { runtime.resize = callback } observe() {} disconnect() {} })
  vi.stubGlobal('PointerEvent', class extends MouseEvent { pointerId = 1; pointerType: string; constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerType = init.pointerType ?? 'mouse' } })
})
afterEach(() => { worlds.splice(0).forEach(world => world.dispose()); document.body.replaceChildren(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('isolated local notebook renderer', () => {
  it('reports the actual UV display corners after orbit and resize without changing the notebook or camera', async () => {
    const f = await fixture(), camera = f.controls.object
    const read = () => f.world.getScreenProjection!()!
    const first = read()
    expect(first.corners).toHaveLength(4)
    expect(first.frontFacing).toBe(true)
    f.world.rotate(0.45, -0.08)
    const position = camera.position.clone(), quaternion = camera.quaternion.clone()
    const turned = read()
    expect(turned.corners).not.toEqual(first.corners)
    const expected = new THREE.Vector3(-3.632 / 2, 2.043 / 2, 0).applyMatrix4(f.model.screen.matrixWorld).project(camera)
    expect(turned.corners[0].x).toBeCloseTo((expected.x + 1) * 400)
    expect(turned.corners[0].y).toBeCloseTo((1 - expected.y) * 250)
    expect(camera.position.distanceTo(position)).toBeLessThan(1e-10)
    expect(camera.quaternion.angleTo(quaternion)).toBeLessThan(1e-7)
    runtime.resize?.()
    const resizedPosition = camera.position.clone()
    expect(read().corners.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))).toBe(true)
    expect(camera.position.distanceTo(resizedPosition)).toBeLessThan(1e-10)
    expect(f.model.body.material).toBe(f.model.bodyMaterial)
    f.world.dispose()
    expect(f.world.getScreenProjection!()).toBeNull()
  })
  it('keeps multisample AA while compositing transparently over the persistent PCB', async () => {
    const f = await fixture()
    expect(f.renderer.options).toMatchObject({ antialias: true, alpha: true, premultipliedAlpha: true })
    expect((f.renderer.render.mock.lastCall![0] as THREE.Scene).background).toBeNull()
    expect(f.renderer.setClearColor).toHaveBeenCalledWith(0x030406, 0)
  })
  it('loads an abortable original GLB and pins the existing video to its unique screen without changing hardware materials', async () => {
    const f = await fixture()
    expect(fetch).toHaveBeenCalledWith('/Imagens/vitrine/riegos-notebook.glb', expect.objectContaining({ signal: f.abort.signal }))
    const material = f.model.screen.material as unknown as THREE.MeshBasicMaterial
    expect(material.isMeshBasicMaterial).toBe(true)
    expect(material.map?.image).toBe(f.media)
    expect(material.map?.colorSpace).toBe(THREE.SRGBColorSpace)
    expect(material.map?.flipY).toBe(false)
    expect(f.model.body.material).toBe(f.model.bodyMaterial)
    expect(f.model.bodyMaterial.roughness).toBe(0.45)
    expect(f.renderer.setPixelRatio).toHaveBeenCalledWith(2)
    expect(f.host.querySelectorAll('canvas')).toHaveLength(1)
    expect(f.host.querySelectorAll('video')).toHaveLength(0)
    expect(f.onReady).toHaveBeenCalledTimes(1)
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled(); expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled(); expect(HTMLMediaElement.prototype.load).not.toHaveBeenCalled()
  })
  it('orbits the whole notebook, focuses the screen and restores the exact pre-inspection camera', async () => {
    const f = await fixture(), camera = f.controls.object
    f.world.rotate(0.4, -0.1)
    const position = camera.position.clone(), target = f.controls.target.clone(), quaternion = camera.quaternion.clone()
    f.world.inspect(true, true)
    expect(camera.position.distanceTo(position)).toBeGreaterThan(0.2)
    f.world.inspect(false, true)
    expect(camera.position.toArray()).toEqual(position.toArray())
    expect(f.controls.target.toArray()).toEqual(target.toArray())
    expect(camera.quaternion.toArray()).toEqual(quaternion.toArray())
    const direction = camera.position.clone().sub(f.controls.target).normalize()
    runtime.resize?.()
    expect(camera.position.clone().sub(f.controls.target).normalize().distanceTo(direction)).toBeLessThan(1e-10)
  })
  it('uses a transparent contact receiver instead of painting a lit studio floor', async () => {
    const f = await fixture()
    const scene = f.renderer.render.mock.lastCall![0] as THREE.Scene
    const receiver = scene.children.find(node => node instanceof THREE.Mesh && node.receiveShadow) as THREE.Mesh
    const material = receiver.material as THREE.ShadowMaterial
    expect(material.isShadowMaterial).toBe(true)
    expect(material.transparent).toBe(true)
    expect(material.opacity).toBeLessThanOrEqual(0.2)
    expect(material.depthWrite).toBe(false)
  })
  it('keeps the inspection entry hardware inside the area between the header and controls', async () => {
    const f = await fixture()
    const header = document.createElement('header'); header.className = 'tc-header'
    Object.defineProperty(header, 'getBoundingClientRect', { value: () => ({ top: 0, bottom: 60, height: 60 }) })
    const hud = document.createElement('div'); hud.id = 'cinematic-scene-controls'
    const controls = document.createElement('div'); controls.className = 'tc-controls'
    Object.defineProperty(controls, 'getBoundingClientRect', { value: () => ({ top: 400, bottom: 500, height: 100 }) })
    hud.append(controls); document.body.append(header, hud)
    f.world.inspect(true, true)
    const camera = f.controls.object
    for (const mesh of [f.model.body, f.model.screen]) {
      const positions = mesh.geometry.getAttribute('position')
      for (let index = 0; index < positions.count; index++) {
        const projected = new THREE.Vector3().fromBufferAttribute(positions, index).applyMatrix4(mesh.matrixWorld).project(camera)
        const pixelY = (1 - projected.y) * 250
        expect(pixelY).toBeGreaterThanOrEqual(76)
        expect(pixelY).toBeLessThanOrEqual(384)
        expect(Math.abs(projected.x)).toBeLessThan(0.96)
      }
    }
  })
  it('uses the physical mesh bounds to enlarge the screen beyond the collapsed view', async () => {
    const f = await fixture(), camera = f.controls.object
    const width = () => {
      f.model.screen.updateMatrixWorld(true)
      const position = f.model.screen.geometry.getAttribute('position')
      const points = Array.from({ length: position.count }, (_, index) => new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(f.model.screen.matrixWorld).project(camera))
      return Math.max(...points.map(point => point.x)) - Math.min(...points.map(point => point.x))
    }
    const collapsed = width()
    f.world.inspect(true, true)
    expect(width() / collapsed).toBeGreaterThanOrEqual(1.2)
  })
  it('recognizes a short click anywhere on the model and never treats a drag-return as a click', async () => {
    const f = await fixture(); f.world.setActive(true)
    const hit = vi.spyOn(THREE.Raycaster.prototype, 'intersectObject').mockReturnValue([{ object: f.model.body, distance: 1, point: new THREE.Vector3() }])
    const event = (type: string, x: number, y: number) => f.world.canvas.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, bubbles: true, button: 0 }))
    event('pointerdown', 100, 100); event('pointerup', 105, 103)
    expect(f.onPick).toHaveBeenLastCalledWith('screen')
    event('pointerdown', 100, 100); event('pointermove', 130, 100); event('pointerup', 100, 100)
    expect(f.onPick).toHaveBeenCalledTimes(1)
    hit.mockReturnValue([]); event('pointerdown', 100, 100); event('pointerup', 100, 100)
    expect(f.onPick).toHaveBeenLastCalledWith('outside')
  })
  it('stops RAF when inactive or hidden and does not run an idle damping loop', async () => {
    const f = await fixture()
    expect(frames.size).toBe(0)
    f.world.setActive(true); tick()
    expect(frames.size).toBe(0)
    f.controls.emit('start'); expect(frames.size).toBe(1)
    f.world.setActive(false); expect(frames.size).toBe(0)
    f.world.setActive(true); hidden = true; document.dispatchEvent(new Event('visibilitychange'))
    expect(frames.size).toBe(0)
    hidden = false; document.dispatchEvent(new Event('visibilitychange')); tick()
    f.world.setActive(false)
    expect(frames.size).toBe(0)
  })
  it('cancels an inspection tween before reset and disposes resources once without touching borrowed playback', async () => {
    const f = await fixture(); f.world.setActive(true)
    const texture = (f.model.screen.material as unknown as THREE.MeshBasicMaterial).map!
    const textureDispose = vi.spyOn(texture, 'dispose'), bodyDispose = vi.spyOn(f.model.body.geometry, 'dispose'), originalDispose = vi.spyOn(f.model.originalScreen, 'dispose')
    f.world.inspect(true, false); tick(175); f.world.reset(); tick(400)
    f.world.dispose(); f.world.dispose()
    expect(textureDispose).toHaveBeenCalledTimes(1); expect(bodyDispose).toHaveBeenCalledTimes(1); expect(originalDispose).toHaveBeenCalledTimes(1)
    expect(f.controls.dispose).toHaveBeenCalledTimes(1); expect(f.renderer.dispose).toHaveBeenCalledTimes(1); expect(f.renderer.forceContextLoss).toHaveBeenCalledTimes(1)
    expect(f.host.querySelector('canvas')).toBeNull(); expect(frames.size).toBe(0)
    expect(f.media).toHaveAttribute('src', '/borrowed.mp4')
    expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled()
  })
  it('keeps the display in view when expansion resizes mid-tween and preserves the original slot camera on return', async () => {
    const f = await fixture(); f.world.setActive(true); f.world.rotate(0.35, -0.1)
    const camera = f.controls.object, before = camera.position.clone(), target = f.controls.target.clone(), quaternion = camera.quaternion.clone()
    f.world.inspect(true, false); tick(90); runtime.resize?.()
    const screenCenter = new THREE.Box3().setFromObject(f.model.screen).getCenter(new THREE.Vector3())
    const projectedCenter = screenCenter.project(camera)
    expect(Math.abs(projectedCenter.x)).toBeLessThan(0.1)
    expect(projectedCenter.y).toBeGreaterThan(-0.2)
    expect(projectedCenter.y).toBeLessThan(0.7)
    f.world.inspect(false, true); runtime.resize?.()
    expect(camera.position.toArray()).toEqual(before.toArray())
    expect(f.controls.target.toArray()).toEqual(target.toArray())
    expect(camera.quaternion.toArray()).toEqual(quaternion.toArray())
  })
  it('rejects abort immediately and disposes a GLB that finishes parsing after cancellation', async () => {
    const host = document.createElement('div'), abort = new AbortController(), model = asset()
    let finish!: (value: { scene: THREE.Group }) => void
    runtime.parse.mockImplementation(() => new Promise(resolve => { finish = resolve }))
    const loading = createLocalNotebookWorld(host, { video: null, poster: '/p.webp', asset: '/model.glb', signal: abort.signal, onPick() {}, onInteraction() {} })
    await waitFor(() => expect(runtime.parse).toHaveBeenCalled())
    abort.abort()
    await expect(loading).rejects.toMatchObject({ name: 'AbortError' })
    const dispose = vi.spyOn(model.body.geometry, 'dispose')
    finish({ scene: model.scene }); await Promise.resolve(); await Promise.resolve()
    expect(dispose).toHaveBeenCalledTimes(1)
    expect(host.querySelector('canvas')).toBeNull()
  })
  it('rejects WebGL or invalid-model failures for the native fallback', async () => {
    runtime.failRenderer = true
    await expect(fixture()).rejects.toThrow('WebGL unavailable')
    runtime.failRenderer = false; runtime.parse.mockResolvedValue({ scene: new THREE.Group() })
    await expect(createLocalNotebookWorld(document.createElement('div'), { video: null, poster: '/p.webp', asset: '/model.glb', signal: new AbortController().signal, onPick() {}, onInteraction() {} })).rejects.toThrow()
  })
})
