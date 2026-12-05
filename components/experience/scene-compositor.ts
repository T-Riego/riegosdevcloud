import { NeutralToneMapping, type Camera, type Scene, type WebGLRenderer } from 'three'
export type ForegroundViewport = { left: number; top: number; width: number; height: number }
export function composeTechnologyFrame(renderer: WebGLRenderer, layers: { width: number; height: number; viewport: ForegroundViewport; background: Scene; foreground: Scene; companion: Scene; backgroundCamera: Camera; foregroundCamera: Camera; companionCamera?: Camera }) {
  const { width, height, viewport } = layers
  const original = { autoClear: renderer.autoClear, toneMapping: renderer.toneMapping, exposure: renderer.toneMappingExposure }
  try {
  renderer.autoClear = false
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, width, height)
  renderer.clear(true, true, true)
  renderer.render(layers.background, layers.backgroundCamera)
  renderer.clearDepth()
  renderer.setViewport(viewport.left, height - viewport.top - viewport.height, viewport.width, viewport.height)
  renderer.setScissor(viewport.left, height - viewport.top - viewport.height, viewport.width, viewport.height)
  renderer.setScissorTest(true)
  renderer.render(layers.foreground, layers.foregroundCamera)
  renderer.setScissorTest(false)
  renderer.setViewport(0, 0, width, height)
  renderer.clearDepth()
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1
  renderer.render(layers.companion, layers.companionCamera || layers.backgroundCamera)
  } finally {
    renderer.toneMapping = original.toneMapping
    renderer.toneMappingExposure = original.exposure
    renderer.autoClear = original.autoClear
    renderer.setScissorTest(false)
  }
}
