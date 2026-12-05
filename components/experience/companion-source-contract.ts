import { AnimationClip, Box3, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, type Object3D } from 'three'

/** The official source clones the GLB clips before moving their common start to zero. */
export function normalizeCompanionAnimations(clips: readonly AnimationClip[]) {
  return clips.map(source => {
    const clip = source.clone()
    const start = Math.min(...clip.tracks.map(track => track.times[0]))
    if (Number.isFinite(start)) for (const track of clip.tracks) for (let index = 0; index < track.times.length; index++) track.times[index] -= start
    return clip.resetDuration()
  })
}
export function prepareCompanionModel(root: Object3D) {
  root.traverse(node => {
    let parent: Object3D | null = node
    while (parent && parent !== root) {
      if (/^(Eco|Sinal|Rastro)/.test(parent.name)) { node.userData.companionEffect = true; break }
      parent = parent.parent
    }
    if (/^Eco/.test(node.name) || /^Eco/.test(node.parent?.name || '')) node.visible = false
    if (!(node instanceof Mesh)) return
    node.frustumCulled = false
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      if (!(material instanceof MeshStandardMaterial)) continue
      if (material.name.startsWith('Grafite')) {
        material.envMapIntensity = 1.15
        if (material instanceof MeshPhysicalMaterial) material.sheenColor.set('#c9ccd2')
      }
      if (material.name.startsWith('Olhos')) material.envMapIntensity = 0.6
    }
  })
  const left = root.getObjectByName('Olho_L'), right = root.getObjectByName('Olho_R')
  if (left && right && left.position.distanceTo(right.position) < 0.01) {
    left.position.x -= 0.24; left.position.y -= 0.05
    right.position.x += 0.24; right.position.y += 0.05
  }
}
/** Called after idle.update(0), matching the source's body-only normalization. */
export function getCompanionBodyBounds(root: Object3D) {
  const bounds = new Box3()
  root.traverse(node => { if (node instanceof Mesh && /^(Corpo|Pe_)/.test(node.name)) bounds.expandByObject(node) })
  return bounds
}
