import { readFile } from 'node:fs/promises'
import { describe, expect, it, vi } from 'vitest'
import { createThiagoPontoCompanion } from '@/components/experience/thiago-ponto-companion'

const base = { active: true, time: 0, morph: 0, reaction: 0, reactionIndex: 0, effectsEnabled: true, pointerPresent: true, stage: 'hero' as const, reducedMotion: false }
async function fixture(random = () => 0) {
  const onRelease = vi.fn(), assetUrl = 'data:application/octet-stream;base64,' + (await readFile('public/Imagens/vitrine/ponto-thiago.glb')).toString('base64')
  const rig = createThiagoPontoCompanion({ assetUrl, invalidate() {}, random, onRelease })
  rig.setFrame(base); await rig.readyPromise
  let time = 0, overrides: Partial<typeof base> = {}
  const set = (next: Partial<typeof base>) => { overrides = { ...overrides, ...next }; rig.setFrame({ ...base, ...overrides, time }) }
  const advance = (duration: number) => { for (let i = 0; i < Math.round(duration * 120); i++) { time += 1 / 120; rig.setFrame({ ...base, ...overrides, time }) } }
  return { rig, onRelease, set, advance }
}

describe('authored notify handoff', () => {
  it('releases once from the real Sinal only after notify crosses 2.125 seconds', async () => {
    const { rig, onRelease, set, advance } = await fixture()
    set({ reactionIndex: 1 }); advance(2.1)
    expect(onRelease).not.toHaveBeenCalled()
    advance(0.05)
    expect(onRelease).toHaveBeenCalledTimes(1)
    const event = onRelease.mock.calls[0][0]
    expect(event).toMatchObject({ id: 1, clip: 'notify', clipTime: 2.125 })
    expect(event.position.every(Number.isFinite)).toBe(true)
    expect(rig.group.getObjectByName('Sinal_CTRL')!.visible).toBe(false)
    expect(rig.effectsGroup.children).toHaveLength(0)
    advance(5); expect(onRelease).toHaveBeenCalledTimes(1); rig.dispose()
  })
  it('plays a full interact click without emitting a throw or cancelling it on the next base frame', async () => {
    const { rig, onRelease, set, advance } = await fixture(() => 0.3)
    set({ reactionIndex: 1 }); advance(1)
    expect(rig.group.userData.clip).toBe('interact')
    expect(rig.group.userData.gesture).toBe(true)
    advance(4); expect(onRelease).not.toHaveBeenCalled(); expect(rig.group.userData.clip).toBe('idle'); rig.dispose()
  })
  it('cancels the earlier throw on another click and never replays a consumed counter', async () => {
    const { rig, onRelease, set, advance } = await fixture()
    set({ reactionIndex: 1 }); advance(1.5); set({ reactionIndex: 2 }); advance(1)
    expect(onRelease).not.toHaveBeenCalled()
    advance(1.2); expect(onRelease).toHaveBeenCalledTimes(1); expect(onRelease.mock.calls[0][0].id).toBe(2)
    set({ reactionIndex: 1 }); advance(3); expect(onRelease).toHaveBeenCalledTimes(1); rig.dispose()
  })
  it.each(['hidden', 'reduced', 'morph', 'inactive'] as const)('does not release a pending gesture after %s interrupts it', async gate => {
    const { rig, onRelease, set, advance } = await fixture()
    set({ reactionIndex: 1 }); advance(1)
    if (gate === 'hidden') rig.suspend()
    if (gate === 'reduced') set({ reducedMotion: true })
    if (gate === 'morph') set({ morph: 1 })
    if (gate === 'inactive') set({ active: false })
    advance(0.2); set({ active: true, reducedMotion: false, morph: 0 }); advance(3)
    expect(onRelease).not.toHaveBeenCalled(); rig.dispose()
  })
})
