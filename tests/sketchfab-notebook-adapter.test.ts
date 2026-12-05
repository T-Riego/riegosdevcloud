import { afterEach, describe, expect, it, vi } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { createSketchfabNotebookAdapter, getNotebookInspectionCamera, type SketchfabApi, type SketchfabConstructor } from '@/components/experience/sketchfab-notebook-adapter'

function fixture({ screen = true, deferred = false } = {}) {
  const frame = document.createElement('iframe')
  const events = new Map<string, (event?: unknown) => void>()
  const material = { name: 'Screen', stateSetID: 42, channels: { AlbedoPBR: { factor: 1 }, EmitColor: { factor: 0 } } }
  const hardware = { name: 'Aluminium', stateSetID: 99, channels: {} }
  const initialization: Record<string, unknown> = {}
  let materialAck: (() => void) | undefined
  const camera = { position: [-517.4231659802044, -335.4850496303865, 218.08256490615565], target: [-44.62213333963371, -4.860996797370371, 28.860161288778706] }
  const api = {
    addEventListener: vi.fn((name: string, callback: (event?: unknown) => void) => events.set(name, callback)),
    start: vi.fn(), stop: vi.fn(), setUserInteraction: vi.fn(), setBackground: vi.fn(),
    getMaterialList: vi.fn((callback: (error: null, materials: unknown[]) => void) => callback(null, screen ? [hardware, material] : [hardware])),
    addTexture: vi.fn((_data: string, callback: (error: null, uid: string) => void) => callback(null, 'shared-frame-texture')),
    updateTexture: vi.fn((_data: string, _uid: string, callback: () => void) => callback()),
    setMaterial: vi.fn((_next: unknown, callback: (error: null) => void) => { materialAck = () => callback(null); if (!deferred) materialAck() }),
    getCameraLookAt: vi.fn((callback: (error: null, value: typeof camera) => void) => callback(null, structuredClone(camera))),
    setCameraLookAt: vi.fn((position: number[], target: number[]) => { camera.position = [...position]; camera.target = [...target] }),
  }
  const sdk = class {
    init(_id: string, options: { success: (value: SketchfabApi) => void }) {
      Object.assign(initialization, options)
      frame.src = 'https://sketchfab.com/models/test/embed'
      options.success(api as unknown as SketchfabApi)
      queueMicrotask(() => events.get('viewerready')?.())
    }
  } as unknown as SketchfabConstructor
  const onPick = vi.fn(), onInteraction = vi.fn(), abort = new AbortController()
  const start = (brand?: string) => createSketchfabNotebookAdapter(frame, { poster: 'data:image/webp;base64,poster', brand, signal: abort.signal, onPick, onInteraction, loadSdk: async () => sdk })
  return { frame, events, api, material, hardware, camera, start, onPick, onInteraction, abort, initialization, acknowledge: () => materialAck?.() }
}

afterEach(() => vi.restoreAllMocks())

