import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Box3, Mesh, Vector3, type BufferGeometry, type Material } from 'three'
import { TechnologyScene } from '@/components/experience/TechnologyScene'

const engine = vi.hoisted(() => ({
  fail: false,
  hit: null as 'screen' | 'mascot' | import('@/components/experience/technology-world').TechnologyScreenTarget | null,
  worlds: [] as Array<{ canvas: HTMLCanvasElement; render: ReturnType<typeof vi.fn>; resize: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> }>,
  create: vi.fn(),
}))

vi.mock('@/components/experience/technology-world', () => ({
  createTechnologyWorld(host: HTMLElement) {
    engine.create()
    if (engine.fail) throw new Error('WebGL unavailable')
    const canvas = document.createElement('canvas')
    host.appendChild(canvas)
    const world = { canvas, render: vi.fn(), resize: vi.fn(), dispose: vi.fn(() => canvas.remove()), hitTest: () => engine.hit }
    engine.worlds.push(world)
    return world
  },
}))

const labels = { dragLabel: 'Drag to rotate the scene', resetLabel: 'Reset view', fallbackLabel: 'Technology system illustration' }
let intersection: IntersectionObserverCallback
let observer: IntersectionObserver
let frames: Map<number, FrameRequestCallback>
let nextFrame: number
let hidden: boolean
let captures: WeakMap<HTMLElement, Set<number>>
let resized: ResizeObserverCallback

function setVisible(visible: boolean) {
  act(() => intersection([{ isIntersecting: visible, intersectionRatio: visible ? 1 : 0 } as IntersectionObserverEntry], observer))
}

function advanceFrame(time = 16) {
  const callbacks = [...frames.values()]
  frames.clear()
  act(() => callbacks.forEach((callback) => callback(time)))
}

async function startScene() {
  setVisible(true)
  advanceFrame()
  await waitFor(() => expect(engine.worlds).toHaveLength(1))
  advanceFrame(32)
  return engine.worlds[0]
}

beforeEach(() => {
  vi.restoreAllMocks()
  vi.clearAllMocks()
  engine.fail = false
  engine.hit = null
  engine.worlds.length = 0
  frames = new Map()
  nextFrame = 0
  hidden = false
  captures = new WeakMap()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.stubGlobal('devicePixelRatio', 3)
  vi.stubGlobal('requestAnimationFrame', vi.fn((callback: FrameRequestCallback) => {
    const id = ++nextFrame
    frames.set(id, callback)
    return id
  }))
  vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => frames.delete(id)))
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) { intersection = callback; observer = this as unknown as IntersectionObserver }
    observe() {}
    disconnect() {}
  })
  vi.stubGlobal('ResizeObserver', class { constructor(callback: ResizeObserverCallback) { resized = callback } observe() {} disconnect() {} })
  vi.stubGlobal('PointerEvent', class extends MouseEvent {
    readonly pointerId: number
    readonly pointerType: string
    readonly isPrimary: boolean
    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init)
      this.pointerId = init.pointerId ?? 1
      this.pointerType = init.pointerType ?? 'mouse'
      this.isPrimary = init.isPrimary ?? true
    }
  })
  Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', { configurable: true, value: vi.fn(function (this: HTMLElement, id: number) {
    const owned = captures.get(this) ?? new Set<number>()
    owned.add(id)
    captures.set(this, owned)
  }) })
  Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', { configurable: true, value: vi.fn(function (this: HTMLElement, id: number) { return captures.get(this)?.has(id) ?? false }) })
  Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', { configurable: true, value: vi.fn(function (this: HTMLElement, id: number) { captures.get(this)?.delete(id) }) })
})

