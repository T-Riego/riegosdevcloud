import type { MeshBasicMaterial } from 'three'
import { createVideoSurface } from './video-surface'
import { HERO_NOTEBOOK_MEDIA } from './notebook-hero-assets'
export { HERO_NOTEBOOK_MEDIA } from './notebook-hero-assets'
export type NotebookHeroMedia = { video: HTMLVideoElement; material: MeshBasicMaterial; update: (eligible: boolean, visible?: boolean, paused?: boolean) => void; dispose: () => void }

/** Dedicated hero recording; eligibility stays with the main scene controller. */
export function createNotebookHeroMedia(host: HTMLElement, invalidate: () => void): NotebookHeroMedia {
  const surface = createVideoSurface(host, HERO_NOTEBOOK_MEDIA, invalidate)
  let disposed = false
  return {
    video: surface.video,
    material: surface.screen.material,
    update(eligible, visible = eligible, paused = false) {
      if (!disposed) surface.update(0, eligible, visible, true, paused)
    },
    dispose() {
      if (disposed) return
      disposed = true
      surface.dispose()
    },
  }
}
