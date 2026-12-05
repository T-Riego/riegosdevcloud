import { act, render, screen, waitFor } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NotebookModelViewer } from '@/components/experience/NotebookModelViewer'

const mock = vi.hoisted(() => ({
  create: vi.fn(), bridge: vi.fn(),
  viewer: { upload: vi.fn(), setActive: vi.fn(), inspect: vi.fn(), rotate: vi.fn(), reset: vi.fn(), dispose: vi.fn() },
  frames: { setActive: vi.fn(), dispose: vi.fn() },
}))
vi.mock('@/components/experience/sketchfab-notebook-adapter', () => ({ createSketchfabNotebookAdapter: mock.create, NOTEBOOK_MODEL_ID: 'original-model', NOTEBOOK_MODEL_URL: 'https://sketchfab.com/3d-models/original-model' }))
vi.mock('@/components/experience/notebook-frame-bridge', () => ({ createNotebookFrameBridge: mock.bridge }))
let callbacks: Map<number, FrameRequestCallback>, next: number, hidden: boolean
const props = () => ({ active: true, visible: true, reducedMotion: false, sourceVideo: document.createElement('video'), expanded: false, onReady: vi.fn(), onInspect: vi.fn(), onClose: vi.fn(), onInteraction: vi.fn() })
function paint() { act(() => { const batch = [...callbacks.values()]; callbacks.clear(); batch.forEach(callback => callback(16)) }) }
beforeEach(() => {
  vi.clearAllMocks(); callbacks = new Map(); next = 0; hidden = false
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { callbacks.set(++next, callback); return next })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => callbacks.delete(id))
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, blob: async () => new Blob(['poster'], { type: 'image/webp' }) })))
  mock.create.mockImplementation(async (frame: HTMLIFrameElement) => { frame.src = 'https://sketchfab.com/embed/original-model'; return mock.viewer })
  mock.bridge.mockReturnValue(mock.frames)
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined }) })

