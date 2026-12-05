import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createNotebookFrameBridge, type NotebookFrameBridge, type NotebookFrameDone } from '@/components/experience/notebook-frame-bridge'

let hidden = false
let clock = 0
let rafId = 0
let rafs: Map<number, FrameRequestCallback>
const bridges: NotebookFrameBridge[] = []
function advance(ms: number) { clock += ms; vi.advanceTimersByTime(ms) }

function fixture(rvfc = true, ready = true) {
  const video = document.createElement('video'); video.src = '/owned-video.mp4'; document.body.appendChild(video)
  let currentTime = 0, readyState = ready ? 2 : 0, seeking = false, nextId = 0
  const callbacks = new Map<number, VideoFrameRequestCallback>()
  const request = vi.fn((callback: VideoFrameRequestCallback) => { const id = nextId++; callbacks.set(id, callback); return id })
  const cancel = vi.fn((id: number) => callbacks.delete(id))
  Object.defineProperties(video, {
    currentTime: { configurable: true, get: () => currentTime }, readyState: { configurable: true, get: () => readyState },
    videoWidth: { configurable: true, value: 1280 }, videoHeight: { configurable: true, value: 720 }, seeking: { configurable: true, get: () => seeking },
    requestVideoFrameCallback: { configurable: true, value: rvfc ? request : undefined }, cancelVideoFrameCallback: { configurable: true, value: rvfc ? cancel : undefined },
  })
  const times: number[] = []
  const draw = vi.fn(() => { times.push(currentTime) })
  const context = { drawImage: draw } as unknown as CanvasRenderingContext2D
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context)
  const encode = vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockImplementation(() => `data:image/jpeg;base64,frame-${times.at(-1)}`)
  const pending: NotebookFrameDone[] = []
  const upload = vi.fn((_uri: string, done: NotebookFrameDone) => { pending.push(done) })
  const onError = vi.fn()
  const bridge = createNotebookFrameBridge({ video, upload, onError })
  bridges.push(bridge)
  return { video, bridge, callbacks, request, cancel, upload, pending, draw, encode, times, onError,
    setTime(time: number) { currentTime = time }, setReady(value: boolean) { readyState = value ? 2 : 0 }, setSeeking(value: boolean) { seeking = value },
    frame(time: number) { currentTime = time; const first = callbacks.entries().next().value; if (!first) return; callbacks.delete(first[0]); first[1](clock, { mediaTime: time, presentedFrames: nextId } as VideoFrameCallbackMetadata) },
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  hidden = false; clock = 0; rafId = 0; rafs = new Map()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(performance, 'now').mockImplementation(() => clock)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { const id = rafId++; rafs.set(id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', vi.fn((id: number) => rafs.delete(id)))
})
afterEach(() => { bridges.splice(0).forEach(bridge => bridge.dispose()); document.body.replaceChildren(); vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers() })

describe('notebook video frame bridge', () => {
  it('captures a JPEG only when active and never owns source or playback', () => {
    const f = fixture()
    expect(f.upload).not.toHaveBeenCalled()
    f.bridge.setActive(true)
    expect(f.draw).toHaveBeenCalledWith(f.video, 0, 0, 640, 360)
    expect(f.encode).toHaveBeenCalledWith('image/jpeg', expect.any(Number))
    expect(f.upload).toHaveBeenCalledTimes(1)
    expect(f.video).toHaveAttribute('src', '/owned-video.mp4')
    expect(document.querySelectorAll('video')).toHaveLength(1)
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled(); expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled(); expect(HTMLMediaElement.prototype.load).not.toHaveBeenCalled()
  })
  it('waits for a ready, non-seeking frame and ignores repeated media times', () => {
    const f = fixture(true, false)
    f.bridge.setActive(true); f.frame(0.04)
    expect(f.upload).not.toHaveBeenCalled()
    f.setReady(true); f.setSeeking(true); f.frame(0.08)
    expect(f.upload).not.toHaveBeenCalled()
    f.setSeeking(false); f.frame(0.12)
    expect(f.upload).toHaveBeenCalledTimes(1)
    f.pending[0](); advance(100); f.frame(0.12)
    expect(f.upload).toHaveBeenCalledTimes(1)
  })
  it('throttles to 25 Hz and drains the latest decoded frame even when no later frame arrives', () => {
    const f = fixture(); f.bridge.setActive(true); f.pending[0]()
    advance(10); f.frame(0.04); advance(10); f.frame(0.08)
    expect(f.upload).toHaveBeenCalledTimes(1)
    advance(20)
    expect(f.upload).toHaveBeenCalledTimes(2)
    expect(f.times).toEqual([0, 0.08])
  })
  it('keeps exactly one upload in flight and encodes only the newest pending frame', () => {
    const f = fixture(); f.bridge.setActive(true)
    advance(20); f.frame(0.04); advance(20); f.frame(0.08); advance(20); f.frame(0.12)
    expect(f.upload).toHaveBeenCalledTimes(1)
    expect(f.draw).toHaveBeenCalledTimes(1)
    f.pending[0]()
    expect(f.upload).toHaveBeenCalledTimes(2)
    expect(f.times).toEqual([0, 0.12])
  })
  it('cancels RVFC id zero and rejects a callback from a previous activation', () => {
    const f = fixture(); f.bridge.setActive(true); f.pending[0]()
    const old = f.callbacks.get(0)!
    f.bridge.setActive(false)
    expect(f.cancel).toHaveBeenCalledWith(0)
    f.setTime(0.2); advance(50); f.bridge.setActive(true)
    old(clock, { mediaTime: 0.9 } as VideoFrameCallbackMetadata)
    expect(f.times).toEqual([0, 0.2])
  })
  it('retains the physical upload reservation across pause/resume and ignores a stale ACK error', () => {
    const f = fixture(); f.bridge.setActive(true)
    f.bridge.setActive(false); f.setTime(0.3); advance(100); f.bridge.setActive(true)
    expect(f.upload).toHaveBeenCalledTimes(1)
    f.pending[0](new Error('old session'))
    expect(f.onError).not.toHaveBeenCalled()
    expect(f.upload).toHaveBeenCalledTimes(2)
    expect(f.times).toEqual([0, 0.3])
    f.pending[0]()
    expect(f.upload).toHaveBeenCalledTimes(2)
  })
  it('cancels callbacks and throttle timers while hidden, then resumes using the current frame', () => {
    const f = fixture(); f.bridge.setActive(true); f.pending[0]()
    advance(10); f.frame(0.04)
    hidden = true; document.dispatchEvent(new Event('visibilitychange'))
    expect(f.callbacks.size).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
    advance(100)
    expect(f.upload).toHaveBeenCalledTimes(1)
    hidden = false; document.dispatchEvent(new Event('visibilitychange'))
    expect(f.times).toEqual([0, 0.04])
  })
  it('uses RAF without RVFC, skips unchanged frames and also cancels RAF id zero', () => {
    const f = fixture(false); f.bridge.setActive(true); f.pending[0]()
    f.bridge.setActive(false)
    expect(cancelAnimationFrame).toHaveBeenCalledWith(0)
    advance(50); f.setTime(0.1); f.bridge.setActive(true); f.pending[1]()
    let callbacks = [...rafs.values()]; rafs.clear(); callbacks.forEach(callback => callback(clock))
    expect(f.upload).toHaveBeenCalledTimes(2)
    advance(50); f.setTime(0.2); callbacks = [...rafs.values()]; rafs.clear(); callbacks.forEach(callback => callback(clock))
    expect(f.times).toEqual([0, 0.1, 0.2])
  })
  it.each(['taint', 'encoder', 'upload throw', 'upload ack'])('reports %s once and never spins an error loop', failure => {
    const f = fixture()
    if (failure === 'taint') f.draw.mockImplementation(() => { throw new DOMException('Tainted', 'SecurityError') })
    if (failure === 'encoder') f.encode.mockImplementation(() => { throw new Error('Encoder failed') })
    if (failure === 'upload throw') f.upload.mockImplementation(() => { throw new Error('Upload failed') })
    f.bridge.setActive(true)
    if (failure === 'upload ack') f.pending[0](new Error('SDK failed'))
    f.bridge.setActive(true); f.bridge.setActive(true); advance(1000)
    expect(f.onError).toHaveBeenCalledTimes(1)
    expect(f.callbacks.size).toBe(0)
    expect(rafs.size).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('disposes timers and pending callbacks without touching the owned video or reacting to a late ACK', () => {
    const f = fixture(); f.bridge.setActive(true)
    const stale = [...f.callbacks.values()][0]
    f.bridge.dispose(); f.bridge.dispose()
    stale?.(clock, { mediaTime: 0.8 } as VideoFrameCallbackMetadata)
    f.pending[0](new Error('late'))
    f.bridge.setActive(true); advance(100)
    expect(f.upload).toHaveBeenCalledTimes(1)
    expect(f.onError).not.toHaveBeenCalled()
    expect(f.callbacks.size).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
    expect(f.video).toHaveAttribute('src', '/owned-video.mp4')
    expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled()
  })
})
