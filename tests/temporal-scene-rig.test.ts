import { afterEach, describe, expect, it, vi } from 'vitest'
import { Mesh, Texture, TextureLoader } from 'three'
import { createVideoSurface } from '@/components/experience/video-surface'
import { createTemporalSceneRig } from '@/components/experience/temporal-scene-rig'
import { TEMPORAL_SCENES } from '@/components/experience/temporal-scene-assets'
import { createCinematicSets } from '@/components/experience/cinematic-sets'
import { getCinematicPose } from '@/components/experience/experience-timeline'
import { PerspectiveCamera } from 'three'

vi.mock('@/components/experience/scroll-video-controller', () => ({ createScrollVideoController: () => ({ update: vi.fn(), dispose: vi.fn() }) }))
afterEach(() => vi.restoreAllMocks())

describe('bounded temporal sequence resources', () => {
  it('inspects the real clicked temporal scene and removes the other plates from the focused view', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const surface = createVideoSurface(document.createElement('div'), { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.3 }, () => {})
    const rig = createTemporalSceneRig(surface, { caseId: 'printers', ...TEMPORAL_SCENES.printers }, () => {})
    const pose = rig.setFrame(0.3, false, false, 1.6, 'printers-04')
    expect(pose.frontIndex).toBe(3)
    expect(pose.targetTime).toBeCloseTo(TEMPORAL_SCENES.printers.scenes[3].time)
    expect(rig.cards.filter(card => card.group.visible)).toHaveLength(1)
    expect(surface.video.dataset.visibleScenes).toBe('printers-04')
    rig.setFrame(0.3, false, false, 1.6)
    expect(rig.cards.filter(card => card.group.visible).length).toBeGreaterThan(1)
    rig.dispose(); surface.dispose()
  })
  it('discards late poster completions without waking a disposed scene or releasing textures twice', () => {
    const pending: Array<{ texture: Texture<HTMLImageElement>; finish: () => void }> = []
    vi.spyOn(TextureLoader.prototype, 'load').mockImplementation((_url, onLoad) => {
      const texture = new Texture<HTMLImageElement>()
      pending.push({ texture, finish: () => onLoad?.(texture) })
      return texture
    })
    const invalidate = vi.fn()
    const surface = createVideoSurface(document.createElement('div'), { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.3 }, () => {})
    const rig = createTemporalSceneRig(surface, { caseId: 'printers', ...TEMPORAL_SCENES.printers }, invalidate)
    rig.setFrame(0, false, false, 1.4)
    const releases = pending.map(item => vi.spyOn(item.texture, 'dispose'))
    expect(pending).toHaveLength(2)
    rig.dispose()
    pending.forEach(item => item.finish())
    expect(invalidate).not.toHaveBeenCalled()
    releases.forEach(release => expect(release).toHaveBeenCalledOnce())
    surface.dispose()
  })
  it('never leaves the Printers sequence visible behind the restaurant', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const sets = createCinematicSets(document.createElement('div'), () => {})
    const camera = new PerspectiveCamera(36, 1.4, 0.05, 100)
    const draw = (progress: number) => sets.setFrame(getCinematicPose(progress), { progress, yaw: 0, pitch: 0, time: 0, animate: false }, camera, 1.4)
    draw(0.5)
    expect(sets.temporal.printers.group.visible).toBe(true)
    expect(sets.temporal.restaurant.group.visible).toBe(false)
    draw(0.72)
    expect(sets.temporal.printers.group.visible).toBe(false)
    expect(sets.temporal.restaurant.group.visible).toBe(true)
    expect(sets.blades.visible).toBe(false)
    expect(sets.portal.visible).toBe(false)
    sets.dispose()
  })
  it('uses three distinct scene plates and transfers one decoded video to the protagonist', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const host = document.createElement('div')
    const surface = createVideoSurface(host, { id: 'printers', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.3 }, () => {})
    const rig = createTemporalSceneRig(surface, { caseId: 'printers', ...TEMPORAL_SCENES.printers }, () => {})
    const start = rig.setFrame(0, false, false, 1.4)
    expect(rig.cards).toHaveLength(3)
    expect(host.querySelectorAll('video')).toHaveLength(1)
    surface.video.dataset.frameState = 'presented'
    surface.video.dataset.presentedTime = start.targetTime.toFixed(3)
    surface.video.setAttribute('src', '/scrub.mp4')
    rig.setFrame(0, false, true, 1.4)
    expect(rig.cards[start.frontIndex % 3].screen.material).toBe(surface.screen.material)
    const next = rig.setFrame(0.3, false, true, 1.4)
    expect(rig.cards[next.frontIndex % 3].screen.material).not.toBe(surface.screen.material)
    surface.video.dataset.presentedTime = next.targetTime.toFixed(3)
    rig.setFrame(0.3, false, true, 1.4)
    expect(rig.cards[next.frontIndex % 3].screen.material).toBe(surface.screen.material)
    expect(rig.cards[start.frontIndex % 3].screen.material).not.toBe(surface.screen.material)
    expect(surface.video.dataset.visibleScenes?.split(',').length).toBeGreaterThan(1)
    rig.dispose()
    surface.dispose()
  })

  it('does not dispose the foreign video material and releases every owned plate once', () => {
    vi.spyOn(TextureLoader.prototype, 'load').mockReturnValue(new Texture())
    const surface = createVideoSurface(document.createElement('div'), { id: 'restaurant', src: '/scrub.mp4', poster: '/poster.webp', aspect: 9 / 16, width: 1.7 }, () => {})
    const rig = createTemporalSceneRig(surface, { caseId: 'restaurant', ...TEMPORAL_SCENES.restaurant }, () => {})
    rig.setFrame(0.5, true, false, 1.4)
    const owned = new Set<import('three').BufferGeometry | import('three').Material>()
    rig.group.traverse(object => {
      if (object instanceof Mesh) {
        owned.add(object.geometry)
        for (const material of Array.isArray(object.material) ? object.material : [object.material]) owned.add(material)
      }
    })
    const releases = new Map<object, number>()
    owned.forEach(item => item.addEventListener('dispose', () => releases.set(item, (releases.get(item) || 0) + 1)))
    const foreign = vi.spyOn(surface.screen.material as import('three').Material, 'dispose')
    rig.dispose(); rig.dispose()
    expect(foreign).not.toHaveBeenCalled()
    expect(releases.size).toBe(owned.size)
    expect([...releases.values()].every(count => count === 1)).toBe(true)
    surface.dispose()
    expect(foreign).toHaveBeenCalledOnce()
  })
})