describe('progressive technology scene', () => {
  it('redraws a theme change on the same world without losing progress or starting a reduced-motion loop', async () => {
    const props = { ...labels, progress: 0.3, reducedMotion: true }
    const { rerender } = render(<TechnologyScene {...props} />)
    const world = await startScene()
    expect(world.render.mock.lastCall![0].theme).toBe('light')
    rerender(<TechnologyScene {...props} theme="dark" />); advanceFrame(80)
    expect(world.render.mock.lastCall![0]).toEqual(expect.objectContaining({ theme: 'dark', progress: 0.3, animate: false }))
    rerender(<TechnologyScene {...props} theme="light" />); advanceFrame(128)
    expect(world.render.mock.lastCall![0].theme).toBe('light')
    expect(engine.create).toHaveBeenCalledOnce()
    expect(frames.size).toBe(0)
  })
  it('follows and indicates the mouse without dragging, then clears stale input on resize, inspection and exit', async () => {
    const props = { ...labels, progress: 0, reducedMotion: false, expandLabel: 'Inspect' }
    const { rerender } = render(<TechnologyScene {...props} />)
    const world = await startScene()
    engine.hit = 'mascot'
    const move = () => fireEvent.pointerMove(document.body, { pointerType: 'mouse', clientX: 900, clientY: 80 })
    move(); advanceFrame(80)
    const sample = world.render.mock.lastCall![0]
    expect(sample.companionPointer.gazeX).toBeCloseTo(900 / innerWidth * 2 - 1)
    expect(sample.companionPointer.gazeY).toBeCloseTo(1 - 80 / innerHeight * 2)
    expect(sample.companionPointer.pointerPresent).toBe(true)
    expect(sample.companionPointer.hoverAmount).toBeGreaterThan(0)
    const cursor = screen.getByTestId('companion-pointer')
    expect(cursor).not.toHaveAttribute('hidden')
    expect(cursor).toBeEmptyDOMElement()
    expect(screen.queryByText('Ponto')).not.toBeInTheDocument()
    expect(sample.yaw).toBe(0); expect(sample.pitch).toBe(0)
    act(() => resized([], {} as ResizeObserver)); advanceFrame(128)
    expect(world.render.mock.lastCall![0].companionPointer).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 0, pointerPresent: false })
    expect(cursor).toHaveAttribute('hidden')
    move(); advanceFrame(176)
    rerender(<TechnologyScene {...props} expanded />); advanceFrame(224)
    expect(world.render.mock.lastCall![0].companionPointer).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 0, pointerPresent: false })
    rerender(<TechnologyScene {...props} />); move(); advanceFrame(272)
    fireEvent.pointerOut(document.body, { pointerType: 'mouse', relatedTarget: null }); advanceFrame(320)
    expect(world.render.mock.lastCall![0].companionPointer).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 0, pointerPresent: false })
  })
  it('fits the click target to the actual relocated actor instead of its former larger size', async () => {
    render(<TechnologyScene {...labels} progress={0.5} reducedMotion={false} companionReactLabel="Brincar com o Ponto" />)
    const world = await startScene()
    Object.assign(world.canvas.dataset, {
      companionStatus: 'ready', companionVisible: 'true', companionAnchor: '{"x":500,"y":325}',
      companionHitCenter: '{"x":500,"y":325}', companionPixelHeight: '180',
      companionBounds: '{"left":480,"top":300,"right":540,"bottom":350,"width":60,"height":50}',
    })
    advanceFrame(80)
    expect(screen.getByRole('button', { name: 'Brincar com o Ponto' })).toHaveStyle({ left: '476px', top: '296px', width: '68px', height: '58px' })
  })
  it('removes the companion hit target while a transition has no free dock and restores it with the actor', async () => {
    render(<TechnologyScene {...labels} progress={0.5} reducedMotion={false} companionReactLabel="Brincar com o Ponto" />)
    const world = await startScene()
    world.canvas.dataset.companionStatus = 'ready'
    world.canvas.dataset.companionAnchor = '{"x":300,"y":150}'
    world.canvas.dataset.companionVisible = 'false'; advanceFrame(80)
    expect(screen.queryByRole('button', { name: 'Brincar com o Ponto' })).not.toBeInTheDocument()
    world.canvas.dataset.companionVisible = 'true'; advanceFrame(128)
    expect(screen.getByRole('button', { name: 'Brincar com o Ponto' })).toBeVisible()
  })
  it('keeps the official companion reaction keyboard accessible without opening notebook inspection', async () => {
    const inspect = vi.fn()
    render(<TechnologyScene {...labels} progress={0} reducedMotion={false} companionReactLabel="Brincar com o Ponto" onInspect={inspect} />)
    const world = await startScene()
    world.canvas.dataset.companionStatus = 'ready'; world.canvas.dataset.companionAnchor = '{"x":300,"y":150}'
    advanceFrame(80)
    const actor = screen.getByRole('button', { name: 'Brincar com o Ponto' })
    expect(actor).not.toHaveAttribute('data-focus-label')
    actor.focus(); await userEvent.keyboard('{Enter}'); advanceFrame(128)
    expect(world.render.mock.lastCall![0].companionReaction).toBe(1)
    expect(inspect).not.toHaveBeenCalled()
  })
  it('routes only an actual actor hit through a transparent hardware canvas and preserves text and button targets', async () => {
    const hardwareDown = vi.fn(), buttonClick = vi.fn(), inspect = vi.fn()
    render(<><canvas aria-label="Hardware layer" onPointerDown={hardwareDown} /><div className="tc-copy"><button onClick={buttonClick}>Contact</button></div><TechnologyScene {...labels} progress={0} reducedMotion={false} onInspect={inspect} /></>)
    const world = await startScene(), hardware = screen.getByLabelText('Hardware layer')
    engine.hit = 'mascot'
    fireEvent.pointerDown(hardware, { pointerId: 42, pointerType: 'mouse', button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerUp(hardware, { pointerId: 42, pointerType: 'mouse', clientX: 102, clientY: 100 }); advanceFrame(80)
    expect(hardwareDown).not.toHaveBeenCalled()
    expect(world.render.mock.lastCall![0].companionReaction).toBe(1)
    expect(inspect).not.toHaveBeenCalled()
    fireEvent.pointerDown(hardware, { pointerId: 43, pointerType: 'mouse', button: 0, clientX: 100, clientY: 100 })
    fireEvent.pointerMove(hardware, { pointerId: 43, pointerType: 'mouse', clientX: 130, clientY: 100 })
    fireEvent.pointerUp(hardware, { pointerId: 43, pointerType: 'mouse', clientX: 100, clientY: 100 }); advanceFrame(128)
    expect(world.render.mock.lastCall![0].companionReaction).toBe(1)
    await userEvent.click(screen.getByRole('button', { name: 'Contact' }))
    expect(buttonClick).toHaveBeenCalledOnce()
    engine.hit = 'screen'
    fireEvent.pointerDown(hardware, { pointerId: 44, pointerType: 'mouse', button: 0, clientX: 100, clientY: 100 })
    expect(hardwareDown).toHaveBeenCalledOnce()
  })
  it.each([0.129, 0.131, 0.214, 0.216, 0.5, 0.75, 0.87, 0.97])('keeps the backdrop clock moving at rest through chapter progress %s', async progress => {
    render(<TechnologyScene {...labels} progress={progress} reducedMotion={false} />)
    const world = await startScene()
    for (let index = 1; index <= 20; index++) advanceFrame(32 + index * 40)
    const before = world.render.mock.lastCall![0].time
    expect(frames.size).toBe(1)
    for (let index = 21; index <= 30; index++) advanceFrame(32 + index * 40)
    expect(world.render.mock.lastCall![0].time).toBeGreaterThan(before + 0.2)
  })
  it('freezes the backdrop clock under data saving and resumes without recreating the renderer', async () => {
    const connection = Object.assign(new EventTarget(), { saveData: false, effectiveType: '4g' })
    Object.defineProperty(navigator, 'connection', { configurable: true, value: connection })
    try {
      render(<TechnologyScene {...labels} progress={0.3} reducedMotion={false} />)
      const world = await startScene()
      for (let index = 1; index <= 12; index++) advanceFrame(32 + index * 40)
      connection.saveData = true; act(() => connection.dispatchEvent(new Event('change'))); advanceFrame(560)
      const before = world.render.mock.lastCall![0].time
      expect(frames.size).toBe(0)
      advanceFrame(6000)
      expect(world.render.mock.lastCall![0].time).toBe(before)
      connection.saveData = false; act(() => connection.dispatchEvent(new Event('change'))); advanceFrame(6040)
      expect(frames.size).toBe(1)
      expect(engine.create).toHaveBeenCalledTimes(1)
    } finally { Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined }) }
  })
  it('shows a static illustration immediately and waits for viewport plus the first frame before constructing WebGL', async () => {
    render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    expect(screen.getByRole('img', { name: labels.fallbackLabel })).toBeVisible()
    expect(engine.create).not.toHaveBeenCalled()
    setVisible(true)
    expect(engine.create).not.toHaveBeenCalled()
    advanceFrame()
    await waitFor(() => expect(engine.create).toHaveBeenCalledTimes(1))
    advanceFrame(32)
    expect(screen.queryByRole('img', { name: labels.fallbackLabel })).not.toBeInTheDocument()
    expect(engine.worlds[0].resize).toHaveBeenCalledWith(expect.any(Number), expect.any(Number), 1.5)
  })

  it('keeps a usable fallback and reset control if WebGL cannot be created', async () => {
    engine.fail = true
    render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    setVisible(true)
    advanceFrame()
    await waitFor(() => expect(screen.getByRole('group', { name: labels.fallbackLabel })).toHaveAttribute('data-scene-status', 'fallback'))
    expect(screen.getByRole('img', { name: labels.fallbackLabel })).toBeVisible()
    expect(screen.getByRole('button', { name: labels.resetLabel })).toBeDisabled()
    expect(frames.size).toBe(0)
  })

  it('updates chapter progress without reconstructing its renderer', async () => {
    const { rerender } = render(<TechnologyScene {...labels} progress={0} reducedMotion />)
    const world = await startScene()
    rerender(<TechnologyScene {...labels} progress={0.65} reducedMotion />)
    advanceFrame(64)
    expect(engine.create).toHaveBeenCalledTimes(1)
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ progress: 0.65, animate: false }))
    expect(frames.size).toBe(0)
  })

  it('rotates with a mouse drag and supports keyboard rotation and reset without continuous reduced-motion frames', async () => {
    render(<TechnologyScene {...labels} progress={0} reducedMotion />)
    const world = await startScene()
    const viewer = screen.getByRole('group', { name: labels.dragLabel })
    fireEvent.pointerDown(viewer, { pointerId: 1, pointerType: 'mouse', clientX: 40, clientY: 40, button: 0 })
    fireEvent.pointerMove(viewer, { pointerId: 1, pointerType: 'mouse', clientX: 100, clientY: 50 })
    fireEvent.pointerUp(viewer, { pointerId: 1, pointerType: 'mouse', clientX: 100, clientY: 50 })
    advanceFrame(64)
    expect(world.render.mock.lastCall?.[0].yaw).toBeGreaterThan(0.2)
    expect(viewer.hasPointerCapture(1)).toBe(false)
    viewer.focus()
    fireEvent.keyDown(viewer, { key: 'ArrowRight' })
    advanceFrame(80)
    expect(world.render.mock.lastCall?.[0].yaw).toBeGreaterThan(0.6)
    await userEvent.click(screen.getByRole('button', { name: labels.resetLabel }))
    advanceFrame(96)
    expect(world.render).toHaveBeenLastCalledWith(expect.objectContaining({ yaw: 0, pitch: 0 }))
    expect(frames.size).toBe(0)
  })

  it('leaves vertical touch scrolling native and captures only an intentional horizontal drag', async () => {
    render(<TechnologyScene {...labels} progress={0} reducedMotion />)
    await startScene()
    const viewer = screen.getByRole('group', { name: labels.dragLabel })
    fireEvent.pointerDown(viewer, { pointerId: 2, pointerType: 'touch', clientX: 30, clientY: 30 })
    expect(viewer.setPointerCapture).not.toHaveBeenCalled()
    const vertical = new PointerEvent('pointermove', { pointerId: 2, pointerType: 'touch', clientX: 33, clientY: 100, bubbles: true, cancelable: true })
    fireEvent(viewer, vertical)
    expect(vertical.defaultPrevented).toBe(false)
    expect(viewer.setPointerCapture).not.toHaveBeenCalled()
    fireEvent.pointerCancel(viewer, { pointerId: 2, pointerType: 'touch' })
    fireEvent.pointerDown(viewer, { pointerId: 3, pointerType: 'touch', clientX: 30, clientY: 30 })
    const horizontal = new PointerEvent('pointermove', { pointerId: 3, pointerType: 'touch', clientX: 100, clientY: 34, bubbles: true, cancelable: true })
    fireEvent(viewer, horizontal)
    expect(horizontal.defaultPrevented).toBe(true)
    expect(viewer.hasPointerCapture(3)).toBe(true)
    fireEvent.lostPointerCapture(viewer, { pointerId: 3, pointerType: 'touch' })
    expect(viewer).toHaveAttribute('data-dragging', 'false')
    expect(viewer.style.touchAction).toContain('pan-y')
  })

  it('pauses outside the viewport and while the document is hidden, then disposes exactly once', async () => {
    const { unmount } = render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    const world = await startScene()
    expect(frames.size).toBe(1)
    setVisible(false)
    expect(frames.size).toBe(0)
    setVisible(true)
    expect(frames.size).toBe(1)
    hidden = true
    fireEvent(document, new Event('visibilitychange'))
    expect(frames.size).toBe(0)
    hidden = false
    fireEvent(document, new Event('visibilitychange'))
    advanceFrame(96)
    expect(engine.create).toHaveBeenCalledTimes(1)
    unmount()
    expect(frames.size).toBe(0)
    expect(world.dispose).toHaveBeenCalledTimes(1)
    expect(world.canvas).not.toBeInTheDocument()
  })

  it('discards an asynchronous initialization after the viewer has unmounted', async () => {
    const { unmount } = render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    setVisible(true)
    advanceFrame()
    unmount()
    await import('@/components/experience/technology-world')
    await Promise.resolve()
    expect(engine.create).not.toHaveBeenCalled()
    expect(frames.size).toBe(0)
  })

  it('returns to a static fallback if the GPU context is lost', async () => {
    const { unmount } = render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    const world = await startScene()
    fireEvent(world.canvas, new Event('webglcontextlost', { cancelable: true }))
    expect(screen.getByRole('group', { name: labels.fallbackLabel })).toHaveAttribute('data-scene-status', 'fallback')
    expect(screen.getByRole('img', { name: labels.fallbackLabel })).toBeVisible()
    expect(world.dispose).toHaveBeenCalledTimes(1)
    expect(frames.size).toBe(0)
    unmount()
    expect(world.dispose).toHaveBeenCalledTimes(1)
  })

  it('retains the continuous backdrop after settling while new scroll still reaches the same foreground renderer', async () => {
    const { rerender } = render(<TechnologyScene {...labels} progress={0.5} reducedMotion={false} />)
    const world = await startScene()
    for (let tick = 0; tick < 25; tick++) advanceFrame(64 + tick * 20)
    expect(frames.size).toBe(1)
    rerender(<TechnologyScene {...labels} progress={0.72} reducedMotion={false} />)
    expect(frames.size).toBe(1)
    for (let tick = 0; tick < 40; tick++) advanceFrame(700 + tick * 20)
    expect(world.render.mock.lastCall?.[0].progress).toBeCloseTo(0.72, 3)
    expect(frames.size).toBe(1)
  })

  it('keeps an intact-symbol pulse running without scroll and stops it outside view or under reduced motion', async () => {
    const { rerender } = render(<TechnologyScene {...labels} progress={0} reducedMotion={false} />)
    const world = await startScene()
    for (let tick = 0; tick < 30; tick++) advanceFrame(64 + tick * 34)
    expect(frames.size).toBe(1)
    expect(world.render.mock.lastCall?.[0].time).toBeGreaterThan(0.5)
    setVisible(false)
    expect(frames.size).toBe(0)
    rerender(<TechnologyScene {...labels} progress={0} reducedMotion />)
    setVisible(true)
    advanceFrame(1200)
    expect(frames.size).toBe(0)
  })

  it('exposes an explicit motion choice without changing the preference on its own', async () => {
    const choose = vi.fn()
    const { rerender } = render(<TechnologyScene {...labels} progress={0} reducedMotion motionLabel="Enable motion" motionEnabled={false} onMotionToggle={choose} />)
    await startScene()
    const button = screen.getByRole('button', { name: 'Enable motion' })
    expect(button).toHaveAttribute('aria-pressed', 'false')
    expect(choose).not.toHaveBeenCalled()
    await userEvent.click(button)
    expect(choose).toHaveBeenCalledOnce()
    rerender(<TechnologyScene {...labels} progress={0} reducedMotion={false} motionLabel="Reduce motion" motionEnabled onMotionToggle={choose} />)
    expect(screen.getByRole('button', { name: 'Reduce motion' })).toHaveAttribute('aria-pressed', 'true')
    expect(engine.create).toHaveBeenCalledOnce()
  })

  it('distinguishes a short physical-screen click, a drag and a character hit, with modal focus and keyboard return', async () => {
    const toggle = vi.fn()
    const props = { ...labels, progress: 0.25, reducedMotion: true, expandLabel: 'Inspect screen', collapseLabel: 'Close inspection', onToggleExpanded: toggle }
    const { rerender } = render(<TechnologyScene {...props} />)
    const world = await startScene()
    let viewer = screen.getByRole('group', { name: labels.dragLabel })
    engine.hit = 'screen'
    fireEvent.pointerDown(viewer, { pointerId: 11, pointerType: 'mouse', button: 0, clientX: 40, clientY: 40 })
    fireEvent.pointerUp(viewer, { pointerId: 11, pointerType: 'mouse', button: 0, clientX: 42, clientY: 42 })
    expect(toggle).toHaveBeenCalledOnce()
    toggle.mockClear()
    fireEvent.pointerDown(viewer, { pointerId: 12, pointerType: 'mouse', button: 0, clientX: 40, clientY: 40 })
    fireEvent.pointerMove(viewer, { pointerId: 12, pointerType: 'mouse', clientX: 80, clientY: 40 })
    fireEvent.pointerUp(viewer, { pointerId: 12, pointerType: 'mouse', clientX: 80, clientY: 40 })
    expect(toggle).not.toHaveBeenCalled()
    engine.hit = 'mascot'
    fireEvent.pointerDown(viewer, { pointerId: 13, pointerType: 'mouse', button: 0, clientX: 40, clientY: 40 })
    fireEvent.pointerUp(viewer, { pointerId: 13, pointerType: 'mouse', clientX: 40, clientY: 40 })
    advanceFrame(96)
    expect(world.render.mock.lastCall?.[0].companionReaction).toBe(1)
    expect(world.render.mock.lastCall?.[0].reaction).toBe(0)
    expect(toggle).not.toHaveBeenCalled()
    const inspect = vi.fn()
    const physicalTarget = { id: 'conecta-kanban' } as const
    engine.hit = physicalTarget
    rerender(<TechnologyScene {...props} onInspect={inspect} />)
    fireEvent.pointerDown(viewer, { pointerId: 14, pointerType: 'mouse', button: 0, clientX: 40, clientY: 40 })
    fireEvent.pointerUp(viewer, { pointerId: 14, pointerType: 'mouse', clientX: 40, clientY: 40 })
    expect(inspect).toHaveBeenCalledWith(physicalTarget)
    expect(toggle).not.toHaveBeenCalled()
    const trigger = screen.getByRole('button', { name: 'Inspect screen' })
    trigger.focus()
    rerender(<TechnologyScene {...props} expanded inspectionTarget={physicalTarget} />)
    advanceFrame(112)
    expect(world.render.mock.lastCall?.[0].inspectionTarget).toEqual(physicalTarget)
    viewer = screen.getByRole('dialog', { name: 'Inspect screen' })
    expect(viewer).toHaveFocus()
    fireEvent.keyDown(viewer, { key: 'Escape' })
    expect(toggle).toHaveBeenCalledOnce()
    rerender(<TechnologyScene {...props} expanded={false} />)
    expect(trigger).toHaveFocus()
  })

  it('closes inspection on a short outside click, while a drag that returns to its origin never closes it', async () => {
    const close = vi.fn()
    render(<TechnologyScene {...labels} progress={0.25} reducedMotion expanded expandLabel="Inspect" onToggleExpanded={close} inspectionTarget={{ id: 'conecta-kanban' }} />)
    await startScene()
    const viewer = screen.getByRole('dialog', { name: 'Inspect' })
    engine.hit = null
    fireEvent.pointerDown(viewer, { pointerId: 20, pointerType: 'mouse', button: 0, clientX: 30, clientY: 30 })
    fireEvent.pointerUp(viewer, { pointerId: 20, pointerType: 'mouse', clientX: 32, clientY: 32 })
    expect(close).toHaveBeenCalledOnce(); close.mockClear()
    fireEvent.pointerDown(viewer, { pointerId: 21, pointerType: 'mouse', button: 0, clientX: 30, clientY: 30 })
    fireEvent.pointerMove(viewer, { pointerId: 21, pointerType: 'mouse', clientX: 100, clientY: 30 })
    fireEvent.pointerMove(viewer, { pointerId: 21, pointerType: 'mouse', clientX: 30, clientY: 30 })
    fireEvent.pointerUp(viewer, { pointerId: 21, pointerType: 'mouse', clientX: 30, clientY: 30 })
    expect(close).not.toHaveBeenCalled()
  })

  it('never keeps a previous chapter on screen after fast navigation to closing or launch', async () => {
    const { rerender } = render(<TechnologyScene {...labels} progress={0.55} reducedMotion={false} />)
    const world = await startScene()
    rerender(<TechnologyScene {...labels} progress={0.98} reducedMotion={false} />)
    advanceFrame(64)
    expect(world.render.mock.lastCall?.[0].progress).toBe(0.98)
    rerender(<TechnologyScene {...labels} progress={0.85} reducedMotion={false} />)
    advanceFrame(80)
    expect(world.render.mock.lastCall?.[0].progress).toBe(0.85)
  })

  it('makes the reduced-motion arrival an explicit opt-in instead of a replay that stays static', async () => {
    const choose = vi.fn()
    render(<TechnologyScene {...labels} progress={0.85} reducedMotion reducedStatusLabel="Reduced motion" reactLabel="Animate arrival" onMotionToggle={choose} motionEnabled={false} />)
    await startScene()
    expect(screen.getByText('Reduced motion')).toBeVisible()
    expect(choose).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Animate arrival' }))
    expect(choose).toHaveBeenCalledOnce()
  })

  it('keeps controls outside the masked canvas and page-copy stacking context', async () => {
    render(<><div id="scene-control-test" /><TechnologyScene {...labels} progress={0} reducedMotion controlsPortalId="scene-control-test" /></>)
    const reset = screen.getByRole('button', { name: labels.resetLabel })
    await waitFor(() => expect(document.getElementById('scene-control-test')).toContainElement(reset))
    expect(reset.closest('.tc-scene')).toBeNull()
  })
})

