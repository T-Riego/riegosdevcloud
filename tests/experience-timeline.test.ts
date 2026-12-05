import { describe, expect, it } from 'vitest'
import { CINEMATIC_BEATS, getCinematicPose, getAnchoredProgress } from '@/components/experience/experience-timeline'

describe('the whole-page cinematic contract', () => {
  it('keeps the services, two real films, projects and closing in one continuous timeline', () => {
    expect(CINEMATIC_BEATS.map(beat => beat.id)).toEqual(['inicio', 'atender', 'explicar', 'construir', 'projetos', 'contato'])
    expect(getCinematicPose(0).beat.id).toBe('inicio')
    expect(getCinematicPose(0.25).beat.id).toBe('atender')
    expect(getCinematicPose(0.5).beat.id).toBe('explicar')
    expect(getCinematicPose(0.72).beat.id).toBe('construir')
    expect(getCinematicPose(1).beat.id).toBe('contato')
  })

  it('maps real section anchors to the same beats on a responsive document', () => {
    const anchors = CINEMATIC_BEATS.map((beat, i) => ({ id: beat.id, top: i * 1000, height: 1000 }))
    const progress = getAnchoredProgress(anchors, 4200, 800)
    expect(getCinematicPose(progress).beat.id).toBe('projetos')
    expect(getAnchoredProgress(anchors, 0, 800)).toBe(0)
    expect(getAnchoredProgress(anchors, 5200, 800)).toBe(1)
  })

  it('moves the camera through distinct scales and uses occlusion only between chapters', () => {
    const hero = getCinematicPose(0.06)
    const rail = getCinematicPose(0.177)
    const hub = getCinematicPose(0.25)
    expect(rail.occlusion).toBeGreaterThan(0.7)
    expect(rail.transition).toBe('rail')
    expect(hub.occlusion).toBeLessThan(0.05)
    expect(Math.abs(hero.camera.position[2] - rail.camera.position[2])).toBeGreaterThan(0.5)
    expect(Math.abs(hub.camera.position[2] - rail.camera.position[2])).toBeGreaterThan(1)
    expect(getCinematicPose(0.635).transition).toBe('glass')
    expect(getCinematicPose(0.44).transition).toBe('warm')
  })

  it('uses steady chapter poses without occlusion or forced camera travel for reduced motion', () => {
    const first = getCinematicPose(0.19, true)
    const last = getCinematicPose(0.43, true)
    expect(first.camera).toEqual(last.camera)
    expect(first.occlusion).toBe(0)
    expect(getCinematicPose(Number.NaN).progress).toBe(0)
    expect(getCinematicPose(2).progress).toBe(1)
  })

  it('takes the Ponto from small through a visible depth peak back to rest, with a smaller mobile arc', () => {
    const beginning = getCinematicPose(0)
    const peak = getCinematicPose(0.18 * 0.48)
    const rest = getCinematicPose(0.18)
    expect(beginning.heroDepth.scale).toBeCloseTo(0.55)
    expect(peak.heroDepth.scale).toBeCloseTo(1.2)
    expect(rest.heroDepth.scale).toBe(1)
    expect(peak.heroDepth.z).toBeGreaterThan(beginning.heroDepth.z)
    expect(peak.heroDepth.mobileScale).toBeCloseTo(1.1)
    expect(getCinematicPose(0.22).heroDepth.scale).toBe(1)
    expect(getCinematicPose(0, true).heroDepth.scale).toBe(1)
    expect(getCinematicPose(0.067, true).heroDepth.z).toBe(0)
    expect(getCinematicPose(0).heroDepth).toEqual(beginning.heroDepth)
  })
})
