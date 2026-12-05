import { describe, expect, it } from 'vitest'
import { getSiteJourneyPose } from '@/components/experience/site-journey-pose'

describe('the physical journey between the two recorded sites', () => {
  it('arrives from depth, settles for reading and exits past the opposite edge', () => {
    const entry = getSiteJourneyPose('printers', 0, false)
    const settled = getSiteJourneyPose('printers', 0.3, false)
    const departure = getSiteJourneyPose('printers', 0.97, false)
    expect(entry.x).toBeGreaterThan(0.1)
    expect(entry.z).toBeLessThan(-0.6)
    expect(entry.scale).toBeLessThan(settled.scale)
    expect(Math.abs(settled.x)).toBeLessThan(0.02)
    expect(Math.abs(settled.yaw)).toBeLessThan(0.03)
    expect(departure.x).toBeLessThan(-0.1)
    expect(departure.z).toBeGreaterThan(0.6)
    expect(Math.abs(departure.yaw)).toBeGreaterThan(0.3)
    expect(departure.occlusion).toBeGreaterThan(0.5)
    expect(getSiteJourneyPose('printers', 1, false).occlusion).toBeLessThan(0.1)
  })

  it('takes the opposite side for the restaurant and reproduces poses on reverse', () => {
    for (const local of [0, 0.13, 0.44, 0.75, 0.97, 1]) {
      const printer = getSiteJourneyPose('printers', local, false)
      const restaurant = getSiteJourneyPose('restaurant', local, false)
      expect(restaurant.x).toBeCloseTo(-printer.x)
      expect(restaurant.yaw).toBeCloseTo(-printer.yaw)
      expect(restaurant.z).toBeCloseTo(printer.z)
    }
    const forward = [0.05, 0.3, 0.6, 0.9].map(local => getSiteJourneyPose('printers', local, false))
    const reverse = [0.9, 0.6, 0.3, 0.05].map(local => getSiteJourneyPose('printers', local, false)).reverse()
    expect(reverse).toEqual(forward)
  })

  it('keeps a stable readable pose with reduced motion and bounds invalid inputs', () => {
    const resting = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, scale: 1, occlusion: 0 }
    for (const local of [0, 0.4, 0.97, 1]) expect(getSiteJourneyPose('restaurant', local, true)).toEqual(resting)
    expect(getSiteJourneyPose('printers', -1, false)).toEqual(getSiteJourneyPose('printers', 0, false))
    expect(getSiteJourneyPose('printers', 3, false)).toEqual(getSiteJourneyPose('printers', 1, false))
    expect(getSiteJourneyPose('printers', NaN, false)).toEqual(getSiteJourneyPose('printers', 0, false))
  })

  it('crosses its choreography boundaries without discontinuities or hiding mid-film', () => {
    for (const local of [0.14, 0.28, 0.68, 0.82, 0.94, 0.975]) {
      const before = getSiteJourneyPose('printers', local - 0.00001, false)
      const after = getSiteJourneyPose('printers', local + 0.00001, false)
      for (const key of Object.keys(before) as Array<keyof typeof before>) expect(Math.abs(before[key] - after[key])).toBeLessThan(0.005)
    }
    for (const local of [0.2, 0.4, 0.6, 0.8]) expect(getSiteJourneyPose('printers', local, false).occlusion).toBe(0)
  })
})
