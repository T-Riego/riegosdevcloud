import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProjectConectaScene, type ProjectConectaSceneProps } from '@/components/experience/ProjectConectaScene'
import { Mesh, PerspectiveCamera, type BufferGeometry, type Material } from 'three'
import { fitProjectedObject, projectedBounds } from '@/components/experience/projected-frame'

const engine = vi.hoisted(() => ({ fail: false, create: vi.fn(), worlds: [] as Array<{ canvas: HTMLCanvasElement; render: ReturnType<typeof vi.fn>; resize: ReturnType<typeof vi.fn>; suspend: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> }> }))
vi.mock('@/components/experience/project-conecta-world', () => ({ createProjectConectaWorld(host: HTMLElement) {
  engine.create()
  if (engine.fail) throw new Error('WebGL unavailable')
  const canvas = document.createElement('canvas')
  host.appendChild(canvas)
  const world = { canvas, render: vi.fn(), resize: vi.fn(), suspend: vi.fn(), dispose: vi.fn(() => canvas.remove()) }
  engine.worlds.push(world)
  return world
} }))
vi.mock('@/components/experience/CinematicVideo', () => ({ CinematicVideo: ({ film, copy }: { film: { id: string }; copy: { play: string } }) => <button data-film-id={film.id}>{copy.play}</button> }))

const props: ProjectConectaSceneProps = { image: '/Imagens/vitrine/conectaseguro.png', imageAlt: 'ConectaSeguro', reducedMotion: false, dragLabel: 'Drag the project', resetLabel: 'Reset the project', fallbackLabel: 'Project illustration', films: [{ id: 'project-whatsapp', title: 'WhatsApp', description: '', poster: '/wa.webp', previewSrc: '/wa.mp4', fullSrc: '/wa.mp4', hasAudio: false }, { id: 'project-kanban', title: 'Kanban', description: '', poster: '/kb.webp', previewSrc: '/kb.mp4', fullSrc: '/kb.mp4', hasAudio: false }], copy: { eyebrow: '', title: '', description: '', play: 'Play', pause: 'Pause', originalLanguage: 'Recorded demo', cta: '', mute: 'Mute', sound: 'Sound', close: 'Close' } }
let hidden = false
let top = 300
let frames: Map<number, FrameRequestCallback>
let frameId = 0
let intersect: IntersectionObserverCallback
function visible(value: boolean) { act(() => intersect([{ isIntersecting: value } as IntersectionObserverEntry], {} as IntersectionObserver)) }
function tick() { const callbacks = [...frames.values()]; frames.clear(); act(() => callbacks.forEach(callback => callback(32))) }
async function start() { visible(true); tick(); await waitFor(() => expect(engine.worlds).toHaveLength(1)); tick(); return engine.worlds[0] }

