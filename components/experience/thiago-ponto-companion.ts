import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { createCompanionAnimation, type CompanionStage } from './companion-animation'
import { getCompanionBodyBounds, normalizeCompanionAnimations, prepareCompanionModel } from './companion-source-contract'

const MODEL_URL = '/Imagens/vitrine/ponto-thiago.glb'
const TURBO_REST_YAW = -0.70
const TURBO_TRAVEL = 0.96
type LoadStatus = 'idle' | 'loading' | 'ready' | 'failed' | 'disposed'
type CompanionFrame = {
  active: boolean
  time: number
  morph: number
  travel?: number
  reaction: number
  reactionIndex?: number
  effectsEnabled?: boolean
  hoverAmount?: number
  follow?: number
  stage?: CompanionStage
  pointerPresent?: boolean
  journey?: number
  departure?: number
  drive?: number
  gazeX?: number
  gazeY?: number
  reducedMotion: boolean
}
export type CompanionRelease = { id: number; clip: 'notify'; clipTime: number; position: [number, number, number] }
type Options = { invalidate: () => void; assetUrl?: string; random?: () => number; onRelease?: (event: CompanionRelease) => void }

const unit = (value: number) => THREE.MathUtils.clamp(Number.isFinite(value) ? value : 0, 0, 1)
const ease = (a: number, b: number, value: number) => THREE.MathUtils.smoothstep(value, a, b)
const { lerp } = THREE.MathUtils

function named(parent: THREE.Object3D, name: string) {
  const node = parent.getObjectByName(name)
  if (!node) throw new Error('Missing Ponto node ' + name)
  return node
}

function material(color: string, roughness = 0.45, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness })
}

type Curve = [number, number, number, number, number, number]
type Point = [number, number]

