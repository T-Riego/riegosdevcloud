import { useEffect } from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { TechnologyScene, type TechnologySceneProps } from '@/components/experience/TechnologyScene'

const state = vi.hoisted(() => ({ render: vi.fn(), resize: vi.fn(), dispose: vi.fn(), reset: vi.fn(), rotate: vi.fn(), getScreenProjection: vi.fn() }))
vi.mock('@/components/experience/technology-world', () => ({ createTechnologyWorld: () => ({ canvas: document.createElement('canvas'), render: state.render, resize: state.resize, dispose: state.dispose }) }))
vi.mock('@/components/experience/LocalNotebookViewer', () => ({ LocalNotebookViewer: ({ active, visible, onReady, onController }: { active: boolean; visible: boolean; onReady: (ready: boolean) => void; onController: (value: unknown) => void }) => {
  useEffect(() => { onReady(active && visible); onController(active && visible ? state : null) }, [active, visible, onReady, onController])
  return null
} }))
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

async function touchScene(extra: Partial<TechnologySceneProps> = {}) {
  vi.clearAllMocks()
  let intersect!: IntersectionObserverCallback
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key))
  vi.stubGlobal('IntersectionObserver', class { constructor(callback: IntersectionObserverCallback) { intersect = callback } observe() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  vi.stubGlobal('PointerEvent', class extends MouseEvent {
    pointerId: number; pointerType: string; isPrimary: boolean
    constructor(type: string, init: PointerEventInit = {}) { super(type, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; this.isPrimary = true }
  })
  const captures = new Set<number>()
  const capture = vi.fn((pointerId: number) => captures.add(pointerId))
  Object.defineProperty(HTMLElement.prototype, 'setPointerCapture', { configurable: true, value: capture })
  Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', { configurable: true, value: (pointerId: number) => captures.has(pointerId) })
  Object.defineProperty(HTMLElement.prototype, 'releasePointerCapture', { configurable: true, value: (pointerId: number) => captures.delete(pointerId) })
  const inspect = vi.fn()
  const renderScene = (values: Partial<TechnologySceneProps> = {}) => <TechnologyScene enableNotebookViewer progress={0} reducedMotion={false} dragLabel="Touch notebook" resetLabel="Reset notebook" fallbackLabel="Notebook fallback" onInspect={inspect} {...extra} {...values} />
  const mounted = render(renderScene())
  const advance = (time: number) => act(() => { const batch = [...frames.values()]; frames.clear(); batch.forEach(callback => callback(time)) })
  act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
  advance(16)
  await waitFor(() => expect(state.resize).toHaveBeenCalled())
  for (let index = 2; index < 12; index++) advance(index * 16)
  return { viewer: screen.getByRole('group', { name: 'Touch notebook' }), capture, captures, inspect, advance, rerender: (values: Partial<TechnologySceneProps>) => mounted.rerender(renderScene(values)) }
}

it('passes the current real display projection to the shared world without changing notebook pose, and stops sampling in inspection', async () => {
  const projection = { frontFacing: true, corners: [{ x: 700, y: 150 }, { x: 1000, y: 120 }, { x: 1010, y: 360 }, { x: 690, y: 400 }] }
  state.getScreenProjection.mockReturnValue(projection)
  try {
    const f = await touchScene()
    expect(state.render.mock.lastCall![0].notebookScreen).toBe(projection)
    expect(state.rotate).not.toHaveBeenCalled()
    const turned = { ...projection, corners: projection.corners.map(point => ({ x: point.x - 20, y: point.y + 5 })) }
    state.getScreenProjection.mockReturnValue(turned)
    f.rerender({ progress: 0.08 }); f.advance(256)
    expect(state.render.mock.lastCall![0].notebookScreen).toBe(turned)
    const reads = state.getScreenProjection.mock.calls.length
    f.rerender({ progress: 0.08, expanded: true, inspectionTarget: { id: 'notebook' }, expandLabel: 'Inspect notebook' }); f.advance(304)
    expect(state.render.mock.lastCall![0].notebookScreen).toBeUndefined()
    expect(state.getScreenProjection).toHaveBeenCalledTimes(reads)
  } finally { state.getScreenProjection.mockReturnValue(undefined) }
})

it('owns a mouse drag on the notebook surface without starting document selection while leaving copy selectable', async () => {
  const { viewer, advance } = await touchScene()
  const copy = document.createElement('p'); copy.textContent = 'Copy remains selectable'; document.body.append(copy)
  const selection = window.getSelection()!; selection.removeAllRanges()
  const down = new PointerEvent('pointerdown', { pointerType: 'mouse', clientX: 100, clientY: 120, button: 0, bubbles: true, cancelable: true })
  const allowed = fireEvent(viewer, down)
  // Emulate the browser's default selection only if pointerdown was not cancelled.
  if (allowed) { const range = document.createRange(); range.selectNodeContents(copy); selection.addRange(range) }
  fireEvent.pointerMove(viewer, { pointerType: 'mouse', clientX: 160, clientY: 120 })
  fireEvent.pointerUp(viewer, { pointerType: 'mouse', clientX: 160, clientY: 120 })
  advance(256)
  expect(selection.toString()).toBe('')
  expect(down.defaultPrevented).toBe(true)
  const copyDown = new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, bubbles: true, cancelable: true })
  expect(fireEvent(copy, copyDown)).toBe(true)
  const range = document.createRange(); range.selectNodeContents(copy)
  expect(copyDown.defaultPrevented).toBe(false)
  expect(range.toString()).toBe('Copy remains selectable')
  selection.removeAllRanges(); copy.remove()
})

