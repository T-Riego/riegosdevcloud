import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BufferGeometry, Material, Texture, TextureLoader, VideoTexture } from 'three'
import { createNotebookHeroMedia, HERO_NOTEBOOK_MEDIA, type NotebookHeroMedia } from '@/components/experience/notebook-hero-media'
import { SURFACE_ASSETS } from '@/components/experience/surface-assets'

let playing: WeakMap<HTMLMediaElement, boolean>
let hidden = false
let frames: Map<number, FrameRequestCallback>
let frameId = 0
const sources: NotebookHeroMedia[] = []

function fixture(immediatePoster = true) {
  const poster = new Texture<HTMLImageElement>(document.createElement('img'))
  let finishPoster: ((texture: Texture<HTMLImageElement>) => void) | undefined
  const posterLoad = vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_url, onLoad) => { finishPoster = onLoad; if (immediatePoster) onLoad?.(poster); return poster })
  const host = document.createElement('div'); document.body.appendChild(host)
  const invalidate = vi.fn()
  const source = createNotebookHeroMedia(host, invalidate)
  sources.push(source)
  let time = 0, readyState = 0
  const assignments: number[] = []
  Object.defineProperties(source.video, {
    duration: { configurable: true, value: 50 }, readyState: { configurable: true, get: () => readyState }, seeking: { configurable: true, value: false },
    currentSrc: { configurable: true, get: () => source.video.hasAttribute('src') ? new URL(source.video.getAttribute('src')!, document.baseURI).href : '' },
    currentTime: { configurable: true, get: () => time, set: (value: number) => { time = value; assignments.push(value) } },
  })
  return { source, host, poster, posterLoad, invalidate, assignments, time(value: number) { time = value }, metadata() { readyState = 1; source.video.dispatchEvent(new Event('loadedmetadata')) }, decoded() { readyState = 2; source.video.dispatchEvent(new Event('loadeddata')); const callbacks = [...frames.values()]; frames.clear(); callbacks.forEach(callback => callback(16)) }, finishPoster() { finishPoster?.(poster) } }
}

