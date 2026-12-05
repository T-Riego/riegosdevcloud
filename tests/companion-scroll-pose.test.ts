import { describe, expect, it } from 'vitest'
import { getCompanionScrollPose, getHeroCompanionDock, getMobileCompanionDock } from '@/components/experience/companion-scroll-pose'

describe('Thiago companion scroll contract', () => {
  it('keeps the closing companion active through the contact anchor and hides only at the absolute end', () => {
    for (const progress of [0.99, 0.995, 0.99999, 0.995, 0.99]) expect(getCompanionScrollPose(progress).active).toBe(true)
    expect(getCompanionScrollPose(1).active).toBe(false)
    expect(getCompanionScrollPose(2).active).toBe(false)
  })
  it('takes the full rim journey, stays Turbo through CRM and transfers downward without resetting its travel', () => {
    const input = { width: 1680, height: 825, headerBottom: 96, screen: { frontFacing: true, corners: [{ x: 1080, y: 215 }, { x: 1515, y: 140 }, { x: 1500, y: 420 }, { x: 1070, y: 490 }] } }
    const start = getHeroCompanionDock({ ...input, progress: 0.06 })
    const middle = getHeroCompanionDock({ ...input, progress: 0.10 })
    const end = getHeroCompanionDock({ ...input, progress: 0.14 })
    expect(end.x).toBeGreaterThan(start.x + 200)
    expect(end.x).toBeCloseTo(1080 + (1515 - 1080) * 0.72)
    expect(middle.centerY).toBeLessThan(start.centerY)
    expect(end.depth).toBeGreaterThan(start.depth)
    expect(end.visibleHeight).toBeLessThan(start.visibleHeight)
    expect(end.travel).toBeGreaterThan(middle.travel)
    expect(end.travel).toBeLessThan(1)
    expect(end.centerY + end.visibleHeight / 2).toBeLessThan(215)
    const transfer = getHeroCompanionDock({ ...input, progress: 0.24 })
    expect(transfer.centerY).toBeLessThan(input.height * 0.35)
    expect(transfer.travel).toBeGreaterThan(end.travel)
    expect(getHeroCompanionDock({ ...input, progress: 0.455 }).centerY).toBeGreaterThan(transfer.centerY + 200)
    expect(getHeroCompanionDock({ ...input, progress: 0.395 }).travel).toBe(1)
    const forward = [0.06, 0.08, 0.10, 0.12, 0.14, 0.18, 0.24, 0.32, 0.395].map(progress => getHeroCompanionDock({ ...input, progress }))
    for (let i = 1; i < forward.length; i++) expect(forward[i].travel).toBeGreaterThanOrEqual(forward[i - 1].travel)
    for (const progress of [0.395, 0.24, 0.14, 0.10, 0.06]) expect(getHeroCompanionDock({ ...input, progress })).toEqual(forward[[0.06, 0.08, 0.10, 0.12, 0.14, 0.18, 0.24, 0.32, 0.395].indexOf(progress)])
    const moved = getHeroCompanionDock({ ...input, progress: 0.14, screen: { ...input.screen, corners: input.screen.corners.map(point => ({ ...point, x: point.x - 90 })) } })
    expect(moved.x).toBeLessThan(end.x - 80)
  })
  it('keeps a mobile flight below hardware and copy while moving closer to the actual notebook', () => {
    const input = { width: 390, height: 844, headerBottom: 76, hudTop: 724, notebookBottom: 390, copyBounds: { top: -100, bottom: 274.375 }, screen: { frontFacing: true, corners: [{ x: 95, y: 100 }, { x: 347, y: 110 }, { x: 345, y: 246 }, { x: 100, y: 240 }] } }
    const start = getHeroCompanionDock({ ...input, progress: 0.06 }), arrival = getHeroCompanionDock({ ...input, progress: 0.14 })
    expect(arrival.x).toBeGreaterThan(start.x + 60)
    for (const progress of [0.06, 0.07, 0.08, 0.09, 0.10, 0.09, 0.07, 0.06]) {
      const pose = getHeroCompanionDock({ ...input, progress })
      expect(pose.centerY - pose.visibleHeight / 2).toBeGreaterThanOrEqual(398)
      expect(pose.centerY + pose.visibleHeight / 2).toBeLessThanOrEqual(716)
    }
    const restricted = getHeroCompanionDock({ ...input, progress: 0.08, reducedMotion: true })
    expect(restricted.travel).toBe(0)
    const back = getHeroCompanionDock({ ...input, progress: 0.08, screen: { ...input.screen, frontFacing: false } })
    expect(Number.isFinite(back.x + back.centerY + back.depth)).toBe(true)
    expect(back.centerY - back.visibleHeight / 2).toBeGreaterThanOrEqual(398)
  })
  it.each([
    { width: 390, height: 844, progress: 0.07678, copyBottom: 274.375, notebookBottom: 390, hudTop: 724 },
    { width: 320, height: 740, progress: 0.08027, copyBottom: 256.6875, notebookBottom: 338, hudTop: 620 },
  ])('keeps the lower hero dock below both copy and the physical notebook at $width pixels', frame => {
    const input = { ...frame, headerBottom: 76, copyBounds: { top: -100, bottom: frame.copyBottom } }
    for (let repeat = 0; repeat < 2; repeat++) {
      const dock = getHeroCompanionDock(input)
      expect(dock.side).toBe('hero-below-copy')
      expect(dock.centerY - dock.visibleHeight / 2).toBeGreaterThanOrEqual(Math.max(frame.copyBottom, frame.notebookBottom) + 8)
      expect(dock.centerY + dock.visibleHeight / 2).toBeLessThanOrEqual(frame.hudTop - 8)
      expect(dock.visibleHeight).toBe(38)
    }
    const entry = getHeroCompanionDock({ ...input, progress: 0, copyBounds: { top: 303, bottom: 635 } })
    expect(entry.side).toBe('hero-glass-left')
    expect(entry.centerY + entry.visibleHeight / 2).toBeLessThan(303 - 8)
  })
  it('keeps the hero actor in a real free band as the mobile copy scrolls across the glass', () => {
    const input = { width: 390, height: 844, headerBottom: 76, hudTop: 724 }
    const frames = [
      { progress: 0, copyBounds: { top: 303, bottom: 635 } },
      { progress: 0.035, copyBounds: { top: 150, bottom: 480 } },
      { progress: 0.065, copyBounds: { top: 0, bottom: 330 } },
      { progress: 0.09597, copyBounds: { top: -179.92, bottom: 184.375 } },
    ]
    for (const frame of [...frames, ...frames.toReversed()]) {
      const dock = getHeroCompanionDock({ ...input, ...frame })
      const top = dock.centerY - dock.visibleHeight / 2, bottom = dock.centerY + dock.visibleHeight / 2
      expect(top).toBeGreaterThanOrEqual(input.headerBottom + 6)
      expect(bottom).toBeLessThanOrEqual(input.hudTop - 8)
      expect(bottom <= frame.copyBounds.top - 8 || top >= frame.copyBounds.bottom + 8).toBe(true)
      expect(dock.visibleHeight).toBeGreaterThanOrEqual(38)
      expect(dock).toEqual(getHeroCompanionDock({ ...input, ...frame }))
    }
    const late = getHeroCompanionDock({ ...input, ...frames[3] })
    expect(late.centerY).toBeCloseTo(211.375)
    expect(getHeroCompanionDock({ ...input, ...frames[0] }).centerY).toBeCloseTo(151.92)
    expect(getHeroCompanionDock({ ...input, ...frames[0] }).side).toBe('hero-glass-left')
    expect(late.side).toBe('hero-below-copy')
    const narrow = getHeroCompanionDock({ width: 320, height: 740, headerBottom: 76, hudTop: 620, progress: 0.08027, copyBounds: { top: -100, bottom: 256.6875 } })
    expect(narrow.centerY - narrow.visibleHeight / 2).toBeCloseTo(264.6875)
    expect(narrow.centerY + narrow.visibleHeight / 2).toBeLessThan(620 - 8)
  })
  it('docks the actual Turbo silhouette between the mobile header and copy rather than its off-center origin', () => {
    const dock = getMobileCompanionDock({ headerBottom: 76, copyTop: 130, morph: 1 })
    expect(dock.anchorY - 0.18886 * dock.scalePixels).toBeGreaterThanOrEqual(78)
    expect(dock.anchorY + 0.55151 * dock.scalePixels).toBeLessThanOrEqual(128)
    expect(dock.visibleHeight).toBeGreaterThanOrEqual(45)
    expect(dock.visibleHeight).toBeLessThanOrEqual(64)
  })
  it('uses the real lower gap when the copy already occupies the header band', () => {
    const dock = getMobileCompanionDock({ headerBottom: 76, copyTop: -20, copyBottom: 473, hudTop: 700, morph: 1 })
    expect(dock.side).toBe('below-copy')
    expect(dock.visibleHeight).toBe(64)
    expect(dock.anchorY - 0.18886 * dock.scalePixels).toBeGreaterThanOrEqual(481)
    expect(dock.anchorY + 0.55151 * dock.scalePixels).toBeLessThanOrEqual(692)
  })
  it('keeps Turbo through the operation and becomes a smaller descending C only at the first real project', () => {
    const entry = getCompanionScrollPose(0), operation = getCompanionScrollPose(0.3), projects = getCompanionScrollPose(0.455)
    expect(entry.active).toBe(true)
    expect(entry.morph).toBe(0)
    expect(operation.morph).toBe(1)
    expect(operation.height).toBeLessThan(entry.height)
    expect(projects.morph).toBe(0)
    expect(getCompanionScrollPose(0.125).morph).toBe(1)
    expect(getCompanionScrollPose(0.32).morph).toBe(1)
    expect(projects.height).toBeLessThan(operation.height)
    expect(projects.y).toBeGreaterThan(operation.y)
    for (const progress of [0, 0.14, 0.2, 0.32, 0.5, 0.75, 0.83, 0.87, 0.98].reverse()) expect(getCompanionScrollPose(progress)).toEqual(getCompanionScrollPose(progress))
  })
  it('is finite, bounded and continuous around morph boundaries instead of accumulating transforms', () => {
    for (const progress of [Number.NaN, -1, 0, 0.18, 0.24, 0.44, 0.82, 0.86, 2]) {
      const pose = getCompanionScrollPose(progress)
      expect(Object.values(pose).every(value => typeof value !== 'number' || Number.isFinite(value))).toBe(true)
      expect(pose.morph).toBeGreaterThanOrEqual(0); expect(pose.morph).toBeLessThanOrEqual(1)
      expect(pose.x).toBeGreaterThan(0.08); expect(pose.x).toBeLessThan(0.92)
      const next = getCompanionScrollPose((Number.isFinite(progress) ? progress : 0) + 1e-5)
      expect(Math.abs(next.x - pose.x)).toBeLessThan(0.01)
      expect(Math.abs(next.height - pose.height)).toBeLessThan(0.01)
    }
  })
})
