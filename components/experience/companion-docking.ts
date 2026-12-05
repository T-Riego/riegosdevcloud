export type DockRect = { left: number; top: number; right: number; bottom: number }
export type DockPoint = { x: number; y: number }
export const rectanglesOverlap = (a: DockRect, b: DockRect, gap = 0) => a.left < b.right + gap - 0.001 && a.right > b.left - gap + 0.001 && a.top < b.bottom + gap - 0.001 && a.bottom > b.top - gap + 0.001
export const usableRect = (rect: DockRect) => Object.values(rect).every(Number.isFinite) && rect.right - rect.left > 1 && rect.bottom - rect.top > 1

/** Solves the actor's reserved body rectangle against real measured obstacles. No clock or accumulated transforms. */
export function resolveCompanionDock({ viewport, preferred, body, obstacles, media, preferBelow = false, minimumScale = 0.8 }: { viewport: DockRect; preferred: DockPoint; body: DockRect; obstacles: readonly DockRect[]; media?: DockRect; preferBelow?: boolean; minimumScale?: number }) {
  const blocks = obstacles.filter(rect => usableRect(rect) && rectanglesOverlap(rect, viewport)), gap = 12
  let fallback = { anchor: preferred, bounds: body, scale: 1, visible: false, dock: 'no-space', overlapCount: 0 }
  let chosen: typeof fallback | undefined, chosenScore = Infinity
  for (const scale of [...new Set([1, 0.92, 0.84, minimumScale].filter(value => value >= minimumScale))]) {
    const box = { left: body.left * scale, right: body.right * scale, top: body.top * scale, bottom: body.bottom * scale }
    const minX = viewport.left - box.left, maxX = viewport.right - box.right, minY = viewport.top - box.top, maxY = viewport.bottom - box.bottom
    if (minX > maxX || minY > maxY) continue
    const clampX = (x: number) => Math.max(minX, Math.min(maxX, x)), clampY = (y: number) => Math.max(minY, Math.min(maxY, y))
    const target = preferBelow && media ? { x: (media.left + media.right) / 2, y: media.bottom + gap - box.top } : preferred
    const xs = [clampX(target.x), clampX(preferred.x), minX, maxX], ys = [clampY(target.y), clampY(preferred.y), minY, maxY]
    for (const block of blocks) {
      xs.push(clampX(block.left - gap - box.right), clampX(block.right + gap - box.left))
      ys.push(clampY(block.top - gap - box.bottom), clampY(block.bottom + gap - box.top))
    }
    let best: { anchor: DockPoint; bounds: DockRect; scale: number; visible: boolean; dock: string; overlapCount: number } | undefined, score = Infinity
    for (const x of new Set(xs)) for (const y of new Set(ys)) {
      const bounds = { left: x + box.left, right: x + box.right, top: y + box.top, bottom: y + box.bottom }
      if (blocks.some(block => rectanglesOverlap(bounds, block, gap))) continue
      const abovePenalty = preferBelow && media && bounds.top < media.bottom + gap - 0.01 ? (viewport.bottom - viewport.top) ** 2 * 2 : 0
      const distance = (x - target.x) ** 2 + (y - target.y) ** 2 + abovePenalty
      if (distance < score) {
        score = distance
        best = { anchor: { x, y }, bounds, scale, visible: true, dock: media && bounds.top >= media.bottom + gap - 0.01 ? 'below-media' : media ? 'free-gutter' : 'free-pocket', overlapCount: 0 }
      }
    }
    if (best) {
      // A small shrink near the intended dock is preferable to relocating a
      // full-size actor to the opposite end of the page. Equal docks keep 1x.
      const scalePenalty = ((1 - scale) * Math.min(viewport.right - viewport.left, viewport.bottom - viewport.top) * 0.75) ** 2
      if (score + scalePenalty < chosenScore) { chosen = best; chosenScore = score + scalePenalty }
    }
    fallback = { ...fallback, scale }
  }
  return chosen || fallback
}
