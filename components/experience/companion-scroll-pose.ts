import type { NotebookScreenProjection } from './notebook-viewer-types'
const clamp = (value: number) => Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
const ease = (value: number) => { const t = clamp(value); return t * t * (3 - 2 * t) }
const keys = [
  { at: 0, x: 0.49, y: 0.2, height: 0.17, morph: 0 },
  { at: 0.02, x: 0.49, y: 0.2, height: 0.17, morph: 0 },
  { at: 0.06, x: 0.51, y: 0.24, height: 0.12, morph: 1 },
  { at: 0.14, x: 0.51, y: 0.24, height: 0.12, morph: 1 },
  { at: 0.24, x: 0.76, y: 0.22, height: 0.1, morph: 1 },
  { at: 0.395, x: 0.77, y: 0.24, height: 0.095, morph: 1 },
  { at: 0.455, x: 0.74, y: 0.78, height: 0.075, morph: 0 },
  { at: 0.64, x: 0.78, y: 0.78, height: 0.075, morph: 0 },
  { at: 0.82, x: 0.74, y: 0.75, height: 0.075, morph: 0 },
  { at: 0.94, x: 0.78, y: 0.75, height: 0.075, morph: 0 },
  { at: 1, x: 0.78, y: 0.75, height: 0.075, morph: 0 },
] as const
export function getCompanionScrollPose(value: number) {
  const progress = clamp(value), index = Math.max(1, keys.findIndex(key => key.at >= progress)), from = keys[index - 1], to = keys[index]
  const t = ease((progress - from.at) / Math.max(0.001, to.at - from.at))
  const mix = (a: number, b: number) => a + (b - a) * t
  return { active: progress < 1, x: mix(from.x, to.x), y: mix(from.y, to.y), height: mix(from.height, to.height), morph: mix(from.morph, to.morph), depth: 8 + ease((progress - 0.06) / 0.08) * 1.4 }
}

export function getHeroCompanionDock({ progress, width, height, headerBottom, copyBounds, notebookBottom, screen, reducedMotion = false, hudTop = height - 120 }: { progress: number; width: number; height: number; headerBottom: number; copyBounds?: { top: number; bottom: number }; notebookBottom?: number; screen?: NotebookScreenProjection | null; reducedMotion?: boolean; hudTop?: number }) {
  const pose = getCompanionScrollPose(progress), m = pose.morph, mobile = width < 768
  const shapeHeight = 1.04276 + (0.74037 - 1.04276) * m, shapeCenterY = 0.02138 + (-0.181325 - 0.02138) * m
  const entryHeight = mobile ? 58 - m * 20 : Math.min(width < 1200 ? 112 : 170, height * (width < 1200 ? 0.135 : 0.17)) * (1 - m * 0.29)
  const transfer = ease((progress - 0.14) / 0.10), roam = reducedMotion ? Number(progress >= 0.10) : ease((progress - 0.06) / 0.08)
  let x = mobile ? width * 0.12 : width * (0.49 + m * 0.02)
  let centerY = Math.max(headerBottom + entryHeight / 2 + 12, height * (mobile ? 0.18 : 0.2 + m * 0.04)), visibleHeight = entryHeight
  if (screen?.frontFacing && screen.corners.length === 4 && screen.corners.every(point => Number.isFinite(point.x) && Number.isFinite(point.y))) {
    const left = screen.corners[0], right = screen.corners[1], fraction = 0.18 + 0.54 * roam
    const rimX = left.x + (right.x - left.x) * fraction, rimY = left.y + (right.y - left.y) * fraction
    const arrivalHeight = mobile ? entryHeight : Math.max(34, Math.min(entryHeight * 0.78, rimY - headerBottom - 26))
    const targetX = mobile || rimY - headerBottom >= 60 ? rimX : Math.min(...screen.corners.map(point => point.x)) - arrivalHeight - 12
    x += (targetX - x) * roam
    centerY += (rimY - arrivalHeight / 2 - 10 - centerY) * roam - (reducedMotion ? 0 : Math.sin(Math.PI * roam) * (mobile ? 20 : 56))
    visibleHeight += (arrivalHeight - visibleHeight) * roam
  }
  const lowerHeight = mobile ? 44 + (1 - m) * 8 : Math.max(64, Math.min(88, height * pose.height))
  x += (pose.x * width - x) * transfer
  centerY += (height * pose.y - centerY) * transfer
  visibleHeight += (lowerHeight - visibleHeight) * transfer
  centerY = Math.max(headerBottom + visibleHeight / 2 + 6, centerY)
  let side = transfer > 0.001 ? 'operation-transfer' : mobile ? 'hero-glass-left' : 'hero-gutter'
  if (mobile && copyBounds) {
    const min = headerBottom + 6 + visibleHeight / 2, max = hudTop - 8 - visibleHeight / 2
    const above = copyBounds.top - 8 - visibleHeight / 2, below = Math.max(copyBounds.bottom, notebookBottom ?? copyBounds.bottom) + 8 + visibleHeight / 2
    if (centerY > above && centerY < below) {
      if (above >= min && transfer < 0.01) centerY = Math.min(centerY, above)
      else if (below <= max) { centerY = Math.max(centerY, below); side = 'hero-below-copy' }
    }
    centerY = Math.max(min, Math.min(max, centerY))
  }
  const scalePixels = visibleHeight / shapeHeight
  const travel = reducedMotion ? 0 : 0.65 * ease((progress - 0.06) / 0.08) + 0.20 * transfer + 0.15 * ease((progress - 0.24) / 0.155)
  return { x, y: centerY + shapeCenterY * scalePixels, scalePixels, visibleHeight, centerY, side, depth: pose.depth, travel }
}

/** Rest bounds of the official C and Turbo; do not re-fit animated bounds each frame. */
export function getMobileCompanionDock({ headerBottom, copyTop, copyBottom, hudTop, morph }: { headerBottom: number; copyTop: number; copyBottom?: number; hudTop?: number; morph: number }) {
  const m = clamp(morph), minY = -0.5 + (-0.55151 + 0.5) * m, maxY = 0.54276 + (0.18886 - 0.54276) * m
  const topSpace = Math.max(0, copyTop - headerBottom - 4), lowerSpace = copyBottom !== undefined && hudTop !== undefined ? Math.max(0, hudTop - copyBottom - 32) : 0
  const below = topSpace < 40 && lowerSpace > topSpace
  const visibleHeight = Math.min(64, below ? lowerSpace : topSpace)
  const scalePixels = visibleHeight / (maxY - minY)
  const centerY = (below ? copyBottom! + 16 : headerBottom + 2) + visibleHeight / 2
  return { side: below ? 'below-copy' : 'above-copy', visibleHeight, scalePixels, anchorY: centerY + (minY + maxY) * scalePixels / 2, centerY }
}
