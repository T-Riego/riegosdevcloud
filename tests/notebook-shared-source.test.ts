import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PerspectiveCamera, Scene, Texture, TextureLoader } from 'three'
import { createCinematicSets } from '@/components/experience/cinematic-sets'
import { getCinematicPose } from '@/components/experience/experience-timeline'
import { HERO_NOTEBOOK_MEDIA } from '@/components/experience/notebook-hero-assets'

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  vi.spyOn(TextureLoader.prototype, 'load').mockImplementation(() => new Texture())
  vi.stubGlobal('requestAnimationFrame', () => 1)
  vi.stubGlobal('cancelAnimationFrame', () => {})
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('official notebook borrowing its independent hero source', () => {
  it('keeps the same decoder active when its procedural mesh is hidden, without enabling another chapter', () => {
    const host = document.createElement('div'), sets = createCinematicSets(host, vi.fn())
    const scene = new Scene(), camera = new PerspectiveCamera(34, 1.6, 0.05, 100)
    scene.add(camera, sets.root); camera.position.z = 10; camera.lookAt(0, 0, 0); camera.updateMatrixWorld()
    const pose = getCinematicPose(0.02), frame = { progress: 0.02, yaw: 0, pitch: 0, time: 0, animate: true, reducedMotion: false }
    sets.setFrame(pose, frame, camera, 1.6)
    const source = host.querySelector<HTMLVideoElement>('video[data-surface-id="notebook-hero"]')!
    expect(source).toHaveAttribute('src', HERO_NOTEBOOK_MEDIA.src)
    sets.setFrame(pose, { ...frame, externalNotebookReady: true }, camera, 1.6)
    expect(sets.notebook.group.visible).toBe(false)
    expect(sets.notebookVideo).toBe(source)
    expect(source).toHaveAttribute('data-scrub-eligible', 'true')
    expect(source).toHaveAttribute('data-playback-mode', 'muted-loop')
    expect(host.querySelectorAll('video[src]')).toHaveLength(1)
    source.currentTime = 12.4
    sets.setFrame(pose, { ...frame, externalNotebookReady: true, notebookPlaying: false }, camera, 1.6)
    expect(source).toHaveAttribute('data-playback-state', 'paused')
    expect(source.currentTime).toBe(12.4)
    expect(host.querySelector('video[data-surface-id="conecta-kanban"]')).not.toHaveAttribute('src')
    sets.setFrame(getCinematicPose(0.4), { ...frame, progress: 0.4, externalNotebookReady: false }, camera, 1.6)
    expect(source).not.toHaveAttribute('src')
    expect(host.querySelector('video[data-surface-id="conecta-kanban"]')).toHaveAttribute('src', '/Imagens/showreels/conectaseguro-kanban-scrub.mp4')
    sets.setFrame(getCinematicPose(0.5), { ...frame, progress: 0.5, externalNotebookReady: false }, camera, 1.6)
    expect(source).not.toHaveAttribute('src')
    sets.dispose()
    expect(host.querySelectorAll('video')).toHaveLength(0)
  })
})
