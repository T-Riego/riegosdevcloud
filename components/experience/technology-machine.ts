import * as THREE from 'three'
import type { TechnologyFrame } from './technology-world'
import { createPontoSymbol } from './ponto-symbol'
import { getExperiencePalette } from './experience-palette'
import type { ExperienceTheme } from '@/lib/theme'

const smooth = (value: number, from: number, to: number) => THREE.MathUtils.smootherstep(value, from, to)

function roundedRectangle(path: THREE.Path, width: number, height: number, radius: number) {
  const x = -width / 2
  const y = -height / 2
  path.moveTo(x + radius, y)
  path.lineTo(x + width - radius, y)
  path.quadraticCurveTo(x + width, y, x + width, y + radius)
  path.lineTo(x + width, y + height - radius)
  path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
  path.lineTo(x + radius, y + height)
  path.quadraticCurveTo(x, y + height, x, y + height - radius)
  path.lineTo(x, y + radius)
  path.quadraticCurveTo(x, y, x + radius, y)
}

function frameGeometry(width: number, height: number, thickness: number, depth: number) {
  const shape = new THREE.Shape()
  roundedRectangle(shape, width, height, Math.min(0.2, width * 0.1))
  const opening = new THREE.Path()
  roundedRectangle(opening, width - thickness * 2, height - thickness * 2, 0.07)
  shape.holes.push(opening)
  const bevel = Math.min(thickness * 0.24, depth * 0.24, 0.045)
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: bevel, bevelThickness: bevel, curveSegments: 6 })
  geometry.translate(0, 0, -depth / 2)
  return geometry
}

