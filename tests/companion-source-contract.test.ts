import { describe, expect, it } from 'vitest'
import { AnimationClip, BoxGeometry, Group, Mesh, MeshPhysicalMaterial, NumberKeyframeTrack, Vector3 } from 'three'
import { getCompanionBodyBounds, normalizeCompanionAnimations, prepareCompanionModel } from '@/components/experience/companion-source-contract'

describe('official companion source preparation', () => {
  it('clones and shifts all tracks by the earliest timestamp while preserving relative timing', () => {
    const clip = new AnimationClip('notify', -1, [new NumberKeyframeTrack('part.position[x]', [10, 13], [0, 1]), new NumberKeyframeTrack('part.position[y]', [12, 14], [0, 1])])
    const [prepared] = normalizeCompanionAnimations([clip])
    expect(prepared).not.toBe(clip)
    expect([...prepared.tracks[0].times]).toEqual([0, 3])
    expect([...prepared.tracks[1].times]).toEqual([2, 4])
    expect(prepared.duration).toBe(4)
    expect([...clip.tracks[0].times]).toEqual([10, 13])
  })
  it('applies only the named source material and conditional eye placement rules', () => {
    const root = new Group(), left = new Group(), right = new Group()
    left.name = 'Olho_L'; right.name = 'Olho_R'
    const graphite = new MeshPhysicalMaterial(); graphite.name = 'Grafite surface'
    const eyes = new MeshPhysicalMaterial(); eyes.name = 'Olhos surface'
    const first = new Mesh(new BoxGeometry(), graphite), second = new Mesh(new BoxGeometry(), eyes)
    const eco = new Group(); eco.name = 'Eco_0_CTRL'; eco.add(second)
    root.add(left, right, first, eco)
    prepareCompanionModel(root)
    expect(left.position.toArray()).toEqual([-0.24, -0.05, 0])
    expect(right.position.toArray()).toEqual([0.24, 0.05, 0])
    expect(first.frustumCulled).toBe(false)
    expect(eco.visible).toBe(false); expect(second.visible).toBe(false)
    expect(graphite.envMapIntensity).toBe(1.15)
    expect(graphite.sheenColor.getHexString()).toBe('c9ccd2')
    expect(eyes.envMapIntensity).toBe(0.6)
    expect(graphite.envMap).toBeNull(); expect(eyes.envMap).toBeNull()
    prepareCompanionModel(root)
    expect(left.position.toArray()).toEqual([-0.24, -0.05, 0])
    first.geometry.dispose(); second.geometry.dispose(); graphite.dispose(); eyes.dispose()
  })
  it('centers on body and feet rather than distant decorative or signal geometry', () => {
    const root = new Group(), material = new MeshPhysicalMaterial()
    const body = new Mesh(new BoxGeometry(2, 3, 1), material); body.name = 'Corpo_Main'; body.position.y = 1.5
    const signal = new Mesh(new BoxGeometry(1, 1, 1), material); signal.name = 'Sinal_1'; signal.position.x = 20
    root.add(body, signal); root.updateMatrixWorld(true)
    const bounds = getCompanionBodyBounds(root)
    expect(bounds.getSize(new Vector3()).toArray()).toEqual([2, 3, 1])
    expect(bounds.getCenter(new Vector3()).toArray()).toEqual([0, 1.5, 0])
    body.geometry.dispose(); signal.geometry.dispose(); material.dispose()
  })
})
