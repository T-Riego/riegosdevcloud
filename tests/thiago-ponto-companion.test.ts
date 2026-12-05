import { readFile } from 'node:fs/promises'
import { Mesh, Plane, Vector3 } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { createThiagoPontoCompanion } from '@/components/experience/thiago-ponto-companion'
import { getCompanionBodyBounds } from '@/components/experience/companion-source-contract'

const frame = { active: true, time: 0, morph: 0, reaction: 0, pointerPresent: true, stage: 'hero' as const, reducedMotion: false }
const url = async () => 'data:application/octet-stream;base64,' + (await readFile('public/Imagens/vitrine/ponto-thiago.glb')).toString('base64')
async function fixture(random = () => 0) {
  const companion = createThiagoPontoCompanion({ assetUrl: await url(), invalidate: vi.fn(), random })
  companion.setFrame(frame); await expect(companion.readyPromise).resolves.toBe(true)
  let clock = 0
  const advance = (seconds: number, values: Partial<Parameters<typeof companion.setFrame>[0]> = {}) => {
    for (let index = 0; index < Math.round(seconds * 60); index++) { clock += 1 / 60; companion.setFrame({ ...frame, ...values, time: clock }) }
  }
  return { companion, advance, sample: (values: Partial<Parameters<typeof companion.setFrame>[0]>) => companion.setFrame({ ...frame, ...values, time: clock }) }
}

