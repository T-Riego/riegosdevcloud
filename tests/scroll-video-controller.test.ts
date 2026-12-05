import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createScrollVideoController, type ScrollVideoSnapshot } from '@/components/experience/scroll-video-controller'

let hidden = false
let clock = 0
let timers: Map<number, { at: number; callback: () => void }>
let timerId = 0
const controllers: Array<{ dispose: () => void }> = []

function fixture() {
  const video = document.createElement('video')
  document.body.appendChild(video)
  let duration = Number.NaN
  let readyState = 0
  let currentTime = 0
  let seeking = false
  const assignments: number[] = []
  const frames = vi.fn()
  const states = vi.fn<(snapshot: ScrollVideoSnapshot) => void>()
  Object.defineProperties(video, {
    duration: { configurable: true, get: () => duration },
    readyState: { configurable: true, get: () => readyState },
    currentSrc: { configurable: true, get: () => video.hasAttribute('src') ? new URL(video.getAttribute('src')!, document.baseURI).href : '' },
    currentTime: { configurable: true, get: () => currentTime, set: (value: number) => { assignments.push(value); currentTime = value; seeking = true } },
    seeking: { configurable: true, get: () => seeking },
  })
  const controller = createScrollVideoController(video, {
    src: '/Imagens/showreels/perse-3d.mp4', onFrame: frames, onState: states,
    now: () => clock,
    schedule: (callback, delay) => { const id = ++timerId; timers.set(id, { at: clock + delay, callback }); return id },
    cancel: id => { timers.delete(id) },
  })
  controllers.push(controller)
  return {
    controller, video, assignments, frames, states,
    metadata(length = 10) { duration = length; readyState = 1; video.dispatchEvent(new Event('loadedmetadata')) },
    decoded() { readyState = 2; seeking = false; video.dispatchEvent(new Event('loadeddata')) },
    finishSeek() { readyState = 2; seeking = false; video.dispatchEvent(new Event('seeked')) },
    resetResource() { duration = Number.NaN; readyState = 0; currentTime = 0; seeking = false },
    setCurrentSource(value: string) { Object.defineProperty(video, 'currentSrc', { configurable: true, get: () => value }) },
  }
}

function advance(ms: number) {
  clock += ms
  for (const [id, timer] of [...timers]) if (timer.at <= clock) { timers.delete(id); timer.callback() }
}

beforeEach(() => {
  hidden = false
  clock = 0
  timerId = 0
  timers = new Map()
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})

afterEach(() => {
  controllers.splice(0).forEach(controller => controller.dispose())
  document.body.replaceChildren()
  vi.restoreAllMocks()
})