beforeEach(() => {
  vi.clearAllMocks()
  engine.fail = false; engine.worlds.length = 0; hidden = false; top = 300; frames = new Map(); frameId = 0
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(() => ({ top, bottom: top + 600, left: 0, right: 800, width: 800, height: 600, x: 0, y: top, toJSON() {} }))
  Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined })
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++frameId, callback); return frameId })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  vi.stubGlobal('IntersectionObserver', class { constructor(callback: IntersectionObserverCallback) { intersect = callback } observe() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.stubGlobal('devicePixelRatio', 3)
  vi.stubGlobal('PointerEvent', class extends MouseEvent { pointerId: number; pointerType: string; isPrimary = true; constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'mouse' } })
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('local ConectaSeguro project scene', () => {
  it('paints the image and manual fallbacks before loading Three.js in the viewport', async () => {
    render(<ProjectConectaScene {...props} />)
    expect(screen.getByRole('img', { name: props.imageAlt })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Play · WhatsApp' })).toBeVisible()
    expect(engine.create).not.toHaveBeenCalled()
    const world = await start()
    expect(world.resize).toHaveBeenCalledWith(800, 600, 1.5)
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ eligible: true, visible: true }))
    expect(frames.size).toBe(0)
  })
  it('scrubs forwards and backwards on native scroll without reconstructing the scene', async () => {
    render(<ProjectConectaScene {...props} />)
    const world = await start()
    const first = world.render.mock.lastCall?.[0].progress
    top = -300; fireEvent.scroll(window); tick()
    const next = world.render.mock.lastCall?.[0].progress
    expect(next).toBeGreaterThan(first)
    top = 500; fireEvent.scroll(window); tick()
    expect(world.render.mock.lastCall?.[0].progress).toBeLessThan(next)
    expect(engine.create).toHaveBeenCalledTimes(1)
  })
  it('uses the localized short manual labels for the two specific screens', () => {
    render(<ProjectConectaScene {...props} films={props.films.map((film, index) => ({ ...film, manualLabel: index === 0 ? 'Enlarge conversation' : 'Enlarge Kanban' }))} />)
    expect(screen.getByRole('button', { name: 'Enlarge conversation' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Enlarge Kanban' })).toBeVisible()
  })
  it.each(['reduced', 'save-data', '2g'])('keeps video sources ineligible with %s while preserving a static scene', async condition => {
    if (condition !== 'reduced') Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: condition === 'save-data', effectiveType: condition === '2g' ? '2g' : '4g' } })
    render(<ProjectConectaScene {...props} reducedMotion={condition === 'reduced'} />)
    const world = await start()
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ eligible: false }))
    expect(frames.size).toBe(0)
  })
  it('reserves decoding for the active project beat even if the scene is already in the viewport', async () => {
    const { rerender } = render(<ProjectConectaScene {...props} active={false} />)
    const world = await start()
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ eligible: false }))
    rerender(<ProjectConectaScene {...props} active />); tick()
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ eligible: true }))
    rerender(<ProjectConectaScene {...props} active={false} />)
    expect(world.suspend).toHaveBeenCalled()
    tick()
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ eligible: false }))
    expect(engine.create).toHaveBeenCalledTimes(1)
  })
  it('supports mouse and keyboard rotation, reset, and leaves vertical touch scrolling native', async () => {
    render(<ProjectConectaScene {...props} />)
    const world = await start()
    const viewer = screen.getByRole('group', { name: props.dragLabel })
    fireEvent.pointerDown(viewer, { pointerId: 1, pointerType: 'mouse', clientX: 20, clientY: 20, button: 0 })
    fireEvent.pointerMove(viewer, { pointerId: 1, pointerType: 'mouse', clientX: 120, clientY: 30 })
    fireEvent.pointerUp(viewer, { pointerId: 1 }); tick()
    expect(world.render.mock.lastCall?.[0].yaw).toBeGreaterThan(0.3)
    fireEvent.keyDown(viewer, { key: 'Home' }); tick()
    expect(world.render.mock.lastCall?.[0].yaw).toBe(0)
    fireEvent.pointerDown(viewer, { pointerId: 2, pointerType: 'touch', clientX: 20, clientY: 20 })
    const event = new PointerEvent('pointermove', { pointerId: 2, pointerType: 'touch', clientX: 24, clientY: 120, bubbles: true, cancelable: true })
    fireEvent(viewer, event)
    expect(event.defaultPrevented).toBe(false)
  })
  it('suspends outside the viewport or hidden and releases its renderer once on unmount', async () => {
    const { unmount } = render(<ProjectConectaScene {...props} />)
    const world = await start()
    visible(false)
    expect(world.suspend).toHaveBeenCalled()
    expect(frames.size).toBe(0)
    visible(true); tick()
    hidden = true; fireEvent(document, new Event('visibilitychange'))
    expect(frames.size).toBe(0)
    unmount()
    expect(world.dispose).toHaveBeenCalledTimes(1)
  })
  it('keeps its image and manual controls if WebGL creation fails', async () => {
    engine.fail = true
    render(<ProjectConectaScene {...props} />)
    visible(true); tick()
    await waitFor(() => expect(screen.getByRole('group', { name: props.fallbackLabel })).toHaveAttribute('data-scene-status', 'fallback'))
    expect(screen.getByRole('img', { name: props.imageAlt })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Play · Kanban' })).toBeEnabled()
    expect(frames.size).toBe(0)
  })
})

