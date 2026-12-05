import { act, fireEvent, render, waitFor } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocalNotebookViewer } from '@/components/experience/LocalNotebookViewer'

const mock = vi.hoisted(() => ({
  create: vi.fn(),
  world: { setActive: vi.fn(), setVideo: vi.fn(), inspect: vi.fn(), rotate: vi.fn(), reset: vi.fn(), dispose: vi.fn() },
}))
vi.mock('@/components/experience/local-notebook-world', () => ({ createLocalNotebookWorld: mock.create }))
let frames: Map<number, FrameRequestCallback>, next: number, hidden: boolean
const props = () => ({ active: true, visible: true, reducedMotion: false, sourceVideo: document.createElement('video'), expanded: false, onReady: vi.fn(), onInspect: vi.fn(), onClose: vi.fn(), onInteraction: vi.fn() })
function paint() { act(() => { const batch = [...frames.values()]; frames.clear(); batch.forEach(callback => callback(16)) }) }
beforeEach(() => {
  vi.clearAllMocks(); frames = new Map(); next = 0; hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frames.set(++next, callback); return next })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
  vi.stubGlobal('fetch', vi.fn())
  mock.create.mockResolvedValue(mock.world)
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined }) })

describe('locally owned progressive notebook', () => {
  it('has no iframe, external SDK or eager model request and initializes only after a visible first paint', async () => {
    const p = props()
    const html = renderToStaticMarkup(<LocalNotebookViewer {...p} />)
    expect(html).not.toMatch(/<iframe|<script|sketchfab|studioclip|\.glb|\.mp4/i)
    const { rerender, container } = render(<LocalNotebookViewer {...p} active={false} />)
    paint(); expect(mock.create).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled()
    rerender(<LocalNotebookViewer {...p} />)
    expect(mock.create).not.toHaveBeenCalled()
    paint()
    await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    expect(mock.create).toHaveBeenCalledWith(expect.any(HTMLElement), expect.objectContaining({ video: p.sourceVideo, asset: '/Imagens/vitrine/riegos-notebook.glb' }))
    expect(container.querySelector('iframe,script')).toBeNull()
    expect(container.textContent).not.toMatch(/sketchfab|studioclip/i)
  })

  it('borrows exactly the existing decoder and releases its own renderer without touching video playback', async () => {
    const p = props(), play = vi.spyOn(p.sourceVideo, 'play'), pause = vi.spyOn(p.sourceVideo, 'pause')
    const { unmount } = render(<LocalNotebookViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    expect(mock.create.mock.calls[0][1].video).toBe(p.sourceVideo)
    unmount()
    expect(mock.world.dispose).toHaveBeenCalledTimes(1)
    expect(play).not.toHaveBeenCalled(); expect(pause).not.toHaveBeenCalled()
    expect(p.sourceVideo.getAttribute('src')).toBeNull()
  })

  it('suspends when hidden or outside the hero and resumes the same loaded instance', async () => {
    const p = props(), { rerender } = render(<LocalNotebookViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    hidden = true; act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(mock.world.setActive).toHaveBeenLastCalledWith(false)
    expect(p.onReady).toHaveBeenLastCalledWith(false)
    hidden = false; act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(mock.world.setActive).toHaveBeenLastCalledWith(true)
    rerender(<LocalNotebookViewer {...p} active={false} />)
    expect(mock.world.setActive).toHaveBeenLastCalledWith(false)
    expect(mock.create).toHaveBeenCalledTimes(1)
  })

  it('does not load the model under reduced motion or data saving', () => {
    const p = props(), { rerender } = render(<LocalNotebookViewer {...p} reducedMotion />)
    paint(); expect(mock.create).not.toHaveBeenCalled()
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true, effectiveType: '4g' } })
    rerender(<LocalNotebookViewer {...p} />); paint()
    expect(mock.create).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled()
  })

  it('opens inspection on the local hardware and closes only on an outside pick while preserving focus and camera return', async () => {
    const p = props(), { rerender } = render(<LocalNotebookViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    const options = mock.create.mock.calls[0][1]
    act(() => options.onPick('screen')); expect(p.onInspect).toHaveBeenCalledTimes(1)
    act(() => options.onPick('outside')); expect(p.onClose).not.toHaveBeenCalled()
    rerender(<LocalNotebookViewer {...p} expanded />)
    expect(mock.world.inspect).toHaveBeenLastCalledWith(true, false)
    act(() => options.onPick('outside')); expect(p.onClose).toHaveBeenCalledTimes(1)
    act(() => options.onInteraction()); expect(p.onInteraction).toHaveBeenCalled()
    rerender(<LocalNotebookViewer {...p} />)
    expect(mock.world.inspect).toHaveBeenLastCalledWith(false, false)
  })

  it('keeps the native owned fallback on loader failure, with no external fallback request', async () => {
    const p = props()
    mock.create.mockRejectedValue(new Error('GLB unavailable'))
    const { container } = render(<LocalNotebookViewer {...p} />); paint()
    await waitFor(() => expect(container.querySelector('[data-notebook-viewer-status="fallback"]')).not.toBeNull())
    expect(p.onReady).not.toHaveBeenCalledWith(true)
    expect(container.querySelector('iframe,script')).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('returns to its native fallback after a local context failure without starting a remote viewer', async () => {
    const p = props(), { container } = render(<LocalNotebookViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    act(() => mock.create.mock.calls[0][1].onError(new Error('Context lost')))
    expect(p.onReady).toHaveBeenLastCalledWith(false)
    expect(mock.world.setActive).toHaveBeenLastCalledWith(false)
    expect(container.querySelector('[data-notebook-viewer-status="fallback"]')).not.toBeNull()
    expect(container.querySelector('iframe,script')).toBeNull()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('aborts and disposes a late loader completion after unmount instead of publishing stale readiness', async () => {
    const p = props()
    let resolve!: (value: typeof mock.world) => void
    mock.create.mockReturnValue(new Promise(done => { resolve = done }))
    const { unmount } = render(<LocalNotebookViewer {...p} />); paint()
    await waitFor(() => expect(mock.create).toHaveBeenCalled())
    const signal = mock.create.mock.calls[0][1].signal as AbortSignal
    unmount(); expect(signal.aborted).toBe(true)
    await act(async () => resolve(mock.world))
    expect(mock.world.dispose).toHaveBeenCalledTimes(1)
    expect(p.onReady).not.toHaveBeenCalledWith(true)
  })

  it('keeps local pointer ownership from bubbling into the parent scene a second time', async () => {
    const p = props(), down = vi.fn(), move = vi.fn(), up = vi.fn()
    const { container } = render(<div onPointerDown={down} onPointerMove={move} onPointerUp={up}><LocalNotebookViewer {...p} /></div>)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    const surface = container.querySelector('[data-local-notebook-surface]')!
    fireEvent.pointerDown(surface); fireEvent.pointerMove(surface); fireEvent.pointerUp(surface)
    expect(down).not.toHaveBeenCalled(); expect(move).not.toHaveBeenCalled(); expect(up).not.toHaveBeenCalled()
  })
})