describe('paused scroll video controller', () => {
  it('starts inspection playback at its selected time and pauses/resumes without reverting to scroll seek', () => {
    const f = fixture()
    f.controller.update(0.4, true, true)
    f.metadata(10); f.decoded()
    expect(f.assignments).toEqual([4])
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce()
    vi.mocked(HTMLMediaElement.prototype.pause).mockClear()
    f.controller.update(0.4, true, true, true)
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce()
    const seeks = f.assignments.length
    f.controller.update(0.7, true, true, true)
    expect(f.assignments).toHaveLength(seeks)
    f.controller.update(0.7, true, true, false)
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2)
    f.controller.update(0.7, false)
    expect(f.video).not.toHaveAttribute('src')
  })
  it('plays a visible hero screen muted, then releases playback before returning to scroll seek on the same element', async () => {
    const f = fixture()
    f.controller.update(0, true, true)
    f.metadata(8)
    f.decoded()
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce()
    expect(f.video.muted).toBe(true)
    expect(f.video.loop).toBe(true)
    expect(f.assignments).toEqual([])
    f.controller.update(0.5, true, false)
    f.metadata(8)
    expect(f.video.loop).toBe(false)
    expect(f.assignments.at(-1)).toBe(4)
    hidden = true
    document.dispatchEvent(new Event('visibilitychange'))
    expect(f.video).not.toHaveAttribute('src')
  })
  it('keeps the source absent until eligible and never calls normal playback', () => {
    const f = fixture()
    f.controller.update(0.4, false)
    expect(f.video).not.toHaveAttribute('src')
    f.controller.update(0.4, true)
    expect(f.video).toHaveAttribute('src', '/Imagens/showreels/perse-3d.mp4')
    expect(f.video.muted).toBe(true)
    expect(f.assignments).toEqual([])
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
    expect(f.states).toHaveBeenLastCalledWith({ state: 'loading', targetTime: 0, currentTime: 0 })
  })

  it('uses real metadata and seeks forward and backwards with an end margin', () => {
    const f = fixture()
    f.controller.update(0.8, true)
    f.metadata(10)
    expect(f.assignments).toEqual([8])
    f.finishSeek()
    advance(50)
    f.controller.update(0.2, true)
    expect(f.assignments).toEqual([8, 2])
    f.finishSeek()
    advance(50)
    f.controller.update(9, true)
    expect(f.assignments.at(-1)).toBeCloseTo(9.95)
    expect(f.frames).toHaveBeenCalledTimes(2)
  })

  it('coalesces the latest reverse target while a seek is in flight and throttles the next seek', () => {
    const f = fixture()
    f.controller.update(0.8, true)
    f.metadata()
    f.controller.update(0.9, true)
    f.controller.update(0.1, true)
    expect(f.assignments).toEqual([8])
    clock = 10
    f.finishSeek()
    expect(f.assignments).toEqual([8])
    expect(timers.size).toBe(1)
    f.controller.update(0.3, true)
    advance(35)
    expect(f.assignments).toEqual([8, 3])
    expect(timers.size).toBe(0)
    f.finishSeek()
    expect(f.states).toHaveBeenLastCalledWith({ state: 'ready', targetTime: 3, currentTime: 3 })
  })

  it('invalidates the decoded initial frame at progress zero without waiting for a no-op seek', () => {
    const f = fixture()
    f.controller.update(0, true)
    f.metadata()
    expect(f.assignments).toEqual([])
    f.decoded()
    expect(f.frames).toHaveBeenCalledWith(f.video)
    expect(f.states).toHaveBeenLastCalledWith({ state: 'ready', targetTime: 0, currentTime: 0 })
  })

  it('does not re-notify an unchanged decoded frame or state on every render update', () => {
    const f = fixture()
    f.controller.update(0, true)
    f.metadata()
    f.decoded()
    const calls = f.states.mock.calls.length
    f.controller.update(0, true)
    f.controller.update(0, true)
    f.decoded()
    expect(f.frames).toHaveBeenCalledTimes(1)
    expect(f.states).toHaveBeenCalledTimes(calls)
  })

  it('rejects an unusable duration instead of assigning an infinite seek time', () => {
    const f = fixture()
    f.controller.update(0.8, true)
    f.metadata(Number.POSITIVE_INFINITY)
    expect(f.assignments).toEqual([])
    expect(f.states.mock.lastCall?.[0].state).toBe('blocked')
    expect(f.video).not.toHaveAttribute('src')
  })

  it('cancels a throttled seek when the document becomes hidden', () => {
    const f = fixture()
    f.controller.update(0.8, true)
    f.metadata()
    f.controller.update(0.2, true)
    f.finishSeek()
    expect(timers.size).toBe(1)
    hidden = true
    document.dispatchEvent(new Event('visibilitychange'))
    expect(timers.size).toBe(0)
    expect(f.video).not.toHaveAttribute('src')
    advance(100)
    f.finishSeek()
    expect(f.assignments).toEqual([8])
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })

  it('removes the source on exit/hidden and waits for new metadata after re-entry', () => {
    const f = fixture()
    f.controller.update(0.6, true)
    f.metadata()
    f.controller.update(0.4, false)
    expect(f.video).not.toHaveAttribute('src')
    f.resetResource()
    hidden = true
    f.controller.update(0.2, true)
    expect(f.video).not.toHaveAttribute('src')
    hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    expect(f.video).toHaveAttribute('src')
    expect(f.assignments).toEqual([6])
    f.metadata(20)
    expect(f.assignments).toEqual([6, 4])
  })

  it('ignores late old-generation events, changed sources and events while the current resource is still seeking', () => {
    const f = fixture()
    f.controller.update(0.7, true)
    f.metadata()
    const stale = new Event('seeked')
    Object.defineProperty(stale, 'timeStamp', { value: -1 })
    f.controller.update(0.3, false)
    f.resetResource()
    f.controller.update(0.3, true)
    f.video.dispatchEvent(stale)
    expect(f.frames).not.toHaveBeenCalled()
    f.metadata()
    f.video.dispatchEvent(new Event('seeked'))
    expect(f.frames).not.toHaveBeenCalled()
    f.setCurrentSource('https://other.test/video.mp4')
    f.finishSeek()
    expect(f.frames).not.toHaveBeenCalled()
  })

  it('stops timers and callbacks on dispose, including metadata that arrives afterwards', () => {
    const f = fixture()
    f.controller.update(0.8, true)
    f.metadata()
    f.controller.update(0.1, true)
    f.finishSeek()
    expect(timers.size).toBe(1)
    f.controller.dispose()
    expect(timers.size).toBe(0)
    expect(f.video).not.toHaveAttribute('src')
    const callCount = f.states.mock.calls.length
    advance(1000)
    f.metadata()
    f.finishSeek()
    f.controller.update(1, true)
    expect(f.states).toHaveBeenCalledTimes(callCount)
    expect(f.assignments).toEqual([8])
  })

  it('falls back on media error without retrying every progress update, then permits a fresh entry', () => {
    const f = fixture()
    f.controller.update(0.5, true)
    f.video.dispatchEvent(new Event('error'))
    expect(f.states.mock.lastCall?.[0].state).toBe('blocked')
    expect(f.video).not.toHaveAttribute('src')
    f.controller.update(0.6, true)
    expect(f.video).not.toHaveAttribute('src')
    f.controller.update(0.6, false)
    f.controller.update(0.6, true)
    expect(f.video).toHaveAttribute('src')
  })
})
