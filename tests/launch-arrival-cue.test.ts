import { describe, expect, it } from 'vitest'
import { createLaunchArrivalCue } from '@/components/experience/launch-arrival-cue'

const frame = { active: true, ready: true, reduced: false, progress: 0.84 }

describe('arrival cue', () => {
  it('holds the distant car until the visible chapter settles, then runs independently of scroll', () => {
    const cue = createLaunchArrivalCue(3)
    expect(cue.update({ ...frame, time: 10 })).toEqual({ elapsed: 0, waiting: true, needsAnimation: true })
    expect(cue.update({ ...frame, time: 10.27 }).waiting).toBe(true)
    expect(cue.update({ ...frame, time: 10.3 })).toEqual({ elapsed: 0, waiting: false, needsAnimation: true })
    expect(cue.update({ ...frame, progress: 0.92, time: 10.8 }).elapsed).toBeCloseTo(0.5)
    expect(cue.update({ ...frame, time: 14 })).toEqual({ elapsed: 3, waiting: false, needsAnimation: false })
  })

  it('restarts settling while a fast scroll is still carrying the scene into view', () => {
    const cue = createLaunchArrivalCue(3)
    cue.update({ ...frame, time: 0 })
    cue.update({ ...frame, progress: 0.85, time: 0.2 })
    expect(cue.update({ ...frame, progress: 0.85, time: 0.4 }).waiting).toBe(true)
    cue.update({ ...frame, progress: 0.87, time: 0.45 })
    expect(cue.update({ ...frame, progress: 0.87, time: 0.72 }).waiting).toBe(true)
    expect(cue.update({ ...frame, progress: 0.87, time: 0.75 }).waiting).toBe(false)
  })

  it('detects accumulated scroll movement, while tolerating subpixel-sized changes', () => {
    const cue = createLaunchArrivalCue(3)
    cue.update({ ...frame, time: 0 })
    cue.update({ ...frame, progress: 0.842, time: 0.1 })
    cue.update({ ...frame, progress: 0.844, time: 0.2 })
    expect(cue.update({ ...frame, progress: 0.8445, time: 0.4 }).waiting).toBe(true)
    expect(cue.update({ ...frame, progress: 0.8445, time: 0.5 }).waiting).toBe(false)
  })

  it('does not consume the approach while the model is downloading', () => {
    const cue = createLaunchArrivalCue(3)
    expect(cue.update({ ...frame, ready: false, time: 1 })).toEqual({ elapsed: 0, waiting: true, needsAnimation: false })
    expect(cue.update({ ...frame, ready: false, time: 20 }).elapsed).toBe(0)
    expect(cue.update({ ...frame, time: 20.1 }).waiting).toBe(true)
    cue.update({ ...frame, time: 20.4 })
    expect(cue.update({ ...frame, time: 20.9 }).elapsed).toBeCloseTo(0.5)
  })

  it('rearms after leaving the chapter instead of returning to an already parked car', () => {
    const cue = createLaunchArrivalCue(3)
    cue.update({ ...frame, time: 0 })
    cue.update({ ...frame, time: 0.3 })
    cue.update({ ...frame, time: 3.5 })
    expect(cue.update({ ...frame, active: false, time: 4 })).toEqual({ elapsed: 0, waiting: false, needsAnimation: false })
    expect(cue.update({ ...frame, time: 8 })).toEqual({ elapsed: 0, waiting: true, needsAnimation: true })
    cue.update({ ...frame, time: 8.3 })
    expect(cue.update({ ...frame, time: 8.8 }).elapsed).toBeCloseTo(0.5)
  })

  it('respects reduced motion and starts a fresh shot when motion is enabled', () => {
    const cue = createLaunchArrivalCue(3)
    expect(cue.update({ ...frame, reduced: true, time: 0 })).toEqual({ elapsed: 0, waiting: false, needsAnimation: false })
    expect(cue.update({ ...frame, time: 5 }).waiting).toBe(true)
    cue.update({ ...frame, time: 5.3 })
    expect(cue.update({ ...frame, time: 5.8 }).elapsed).toBeCloseTo(0.5)
    expect(cue.update({ ...frame, reduced: true, time: 6 }).elapsed).toBe(0)
  })

  it('never jumps backwards or becomes NaN when the rendering clock is interrupted', () => {
    const cue = createLaunchArrivalCue(3)
    cue.update({ ...frame, time: 1 })
    cue.update({ ...frame, time: 1.3 })
    expect(cue.update({ ...frame, time: 1.8 }).elapsed).toBeCloseTo(0.5)
    expect(cue.update({ ...frame, time: Number.NaN }).elapsed).toBeCloseTo(0.5)
    expect(cue.update({ ...frame, time: 1.5 }).elapsed).toBeCloseTo(0.5)
  })
})