describe('physical project assembly', () => {
  it('fits the brand plate and both real screens within safe mobile and desktop bounds after drag', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    const { createProjectConectaRig } = await vi.importActual<typeof import('@/components/experience/project-conecta-world')>('@/components/experience/project-conecta-world')
    const host = document.createElement('div')
    const rig = createProjectConectaRig(host, { image: props.image, invalidate() {} })
    const camera = new PerspectiveCamera(36, 1, 0.05, 50)
    camera.add(rig.group)
    const safe = { left: 0.045, right: 0.955, top: 0.045, bottom: 0.94 }
    expect(rig.group.getObjectByName('project-brand-depth-plate')?.position.z).toBeLessThan(0)
    expect(rig.group.getObjectByName('video-surface-project-whatsapp')).toBeDefined()
    expect(rig.group.getObjectByName('video-surface-project-kanban')).toBeDefined()
    camera.aspect = 1.6; camera.updateProjectionMatrix()
    for (const progress of [0.25, 0.5, 0.75]) {
      rig.setFrame({ progress, yaw: 0, pitch: 0, eligible: false, visible: false }, 1.6)
      rig.group.position.set(0, -0.15, -8.8); rig.group.scale.setScalar(1)
      fitProjectedObject(rig.group, camera, safe)
      const whatsapp = projectedBounds(rig.group.getObjectByName('video-surface-project-whatsapp')!, camera)
      const kanban = projectedBounds(rig.group.getObjectByName('video-surface-project-kanban')!, camera)
      expect(kanban.left - whatsapp.right).toBeGreaterThan(0.022)
    }
    for (const aspect of [0.58, 1.6]) for (const progress of [0, 0.5, 1]) for (const yaw of [-0.9, 0.9]) {
      camera.aspect = aspect; camera.updateProjectionMatrix()
      rig.setFrame({ progress, yaw, pitch: 0.42, eligible: false, visible: false }, aspect)
      rig.group.position.set(0, -0.15, -8.8); rig.group.scale.setScalar(1)
      fitProjectedObject(rig.group, camera, safe)
      const bounds = projectedBounds(rig.group, camera)
      expect(bounds.near).toBe(false)
      expect(bounds.left).toBeGreaterThanOrEqual(safe.left - 0.001)
      expect(bounds.right).toBeLessThanOrEqual(safe.right + 0.001)
      expect(bounds.top).toBeGreaterThanOrEqual(safe.top - 0.001)
      expect(bounds.bottom).toBeLessThanOrEqual(safe.bottom + 0.001)
    }
    camera.aspect = 0.58; camera.updateProjectionMatrix()
    for (const [progress, name] of [[0, 'video-surface-project-whatsapp'], [1, 'video-surface-project-kanban']] as const) {
      rig.setFrame({ progress, yaw: 0, pitch: 0, eligible: false, visible: false }, 0.58)
      rig.group.position.set(0, -0.15, -8.8); rig.group.scale.setScalar(1)
      fitProjectedObject(rig.group, camera, safe)
      const all = projectedBounds(rig.group, camera)
      const emphasis = projectedBounds(rig.group.getObjectByName(name)!, camera)
      expect((emphasis.right - emphasis.left) / (all.right - all.left)).toBeGreaterThan(0.7)
    }
    rig.dispose()
  })
  it('owns exactly two silent decoders, removes their sources on suspension, and releases shared resources once', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
    vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
    const { createProjectConectaRig } = await vi.importActual<typeof import('@/components/experience/project-conecta-world')>('@/components/experience/project-conecta-world')
    const host = document.createElement('div')
    const rig = createProjectConectaRig(host, { image: props.image, invalidate() {} })
    const videos = [...host.querySelectorAll('video')]
    expect(videos).toHaveLength(2)
    expect(videos.every(video => !video.hasAttribute('src') && video.muted)).toBe(true)
    rig.setFrame({ progress: 0.65, yaw: 0, pitch: 0, eligible: true, visible: false }, 1.6)
    expect(new Set(videos.map(video => video.getAttribute('src'))).size).toBe(2)
    expect(play).not.toHaveBeenCalled()
    rig.suspend()
    expect(videos.every(video => !video.hasAttribute('src'))).toBe(true)
    const resources = new Set<BufferGeometry | Material>()
    rig.group.traverse(object => { if (object instanceof Mesh) { resources.add(object.geometry); for (const material of Array.isArray(object.material) ? object.material : [object.material]) resources.add(material) } })
    const released = new Map<object, number>()
    resources.forEach(resource => resource.addEventListener('dispose', () => released.set(resource, (released.get(resource) || 0) + 1)))
    rig.dispose(); rig.dispose()
    expect(host.querySelectorAll('video')).toHaveLength(0)
    expect(released.size).toBe(resources.size)
    expect([...released.values()].every(count => count === 1)).toBe(true)
  })
})
