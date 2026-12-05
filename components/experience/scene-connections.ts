type Point = { x: number; y: number }
type Bounds = { left: number; right: number; top: number; bottom: number }
export type SceneConnection = { from: Point; to: Point; first: Point; second: Point; path: string }
const clamp = (value: number) => Math.max(0, Math.min(1, value))

export function createConnection(from: Bounds, to: Bounds, width: number): SceneConnection {
  const mobile = width < 768
  const margin = (bounds: Bounds) => mobile ? 12 : (bounds.left + bounds.right) / 2 < width / 2 ? Math.min(width - 12, bounds.right + 18) : Math.max(12, bounds.left - 18)
  const start = { x: margin(from), y: from.bottom }
  const end = { x: margin(to), y: to.top }
  const gap = Math.max(1, end.y - start.y)
  const first = { x: start.x, y: start.y + gap * 0.42 }
  const second = { x: end.x, y: end.y - gap * 0.42 }
  return { from: start, to: end, first, second, path: `M ${start.x} ${start.y} C ${first.x} ${first.y} ${second.x} ${second.y} ${end.x} ${end.y}` }
}

export function connectionProgress(wire: SceneConnection, scrollTop: number, viewportHeight: number) {
  return clamp((scrollTop + viewportHeight * 0.72 - wire.from.y) / Math.max(1, wire.to.y - wire.from.y))
}

export function pointOnConnection(wire: SceneConnection, progress: number): Point {
  const t = clamp(progress), u = 1 - t
  const axis = (key: 'x' | 'y') => u ** 3 * wire.from[key] + 3 * u ** 2 * t * wire.first[key] + 3 * u * t ** 2 * wire.second[key] + t ** 3 * wire.to[key]
  return { x: axis('x'), y: axis('y') }
}