/** Thiago's Ponto Turbo profiles and part choreography, ported from the approved source. */
function createTurbo(model: THREE.Group, resources: SceneResources) {
  const car = new THREE.Group()
  car.name = 'ponto-thiago-turbo'
  model.add(car)
  const orange = resources.material(material('#e65923', 0.36))
  const dark = resources.material(material('#292623'))
  const glass = resources.material(material('#28333a', 0.24, 0.28))
  const trim = resources.material(material('#171820'))
  const rubber = resources.material(material('#252527', 0.82))
  const cream = resources.material(material('#ffe5b3', 0.32))
  const red = resources.material(material('#c62918', 0.37))

  function profile(start: Point, curves: Curve[], depth: number, bevel: number, finish: THREE.Material, z = 0) {
    const shape = new THREE.Shape()
    shape.moveTo(...start)
    curves.forEach(curve => shape.bezierCurveTo(...curve))
    const geometry = resources.geometry(new THREE.ExtrudeGeometry(shape, {
      depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 18,
    }))
    geometry.translate(0, 0, -depth / 2)
    const part = new THREE.Mesh(geometry, finish)
    part.position.z = z
    car.add(part)
    return part
  }

  const shell = profile([-1.82, 0.56], [
    [-2.02, 0.57, -2.08, 0.77, -1.99, 0.97],
    [-1.92, 1.2, -1.58, 1.25, -1.22, 1.28],
    [-0.86, 1.29, 0.45, 1.30, 0.96, 1.25],
    [1.5, 1.23, 1.92, 1.14, 2.02, 0.92],
    [2.11, 0.67, 1.9, 0.55, 1.66, 0.55],
    [0.9, 0.51, -1.21, 0.51, -1.82, 0.56],
  ], 1.33, 0.11, orange)
  const sill = profile([-1.8, 0.56], [
    [-1.8, 0.48, -1.65, 0.40, -1.43, 0.40],
    [-0.5, 0.38, 0.7, 0.38, 1.50, 0.41],
    [1.78, 0.43, 1.83, 0.51, 1.83, 0.55],
    [0.8, 0.60, -0.85, 0.60, -1.8, 0.56],
  ], 1.63, 0.055, dark)
  const cabin = profile([-1.2, 1.19], [
    [-1.07, 1.40, -0.80, 1.84, -0.49, 1.96],
    [-0.24, 2.07, 0.33, 2.07, 0.57, 1.9],
    [0.76, 1.76, 0.97, 1.45, 1.14, 1.20],
    [0.55, 1.19, -0.55, 1.19, -1.2, 1.19],
  ], 1.12, 0.09, orange)
  const sides = [-1, 1] as const
  const windows = sides.map(side => profile([-1.02, 1.27], [
    [-0.89, 1.47, -0.69, 1.78, -0.43, 1.85],
    [-0.23, 1.90, 0.28, 1.90, 0.46, 1.80],
    [0.63, 1.67, 0.81, 1.43, 0.94, 1.27],
    [0.35, 1.26, -0.42, 1.26, -1.02, 1.27],
  ], 0.015, 0.023, glass, side * 0.643))

  const windshieldCurve = new THREE.CubicBezierCurve(
    new THREE.Vector2(0.57, 1.90), new THREE.Vector2(0.76, 1.76),
    new THREE.Vector2(0.97, 1.45), new THREE.Vector2(1.14, 1.20),
  )
  const windshieldPositions: number[] = []
  const windshieldIndices: number[] = []
  const rows = 24
  const columns = 16
  for (let row = 0; row <= rows; row++) {
    const u = row / rows
    const point = windshieldCurve.getPoint(lerp(0.025, 0.89, u))
    const halfWidth = 0.516 - 0.060 * Math.pow(Math.abs(2 * u - 1), 8)
    for (let column = 0; column <= columns; column++) {
      const side = column / columns * 2 - 1
      windshieldPositions.push(point.x + 0.161 + 0.014 * (1 - side * side), point.y + 0.016, side * halfWidth)
      if (row > 0 && column > 0) {
        const i = row * (columns + 1) + column
        windshieldIndices.push(i - columns - 2, i - columns - 1, i, i - columns - 2, i, i - 1)
      }
    }
  }
  const windshieldGeometry = resources.geometry(new THREE.BufferGeometry())
  windshieldGeometry.setAttribute('position', new THREE.Float32BufferAttribute(windshieldPositions, 3))
  windshieldGeometry.setIndex(windshieldIndices)
  windshieldGeometry.computeVertexNormals()
  const windshieldMaterial = resources.material(glass.clone())
  windshieldMaterial.side = THREE.DoubleSide
  windshieldMaterial.roughness = 0.48
  windshieldMaterial.metalness = 0.10
  const windshield = new THREE.Mesh(windshieldGeometry, windshieldMaterial)
  car.add(windshield)
  const hood = [shell, sill]
  const roof = [cabin, ...windows, windshield]

  const details = sides.flatMap(side => {
    const lamps = [
      { x: 1.94, y: 0.99, radius: 0.18, height: 0.35, finish: cream },
      { x: -1.91, y: 0.95, radius: 0.14, height: 0.42, finish: red },
    ]
    return lamps.map(({ x, y, radius, height, finish }) => {
      const lamp = new THREE.Mesh(resources.geometry(new THREE.SphereGeometry(radius, 20, 12)), finish)
      lamp.position.set(x, y, side * 0.61)
      car.add(lamp)
      return { lamp, height }
    })
  })
  const wheelLocations = [
    [-1.21, 0.43, 0.77], [1.21, 0.43, 0.77],
    [-1.21, 0.43, -0.77], [1.21, 0.43, -0.77],
  ] as const
  const tireGeometry = resources.geometry(new THREE.CylinderGeometry(0.43, 0.43, 0.27, 44))
  const shoulderGeometry = resources.geometry(new THREE.TorusGeometry(0.354, 0.055, 12, 44))
  const boltGeometry = resources.geometry(new THREE.SphereGeometry(0.031, 12, 8))
  const wheels = wheelLocations.map(([x, y, z]) => {
    const wheel = new THREE.Group()
    wheel.position.set(x, y, z)
    const tire = new THREE.Mesh(tireGeometry, rubber)
    tire.rotation.x = Math.PI / 2
    const shoulder = new THREE.Mesh(shoulderGeometry, trim)
    shoulder.position.z = Math.sign(z) * 0.145
    wheel.add(tire, shoulder)
    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5
      const bolt = new THREE.Mesh(boltGeometry, cream)
      bolt.position.set(0.29 * Math.cos(angle), 0.29 * Math.sin(angle), Math.sign(z) * 0.163)
      wheel.add(bolt)
    }
    car.add(wheel)
    return wheel
  })

  const torso = named(model, 'Corpo_|_volume_principal')
  const chassis = ['Pe_esquerdo', 'Mao_|_superficie_continua', 'Pe_direito', 'Ponto', 'Sphere', 'Sphere001']
  const parts = chassis.map(name => {
    const source = named(model, name)
    const size = new THREE.Box3().setFromObject(source).getSize(new THREE.Vector3())
    const proxy = source.clone()
    proxy.visible = false
    model.add(proxy)
    return { source, proxy, size }
  })
  const frontHubs = [parts[0], parts[2]].map(({ proxy }) => {
    const hub = proxy.clone()
    hub.visible = false
    model.add(hub)
    return hub
  })
  const rearHubScales = [new THREE.Vector3(), new THREE.Vector3()]
  const inverse = new THREE.Matrix4()
  const matrix = new THREE.Matrix4()
  const faceForward = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)
  const identity = new THREE.Quaternion()
  const sourcePosition = new THREE.Vector3()
  const sourceRotation = new THREE.Quaternion()
  const sourceScale = new THREE.Vector3()
  const target = new THREE.Vector3()
  const torsoScale = torso.scale.clone()
  const torsoPosition = torso.position.y
  let previouslyActive = false
  car.visible = false

  return (morph: number, travelDistance: number) => {
    const active = morph > 0.001
    if (!active && !previouslyActive) return
    previouslyActive = active
    torso.scale.copy(torsoScale)
    torso.position.y = torsoPosition
    model.updateWorldMatrix(true, true)
    inverse.copy(model.matrixWorld).invert()

    parts.forEach(({ source, proxy, size }, i) => {
      matrix.multiplyMatrices(inverse, source.matrixWorld).decompose(sourcePosition, sourceRotation, sourceScale)
      const travel = ease(0.015 + i * 0.013, 0.76 + i * 0.018, morph)
      proxy.visible = active
      source.visible = !active
      if (i < 4) {
        const [x, y, z] = wheelLocations[i]
        target.set(x, y, z + Math.sign(z) * 0.159)
        proxy.position.copy(sourcePosition).lerp(target, travel)
        proxy.position.y += Math.sin(travel * Math.PI) * (0.22 + i % 2 * 0.18)
        const radius = 0.55
        const scaleX = sourceScale.x * radius / size.x
        const scaleY = sourceScale.y * radius / size.y
        const scaleZ = sourceScale.z * 0.115 / size.z
        proxy.scale.set(lerp(sourceScale.x, scaleX, travel), lerp(sourceScale.y, scaleY, travel), lerp(sourceScale.z, scaleZ, travel))
        proxy.quaternion.copy(sourceRotation).slerp(identity, travel)
        const pair = Math.floor(i / 2)
        if (i % 2 === 0) {
          rearHubScales[pair].set(scaleX, scaleY, scaleZ)
        } else {
          const match = ease(0.67, 0.97, travel)
          const hub = frontHubs[pair]
          hub.visible = match > 0.001
          hub.position.copy(proxy.position)
          hub.quaternion.copy(proxy.quaternion)
          hub.scale.copy(rearHubScales[pair]).multiplyScalar(match)
          proxy.visible = active && match < 0.999
          proxy.scale.multiplyScalar(1 - match)
        }
        return
      }
      const roofHeight = ease(0.26, 0.9, morph)
      target.set(1.118 * lerp(0.44, 1, roofHeight), 1.20 + 0.442 * roofHeight, (i === 4 ? 0.226 : -0.226) * lerp(0.55, 1, roofHeight))
      proxy.position.copy(sourcePosition).lerp(target, travel)
      proxy.scale.copy(sourceScale).multiplyScalar(lerp(1, 1.62, travel))
      proxy.quaternion.copy(sourceRotation).slerp(faceForward, travel)
    })

    const body = ease(0.07, 0.62, morph)
    torso.scale.set(torsoScale.x * lerp(1, 0.90, body), torsoScale.y * lerp(1, 0.055, body), torsoScale.z * lerp(1, 0.39, body))
    torso.position.y = torsoPosition - 0.81 * body
    torso.visible = morph < 0.68
    car.visible = morph > 0.075
    const shellGrowth = Math.max(0.001, ease(0.07, 0.84, morph))
    for (const mesh of hood) {
      mesh.scale.set(lerp(0.35, 1, shellGrowth), shellGrowth, lerp(0.45, 1, shellGrowth))
      mesh.position.y = 0.54 * (1 - shellGrowth)
    }
    const roofGrowth = Math.max(0.001, ease(0.26, 0.9, morph))
    for (const mesh of roof) {
      mesh.scale.set(lerp(0.44, 1, roofGrowth), roofGrowth, lerp(0.55, 1, roofGrowth))
      mesh.position.y = 1.20 * (1 - roofGrowth)
    }
    const glow = ease(0.70, 0.98, morph)
    for (const { lamp, height } of details) {
      lamp.visible = glow > 0.01
      lamp.scale.set(glow, height * glow, 0.6 * glow)
    }
    wheels.forEach((wheel, i) => {
      const growth = ease(0.28 + i * 0.018, 0.89, morph)
      wheel.visible = growth > 0.035
      wheel.scale.setScalar(growth)
      wheel.rotation.z = -travelDistance / 0.43
    })
  }
}

