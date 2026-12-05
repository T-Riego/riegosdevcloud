import { Vector3 } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { createProcessorBallJourney } from '@/components/experience/processor-ball-journey'

const route = [new Vector3(0, 0, 0), new Vector3(0.5, 0, 0), new Vector3(1, -0.3, 0), new Vector3(2, -0.3, 0)]
const launch = (id: number, time = 0) => ({ id, time, start: new Vector3(-1, 1, 3), impact: new Vector3(0, 0, 0), route, radius: 0.1 })
describe('bounded PCB ball journey', () => {
  it('recedes to the cap, joins the existing route, and produces one falling remnant only after impact', () => {
    const balls = createProcessorBallJourney()
    expect(balls.launch(launch(1))).toBe(true)
    balls.update(0, true); expect(balls.state.phases).toEqual(['flight']); expect(balls.state.debris).toBe(0)
    const start = balls.group.children[0].position.clone()
    balls.update(0.3, true); expect(balls.group.children[0].position.z).toBeLessThan(start.z)
    balls.update(0.6, true); expect(balls.state.phases).toEqual(['track']); expect(balls.group.children[0].position.distanceTo(route[0])).toBeLessThan(1e-6)
    balls.update(1, true); expect(balls.state.debris).toBe(1)
    const debris = balls.group.children[1].position.clone()
    balls.update(1.3, true); expect(balls.group.children[1].position.y).toBeLessThan(debris.y)
    balls.update(1.65, true); expect(balls.group.children[0].position.distanceTo(route.at(-1)!)).toBeLessThan(1e-6)
    balls.update(5, true); expect(balls.state.active).toBe(0); balls.dispose()
  })
  it('deduplicates releases and caps simultaneous trajectories without growing the mesh pool', () => {
    const balls = createProcessorBallJourney(), meshes = balls.group.children.length
    for (let id = 1; id <= 4; id++) expect(balls.launch(launch(id))).toBe(true)
    expect(balls.launch(launch(4))).toBe(false); expect(balls.launch(launch(5))).toBe(false)
    balls.update(0.2, true); expect(balls.state.active).toBe(4); expect(balls.group.children).toHaveLength(meshes)
    balls.update(5, true); expect(balls.launch(launch(5, 5))).toBe(false); expect(balls.launch(launch(6, 5))).toBe(true)
    balls.dispose()
  })
  it('cancels on hidden/reduced or disposal without resuming or leaking shared geometry', () => {
    const balls = createProcessorBallJourney(), geometry = (balls.group.children[0] as import('three').Mesh).geometry
    const dispose = vi.spyOn(geometry, 'dispose')
    balls.launch(launch(1)); balls.update(0.3, false); balls.update(0.4, true)
    expect(balls.state.active).toBe(0)
    balls.launch(launch(2)); balls.suspend(); balls.update(1, true); expect(balls.state.active).toBe(0)
    balls.dispose(); balls.dispose(); expect(dispose).toHaveBeenCalledTimes(1)
    expect(balls.launch(launch(3))).toBe(false)
  })
})
