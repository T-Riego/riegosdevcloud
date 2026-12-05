import { Matrix3, Vector3 } from 'three'

/** Perspective of a 16:9 virtual panel, fitted fully inside the physical glass. */
export function getNotebookContentProjection(yaw: number, pitch: number) {
  const y = Number.isFinite(yaw) ? Math.max(-0.64, Math.min(0.64, yaw)) : 0
  const p = Number.isFinite(pitch) ? Math.max(-0.4, Math.min(0.4, pitch)) : 0
  const aspect = 16 / 9, distance = 3.4
  const cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p)
  const a = aspect * cp * sy, b = -sp, c = distance - a / 2 + sp / 2
  const forward = new Matrix3().set(a / 2 + distance * cy, b / 2, c / 2 - distance * cy / 2, a / 2 + distance * sp * sy * aspect, b / 2 + distance * cp, c / 2 - distance * cp / 2 - distance * sp * sy * aspect / 2, a, b, c)
  const corners = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => { const point = new Vector3(u, v, 1).applyMatrix3(forward); return { x: point.x / point.z, y: point.y / point.z } })
  const left = Math.min(...corners.map(point => point.x)), right = Math.max(...corners.map(point => point.x))
  const bottom = Math.min(...corners.map(point => point.y)), top = Math.max(...corners.map(point => point.y))
  const scale = 1 / Math.max(1, right - left, top - bottom)
  const fit = new Matrix3().set(scale, 0, 0.5 - scale * (left + right) / 2, 0, scale, 0.5 - scale * (bottom + top) / 2, 0, 0, 1)
  forward.premultiply(fit)
  return { yaw: y, pitch: p, forward, inverse: forward.clone().invert() }
}
