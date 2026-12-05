import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Box3, PerspectiveCamera, Texture, TextureLoader, Vector3 } from 'three'
import { createVideoSurface } from '@/components/experience/video-surface'
import { createCinematicSets } from '@/components/experience/cinematic-sets'
import { getCinematicPose } from '@/components/experience/experience-timeline'
import { projectedBounds } from '@/components/experience/projected-frame'

const controllers = vi.hoisted(() => [] as Array<{ update: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn>; options: { onFrame: (video: HTMLVideoElement) => void } }>)
vi.mock('@/components/experience/scroll-video-controller', () => ({ createScrollVideoController: (_video: HTMLVideoElement, options: { onFrame: (video: HTMLVideoElement) => void }) => {
  const controller = { update: vi.fn(), dispose: vi.fn(), options }
  controllers.push(controller)
  return controller
} }))
beforeEach(() => { controllers.length = 0 })

describe('real video planes and their frames', () => {
  it('inspects the actual secondary Conecta glass, isolating it and selecting its decoder instead of the chapter default', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const host = document.createElement('div'), sets = createCinematicSets(host, () => {})
    const camera = new PerspectiveCamera(36, 1.6, 0.05, 110)
    const safe = { left: 0.06, right: 0.94, top: 0.1, bottom: 0.9 }
    for (const id of ['conecta-kanban', 'conecta-whatsapp'] as const) {
      sets.setFrame(getCinematicPose(0.24), { progress: 0.24, yaw: 0, pitch: 0, time: 0, animate: false, expanded: true, inspectionTarget: { id }, safeFrame: safe }, camera, 1.6)
      const selected = sets.commerce.getObjectByName(`video-surface-${id}`)!
      const other = sets.commerce.getObjectByName(`video-surface-${id === 'conecta-kanban' ? 'conecta-whatsapp' : 'conecta-kanban'}`)!
      expect(selected.visible).toBe(true)
      expect(other.visible).toBe(false)
      expect(sets.commerce.getObjectByName('conecta-operation-brand')?.visible).toBe(false)
      const bounds = projectedBounds(selected.getObjectByName('real-video-plane')!, camera)
      expect(bounds.right - bounds.left).toBeGreaterThan(id === 'conecta-kanban' ? 0.8 : 0.6)
      expect(bounds.top).toBeGreaterThanOrEqual(safe.top - 0.005)
      expect(bounds.bottom).toBeLessThanOrEqual(safe.bottom + 0.005)
      expect(host.querySelector<HTMLVideoElement>(`[data-surface-id="${id}"]`)?.dataset.scrubEligible).toBe('true')
    }
    sets.dispose(); vi.restoreAllMocks()
  })
  it('redraws a late presented frame after paused seek and cancels stale callbacks on release', () => {
    const callbacks = new Map<number, VideoFrameRequestCallback>()
    let token = 0
    const create = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation(((name: string, options?: ElementCreationOptions) => {
      const element = create(name, options)
      if (name === 'video') {
        Object.defineProperty(element, 'requestVideoFrameCallback', { value: (callback: VideoFrameRequestCallback) => { callbacks.set(++token, callback); return token } })
        Object.defineProperty(element, 'cancelVideoFrameCallback', { value: (id: number) => callbacks.delete(id) })
      }
      return element
    }) as typeof document.createElement)
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const invalidate = vi.fn()
    const surface = createVideoSurface(create('div'), { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.3 }, invalidate)
    surface.update(0.4, true)
    surface.video.setAttribute('src', '/scrub.mp4')
    surface.video.currentTime = 6
    Object.defineProperty(surface.video, 'readyState', { value: 4 })
    controllers[0].options.onFrame(surface.video)
    invalidate.mockClear()
    const late = [...callbacks.entries()]
    for (const [id, callback] of late) {
      callbacks.delete(id)
      callback(100, { mediaTime: 6 } as VideoFrameCallbackMetadata)
    }
    expect(invalidate).toHaveBeenCalled()
    expect(surface.video.dataset.presentedTime).toBe('6.000')
    expect(surface.video.dataset.frameState).toBe('presented')
    const stale = [...callbacks.entries()]
    surface.update(0.4, false)
    invalidate.mockClear()
    for (const [id, callback] of stale) {
      callbacks.delete(id)
      callback(120, { mediaTime: 6 } as VideoFrameCallbackMetadata)
    }
    expect(invalidate).not.toHaveBeenCalled()
    surface.dispose()
    expect(callbacks.size).toBe(0)
    vi.restoreAllMocks()
  })
  it('fits three temporal plates for the sites and two distinct Conecta screens without repeated wings', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const host = document.createElement('div')
    const sets = createCinematicSets(host, () => {})
    const canonicalIds = ['printers', 'restaurant', 'conecta-whatsapp', 'conecta-kanban']
    const videos = [...host.querySelectorAll<HTMLVideoElement>('video')]
    const canonical = videos.filter(video => canonicalIds.includes(video.dataset.surfaceId || ''))
    expect(canonical.map(video => video.dataset.surfaceId).sort()).toEqual([...canonicalIds].sort())
    for (const video of canonical) expect(video.dataset.replicaCount).toBe('0')
    const hero = host.querySelectorAll<HTMLVideoElement>('video[data-surface-id="notebook-hero"]')
    expect(hero).toHaveLength(1)
    expect(sets.notebookVideo).toBe(hero[0])
    expect(canonical).not.toContain(hero[0])
    expect(hero[0].dataset.replicaCount).toBe('0')
    expect(videos).toHaveLength(canonical.length + hero.length)
    for (const video of videos) expect(video.getAttribute('src')).toBeNull()
    const camera = new PerspectiveCamera(36, 0.6, 0.05, 110)
    const safe = { left: 0.07, right: 0.93, top: 0.13, bottom: 0.86 }
    for (const [progress, id] of [[0.5, 'printers'], [0.72, 'restaurant'], [0.24, 'conecta-whatsapp'], [0.37, 'conecta-kanban']] as const) {
      sets.setFrame(getCinematicPose(progress), { progress, yaw: 0.6, pitch: 0.2, time: 0, animate: false, expanded: true, safeFrame: safe }, camera, 0.6)
      const surface = camera.getObjectByName(`${id === 'printers' || id === 'restaurant' ? 'temporal-sequence' : 'video-surface'}-${id}`)!
      const fragments: string[] = []
      surface.traverseVisible(child => { if (child.name === 'shared-video-fragment') fragments.push(child.name) })
      expect(fragments).toHaveLength(0)
      let measured = surface
      surface.traverseVisible(child => { if (child.name === 'real-video-plane' || child.name === 'temporal-scene-image') measured = child })
      const bounds = projectedBounds(measured, camera)
      expect(bounds.left).toBeGreaterThanOrEqual(safe.left - 0.005)
      expect(bounds.right).toBeLessThanOrEqual(safe.right + 0.005)
      expect(bounds.top).toBeGreaterThanOrEqual(safe.top - 0.005)
      expect(bounds.bottom).toBeLessThanOrEqual(safe.bottom + 0.005)
    }
    sets.dispose()
    vi.restoreAllMocks()
  })
  it('fills two side leaves with cropped frames from the same texture and decoder', () => {
    const host = document.createElement('div')
    const surface = createVideoSurface(host, { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.3 }, () => {})
    const left = surface.createReplica({ u: 0.05, v: 0.24, width: 0.3, height: 0.68 })
    const right = surface.createReplica({ u: 0.65, v: 0.24, width: 0.3, height: 0.68 })
    const first = left.getObjectByName('shared-video-fragment') as import('three').Mesh
    const second = right.getObjectByName('shared-video-fragment') as import('three').Mesh
    expect(first.material).toBe(surface.screen.material)
    expect(second.material).toBe(surface.screen.material)
    expect(host.querySelectorAll('video')).toHaveLength(1)
    expect(controllers).toHaveLength(1)
    const uv = first.geometry.getAttribute('uv')
    expect(uv.getX(0)).toBeCloseTo(0.05)
    expect(uv.getY(0)).toBeCloseTo(0.92)
    first.geometry.computeBoundingBox()
    const size = first.geometry.boundingBox!.getSize(new Vector3())
    expect(size.x / size.y).toBeCloseTo((9 / 16) * 0.3 / 0.68)
    surface.dispose()
  })
  it('enables scrub after a closed manual demo when motion is chosen, keeping SaveData restricted', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined })
    const manual = document.createElement('div')
    manual.dataset.surfaceCase = 'printers'
    manual.innerHTML = '<div data-media-mode="full"></div><dialog></dialog>'
    document.body.appendChild(manual)
    const sets = createCinematicSets(document.createElement('div'), () => {})
    const camera = new PerspectiveCamera(36, 1.3, 0.05, 110)
    const frame = { progress: 0.5, yaw: 0, pitch: 0, time: 0, animate: false, reducedMotion: true }
    sets.setFrame(getCinematicPose(0.5, true), frame, camera, 1.3)
    expect(controllers[0].update.mock.lastCall?.[1]).toBe(false)
    sets.setFrame(getCinematicPose(0.5, false), { ...frame, reducedMotion: false }, camera, 1.3)
    expect(controllers[0].update.mock.lastCall?.[1]).toBe(true)
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } })
    sets.setFrame(getCinematicPose(0.5, false), { ...frame, reducedMotion: false }, camera, 1.3)
    expect(controllers[0].update.mock.lastCall?.[1]).toBe(false)
    Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined })
    sets.dispose()
    manual.remove()
    vi.restoreAllMocks()
  })
  it('mounts site media in the opening pieces and keeps both Conecta screens under the same rotating gallery', () => {
    const sets = createCinematicSets(document.createElement('div'), () => {})
    expect(sets.temporal.printers.cards).toHaveLength(3)
    expect(sets.temporal.restaurant.cards).toHaveLength(3)
    expect(sets.blades.getObjectByName('video-surface-printers')).toBeUndefined()
    expect(sets.portal.getObjectByName('video-surface-restaurant')).toBeUndefined()
    expect(sets.commerce.children.filter(child => child.name.startsWith('video-surface-')).map(child => child.name)).toEqual(['video-surface-conecta-whatsapp', 'video-surface-conecta-kanban'])
    const camera = new PerspectiveCamera(36, 1.3, 0.05, 110)
    const apply = (progress: number, yaw: number) => sets.setFrame(getCinematicPose(progress), { progress, yaw, pitch: 0.1, time: 0, animate: false }, camera, 1.3)
    apply(0.24, 0)
    const whatsapp = sets.commerce.getObjectByName('video-surface-conecta-whatsapp')!
    const kanban = sets.commerce.getObjectByName('video-surface-conecta-kanban')!
    const first = [whatsapp.scale.x, kanban.scale.x]
    apply(0.37, 0.5)
    expect(whatsapp.scale.x).toBeLessThan(first[0])
    expect(kanban.scale.x).toBeGreaterThan(first[1])
    expect(whatsapp.parent).toBe(sets.commerce)
    expect(kanban.parent).toBe(sets.commerce)
    expect(sets.commerce.rotation.y).toBeGreaterThan(0.3)
    sets.dispose()
  })
  it.each([[9 / 16, 1.8], [4 / 3, 3.2], [16 / 9, 3.2]])('keeps aspect %s and transforms content with its frame', (aspect, width) => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const host = document.createElement('div')
    const surface = createVideoSurface(host, { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect, width }, () => {})
    expect(surface.screen.parent).toBe(surface.group)
    surface.screen.geometry.computeBoundingBox()
    const size = surface.screen.geometry.boundingBox!.getSize(new Vector3())
    expect(size.x / size.y).toBeCloseTo(aspect)
    surface.group.rotation.y = 0.6
    surface.group.scale.setScalar(1.7)
    surface.group.updateMatrixWorld(true)
    expect(new Box3().setFromObject(surface.group).getSize(new Vector3()).x).toBeGreaterThan(width)
    expect(host.querySelector('video')?.getAttribute('src')).toBeNull()
    surface.dispose()
    expect(host.querySelector('video')).toBeNull()
    vi.restoreAllMocks()
  })
})