beforeEach(() => {
  playing = new WeakMap(); hidden = false; frames = new Map(); frameId = 0
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function (this: HTMLMediaElement) { return !playing.get(this) })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) { playing.set(this, true); this.dispatchEvent(new Event('play')); return Promise.resolve() })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) { playing.set(this, false) })
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { const id = ++frameId; frames.set(id, callback); return id })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id))
})
afterEach(() => { sources.splice(0).forEach(source => source.dispose()); document.body.replaceChildren(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('independent notebook hero media', () => {
  it('declares the dedicated silent 16:9 recording without changing the canonical Kanban source', () => {
    expect(HERO_NOTEBOOK_MEDIA).toEqual({ id: 'notebook-hero', src: '/Imagens/vitrine/conectaseguro-notebook-v12.mp4', poster: '/Imagens/vitrine/conectaseguro-notebook-v12.webp', aspect: 16 / 9, width: 3.2, hasAudio: false })
    expect(HERO_NOTEBOOK_MEDIA.src).not.toBe(SURFACE_ASSETS['conecta-kanban'].src)
  })
  it('creates one source with no MP4 or poster request until eligible/visible', () => {
    const f = fixture()
    expect(f.host.querySelectorAll('video')).toHaveLength(1)
    expect(f.source.video.dataset.surfaceId).toBe('notebook-hero')
    expect(f.source.video).not.toHaveAttribute('src')
    f.source.update(false)
    expect(f.source.video).not.toHaveAttribute('src')
    expect(f.posterLoad).not.toHaveBeenCalled()
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })
  it('plays the dedicated recording muted and looping, publishing its owned material from poster to decoded texture', () => {
    const f = fixture()
    f.source.update(true)
    expect(f.source.video).toHaveAttribute('src', HERO_NOTEBOOK_MEDIA.src)
    expect(f.source.material.map).toBe(f.poster)
    f.metadata()
    expect(f.source.video.muted).toBe(true)
    expect(f.source.video.loop).toBe(true)
    expect(f.source.video.paused).toBe(false)
    expect(f.source.video.dataset.playbackMode).toBe('muted-loop')
    f.decoded()
    expect(f.source.material.map).toBeInstanceOf(VideoTexture)
    expect(f.source.material.toneMapped).toBe(false)
    expect(f.host.querySelectorAll('video')).toHaveLength(1)
  })
  it('pauses without resetting time or source and resumes the same decoder', () => {
    const f = fixture(); f.source.update(true); f.metadata(); f.time(12.4)
    const loadCalls = vi.mocked(HTMLMediaElement.prototype.load).mock.calls.length
    f.source.update(true, true, true)
    expect(f.source.video.paused).toBe(true)
    expect(f.source.video.currentTime).toBe(12.4)
    expect(f.source.video).toHaveAttribute('src', HERO_NOTEBOOK_MEDIA.src)
    f.source.update(true, true, false)
    expect(f.source.video.paused).toBe(false)
    expect(f.source.video.currentTime).toBe(12.4)
    expect(f.assignments).toEqual([])
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledTimes(loadCalls)
  })
  it('can initially stay paused at frame zero, release its source on exit, and reenter without another video', () => {
    const f = fixture(); f.source.update(true, true, true); f.metadata()
    expect(f.source.video.paused).toBe(true)
    f.source.update(false)
    expect(f.source.video.paused).toBe(true)
    expect(f.source.video).not.toHaveAttribute('src')
    f.source.update(true); f.metadata()
    expect(f.source.video).toHaveAttribute('src', HERO_NOTEBOOK_MEDIA.src)
    expect(f.source.video.paused).toBe(false)
    expect(f.host.querySelectorAll('video')).toHaveLength(1)
  })
  it('follows document visibility through the factory lifecycle without requesting a second source', () => {
    const f = fixture(); f.source.update(true); f.metadata()
    hidden = true; document.dispatchEvent(new Event('visibilitychange'))
    expect(f.source.video).not.toHaveAttribute('src')
    expect(f.source.video.paused).toBe(true)
    hidden = false; document.dispatchEvent(new Event('visibilitychange')); f.metadata()
    expect(f.source.video).toHaveAttribute('src', HERO_NOTEBOOK_MEDIA.src)
    expect(f.source.video.paused).toBe(false)
    expect(f.host.querySelectorAll('video')).toHaveLength(1)
  })
  it('disposes owned material, textures and geometry once and rejects updates after teardown', () => {
    const f = fixture(); f.source.update(true); f.metadata(); f.decoded()
    const geometryDispose = vi.spyOn(BufferGeometry.prototype, 'dispose'), materialDispose = vi.spyOn(Material.prototype, 'dispose')
    const textureDispose = vi.spyOn(f.source.material.map!, 'dispose'), posterDispose = vi.spyOn(f.poster, 'dispose')
    const calls = f.posterLoad.mock.calls.length
    f.source.dispose(); f.source.dispose(); f.source.update(true)
    expect(f.host.querySelectorAll('video')).toHaveLength(0)
    expect(f.source.video).not.toHaveAttribute('src')
    expect(textureDispose).toHaveBeenCalledTimes(1); expect(posterDispose).toHaveBeenCalledTimes(1)
    expect(geometryDispose.mock.contexts.length).toBeGreaterThan(0)
    expect(new Set(geometryDispose.mock.contexts).size).toBe(geometryDispose.mock.calls.length)
    expect(new Set(materialDispose.mock.contexts).size).toBe(materialDispose.mock.calls.length)
    expect(f.posterLoad).toHaveBeenCalledTimes(calls)
  })
  it('releases a poster that arrives after disposal without waking the renderer', () => {
    const f = fixture(false); f.source.update(true)
    const dispose = vi.spyOn(f.poster, 'dispose')
    const calls = f.invalidate.mock.calls.length
    f.source.dispose(); f.finishPoster()
    expect(dispose).toHaveBeenCalledTimes(1)
    expect(f.invalidate).toHaveBeenCalledTimes(calls)
  })
})
