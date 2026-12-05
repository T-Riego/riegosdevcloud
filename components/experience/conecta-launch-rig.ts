import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { getConectaLaunchPose, type ConectaLaunchPhase } from './conecta-launch-timeline'
import { createLaunchArrivalCue } from './launch-arrival-cue'

export type ConectaLaunchFrame = { time: number; progress: number; globalProgress?: number; mobile?: boolean; yaw: number; pitch: number; reducedMotion: boolean; active: boolean }
export type ConectaLaunchState = { phase: ConectaLaunchPhase; needsAnimation: boolean; elapsed: number }

const MODEL_URL = '/Imagens/vitrine/conecta-suv.glb'
const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right']

function disposeModel(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  root.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return
    geometries.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value)
    }
  })
  textures.forEach(texture => texture.dispose())
  materials.forEach(material => material.dispose())
  geometries.forEach(geometry => geometry.dispose())
  root.removeFromParent()
  root.clear()
}

/** Original SUV asset; all other meshes are the physical tunnel, ramp and breakaway glass. */
export function createConectaLaunchRig(invalidate: () => void) {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = 'conecta-launch-rig'
  group.visible = false
  Object.assign(group.userData, { phase: 'idle', elapsed: 0, needsAnimation: false, assetStatus: 'idle' })
  const stage = new THREE.Group()
  stage.position.y = -0.75
  group.add(stage)
  const tunnel = new THREE.Group()
  tunnel.name = 'conecta-launch-tunnel'
  tunnel.visible = false // Reuse the existing full corridor instead of a second miniature tunnel.
  stage.add(tunnel)
  const unit = resources.geometry(new THREE.BoxGeometry(1, 1, 1))
  const graphite = resources.material(new THREE.MeshStandardMaterial({ color: 0x101b24, metalness: 0.72, roughness: 0.38 }))
  const floorMaterial = resources.material(new THREE.MeshStandardMaterial({ color: 0x11171c, metalness: 0.44, roughness: 0.48 }))
  const cold = resources.material(new THREE.MeshBasicMaterial({ color: 0x90c1d0, toneMapped: false }))
  const orange = resources.material(new THREE.MeshBasicMaterial({ color: 0xff713d, toneMapped: false }))
  function box(parent: THREE.Group, width: number, height: number, depth: number, x: number, y: number, z: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(unit, material)
    mesh.scale.set(width, height, depth); mesh.position.set(x, y, z); parent.add(mesh)
    return mesh
  }
  box(tunnel, 6.4, 0.12, 10.5, 0, -0.07, -6.1, floorMaterial)
  box(tunnel, 0.16, 3.8, 10.5, -3.2, 1.9, -6.1, graphite)
  box(tunnel, 0.16, 3.8, 10.5, 3.2, 1.9, -6.1, graphite)
  box(tunnel, 6.4, 0.16, 10.5, 0, 3.8, -6.1, graphite)
  for (let index = 0; index < 6; index++) {
    const z = -10.3 + index * 1.7
    box(tunnel, 0.12, 3.7, 0.15, -3.08, 1.85, z, graphite)
    box(tunnel, 0.12, 3.7, 0.15, 3.08, 1.85, z, graphite)
    box(tunnel, 6.1, 0.12, 0.15, 0, 3.65, z, graphite)
    box(tunnel, 0.025, 2.4, 0.028, -2.99, 2.1, z + 0.08, cold)
    box(tunnel, 0.025, 2.4, 0.028, 2.99, 2.1, z + 0.08, cold)
  }
  for (const side of [-1, 1]) box(tunnel, 0.028, 0.012, 10.3, side * 1.42, 0.015, -6, orange)
  box(stage, 3.25, 0.08, 6, 0, -0.06, 1.5, floorMaterial).visible = false
  const rampGeometry = resources.geometry(new THREE.BufferGeometry())
  rampGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-1.45, 0, -4.4, 1.45, 0, -4.4, -1.45, 0, -2.35, 1.45, 0, -2.35, -1.45, 0.42, -2.35, 1.45, 0.42, -2.35], 3))
  rampGeometry.setIndex([0, 1, 5, 0, 5, 4, 0, 4, 2, 1, 3, 5, 2, 4, 5, 2, 5, 3, 0, 2, 3, 0, 3, 1])
  rampGeometry.computeVertexNormals()
  const ramp = new THREE.Mesh(rampGeometry, graphite)
  ramp.name = 'conecta-launch-ramp'; stage.add(ramp)
  for (const side of [-1, 1]) box(stage, 0.025, 0.02, 1.75, side * 1.42, 0.24, -3.35, orange).rotation.x = -0.2

  const glass = new THREE.Group()
  glass.name = 'conecta-launch-glass'; stage.add(glass)
  const shardGeometry = resources.geometry(new THREE.BufferGeometry())
  shardGeometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0], 3))
  shardGeometry.computeVertexNormals()
  const glassMaterial = resources.material(new THREE.MeshPhysicalMaterial({ color: 0x9dbfcd, metalness: 0.08, roughness: 0.16, clearcoat: 0.12, envMapIntensity: 0.12, transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }))
  const glassEdge = resources.material(new THREE.LineBasicMaterial({ color: 0x92afbd, transparent: true, opacity: 0.2, depthWrite: false }))
  const glassEdges = resources.geometry(new THREE.EdgesGeometry(shardGeometry))
  const fragments = Array.from({ length: 8 }, (_, index) => {
    const mesh = new THREE.Mesh(shardGeometry, glassMaterial)
    const cell = Math.floor(index / 2)
    const x = (cell % 2 - 0.5) * 1.9, y = (Math.floor(cell / 2) + 0.5) * 1.35
    const angle = index % 2 ? Math.PI : 0
    mesh.name = `conecta-launch-shard-${index}`; mesh.scale.set(1.9, 1.35, 1); glass.add(mesh)
    mesh.add(new THREE.LineSegments(glassEdges, glassEdge))
    return { mesh, x, y, angle }
  })
  const vehicle = new THREE.Group()
  vehicle.name = 'conecta-launch-vehicle'; stage.add(vehicle)
  const headlights = new THREE.Group()
  headlights.name = 'conecta-launch-headlights'; vehicle.add(headlights)
  const beamMaterial = resources.material(new THREE.MeshBasicMaterial({ color: 0xc2e5ef, transparent: true, opacity: 0.065, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }))
  const beamGeometry = resources.geometry(new THREE.ConeGeometry(0.46, 2.5, 10, 1, true))
  const lamps = [-0.72, 0.72].map(x => {
    const light = new THREE.SpotLight(0xd8f1ff, 3, 10, 0.24, 0.65, 1.6)
    light.position.set(x, 0.76, 2.12)
    light.target.position.set(x * 1.15, 0.05, 6.5)
    const beam = new THREE.Mesh(beamGeometry, beamMaterial)
    beam.position.set(x, 0.71, 3.38); beam.rotation.x = -Math.PI / 2
    headlights.add(light, light.target, beam)
    return light
  })
  let disposed = false
  const arrival = createLaunchArrivalCue()
  let requested = false
  let model: THREE.Group | null = null
  let wheels: Array<{ node: THREE.Object3D; initial: number }> = []
  let wasActive = false
  let latestTime = 0
  let elapsed = 0
  function blocked() { if (!disposed) { group.userData.assetStatus = 'blocked'; invalidate() } }
  function loadModel() {
    if (requested || disposed) return
    requested = true
    group.userData.assetStatus = 'loading'
    void import('three/addons/loaders/GLTFLoader.js').then(({ GLTFLoader }) => {
      if (disposed) return
      new GLTFLoader().load(MODEL_URL, asset => {
        if (disposed) { disposeModel(asset.scene); return }
        model = asset.scene
        model.name = 'ConectaSUV'
        vehicle.add(model)
        wheels = WHEELS.flatMap(name => { const node = model!.getObjectByName(name); return node ? [{ node, initial: node.rotation.x }] : [] })
        group.userData.assetStatus = 'ready'
        group.userData.wheelCount = wheels.length
        // Network time is not part of the shot: a late GLB still gets the full launch.
        elapsed = 0
        invalidate()
      }, undefined, blocked)
    }).catch(blocked)
  }
  return {
    group,
    setFrame(frame: ConectaLaunchFrame): ConectaLaunchState {
      if (disposed || !frame.active) {
        wasActive = false
        arrival.update({ time: frame.time, progress: frame.globalProgress ?? frame.progress, active: false, ready: Boolean(model), reduced: frame.reducedMotion })
        elapsed = 0
        group.visible = false
        const state: ConectaLaunchState = { phase: 'idle', needsAnimation: false, elapsed: 0 }
        Object.assign(group.userData, state)
        return state
      }
      const now = Number.isFinite(frame.time) ? frame.time : 0
      if (!wasActive) { latestTime = now; elapsed = 0; wasActive = true }
      latestTime = Math.max(latestTime, now)
      loadModel()
      if (group.userData.assetStatus === 'blocked') {
        group.visible = false
        const state: ConectaLaunchState = { phase: 'fallback', needsAnimation: false, elapsed: 0 }
        Object.assign(group.userData, state)
        return state
      }
      const cue = arrival.update({ time: latestTime, progress: frame.globalProgress ?? frame.progress, active: true, ready: Boolean(model), reduced: frame.reducedMotion })
      elapsed = cue.elapsed
      group.visible = true
      group.rotation.set(frame.pitch, frame.yaw, 0)
      const pose = getConectaLaunchPose(elapsed, frame.progress, frame.reducedMotion, frame.mobile ? 0.25 : 2.2)
      vehicle.position.set(pose.car.x, pose.car.y, pose.car.z)
      vehicle.rotation.set(pose.car.pitch, pose.car.yaw, 0)
      vehicle.scale.y = pose.car.squash
      wheels.forEach(wheel => { wheel.node.rotation.x = wheel.initial + pose.car.wheelRotation })
      lamps.forEach(light => { light.intensity = 3 * pose.headlights })
      beamMaterial.opacity = 0.065 * pose.headlights
      glass.visible = !frame.reducedMotion && pose.glass.opacity > 0.001
      glassMaterial.opacity = 0.07 * pose.glass.opacity
      glassEdge.opacity = 0.2 * pose.glass.opacity
      fragments.forEach(({ mesh, x, y, angle }, index) => {
        const scatter = pose.glass.scatter
        mesh.position.set(x + Math.sign(x) * (0.5 + index * 0.11) * scatter, y + scatter * (0.5 + index * 0.08) - scatter * scatter * 2.4, 0.4 + scatter * (2.3 + index * 0.14))
        mesh.rotation.set(scatter * (0.6 + index * 0.13), scatter * (index % 2 ? 1 : -1), angle + scatter * (index - 3.5) * 0.33)
      })
      const state: ConectaLaunchState = { phase: pose.phase, needsAnimation: cue.needsAnimation, elapsed: pose.elapsed }
      Object.assign(group.userData, state, { waiting: cue.waiting, carY: pose.car.y, carZ: pose.car.z, wheelsAirborne: pose.car.y > 0.45, fragmentCount: 8 })
      return state
    },
    dispose() {
      if (disposed) return
      disposed = true
      if (model) disposeModel(model)
      model = null; wheels = []
      lamps.forEach(light => light.dispose())
      resources.dispose()
      group.clear()
      group.removeFromParent()
    },
  }
}
