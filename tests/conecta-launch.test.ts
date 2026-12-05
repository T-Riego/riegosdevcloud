import { waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three'
import { createConectaLaunchRig, type ConectaLaunchFrame } from '@/components/experience/conecta-launch-rig'
import { CONECTA_LAUNCH_DURATION, getConectaLaunchPose } from '@/components/experience/conecta-launch-timeline'

const loader = vi.hoisted(() => ({ requests: [] as Array<{ url: string; success: (asset: { scene: Group }) => void; error: (error: unknown) => void }> }))
vi.mock('three/addons/loaders/GLTFLoader.js', () => ({ GLTFLoader: class { load(url: string, success: (asset: { scene: Group }) => void, _progress: unknown, error: (error: unknown) => void) { loader.requests.push({ url, success, error }) } } }))
const base: ConectaLaunchFrame = { time: 0, progress: 0.02, yaw: 0, pitch: 0, reducedMotion: false, active: true }
const rigs: Array<ReturnType<typeof createConectaLaunchRig>> = []
function fixture() { const invalidate = vi.fn(); const rig = createConectaLaunchRig(invalidate); rigs.push(rig); return { rig, invalidate } }
function model() {
  const scene = new Group(); scene.name = 'ConectaSUV'
  const geometry = new BoxGeometry(2, 1, 4)
  const material = new MeshStandardMaterial()
  scene.add(new Mesh(geometry, material))
  for (const [name, x, z] of [['wheel_front_left', -0.903, 1.37], ['wheel_front_right', 0.903, 1.37], ['wheel_rear_left', -0.903, -1.36], ['wheel_rear_right', 0.903, -1.36]] as const) {
    const wheel = new Group(); wheel.name = name; wheel.position.set(x, 0.384, z); scene.add(wheel)
  }
  return { scene, geometry, material }
}
beforeEach(() => { loader.requests.length = 0; vi.clearAllMocks() })
afterEach(() => { rigs.splice(0).forEach(rig => rig.dispose()); vi.restoreAllMocks() })

describe('a timed original ConectaSUV launch', () => {
  it('keeps an observable road approach and releases glass only after the vehicle front reaches it', () => {
    expect(getConectaLaunchPose(0).car.z).toBeLessThan(-15)
    expect(getConectaLaunchPose(0.6).car.z).toBeLessThan(-7)
    expect(getConectaLaunchPose(1.5).car.y).toBeGreaterThan(0.8)
    for (let time = 0; time <= CONECTA_LAUNCH_DURATION; time += 0.025) {
      const pose = getConectaLaunchPose(time)
      if (pose.car.z + 2.109 < 0.4) expect(pose.glass.scatter).toBe(0)
    }
  })
  it('moves through approach, four-wheel flight and landing with a stationary scroll position', () => {
    const beginning = getConectaLaunchPose(0, 0.02)
    const air = getConectaLaunchPose(1.5, 0.02)
    const landing = getConectaLaunchPose(2.2, 0.02)
    const complete = getConectaLaunchPose(2.5, 0.02)
    expect(beginning.phase).toBe('beginning')
    expect(air.phase).toBe('airborne')
    expect(air.car.y).toBeGreaterThan(0.8)
    expect(air.car.z).toBeGreaterThan(beginning.car.z + 4)
    expect(air.car.wheelRotation).toBeGreaterThan(0)
    expect(landing.phase).toBe('landing')
    expect(landing.car.squash).toBeLessThan(1)
    expect(complete).toEqual(expect.objectContaining({ phase: 'complete', elapsed: CONECTA_LAUNCH_DURATION, needsAnimation: false }))
    expect(complete.car.y).toBe(0)
  })
  it('uses a static grounded pose with no glass burst or automatic animation for reduced motion', () => {
    const first = getConectaLaunchPose(0, 0, true)
    const later = getConectaLaunchPose(5, 1, true)
    expect(later).toEqual(first)
    expect(first.phase).toBe('static')
    expect(first.needsAnimation).toBe(false)
    expect(first.car.y).toBe(0)
    expect(first.glass.opacity).toBe(0)
    expect(getConectaLaunchPose(Number.NaN).elapsed).toBe(0)
  })
  it('builds a real tunnel, ramp and eight glass shards without loading the model on the hero', () => {
    const { rig } = fixture()
    rig.setFrame({ ...base, active: false })
    expect(loader.requests).toHaveLength(0)
    expect(rig.group.getObjectByName('conecta-launch-tunnel')).toBeDefined()
    expect(rig.group.getObjectByName('conecta-launch-ramp')).toBeDefined()
    expect(rig.group.getObjectByName('conecta-launch-glass')?.children).toHaveLength(8)
  })
  it('starts a monotonic local clock on entry, runs with no scrolling and rearms only after exit', async () => {
    const { rig } = fixture()
    expect(rig.setFrame({ ...base, time: 10 }).phase).toBe('beginning')
    await waitFor(() => expect(loader.requests).toHaveLength(1))
    loader.requests[0].success({ scene: model().scene })
    rig.setFrame({ ...base, time: 10 })
    rig.setFrame({ ...base, time: 10.3 })
    const flight = rig.setFrame({ ...base, time: 11.8 })
    expect(flight).toEqual(expect.objectContaining({ phase: 'airborne', needsAnimation: true }))
    expect(rig.setFrame({ ...base, time: 11.4, progress: 0 }).elapsed).toBe(flight.elapsed)
    expect(rig.setFrame({ ...base, time: 13 }).needsAnimation).toBe(false)
    expect(rig.setFrame({ ...base, time: 14, active: false })).toEqual({ phase: 'idle', needsAnimation: false, elapsed: 0 })
    expect(rig.setFrame({ ...base, time: 20, progress: 0.8 })).toEqual({ phase: 'beginning', needsAnimation: true, elapsed: 0 })
  })
  it('holds the beginning while the GLB is pending and runs the whole shot after the asset is ready', async () => {
    const { rig } = fixture()
    rig.setFrame(base)
    expect(rig.setFrame({ ...base, time: 5 })).toEqual({ phase: 'beginning', needsAnimation: false, elapsed: 0 })
    await waitFor(() => expect(loader.requests).toHaveLength(1))
    loader.requests[0].success({ scene: model().scene })
    expect(rig.setFrame({ ...base, time: 5 })).toEqual({ phase: 'beginning', needsAnimation: true, elapsed: 0 })
    rig.setFrame({ ...base, time: 5.3 })
    expect(rig.setFrame({ ...base, time: 6.8 }).phase).toBe('airborne')
    expect(rig.setFrame({ ...base, time: 8 }).phase).toBe('complete')
    expect(rig.group.visible).toBe(true)
    expect(rig.group.getObjectByName('conecta-launch-vehicle')?.position.y).toBe(0)
  })
  it('loads the provided GLB once, spins its named wheel pivots and publishes its state', async () => {
    const { rig } = fixture()
    rig.setFrame(base)
    await waitFor(() => expect(loader.requests).toHaveLength(1))
    expect(loader.requests[0].url).toBe('/Imagens/vitrine/conecta-suv.glb')
    const asset = model(); loader.requests[0].success({ scene: asset.scene })
    rig.setFrame(base); rig.setFrame({ ...base, time: 0.3 }); rig.setFrame({ ...base, time: 1.8 })
    expect(rig.group.getObjectByName('ConectaSUV')).toBe(asset.scene)
    expect(asset.scene.getObjectByName('wheel_front_left')?.rotation.x).toBeGreaterThan(0)
    expect(asset.scene.getObjectByName('wheel_rear_right')?.rotation.x).toBeGreaterThan(0)
    expect(rig.group.userData).toEqual(expect.objectContaining({ phase: 'airborne', assetStatus: 'ready' }))
    rig.setFrame({ ...base, active: false, time: 2 }); rig.setFrame({ ...base, time: 3 })
    expect(loader.requests).toHaveLength(1)
  })
  it('disposes its own and imported resources once, including a GLB callback arriving after teardown', async () => {
    const { rig, invalidate } = fixture()
    rig.setFrame(base)
    await waitFor(() => expect(loader.requests).toHaveLength(1))
    const geometry = (rig.group.getObjectByName('conecta-launch-ramp') as Mesh).geometry
    const ownDispose = vi.spyOn(geometry, 'dispose')
    rig.dispose(); rig.dispose()
    expect(ownDispose).toHaveBeenCalledTimes(1)
    const asset = model()
    const geometryDispose = vi.spyOn(asset.geometry, 'dispose'), materialDispose = vi.spyOn(asset.material, 'dispose')
    const calls = invalidate.mock.calls.length
    loader.requests[0].success({ scene: asset.scene })
    expect(geometryDispose).toHaveBeenCalledTimes(1)
    expect(materialDispose).toHaveBeenCalledTimes(1)
    expect(invalidate).toHaveBeenCalledTimes(calls)
    expect(rig.group.getObjectByName('ConectaSUV')).toBeUndefined()
    expect(rig.setFrame({ ...base, time: 20 }).needsAnimation).toBe(false)
  })
  it('keeps a quiet static stage if GLTF loading fails and makes no request while hidden', async () => {
    const { rig } = fixture()
    rig.setFrame({ ...base, reducedMotion: true })
    await waitFor(() => expect(loader.requests).toHaveLength(1))
    loader.requests[0].error(new Error('Unavailable asset'))
    expect(rig.group.userData.assetStatus).toBe('blocked')
    expect(rig.setFrame({ ...base, time: 1 })).toEqual({ phase: 'fallback', elapsed: 0, needsAnimation: false })
    expect(rig.setFrame({ ...base, time: 10, reducedMotion: true }).needsAnimation).toBe(false)
    rig.setFrame({ ...base, active: false, time: 11 })
    expect(rig.group.visible).toBe(false)
  })
})