it('leaves links and playback/credit buttons actionable inside the viewer instead of capturing their pointer', async () => {
  const { viewer, capture } = await touchScene()
  for (const tag of ['a', 'button']) {
    const control = document.createElement(tag), click = vi.fn()
    control.textContent = tag === 'a' ? 'Studioclip / Sketchfab' : 'Pause screen'
    control.addEventListener('click', click); viewer.append(control)
    const down = new PointerEvent('pointerdown', { pointerType: 'mouse', button: 0, bubbles: true, cancelable: true })
    expect(fireEvent(control, down)).toBe(true)
    fireEvent.click(control)
    expect(click).toHaveBeenCalledTimes(1)
  }
  expect(capture).not.toHaveBeenCalled()
})

it('offers a pause on the collapsed hero and preserves its state when the same notebook opens in inspection', async () => {
  const toggle = vi.fn()
  const { rerender } = await touchScene({ notebookPlaying: true, onToggleNotebookPlayback: toggle, inspectionPlayLabel: 'Play screen', inspectionPauseLabel: 'Pause screen' })
  fireEvent.click(screen.getByRole('button', { name: 'Pause screen' }))
  expect(toggle).toHaveBeenCalledTimes(1)
  rerender({ notebookPlaying: false })
  expect(screen.getByRole('button', { name: 'Play screen' })).toHaveAttribute('aria-pressed', 'false')
  rerender({ notebookPlaying: false, expanded: true, inspectionTarget: { id: 'notebook' }, expandLabel: 'Inspect notebook' })
  expect(screen.getByRole('button', { name: 'Play screen' })).toHaveAttribute('aria-pressed', 'false')
})

it('leaves a vertical touch swipe uncaptured for native page scrolling and does not open inspection', async () => {
  const { viewer, capture, inspect } = await touchScene()
  fireEvent.pointerDown(viewer, { clientX: 170, clientY: 230 })
  fireEvent.pointerMove(viewer, { clientX: 171, clientY: 50 })
  fireEvent.pointerUp(viewer, { clientX: 171, clientY: 50 })
  expect(capture).not.toHaveBeenCalled()
  expect(state.rotate).not.toHaveBeenCalled()
  expect(inspect).not.toHaveBeenCalled()
})

it('rotates the official notebook on an intentional horizontal touch drag without rotating the native world or opening zoom', async () => {
  const { viewer, capture, captures, inspect, advance } = await touchScene()
  fireEvent.pointerDown(viewer, { clientX: 80, clientY: 120 })
  fireEvent.pointerMove(viewer, { clientX: 140, clientY: 125 })
  fireEvent.pointerUp(viewer, { clientX: 145, clientY: 125 })
  advance(256)
  expect(capture).toHaveBeenCalledTimes(1)
  expect(state.rotate).toHaveBeenCalledTimes(1)
  expect(state.rotate.mock.lastCall![0]).toBeCloseTo(0.54)
  expect(state.rotate.mock.lastCall![1]).toBeCloseTo(0.03)
  expect(captures.size).toBe(0)
  expect(inspect).not.toHaveBeenCalled()
  expect(state.render).toHaveBeenLastCalledWith(expect.objectContaining({ yaw: 0, pitch: 0 }))
})

it('opens the ready official notebook from a short touch tap even though the native procedural hit target is hidden', async () => {
  const { viewer, inspect } = await touchScene()
  fireEvent.pointerDown(viewer, { clientX: 150, clientY: 120 })
  fireEvent.pointerUp(viewer, { clientX: 152, clientY: 120 })
  expect(inspect).toHaveBeenCalledTimes(1)
  expect(inspect).toHaveBeenCalledWith({ id: 'notebook' })
  expect(state.rotate).not.toHaveBeenCalled()
})

it('hands keyboard/reset to the local model while retaining the independent continuous backdrop clock', async () => {
  let intersect!: IntersectionObserverCallback
  const frames = new Map<number, FrameRequestCallback>()
  let id = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', (key: number) => frames.delete(key))
  vi.stubGlobal('IntersectionObserver', class { constructor(callback: IntersectionObserverCallback) { intersect = callback } observe() {} disconnect() {} })
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
  render(<TechnologyScene enableNotebookViewer progress={0} reducedMotion={false} dragLabel="Rotate notebook" resetLabel="Reset notebook" fallbackLabel="Notebook fallback" />)
  const advance = (time: number) => act(() => { const batch = [...frames.values()]; frames.clear(); batch.forEach(callback => callback(time)) })
  act(() => intersect([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver))
  advance(16)
  await waitFor(() => expect(state.resize).toHaveBeenCalled())
  for (let index = 2; index < 24; index++) advance(index * 16)
  expect(state.render).toHaveBeenLastCalledWith(expect.objectContaining({ externalNotebookReady: true }))
  expect(frames.size).toBe(1)
  fireEvent.keyDown(screen.getByRole('group', { name: 'Rotate notebook' }), { key: 'ArrowRight' })
  expect(state.rotate).toHaveBeenCalledWith(0.16, 0)
  fireEvent.click(screen.getByRole('button', { name: 'Reset notebook' }))
  expect(state.reset).toHaveBeenCalledTimes(1)
})