describe('progressive official notebook', () => {
  it('renders no iframe, remote SDK or media source in initial HTML and waits for its visible first paint', async () => {
    const p = props()
    expect(renderToStaticMarkup(<NotebookModelViewer {...p} />)).not.toMatch(/<iframe|<script|\.mp4/)
    const { rerender } = render(<NotebookModelViewer {...p} active={false} />)
    paint(); expect(mock.create).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled()
    rerender(<NotebookModelViewer {...p} />)
    expect(mock.create).not.toHaveBeenCalled()
    paint()
    await waitFor(() => expect(mock.create).toHaveBeenCalledTimes(1))
    expect(screen.getByTitle('Notebook 3D · Studioclip')).toBeVisible()
    await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    expect(screen.getByRole('link', { name: /Studioclip/ })).toHaveAttribute('href', 'https://sketchfab.com/3d-models/original-model')
  })

  it('waits for the adapter poster acknowledgement, borrows exactly the supplied video and cleans up without owning playback', async () => {
    const p = props(), play = vi.spyOn(p.sourceVideo, 'play'), pause = vi.spyOn(p.sourceVideo, 'pause')
    let resolve!: (value: typeof mock.viewer) => void
    mock.create.mockReturnValue(new Promise(value => { resolve = value }))
    const { unmount } = render(<NotebookModelViewer {...p} />)
    paint(); await waitFor(() => expect(mock.create).toHaveBeenCalled())
    expect(p.onReady).not.toHaveBeenCalledWith(true)
    await act(async () => resolve(mock.viewer))
    expect(mock.bridge).toHaveBeenCalledWith(expect.objectContaining({ video: p.sourceVideo }))
    expect(p.onReady).toHaveBeenLastCalledWith(true)
    unmount()
    expect(mock.viewer.dispose).toHaveBeenCalledTimes(1)
    expect(mock.frames.dispose).toHaveBeenCalledTimes(1)
    expect(play).not.toHaveBeenCalled(); expect(pause).not.toHaveBeenCalled()
  })

  it('stops uploads and the viewer when hidden or outside the hero and resumes the existing instance', async () => {
    const p = props(), { rerender } = render(<NotebookModelViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    hidden = true; act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(mock.viewer.setActive).toHaveBeenLastCalledWith(false)
    expect(mock.frames.setActive).toHaveBeenLastCalledWith(false)
    expect(p.onReady).toHaveBeenLastCalledWith(false)
    hidden = false; act(() => document.dispatchEvent(new Event('visibilitychange')))
    expect(mock.viewer.setActive).toHaveBeenLastCalledWith(true)
    rerender(<NotebookModelViewer {...p} active={false} />)
    expect(mock.viewer.setActive).toHaveBeenLastCalledWith(false)
    expect(mock.create).toHaveBeenCalledTimes(1)
  })

  it('keeps the fallback under reduced motion or data saving instead of loading an embed', async () => {
    const p = props(), { rerender } = render(<NotebookModelViewer {...p} reducedMotion />)
    paint(); expect(mock.create).not.toHaveBeenCalled(); expect(fetch).not.toHaveBeenCalled()
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true, effectiveType: '4g' } })
    rerender(<NotebookModelViewer {...p} />); paint()
    expect(mock.create).not.toHaveBeenCalled()
  })

  it('routes Screen to persistent inspection and outside clicks to closing, forwards interaction focus and restores camera', async () => {
    const p = props(), { rerender } = render(<NotebookModelViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    const options = mock.create.mock.calls[0][1]
    act(() => options.onPick('screen')); expect(p.onInspect).toHaveBeenCalledTimes(1)
    act(() => options.onPick('outside')); expect(p.onClose).not.toHaveBeenCalled()
    rerender(<NotebookModelViewer {...p} expanded />)
    expect(mock.viewer.inspect).toHaveBeenLastCalledWith(true, false)
    act(() => options.onPick('outside')); expect(p.onClose).toHaveBeenCalledTimes(1)
    act(() => options.onInteraction()); expect(p.onInteraction).toHaveBeenCalled()
    rerender(<NotebookModelViewer {...p} />)
    expect(mock.viewer.inspect).toHaveBeenLastCalledWith(false, false)
  })

  it('keeps procedural fallback on a failed or stale embed initialization', async () => {
    const p = props()
    mock.create.mockRejectedValue(new Error('SDK blocked'))
    render(<NotebookModelViewer {...p} />); paint()
    await waitFor(() => expect(document.querySelector('[data-notebook-viewer-status="fallback"]')).not.toBeNull())
    expect(p.onReady).not.toHaveBeenCalledWith(true)
    expect(mock.bridge).not.toHaveBeenCalled()
  })

  it('publishes acknowledged media time at most once a second without a React render for each frame', async () => {
    const p = props()
    let now = 1000
    vi.spyOn(performance, 'now').mockImplementation(() => now)
    mock.viewer.upload.mockImplementation((_uri: string, done: () => void) => done())
    const { container } = render(<NotebookModelViewer {...p} />)
    paint(); await waitFor(() => expect(p.onReady).toHaveBeenLastCalledWith(true))
    const host = container.querySelector('[data-notebook-viewer-status]')!
    const upload = mock.bridge.mock.calls[0][0].upload
    p.sourceVideo.currentTime = 1.25
    act(() => upload('frame1', vi.fn()))
    expect(host).toHaveAttribute('data-notebook-media-time', '1.250')
    expect(host).toHaveAttribute('data-notebook-frame-ack', '1')
    now += 50; p.sourceVideo.currentTime = 1.3
    act(() => upload('frame2', vi.fn()))
    expect(host).toHaveAttribute('data-notebook-frame-ack', '1')
    now += 1000; p.sourceVideo.currentTime = 2.3
    act(() => upload('frame3', vi.fn()))
    expect(host).toHaveAttribute('data-notebook-media-time', '2.300')
    expect(host).toHaveAttribute('data-notebook-frame-ack', '3')
    expect(mock.create).toHaveBeenCalledTimes(1)
  })
})
