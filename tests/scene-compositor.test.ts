import { expect, it, vi } from 'vitest'
import { ACESFilmicToneMapping, NeutralToneMapping, PerspectiveCamera, Scene, type WebGLRenderer } from 'three'
import { composeTechnologyFrame } from '@/components/experience/scene-compositor'

it('uses one renderer for a full background, unchanged authored foreground viewport and independent companion', () => {
  const renderer = { autoClear: true, toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.18, setViewport: vi.fn(), setScissor: vi.fn(), setScissorTest: vi.fn(), clear: vi.fn(), clearDepth: vi.fn(), render: vi.fn() }
  const colorPasses: number[][] = []
  renderer.render.mockImplementation(() => { colorPasses.push([renderer.toneMapping, renderer.toneMappingExposure]) })
  const background = new Scene(), foreground = new Scene(), companion = new Scene(), backgroundCamera = new PerspectiveCamera(), foregroundCamera = new PerspectiveCamera(), companionCamera = new PerspectiveCamera(30, 1, 0.1, 100)
  composeTechnologyFrame(renderer as unknown as WebGLRenderer, { width: 1440, height: 900, viewport: { left: 180, top: 0, width: 1260, height: 900 }, background, foreground, companion, backgroundCamera, foregroundCamera, companionCamera })
  expect(renderer.render.mock.calls).toEqual([[background, backgroundCamera], [foreground, foregroundCamera], [companion, companionCamera]])
  expect(renderer.setViewport).toHaveBeenNthCalledWith(1, 0, 0, 1440, 900)
  expect(renderer.setViewport).toHaveBeenNthCalledWith(2, 180, 0, 1260, 900)
  expect(renderer.setViewport).toHaveBeenLastCalledWith(0, 0, 1440, 900)
  expect(renderer.clear).toHaveBeenCalledTimes(1)
  expect(renderer.clearDepth).toHaveBeenCalledTimes(2)
  expect(colorPasses).toEqual([[ACESFilmicToneMapping, 1.18], [ACESFilmicToneMapping, 1.18], [NeutralToneMapping, 1]])
  expect(renderer.toneMapping).toBe(ACESFilmicToneMapping)
  expect(renderer.toneMappingExposure).toBe(1.18)
  expect(renderer.autoClear).toBe(true)
})