describe('official Ponto factory in the existing Three scene', () => {
  it('loads once lazily, uses the source body pivot and hides only the original echo helpers', async () => {
    const invalidate = vi.fn(), companion = createThiagoPontoCompanion({ assetUrl: await url(), invalidate })
    companion.setFrame({ ...frame, active: false }); expect(companion.status).toBe('idle'); expect(companion.readyPromise).toBeNull()
    companion.setFrame(frame); const request = companion.readyPromise; companion.setFrame(frame)
    expect(companion.readyPromise).toBe(request); await expect(request).resolves.toBe(true)
    companion.group.updateWorldMatrix(true, true)
    const body = getCompanionBodyBounds(companion.group.getObjectByName('Cutu_ROOT')!)
    expect(Math.abs(body.getCenter(new Vector3()).x)).toBeLessThan(0.001)
    expect(companion.group.children[0].scale.x * companion.group.userData.bodyHeight).toBeCloseTo(1, 12)
    expect(companion.group.getObjectByName('Eco_0_CTRL')!.visible).toBe(false)
    expect(companion.group.getObjectByName('Sinal_CTRL')!.userData.companionEffect).toBe(true)
    expect(invalidate).toHaveBeenCalledTimes(1)
    companion.dispose()
  })
  it('uses native eye damping, original blink and passive gaze without inventing hover expressions', async () => {
    const { companion, advance, sample } = await fixture(), control = await fixture()
    const look = companion.group.getObjectByName('Olhar_CTRL')!, controlLook = control.companion.group.getObjectByName('Olhar_CTRL')!
    const eyes = ['Sphere', 'Sphere001'].map(name => companion.group.getObjectByName(name) as Mesh)
    const joy = () => eyes.map(eye => eye.morphTargetInfluences![eye.morphTargetDictionary!.Alegria])
    advance(1, { gazeX: 1, gazeY: 0.5, hoverAmount: 1 })
    control.advance(1, { gazeX: 0, gazeY: 0 })
    expect(look.position.x).toBeCloseTo(controlLook.position.x + 0.06, 3)
    expect(look.position.y).toBeCloseTo(controlLook.position.y + 0.0225, 3)
    expect(joy()).toEqual([0, 0])
    const held = look.position.clone(); sample({ gazeX: 1, gazeY: 0.5, hoverAmount: 1 }); sample({ gazeX: 1, gazeY: 0.5, hoverAmount: 1 })
    expect(look.position.distanceTo(held)).toBeLessThan(1e-10)
    advance(2, { gazeX: -1, gazeY: -0.5 })
    control.advance(2, { gazeX: 0, gazeY: 0 })
    expect(look.position.x).toBeCloseTo(controlLook.position.x - 0.06, 3)
    sample({ reducedMotion: true, gazeX: 1, gazeY: 1 })
    control.sample({ reducedMotion: true, gazeX: 0, gazeY: 0 })
    expect(look.position.distanceTo(controlLook.position)).toBeLessThan(1e-8)
    expect(joy()).toEqual([0, 0]); companion.dispose(); control.companion.dispose()
    const blink = await fixture(); blink.advance(0.92, { hoverAmount: 1 })
    const lids = ['Sphere', 'Sphere001'].map(name => blink.companion.group.getObjectByName(name)!.parent!)
    expect(lids.every(lid => lid.scale.y < 0.2)).toBe(true)
    blink.advance(0.3, { hoverAmount: 1 }); expect(lids.every(lid => lid.scale.y > 0.8)).toBe(true)
    blink.advance(4.5, { hoverAmount: 1 }); expect(lids.every(lid => lid.scale.y < 0.2)).toBe(true)
    blink.companion.dispose()
  })
  it('keeps original Turbo parts and viewer-facing orientation through reversible morph and wheel travel', async () => {
    const { companion, advance, sample } = await fixture()
    advance(2, { gazeX: 1, gazeY: 1 })
    const orientation = companion.group.getObjectByName('companion-orientation')!
    expect(orientation.rotation.y).toBeCloseTo(0.67, 3)
    expect(orientation.rotation.x).toBeCloseTo(-0.08, 3)
    expect(companion.group.children[0].position.x).toBeCloseTo(0.18 / companion.group.userData.bodyHeight, 4)
    const car = companion.group.getObjectByName('ponto-thiago-turbo')!, torso = companion.group.getObjectByName('Corpo_|_volume_principal')!
    const wheel = car.children.find(part => part.type === 'Group')!
    sample({ morph: 1, travel: 0 }); expect(orientation.rotation.y).toBeCloseTo(-0.70); expect(torso.visible).toBe(false)
    const stopped = wheel.rotation.z
    sample({ morph: 1, travel: 1 }); expect(wheel.rotation.z).toBeLessThan(stopped)
    sample({ morph: 1, travel: 0 }); expect(wheel.rotation.z).toBeCloseTo(stopped)
    sample({ morph: 0 }); expect(car.visible).toBe(false); expect(torso.visible).toBe(true)
    expect(companion.group.getObjectByName('Sphere')!.visible).toBe(true)
    sample({ morph: 1, travel: NaN, follow: Infinity }); expect(Number.isFinite(wheel.rotation.z)).toBe(true)
    const planes = [new Plane(new Vector3(0, 1, 0), 0)]; companion.setClipping(planes)
    let clipped = 0; companion.group.traverse(node => { if (node instanceof Mesh && !Array.isArray(node.material) && node.material.clippingPlanes?.[0] === planes[0]) clipped++ })
    expect(clipped).toBeGreaterThan(20)
    const dispose = vi.spyOn((torso as Mesh).geometry, 'dispose')
    companion.dispose(); companion.dispose(); expect(dispose).toHaveBeenCalledTimes(1)
  })
  it('plays a complete authored gesture beyond the old .9-second crop and crossfades back to idle', async () => {
    const { companion, advance, sample } = await fixture()
    sample({ reactionIndex: 1, effectsEnabled: true })
    advance(1.2, { reactionIndex: 1, effectsEnabled: true })
    expect(companion.group.userData.clip).toBe('notify'); expect(companion.group.userData.gesture).toBe(true)
    expect(companion.group.getObjectByName('Sinal_CTRL')!.visible).toBe(false)
    advance(0.4, { reactionIndex: 1, effectsEnabled: true })
    expect(companion.group.getObjectByName('Sinal_CTRL')!.visible).toBe(true)
    advance(4.3, { reactionIndex: 1 })
    expect(companion.group.userData.clip).toBe('idle'); expect(companion.group.userData.gesture).toBe(false)
    expect(companion.group.getObjectByName('Sinal_CTRL')!.visible).toBe(false)
    expect(companion.effectsGroup.visible).toBe(false); companion.dispose()
  })
  it('uses original click impulse and expression without duplicating the notify release, respecting motion and visibility gates', async () => {
    const { companion, advance, sample } = await fixture(() => 0.5)
    const eye = companion.group.getObjectByName('Sphere') as Mesh, joy = () => eye.morphTargetInfluences![eye.morphTargetDictionary!.Alegria]
    const holder = companion.group.children[0], initialY = holder.position.y
    sample({ reactionIndex: 1, effectsEnabled: true }); advance(0.2, { reactionIndex: 1, effectsEnabled: true })
    expect(holder.position.y).toBeGreaterThan(initialY + 0.10)
    expect(companion.effectsGroup.visible).toBe(false); expect(companion.effectsGroup.children).toHaveLength(0)
    expect(companion.group.getObjectById(companion.effectsGroup.id)).toBeUndefined()
    advance(0.8, { reactionIndex: 1 }); expect(companion.group.userData.clip).toBe('success'); expect(joy()).toBeGreaterThan(0.75)
    sample({ reactionIndex: 1, reducedMotion: true, effectsEnabled: true })
    expect(holder.position.y).toBe(0); expect(joy()).toBe(0); expect(companion.effectsGroup.visible).toBe(false)
    sample({ active: false }); expect(companion.group.visible).toBe(false); expect(companion.effectsGroup.visible).toBe(false)
    companion.dispose(); expect(companion.effectsGroup.children).toHaveLength(0)
  })
  it('keeps authored stage arrivals and then returns to the looping base without new timers', async () => {
    const { companion, advance } = await fixture()
    advance(0.2, { stage: 'conecta' }); expect(companion.group.userData.clip).toBe('look-left')
    advance(2, { stage: 'conecta' }); expect(companion.group.userData.clip).toBe('idle')
    companion.dispose()
  })
  it('does not show a failed asset and aborts a late load without leaking resources', async () => {
    const invalidate = vi.fn(), failed = createThiagoPontoCompanion({ assetUrl: 'data:application/octet-stream;base64,AA==', invalidate })
    failed.setFrame(frame); await expect(failed.readyPromise).resolves.toBe(false)
    expect(failed.status).toBe('failed'); expect(failed.group.visible).toBe(false); expect(failed.effectsGroup.visible).toBe(false)
    const late = createThiagoPontoCompanion({ assetUrl: await url(), invalidate }); late.setFrame(frame); const request = late.readyPromise
    late.dispose(); await expect(request).resolves.toBe(false); expect(late.status).toBe('disposed'); expect(late.group.children).toHaveLength(0)
    expect(invalidate).toHaveBeenCalledTimes(1)
  })
})
