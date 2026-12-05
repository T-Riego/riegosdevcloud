import { Mesh, Vector3, type Object3D, type PerspectiveCamera } from 'three'

export type SafeFrame = { left: number; right: number; top: number; bottom: number }

/** Docks a world-space character without changing the authored camera or media. */
export function dockProjectedObject(root: Object3D, measured: Object3D, camera: PerspectiveCamera, dock: { x: number; y: number; height: number; distance?: number }) {
  const origin = new Vector3(), destination = new Vector3(), depth = new Vector3()
  if (dock.distance) {
    camera.updateMatrixWorld(true)
    destination.set(0, 0, -dock.distance)
    camera.localToWorld(destination)
    root.parent?.worldToLocal(destination)
    root.position.copy(destination)
  }
  for (let pass = 0; pass < 4; pass++) {
    setProjectedHeight(root, measured, camera, dock.height)
    const bounds = projectedBounds(measured, camera)
    if (!Number.isFinite(bounds.left) || bounds.near) return
    root.getWorldPosition(depth).project(camera)
    origin.set(bounds.left + bounds.right - 1, 1 - bounds.top - bounds.bottom, depth.z).unproject(camera)
    destination.set(dock.x * 2 - 1, 1 - dock.y * 2, depth.z).unproject(camera)
    root.parent?.worldToLocal(origin)
    root.parent?.worldToLocal(destination)
    root.position.add(destination.sub(origin))
  }
}

/** Compensates perspective/dolly with the measured symbol, not its outer rig. */
export function setProjectedHeight(root: Object3D, measured: Object3D, camera: PerspectiveCamera, targetHeight: number) {
  for (let pass = 0; pass < 7; pass++) {
    const bounds = projectedBounds(measured, camera)
    const height = bounds.bottom - bounds.top
    if (bounds.near) { root.scale.multiplyScalar(0.65); continue }
    if (!Number.isFinite(height) || height < 0.0001 || Math.abs(height - targetHeight) < 0.00015) return
    root.scale.multiplyScalar(Math.max(0.1, Math.min(2, targetHeight / height)))
  }
}

export function projectedBounds(object: Object3D, camera: PerspectiveCamera) {
  camera.updateMatrixWorld(true)
  object.updateWorldMatrix(true, true)
  let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity
  let near = false
  const point = new Vector3()
  const cameraPoint = new Vector3()
  object.traverseVisible(child => {
    if (!(child instanceof Mesh)) return
    if (!child.geometry.boundingBox) child.geometry.computeBoundingBox()
    const box = child.geometry.boundingBox
    if (!box) return
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      point.set(x, y, z).applyMatrix4(child.matrixWorld)
      cameraPoint.copy(point).applyMatrix4(camera.matrixWorldInverse)
      if (cameraPoint.z >= -camera.near * 2) near = true
      point.project(camera)
      const px = (point.x + 1) / 2
      const py = (1 - point.y) / 2
      left = Math.min(left, px); right = Math.max(right, px)
      top = Math.min(top, py); bottom = Math.max(bottom, py)
    }
  })
  return { left, right, top, bottom, near }
}

/** Fits the complete physical frame, not its HTML proxy. Object is camera-local. */
export function fitProjectedObject(object: Object3D, camera: PerspectiveCamera, safe: SafeFrame, measured: Object3D = object) {
  const width = Math.max(0.05, safe.right - safe.left)
  const height = Math.max(0.05, safe.bottom - safe.top)
  for (let pass = 0; pass < 8; pass++) {
    const bounds = projectedBounds(measured, camera)
    if (!Number.isFinite(bounds.left)) return
    if (bounds.near) { object.scale.multiplyScalar(0.65); continue }
    const projectedWidth = bounds.right - bounds.left
    const projectedHeight = bounds.bottom - bounds.top
    if (projectedWidth > width || projectedHeight > height) {
      object.scale.multiplyScalar(Math.min(width / projectedWidth, height / projectedHeight) * 0.96)
      continue
    }
    const x = (bounds.left + bounds.right) / 2
    const y = (bounds.top + bounds.bottom) / 2
    const nextX = Math.max(safe.left + projectedWidth / 2, Math.min(safe.right - projectedWidth / 2, x))
    const nextY = Math.max(safe.top + projectedHeight / 2, Math.min(safe.bottom - projectedHeight / 2, y))
    if (Math.abs(nextX - x) + Math.abs(nextY - y) < 0.00005) return
    const visibleHeight = 2 * Math.tan(camera.fov * Math.PI / 360) * -object.position.z
    object.position.x += (nextX - x) * visibleHeight * camera.aspect
    object.position.y -= (nextY - y) * visibleHeight
  }
}