describe('official notebook viewer adapter', () => {
  it('fits the measured glass corners with breathing room in landscape and portrait, instead of zooming the chassis', () => {
    const topLeft = new Vector3(87.96250578821508, 138.12373351690798, 179.51458331137405)
    const topRight = new Vector3(90.3350717912022, -143.83566076485388, 184.61384647463004)
    const bottomLeft = new Vector3(13.568455808053018, 141.02266878973188, 19.622366129094896)
    const bottomRight = topRight.clone().add(bottomLeft).sub(topLeft)
    for (const aspect of [1.78, 1.25, 320 / 750]) {
      const pose = getNotebookInspectionCamera(aspect), camera = new PerspectiveCamera(45, aspect, 0.1, 5000)
      camera.up.set(0, 0, 1); camera.position.fromArray(pose.position); camera.lookAt(new Vector3().fromArray(pose.target)); camera.updateMatrixWorld()
      expect(pose.target[2]).toBeCloseTo(102.1181063)
      for (const corner of [topLeft, topRight, bottomLeft, bottomRight]) {
        const projected = corner.clone().project(camera)
        // Actual glass is larger than the inset picks: reserve the extra measured 25%.
        expect(Math.abs(projected.x)).toBeLessThanOrEqual(0.68)
        expect(Math.abs(projected.y)).toBeLessThanOrEqual(0.68)
      }
    }
  })
  it('disables SDK wheel zoom so the surrounding page retains native scroll', async () => {
    const f = fixture(), adapter = await f.start()
    expect(f.initialization.scrollwheel).toBe(0)
    adapter.dispose()
  })
  it('disables the automatic camera introduction before committing the stable authored pose', async () => {
    const f = fixture(), adapter = await f.start()
    expect(f.initialization.camera).toBe(0)
    expect(f.initialization.autospin).toBe(0)
    expect(f.api.setCameraLookAt).toHaveBeenLastCalledWith(f.camera.position, f.camera.target, 0)
    adapter.dispose()
  })
  it('becomes ready only after the poster is applied to Screen, leaving hardware materials untouched', async () => {
    const f = fixture({ deferred: true })
    let ready = false
    const pending = f.start().then(adapter => { ready = true; return adapter })
    await vi.waitFor(() => expect(f.api.setMaterial).toHaveBeenCalledTimes(1))
    expect(ready).toBe(false)
    const applied = f.api.setMaterial.mock.calls[0][0] as typeof f.material
    expect(applied.name).toBe('Screen')
    expect(applied.channels.EmitColor).toMatchObject({ factor: 0.65, texture: { uid: 'shared-frame-texture' } })
    expect(f.material.channels.EmitColor.factor).toBe(0)
    expect(f.api.setMaterial.mock.calls.some(([item]) => (item as typeof f.hardware).name === 'Aluminium')).toBe(false)
    f.acknowledge()
    const adapter = await pending
    expect(ready).toBe(true)
    expect(f.initialization.transparent).toBe(0)
    expect(f.api.setBackground).toHaveBeenCalledWith({ transparent: false, color: [6 / 255, 9 / 255, 13 / 255] })
    adapter.dispose()
  })

  it('updates the same texture resource instead of registering each video frame', async () => {
    const f = fixture(), adapter = await f.start(), done = vi.fn()
    adapter.upload('data:image/jpeg;base64,frame2', done)
    expect(f.api.addTexture).toHaveBeenCalledTimes(1)
    expect(f.api.updateTexture).toHaveBeenCalledWith('data:image/jpeg;base64,frame2', 'shared-frame-texture', expect.any(Function))
    expect(done).toHaveBeenCalledTimes(1)
    adapter.dispose()
  })

  it('replaces only the brand plate and removes the original embossed lettering maps before readiness', async () => {
    const f = fixture()
    const plate = { name: 'logoGLB', stateSetID: 7, channels: { AlbedoPBR: { texture: { uid: 'old-lettering' } }, NormalMap: { enable: true, texture: { uid: 'old-emboss' } }, GlossinessPBR: { texture: { uid: 'old-lettering' } }, MetalnessPBR: { texture: { uid: 'old-lettering' } } } }
    f.api.getMaterialList.mockImplementation(callback => callback(null, [f.hardware, f.material, plate]))
    const adapter = await f.start('data:image/png;base64,riegos-brand')
    const applied = f.api.setMaterial.mock.calls.map(([item]) => item as { name: string; channels: Record<string, { enable?: boolean; texture?: unknown }> }).find(item => item.name === 'logoGLB')!
    expect(applied).toBeDefined()
    expect(applied.channels.NormalMap.enable).toBe(false)
    for (const name of ['NormalMap', 'GlossinessPBR', 'MetalnessPBR']) expect(applied.channels[name].texture).toBeUndefined()
    expect(applied.channels.EmitColor.texture).toEqual({ uid: 'shared-frame-texture' })
    expect(f.api.addTexture).toHaveBeenCalledTimes(2)
    expect(plate.channels.NormalMap.enable).toBe(true)
    expect(f.api.setMaterial.mock.calls.some(([item]) => (item as typeof f.hardware).name === 'Aluminium')).toBe(false)
    adapter.dispose()
  })

  it('accepts native device clicks even after camera start/stop without rotation, and leaves gesture classification to the SDK', async () => {
    const f = fixture(), adapter = await f.start()
    f.events.get('camerastart')?.()
    f.events.get('camerastop')?.()
    f.events.get('click')?.({ instanceID: 3, material: { name: 'Screen', stateSetID: 42 } })
    expect(f.onPick).toHaveBeenLastCalledWith('screen')
    f.events.get('click')?.({ material: { name: 'Aluminium' }, instanceID: 4 })
    expect(f.onPick).toHaveBeenLastCalledWith('screen')
    f.events.get('click')?.({ instanceID: null })
    expect(f.onPick).toHaveBeenLastCalledWith('outside')
    f.onPick.mockClear()
    f.events.get('camerastart')?.()
    expect(f.onInteraction).toHaveBeenCalled()
    f.events.get('camerastop')?.()
    // A native drag emits camera events, not a click; do not synthesize one here.
    expect(f.onPick).not.toHaveBeenCalled()
    f.events.get('click')?.({ instanceID: 0, material: { name: 'Keyboard' } })
    expect(f.onPick).toHaveBeenCalledWith('screen')
    adapter.dispose()
  })

  it('records the raw SDK pick before the active gate without changing UI state for an inactive viewer', async () => {
    const f = fixture(), adapter = await f.start()
    adapter.setActive(false)
    f.events.get('click')?.({ instanceID: 38, material: { name: 'Screen' }, position2D: [1050, 403] })
    expect(JSON.parse(f.frame.dataset.notebookSdkPick || '{}')).toEqual({ instanceID: 38, material: 'Screen', position2D: [1050, 403], active: false })
    expect(f.frame.dataset.notebookSdkClickCount).toBe('1')
    expect(f.onPick).not.toHaveBeenCalled()
    adapter.setActive(true)
    f.events.get('click')?.({ instanceID: null, position2D: [100, 200] })
    expect(JSON.parse(f.frame.dataset.notebookSdkPick || '{}')).toEqual({ instanceID: null, material: null, position2D: [100, 200], active: true })
    expect(f.frame.dataset.notebookSdkClickCount).toBe('2')
    expect(f.onPick).toHaveBeenCalledWith('outside')
    adapter.dispose()
  })

  it('saves the pre-inspection camera, keeps zoom persistent, restores it and accepts keyboard orbit/reset', async () => {
    const f = fixture(), adapter = await f.start(), original = structuredClone(f.camera)
    adapter.inspect(true, false)
    expect(f.api.setCameraLookAt).toHaveBeenCalledTimes(3)
    const zoom = f.api.setCameraLookAt.mock.lastCall!
    expect(Math.hypot(...zoom[0])).toBeLessThan(Math.hypot(...original.position))
    adapter.rotate(0.16, 0.12)
    expect(f.api.setCameraLookAt).toHaveBeenCalledTimes(4)
    adapter.inspect(false, true)
    expect(f.api.setCameraLookAt).toHaveBeenLastCalledWith(original.position, original.target, 0)
    adapter.reset()
    expect(f.api.setCameraLookAt).toHaveBeenLastCalledWith(original.position, original.target, 0.25)
    adapter.dispose()
  })

  it('stops when hidden, resumes without reloading the model and ignores events after disposal', async () => {
    const f = fixture(), adapter = await f.start()
    adapter.setActive(false)
    expect(f.api.stop).toHaveBeenCalledTimes(1)
    expect(f.api.setUserInteraction).toHaveBeenLastCalledWith(false)
    adapter.setActive(true)
    expect(f.api.start).toHaveBeenCalledTimes(2)
    adapter.dispose(); adapter.dispose()
    expect(f.frame).not.toHaveAttribute('src')
    f.events.get('click')?.({ instanceID: 3, material: { name: 'Screen' } })
    expect(f.onPick).not.toHaveBeenCalled()
  })

  it('rejects missing Screen and aborts pending material work without acknowledging stale readiness', async () => {
    const missing = fixture({ screen: false })
    await expect(missing.start()).rejects.toThrow('Screen')
    expect(missing.api.stop).toHaveBeenCalled()
    const f = fixture({ deferred: true }), pending = f.start()
    const rejection = expect(pending).rejects.toMatchObject({ name: 'AbortError' })
    await vi.waitFor(() => expect(f.api.setMaterial).toHaveBeenCalled())
    f.abort.abort(); f.acknowledge()
    await rejection
    expect(f.frame).not.toHaveAttribute('src')
  })
})