export function createTechnologyAssembly() {
  const group = new THREE.Group()
  group.name = 'riegos-technology-system'
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const instances = new Set<THREE.InstancedMesh>()
  const geometry = <T extends THREE.BufferGeometry>(value: T) => { geometries.add(value); return value }
  const material = <T extends THREE.Material>(value: T) => { materials.add(value); return value }
  const unit = geometry(new THREE.BoxGeometry(1, 1, 1))
  const bolt = geometry(new THREE.CylinderGeometry(0.047, 0.047, 0.025, 6))
  const signal = geometry(new THREE.SphereGeometry(0.078, 10, 8))
  const graphite = material(new THREE.MeshStandardMaterial({ color: 0x192026, metalness: 0.82, roughness: 0.29 }))
  const aluminium = material(new THREE.MeshStandardMaterial({ color: 0x9ba9b2, metalness: 0.93, roughness: 0.23 }))
  const carbon = material(new THREE.MeshStandardMaterial({ color: 0x080f14, metalness: 0.5, roughness: 0.38 }))
  const orange = material(new THREE.MeshStandardMaterial({ color: 0xff713d, metalness: 0.48, roughness: 0.25, emissive: 0x6b200b, emissiveIntensity: 0.55 }))
  // Keep the hero core saturated under the bright studio reflections; its
  // aluminium edges retain their separate, lighter metal finish.
  const engraving = material(new THREE.LineBasicMaterial({ color: 0xadc1ca, transparent: true, opacity: 0.28 }))
  const paneGlass = material(new THREE.MeshPhysicalMaterial({ color: 0x80b6c4, metalness: 0.12, roughness: 0.18, clearcoat: 0.8, transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide }))
  const panelInk = material(new THREE.MeshBasicMaterial({ color: 0xd9e5e8, transparent: true, opacity: 0.62 }))
  const panelAccent = material(new THREE.MeshBasicMaterial({ color: 0xff8251, transparent: true, opacity: 0.9 }))
  const helper = new THREE.Object3D()

  function block(parent: THREE.Object3D, x: number, y: number, z: number, w: number, h: number, d: number, surface: THREE.Material) {
    const mesh = new THREE.Mesh(unit, surface)
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }

  function repeated(parent: THREE.Object3D, shape: THREE.BufferGeometry, surface: THREE.Material, placements: Array<{ x: number; y: number; z: number; w?: number; h?: number; d?: number; rx?: number }>) {
    const mesh = new THREE.InstancedMesh(shape, surface, placements.length)
    placements.forEach((p, index) => {
      helper.position.set(p.x, p.y, p.z)
      helper.scale.set(p.w ?? 1, p.h ?? 1, p.d ?? 1)
      helper.rotation.set(p.rx ?? 0, 0, 0)
      helper.updateMatrix()
      mesh.setMatrixAt(index, helper.matrix)
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    parent.add(mesh)
    instances.add(mesh)
    return mesh
  }

  const sizes = [[3.5, 2.85, 0.18, 0.23], [2.94, 2.3, 0.145, 0.24], [2.37, 1.79, 0.12, 0.27]]
  const shells = sizes.map(([width, height, thickness, depth], index) => {
    const shell = new THREE.Group()
    shell.name = `chassis-${index}`
    const shape = geometry(frameGeometry(width, height, thickness, depth))
    shell.add(new THREE.Mesh(shape, index === 1 ? aluminium : graphite))
    const edges = geometry(new THREE.EdgesGeometry(shape, 35))
    shell.add(new THREE.LineSegments(edges, engraving))
    const corners = [-1, 1].flatMap((x) => [-1, 1].map((y) => ({ x: x * (width / 2 - thickness * 0.56), y: y * (height / 2 - thickness * 0.56), z: depth / 2 + 0.023, rx: Math.PI / 2 })))
    repeated(shell, bolt, aluminium, corners)
    repeated(shell, unit, carbon, corners.map((p) => ({ ...p, z: p.z + 0.019, w: 0.046, h: 0.009, d: 0.004, rx: 0 })))
    group.add(shell)
    return shell
  })

  const core = new THREE.Group()
  core.name = 'processing-core'
  const ponto = createPontoSymbol()
  core.add(ponto.group)
  group.add(core)
  const pcb = new THREE.Group(); pcb.name = 'motherboard-pcb'; group.add(pcb)
  const solderMask = material(new THREE.MeshStandardMaterial({ color: 0x0c2427, metalness: 0.25, roughness: 0.65 }))
  block(pcb, 0, 0, -0.42, 6.1, 4.4, 0.12, solderMask)
  block(pcb, 0, 0, 0.04, 2.25, 1.95, 0.15, graphite)
  for (let bank = 0; bank < 2; bank++) for (let chip = 0; chip < 7; chip++) {
    block(pcb, -1.2 + chip * 0.4, bank ? 1.77 : -1.77, -0.28, 0.28, 0.38, 0.14, carbon)
    for (const side of [-1, 1]) block(pcb, -1.2 + chip * 0.4, (bank ? 1.77 : -1.77) + side * 0.22, -0.3, 0.21, 0.035, 0.04, aluminium)
  }
  const tracePoints: number[] = []
  for (let index = 0; index < 18; index++) {
    const side = index % 2 ? 1 : -1, offset = Math.floor(index / 2) * 0.09
    tracePoints.push(side * 2.8, -1.35 + offset, -0.345, side * 1.8, -1.35 + offset, -0.345,
      side * 1.8, -1.35 + offset, -0.345, side * 1.2, -0.75 + offset, -0.345)
  }
  const traces = geometry(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(tracePoints, 3)))
  const traceMaterial = material(new THREE.LineBasicMaterial({ color: 0x598e82, transparent: true, opacity: 0.65 }))
  pcb.add(new THREE.LineSegments(traces, traceMaterial))

  const ports = Array.from({ length: 6 }, (_, index) => {
    const port = new THREE.Group()
    port.name = `flow-module-${index}`
    block(port, 0, 0, 0, 0.46, 0.34, 0.22, graphite)
    block(port, 0, 0, 0.125, 0.32, 0.2, 0.04, orange)
    block(port, 0, 0, 0.152, 0.2, 0.095, 0.018, carbon)
    group.add(port)
    return port
  })
  const flowPositions = new Float32Array(ports.length * 8 * 3)
  const flowGeometry = geometry(new THREE.BufferGeometry())
  const flowAttribute = new THREE.BufferAttribute(flowPositions, 3)
  flowGeometry.setAttribute('position', flowAttribute)
  const flowMaterial = material(new THREE.LineBasicMaterial({ color: 0xff8c54, transparent: true, opacity: 0.8 }))
  const flow = new THREE.LineSegments(flowGeometry, flowMaterial)
  flow.frustumCulled = false
  group.add(flow)
  const packets = ports.map(() => {
    const packet = new THREE.Mesh(signal, material(new THREE.MeshBasicMaterial({ color: 0xffbd72, transparent: true, opacity: 1, toneMapped: false })))
    packet.name = 'symbol-signal-packet'
    group.add(packet)
    return packet
  })

  const panelFrame = geometry(frameGeometry(2.08, 1.56, 0.055, 0.055))
  const panels = [-1, 1].map((side) => {
    const hinge = new THREE.Group()
    const face = new THREE.Group()
    face.add(new THREE.Mesh(panelFrame, aluminium))
    block(face, 0, 0, -0.035, 2, 1.48, 0.032, paneGlass)
    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(signal, i === 0 ? panelAccent : panelInk)
      dot.scale.setScalar(0.43)
      dot.position.set(-0.79 + i * 0.12, 0.59, 0.025)
      face.add(dot)
    }
    block(face, 0, 0.43, 0.025, 1.75, 0.009, 0.008, panelInk)
    const bars = Array.from({ length: 5 }, (_, index) => block(face, -0.1, 0.23 - index * 0.17, 0.03, 1.4 - (index % 3) * 0.23, index === 0 ? 0.065 : 0.033, 0.018, index % 3 === 0 ? panelAccent : panelInk))
    hinge.add(face)
    hinge.name = side < 0 ? 'explanation-left' : 'explanation-right'
    group.add(hinge)
    return { side, hinge, face, bars }
  })

  const anchors = [[-1, 0.8], [-1, -0.8], [1, 0.8], [1, -0.8], [0, 1], [0, -1]]
  const vectors = Array.from({ length: 5 }, () => new THREE.Vector3())
  let disposed = false

  function setFrame({ progress, yaw, pitch, time, animate, mascotAmount = 0, mascotReach = 0, pointPulse = false, mascotJump = 0 }: TechnologyFrame) {
    const p = THREE.MathUtils.clamp(progress, 0, 1)
    const intake = smooth(p, 0.12, 0.34)
    const explain = smooth(p, 0.38, 0.64)
    const deploy = smooth(p, 0.7, 0.94)
    const recompose = smooth(p, 0.97, 1)
    const expanded = intake * (1 - recompose)
    const opened = explain * (1 - recompose)
    const aligned = deploy * (1 - recompose)
    const ambient = animate && !pointPulse ? time : 0
    const signalTime = time
    ponto.setMorph(mascotAmount, mascotReach, yaw * 0.08, pitch * 0.08, mascotJump)
    group.rotation.set(-0.13 + pitch + Math.sin(ambient * 0.29) * 0.018, -0.45 + p * 0.56 + yaw, -0.115 + aligned * 0.115)
    group.position.y = animate && !pointPulse ? Math.sin(time * 0.8) * 0.045 : 0

    // Mounted chassis -> exploded data-routing stack -> two hinged displays
    // -> aligned application window. These are independent physical transforms.
    shells[0].position.set(-expanded * 0.32 * (1 - aligned), 0, -0.46 - expanded * 0.26 * (1 - aligned))
    shells[1].position.set(expanded * 0.18 * (1 - aligned), 0.12 * expanded - 1.16 * aligned, -0.08 + expanded * 0.32 * (1 - aligned))
    shells[2].position.set(expanded * 0.42 * (1 - aligned), expanded * 0.2 + aligned * 0.95, 0.28 + expanded * 0.72 * (1 - aligned))
    shells[1].scale.set(1, 1 - aligned * 0.87, 1)
    shells[2].scale.set(1 + aligned * 0.14, 1 - aligned * 0.86, 1)
    shells[1].rotation.z = -expanded * 0.045 * (1 - aligned)
    shells[2].rotation.z = expanded * 0.035 * (1 - aligned)
    core.position.set(-aligned * 1.05, aligned * 0.91, 0.72 + expanded * 0.8 * (1 - aligned) - aligned * 0.52)
    core.scale.setScalar(1 - aligned * 0.71)

    const flowVisibility = Math.max(pointPulse ? 1 : 0, expanded * (1 - opened * 0.65) * (1 - aligned))
    flow.visible = flowVisibility > 0.002
    flowMaterial.opacity = flowVisibility * 0.8
    ports.forEach((port, index) => {
      const [x, y] = anchors[index]
      port.visible = flowVisibility > 0.002
      port.scale.setScalar(0.45 + flowVisibility * 0.55)
      port.position.set(x * 2.5, x === 0 ? y * 1.7 : y * 1.25, -0.25)
      vectors[0].copy(port.position)
      vectors[1].set(port.position.x * 0.72, port.position.y, -0.23)
      vectors[2].set(port.position.x * 0.45, port.position.y * 0.45, -0.23)
      vectors[3].set(core.position.x + port.position.x * 0.12, port.position.y * 0.38, core.position.z)
      vectors[4].copy(core.position)
      let offset = index * 24
      for (let segment = 0; segment < 4; segment++) {
        for (const point of [vectors[segment], vectors[segment + 1]]) {
          flowPositions[offset++] = point.x
          flowPositions[offset++] = point.y
          flowPositions[offset++] = point.z
        }
      }
      const position = (signalTime / 2.6 + index * 0.19) % 1
      const segment = Math.min(3, Math.floor(position * 4))
      packets[index].visible = flowVisibility > 0.02
      ;(packets[index].material as THREE.MeshBasicMaterial).opacity = Math.min(1, position * 12, (1 - position) * 12)
      packets[index].position.lerpVectors(vectors[segment], vectors[segment + 1], position * 4 - segment)
    })
    flowAttribute.needsUpdate = true

    panels.forEach(({ side, hinge, face, bars }) => {
      hinge.visible = opened > 0.002
      hinge.position.set(side * (1.34 - aligned * 0.56), -aligned * 0.13, 0.64 - aligned * 0.43)
      hinge.rotation.y = -side * (1.5 - opened * 1.26) * (1 - aligned)
      face.position.x = side * 0.87 * (1 - aligned)
      face.scale.setScalar((0.84 + opened * 0.16) * (1 - aligned * 0.36))
      bars.forEach((bar, index) => {
        bar.scale.x = 0.8 + ((index * 0.31 + side * 0.2 + opened * 0.3) % 0.7) + (animate ? Math.sin(time * 0.65 + index) * 0.035 : 0)
        bar.position.x = -0.72 + bar.scale.x / 2
      })
    })
  }

  setFrame({ progress: 0, yaw: 0, pitch: 0, time: 0, animate: false })
  return {
    group,
    setFrame,
    setTheme(theme: ExperienceTheme) {
      const palette = getExperiencePalette(theme)
      graphite.color.set(palette.machineGraphite); aluminium.color.set(palette.machineAluminium); carbon.color.set(palette.machineCarbon)
      solderMask.color.set(palette.pcb); traceMaterial.color.set(palette.trace); engraving.color.set(palette.engraving)
      flowMaterial.color.set(palette.flow); panelInk.color.set(palette.panelInk)
      packets.forEach(packet => packet.material.color.set(palette.pulse))
    },
    setCharacterClipping: ponto.setClipping,
    dispose() {
      if (disposed) return
      disposed = true
      ponto.dispose()
      instances.forEach((mesh) => mesh.dispose())
      geometries.forEach((shape) => shape.dispose())
      materials.forEach((surface) => surface.dispose())
      group.clear()
    },
  }
}
