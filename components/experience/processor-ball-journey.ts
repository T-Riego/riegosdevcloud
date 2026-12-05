import { Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, RingGeometry, SphereGeometry, Vector3 } from 'three'

type Launch = { id: number; time: number; start: Vector3; impact: Vector3; route: readonly Vector3[]; radius: number }
const mix = (a: Vector3, b: Vector3, t: number) => a.clone().lerp(b, t)
const unit = (value: number) => Math.max(0, Math.min(1, value))
function along(points: readonly Vector3[], t: number) {
  const lengths = points.slice(1).map((point, i) => point.distanceTo(points[i]))
  let distance = lengths.reduce((a, b) => a + b, 0) * unit(t)
  for (let i = 0; i < lengths.length; i++) { if (distance <= lengths[i]) return mix(points[i], points[i + 1], lengths[i] ? distance / lengths[i] : 0); distance -= lengths[i] }
  return points.at(-1)!.clone()
}

/** Four reusable trajectories in the existing backdrop, with no RAF or media. */
export function createProcessorBallJourney() {
  const group = new Group(); group.name = 'processor-gesture-balls'
  const geometry = new SphereGeometry(1, 22, 16), ringGeometry = new RingGeometry(0.72, 1, 24)
  const material = new MeshPhysicalMaterial({ color: '#ff633d', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, emissive: '#ff3d10', emissiveIntensity: 0.06 })
  const ringMaterial = new MeshBasicMaterial({ color: '#ff713d', transparent: true, opacity: 0.38, depthWrite: false })
  const slots = Array.from({ length: 4 }, () => {
    const ball = new Mesh(geometry, material), debris = new Mesh(geometry, material), ring = new Mesh(ringGeometry, ringMaterial)
    ball.visible = debris.visible = ring.visible = false; group.add(ball, debris, ring)
    return { ball, debris, ring, launch: null as Launch | null, phase: '' }
  })
  let disposed = false, lastId = 0, releases = 0
  const state = { active: 0, debris: 0, phases: [] as string[], releases: 0 }
  const clear = () => { slots.forEach(slot => { slot.launch = null; slot.ball.visible = slot.debris.visible = slot.ring.visible = false }); state.active = state.debris = 0; state.phases = [] }
  return {
    group, state,
    launch(input: Launch) {
      if (disposed || input.id <= lastId || !Number.isFinite(input.time) || input.route.length < 2) return false
      lastId = input.id
      const slot = slots.find(slot => !slot.launch)
      if (!slot) return false
      slot.launch = { ...input, start: input.start.clone(), impact: input.impact.clone(), route: input.route.map(point => point.clone()) }
      state.releases = ++releases
      return true
    },
    update(time: number, enabled: boolean) {
      if (disposed) return
      if (!enabled) { clear(); return }
      state.active = state.debris = 0; state.phases = []
      for (const slot of slots) {
        const data = slot.launch
        if (!data) continue
        const age = Math.max(0, time - data.time), flight = unit(age / 0.6)
        if (age >= 3.6) { slot.launch = null; slot.ball.visible = slot.debris.visible = slot.ring.visible = false; continue }
        slot.phase = age < 0.6 ? 'flight' : age <= 1.65 ? 'track' : 'spill'
        slot.ball.visible = age <= 1.65
        slot.ball.position.copy(age < 0.6 ? mix(data.start, data.impact, flight) : along(data.route, (age - 0.6) / 1.05))
        if (age < 0.6) slot.ball.position.y += Math.sin(flight * Math.PI) * data.start.distanceTo(data.impact) * 0.13
        slot.ball.scale.setScalar(data.radius * (age < 0.6 ? 1 - flight * 0.58 : 0.42))
        slot.ball.rotation.z = -age * 7
        slot.ring.visible = age >= 0.6 && age < 0.78
        slot.ring.position.copy(data.impact); slot.ring.position.z += 0.012; slot.ring.scale.setScalar(data.radius * (1 + (age - 0.6) * 14))
        const fall = age - 0.72
        slot.debris.visible = fall >= 0
        if (slot.debris.visible) {
          const ground = 0.68, y = fall < ground ? -2.6 * fall * fall : -2.6 * ground * ground + Math.abs(Math.sin((fall - ground) * 5)) * 0.18 * Math.exp(-(fall - ground) * 2)
          slot.debris.position.copy(data.impact).add(new Vector3(fall * 0.28, y, -fall * 0.4))
          slot.debris.scale.setScalar(data.radius * 0.38 * (1 - unit((age - 2.8) / 0.8))); slot.debris.rotation.z = -fall * 8
          state.debris++
        }
        state.active++; state.phases.push(slot.phase)
      }
    },
    suspend: clear,
    dispose() { if (disposed) return; disposed = true; clear(); group.removeFromParent(); group.clear(); geometry.dispose(); ringGeometry.dispose(); material.dispose(); ringMaterial.dispose() },
  }
}
