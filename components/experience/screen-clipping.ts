import { Plane, type Mesh } from 'three'

/** World planes follow the actual moving/rotating glass, never its HTML proxy. */
export function updateScreenClipPlanes(planes: Plane[], screen: Mesh) {
  screen.updateWorldMatrix(true, false)
  if (!screen.geometry.boundingBox) screen.geometry.computeBoundingBox()
  const box = screen.geometry.boundingBox!
  while (planes.length < 4) planes.push(new Plane())
  planes[0].normal.set(1, 0, 0); planes[0].constant = -box.min.x
  planes[1].normal.set(-1, 0, 0); planes[1].constant = box.max.x
  planes[2].normal.set(0, 1, 0); planes[2].constant = -box.min.y
  planes[3].normal.set(0, -1, 0); planes[3].constant = box.max.y
  for (const plane of planes) plane.applyMatrix4(screen.matrixWorld)
  return planes
}