describe('physical technology assembly', () => {
  it('changes real geometry between mounted, intake, explanation and deployed chapters', async () => {
    const { createTechnologyAssembly } = await vi.importActual<typeof import('@/components/experience/technology-world')>('@/components/experience/technology-world')
    const assembly = createTechnologyAssembly()
    const part = (name: string) => {
      const value = assembly.group.getObjectByName(name)
      if (!value) throw new Error(`Missing mechanical part: ${name}`)
      return value
    }
    const dimensions = (progress: number) => {
      assembly.setFrame({ progress, yaw: 0, pitch: 0, time: 0, animate: false })
      assembly.group.updateMatrixWorld(true)
      const bounds = new Box3()
      assembly.group.traverseVisible((object) => { if (object instanceof Mesh) bounds.union(new Box3().setFromObject(object)) })
      return bounds.getSize(new Vector3())
    }
    const mounted = dimensions(0)
    const mountedCore = part('processing-core').position.clone()
    const intake = dimensions(0.34)
    expect(part('processing-core').position.distanceTo(mountedCore)).toBeGreaterThan(0.6)
    expect(part('explanation-left').visible).toBe(false)
    dimensions(0.64)
    expect(part('explanation-left').visible).toBe(true)
    expect(part('explanation-right').visible).toBe(true)
    expect(Math.abs(part('explanation-left').rotation.y)).toBeLessThan(0.3)
    const explaining = dimensions(0.64)
    const deployed = dimensions(0.94)
    expect(intake.distanceTo(mounted)).toBeGreaterThan(0.4)
    expect(part('chassis-1').scale.y).toBeLessThan(0.2)
    expect(part('chassis-2').scale.y).toBeLessThan(0.2)
    expect(deployed.distanceTo(explaining)).toBeGreaterThan(0.6)
    assembly.dispose()
  })

  it('releases every geometry and material once even when meshes share them', async () => {
    const { createTechnologyAssembly } = await vi.importActual<typeof import('@/components/experience/technology-world')>('@/components/experience/technology-world')
    const assembly = createTechnologyAssembly()
    const resources = new Set<BufferGeometry | Material>()
    assembly.group.traverse((object) => {
      if (object instanceof Mesh) {
        resources.add(object.geometry)
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) resources.add(material)
      }
    })
    const disposed = new Map<object, number>()
    resources.forEach((resource) => resource.addEventListener('dispose', () => disposed.set(resource, (disposed.get(resource) || 0) + 1)))
    expect(resources.size).toBeGreaterThan(8)
    assembly.dispose()
    assembly.dispose()
    expect(disposed.size).toBe(resources.size)
    expect([...disposed.values()].every((count) => count === 1)).toBe(true)
  })
})