function registerMeshes(group: THREE.Object3D, resources: SceneResources, finishes: Set<THREE.Material>) {
  group.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return
    object.userData.interaction = 'mascot'
    resources.geometry(object.geometry)
    const materialList: THREE.Material[] = Array.isArray(object.material) ? object.material : [object.material]
    for (const finish of materialList) {
      resources.material(finish)
      finishes.add(finish)
    }
  })
}

/** Create an immediately attachable rig. The host owns the renderer, clock and placement. */
export function createThiagoPontoCompanion({ invalidate, assetUrl = MODEL_URL, random = Math.random, onRelease }: Options) {
  const group = new THREE.Group()
  group.name = 'thiago-ponto-companion'
  group.userData.interaction = 'mascot'
  group.visible = false
  const effectsGroup = new THREE.Group()
  effectsGroup.name = 'thiago-ponto-effects'
  effectsGroup.visible = false
  const resources = new SceneResources()
  const finishes = new Set<THREE.Material>()
  const abort = new AbortController()
  let status: LoadStatus = 'idle'
  let readyPromise: Promise<boolean> | null = null
  let frame: CompanionFrame
  let sample: ((next: CompanionFrame) => void) | undefined
  let cancelRelease: (() => void) | undefined
  let planes: THREE.Plane[] = []

  const setClipping = (next: THREE.Plane[]) => {
    planes = next
    for (const finish of finishes) {
      if ((finish.clippingPlanes?.length ?? 0) !== next.length) finish.needsUpdate = true
      finish.clippingPlanes = next.length ? next : null
    }
  }

  const load = async () => {
    try {
      const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
      const response = await fetch(assetUrl, { signal: abort.signal })
      if (!response.ok) throw new Error('Ponto asset unavailable')
      const buffer = await response.arrayBuffer()
      if (abort.signal.aborted) return false
      const { scene: model, animations } = await new GLTFLoader().parseAsync(buffer, '')
      if (abort.signal.aborted) {
        const abandoned = new SceneResources()
        registerMeshes(model, abandoned, new Set())
        abandoned.dispose()
        return false
      }
      registerMeshes(model, resources, finishes)

      prepareCompanionModel(model)
      const animation = createCompanionAnimation(model, normalizeCompanionAnimations(animations), random)
      cancelRelease = () => animation.cancelRelease()
      resources.own(() => animation.dispose())
      model.updateWorldMatrix(true, true)
      const bounds = getCompanionBodyBounds(model)
      const height = bounds.getSize(new THREE.Vector3()).y
      if (!Number.isFinite(height) || height <= 0) throw new Error('Invalid Ponto bounds')
      const turbo = createTurbo(model, resources)
      registerMeshes(model, resources, finishes)
      const holder = new THREE.Group()
      holder.scale.setScalar(1 / height)
      const orientation = new THREE.Group(); orientation.name = 'companion-orientation'
      const squash = new THREE.Group()
      const center = bounds.getCenter(new THREE.Vector3())
      group.userData.bodyHeight = height
      group.userData.bodyWidth = bounds.max.x - bounds.min.x
      squash.position.y = -height / 2
      model.position.set(-center.x, -bounds.min.y, -center.z)
      squash.add(model)
      orientation.add(squash); holder.add(orientation)
      group.add(holder)

      const look = named(model, 'Olhar_CTRL')
      const authoredLook = look.position.clone()
      const authoredEffects = ['Sinal_CTRL', 'Sinal_2_CTRL', 'Rastro_0_CTRL', 'Rastro_1_CTRL', 'Rastro_2_CTRL'].map(name => model.getObjectByName(name)).filter((node): node is THREE.Object3D => Boolean(node))
      let handedOff = false
      sample = next => {
        look.position.copy(authoredLook)
        const morph = unit(next.morph)
        const pose = animation.sample({ ...next, releaseEnabled: Boolean(next.active && next.effectsEnabled && morph < 0.01 && !next.reducedMotion) }, height)
        if (pose.click) handedOff = false
        holder.position.set(pose.shiftX, pose.shiftY, 0)
        squash.scale.set(1 - pose.squash * 0.55, 1 + pose.squash, 1 - pose.squash * 0.55)
        authoredLook.copy(look.position)
        look.position.x += pose.lookX * 0.06
        look.position.y += pose.lookY * 0.045
        const morphAngle = ease(0, 1, morph)
        orientation.rotation.set(pose.pitch * (1 - 0.70 * morphAngle), lerp(pose.yaw, TURBO_REST_YAW, morphAngle), pose.roll * (1 - 0.72 * morphAngle))
        const routeDistance = next.reducedMotion ? 0 : Number.isFinite(next.drive) ? next.drive! : unit(next.travel ?? 0) * TURBO_TRAVEL
        const inverseMorph = 0.5 - Math.sin(Math.asin(1 - 2 * morph) / 3)
        const journey = Number.isFinite(next.journey) ? next.journey! : 2.75 + inverseMorph * 1.23
        const roll = ease(2.85, 4.1, journey) * 0.64 + unit(next.departure ?? 0) * 1.7
        const morphDistance = 0.43 * 6.2 * roll
        turbo(morph, morphDistance + routeDistance)
        if (pose.release) {
          group.updateWorldMatrix(true, true)
          const point = group.worldToLocal(named(model, 'Sinal_CTRL').getWorldPosition(new THREE.Vector3()))
          handedOff = true
          onRelease?.({ ...pose.release, position: point.toArray() })
        }
        // The authored signal is held for the actual throw preparation only.
        // At the release mark, the backdrop takes over the same silhouette.
        authoredEffects.forEach(node => { node.visible = Boolean(next.active && pose.clip === 'notify' && pose.gesture && pose.clipTime >= 1.417 && !handedOff && morph < 0.1) })
        group.userData.clip = pose.clip; group.userData.gesture = pose.gesture; group.userData.clipTime = pose.clipTime
        group.userData.releaseId = pose.release?.id || group.userData.releaseId || 0
        effectsGroup.visible = false
        group.visible = next.active
      }
      status = 'ready'
      setClipping(planes)
      sample(frame)
      invalidate()
      return true
    } catch {
      if (abort.signal.aborted) return false
      status = 'failed'
      group.visible = false
      group.clear()
      effectsGroup.visible = false
      effectsGroup.clear()
      resources.dispose()
      finishes.clear()
      invalidate()
      return false
    }
  }

  return {
    group,
    effectsGroup,
    get status() { return status },
    get readyPromise() { return readyPromise },
    setFrame(next: CompanionFrame) {
      if (status === 'disposed') return
      frame = next
      if (!next.active) {
        cancelRelease?.()
        group.visible = false
        effectsGroup.visible = false
        return
      }
      if (status === 'idle') {
        status = 'loading'
        readyPromise = load()
      } else if (status === 'ready') {
        sample?.(next)
      }
    },
    setClipping,
    suspend() { cancelRelease?.(); effectsGroup.visible = false },
    dispose() {
      if (status === 'disposed') return
      status = 'disposed'
      abort.abort()
      group.visible = false
      group.removeFromParent()
      group.clear()
      effectsGroup.visible = false
      effectsGroup.removeFromParent()
      effectsGroup.clear()
      finishes.clear()
      resources.dispose()
      sample = undefined
    },
  }
}
