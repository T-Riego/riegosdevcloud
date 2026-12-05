import * as THREE from 'three'
import { SceneResources } from './scene-resources'

/** The approved arc becomes a torso and its disk becomes the character's head. */
export function createPontoMascot(symbol: THREE.Group, disk: THREE.Object3D) {
  const resources = new SceneResources()
  const root = new THREE.Group(); root.name = 'ponto-mascot-mechanics'; symbol.add(root); root.userData.interaction = 'mascot'
  const curve = symbol.getObjectByName('ponto-curve')!
  curve.userData.interaction = disk.userData.interaction = 'mascot'
  const metal = resources.material(new THREE.MeshStandardMaterial({ color: 0x182530, metalness: 0.5, roughness: 0.32 }))
  const orange = resources.material(new THREE.MeshStandardMaterial({ color: 0xff713d, emissive: 0x6b210c, emissiveIntensity: 0.3, roughness: 0.38, metalness: 0.15 }))
  const white = resources.material(new THREE.MeshBasicMaterial({ color: 0xf3f5ed, toneMapped: false }))
  const ink = resources.material(new THREE.MeshBasicMaterial({ color: 0x07131b, toneMapped: false }))
  const sphere = resources.geometry(new THREE.SphereGeometry(1, 20, 12))
  const capsule = resources.geometry(new THREE.CapsuleGeometry(0.08, 0.31, 4, 10))
  const box = resources.geometry(new THREE.BoxGeometry(1, 1, 1))
  const face = new THREE.Group(); face.name = 'ponto-lens-iris'; root.add(face)
  const eyes = [-1, 1].map(side => {
    const eye = new THREE.Mesh(sphere, white); eye.name = `character-eye-${side < 0 ? 'left' : 'right'}`; eye.position.set(side * 0.155, 0.045, 0); eye.scale.set(0.135, 0.175, 0.07)
    const pupil = new THREE.Mesh(sphere, ink); pupil.scale.set(0.059, 0.09, 0.035); pupil.position.set(side * 0.155, 0.035, 0.06); face.add(eye, pupil); return eye
  })
  const mouth = new THREE.Mesh(resources.geometry(new THREE.TorusGeometry(0.09, 0.016, 6, 20, Math.PI)), ink)
  mouth.name = 'character-mouth'; mouth.rotation.z = Math.PI; mouth.position.set(0, -0.17, 0.025); face.add(mouth)
  const arms = [-1, 1].map(side => {
    const arm = new THREE.Group(); arm.name = `character-arm-${side < 0 ? 'left' : 'right'}`
    const forearm = new THREE.Mesh(capsule, metal); forearm.position.y = -0.19; arm.add(forearm)
    const hand = new THREE.Mesh(sphere, orange); hand.name = `character-hand-${side < 0 ? 'left' : 'right'}`; hand.scale.set(0.13, 0.145, 0.11); hand.position.y = -0.48; arm.add(hand); root.add(arm); return { arm, side }
  })
  const supports = [-1, 1].map(side => {
    const group = new THREE.Group(); group.name = side < 0 ? 'ponto-support-left' : 'ponto-support-right'
    const leg = new THREE.Mesh(capsule, metal); leg.position.y = -0.17
    const shoe = new THREE.Mesh(box, metal); shoe.scale.set(0.36, 0.15, 0.43); shoe.position.set(side * 0.025, -0.4, 0.12); group.add(leg, shoe); root.add(group); return { group, side }
  })
  const center = new THREE.Vector3(27 / 82 * 1.8, -27 / 82 * 1.8, 0), rotatedCenter = new THREE.Vector3()
  function setFrame(amount: number, reach: number, gazeX = 0, gazeY = 0, jumpPhase = 0) {
    const m = THREE.MathUtils.clamp(amount, 0, 1), r = THREE.MathUtils.clamp(reach, 0, 1), phase = THREE.MathUtils.clamp(jumpPhase, 0, 1)
    const flight = phase > 0.13 && phase < 0.82 ? Math.sin((phase - 0.13) / 0.69 * Math.PI) : 0
    const crouch = phase < 0.13 ? Math.sin(phase / 0.13 * Math.PI) * 0.1 : phase > 0.82 ? Math.sin((phase - 0.82) / 0.18 * Math.PI) * 0.08 : 0
    const rise = m * (flight * 0.85 - crouch)
    curve.position.y = rise
    disk.scale.set(1 + m * 0.35, -(1 + m * 0.35), 1 + m * 0.35)
    disk.rotation.set(m * gazeY * 0.2, m * gazeX * 0.25, 0)
    rotatedCenter.copy(center).multiply(disk.scale).applyQuaternion(disk.quaternion)
    const head = new THREE.Vector3(center.x * (1 - m), -center.y + m * 0.82 + rise, m * 0.13)
    disk.position.copy(head).sub(rotatedCenter)
    face.position.set(head.x, head.y, 0.23 + m * 0.13); face.rotation.copy(disk.rotation); face.scale.setScalar(Math.max(0.001, m))
    eyes.forEach(eye => { eye.scale.y = phase > 0.08 && phase < 0.75 ? 0.035 : 0.175 })
    for (const { arm, side } of arms) { arm.position.set(side * 0.89, -0.14 + rise, 0.02); arm.scale.setScalar(Math.max(0.001, m)); arm.rotation.z = side * (0.3 + flight * 0.9 + (side > 0 ? r * 1.1 : 0)) }
    for (const { group, side } of supports) { group.position.set(side * 0.34, -0.76 + rise, 0); group.rotation.set((1 - m) * 1.5, 0, side * (0.05 + flight * 0.15)); group.scale.set(1, 0.001 + m * (1 - crouch * 2), 1) }
  }
  setFrame(0, 0)
  return { setFrame, setClipping(planes: THREE.Plane[]) { for (const material of [metal, orange, white, ink]) { const changed = material.clippingPlanes?.length !== planes.length; material.clippingPlanes = planes; if (changed) material.needsUpdate = true } }, dispose: () => { root.removeFromParent(); root.clear(); resources.dispose() } }
}
