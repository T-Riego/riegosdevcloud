import { describe, expect, it } from 'vitest'
import { resolveCompanionDock, rectanglesOverlap } from '@/components/experience/companion-docking'

describe('companion free pockets', () => {
  it.each(['light', 'dark'])('finds the lower pocket below Printers without covering copy, card or HUD in %s', () => {
    const media = { left: 850, top: 150, right: 1400, bottom: 630 }
    const obstacles = [media, { left: 70, top: 150, right: 680, bottom: 640 }]
    const dock = resolveCompanionDock({ viewport: { left: 8, top: 96, right: 1672, bottom: 790 }, preferred: { x: 1150, y: 700 }, body: { left: -45, top: -65, right: 45, bottom: 40 }, obstacles, media, preferBelow: true, minimumScale: 0.75 })
    expect(dock.visible).toBe(true)
    expect(dock.bounds.top).toBeGreaterThanOrEqual(media.bottom + 12)
    expect(dock.bounds.bottom).toBeLessThanOrEqual(790)
    expect(obstacles.some(rect => rectanglesOverlap(dock.bounds, rect, 12))).toBe(false)
  })
  it.each([320, 390])('keeps a visible C in the gap beneath the temporal cards at %s pixels', width => {
    const media = { left: 45, top: 85, right: width - 35, bottom: 440 }
    const copy = { left: 20, top: 575, right: width - 20, bottom: 695 }
    const input = { viewport: { left: 8, top: 84, right: width - 8, bottom: 720 }, preferred: { x: width * 0.7, y: 500 }, body: { left: -31, top: -44, right: 31, bottom: 30 }, obstacles: [media, copy], media, preferBelow: true, minimumScale: 0.82 }
    const dock = resolveCompanionDock(input)
    expect(dock.visible).toBe(true)
    expect(dock.bounds.top).toBeGreaterThanOrEqual(452)
    expect(dock.bounds.bottom).toBeLessThanOrEqual(563)
    expect(rectanglesOverlap(dock.bounds, copy, 12)).toBe(false)
    expect(resolveCompanionDock(input)).toEqual(dock)
  })
  it('uses a free gutter instead of reflecting above the media or hiding behind a full copy panel', () => {
    const media = { left: 950, top: 140, right: 1550, bottom: 745 }
    const copy = { left: 60, top: 100, right: 700, bottom: 700 }
    const dock = resolveCompanionDock({ viewport: { left: 8, top: 96, right: 1672, bottom: 790 }, preferred: { x: 1200, y: 760 }, body: { left: -50, top: -60, right: 50, bottom: 40 }, obstacles: [media, copy], media, preferBelow: true, minimumScale: 0.75 })
    expect(dock.visible).toBe(true)
    expect(dock.bounds.left).toBeGreaterThanOrEqual(copy.right + 12)
    expect(dock.bounds.right).toBeLessThanOrEqual(media.left - 12)
    expect(dock.bounds.top).toBeGreaterThan(140)
  })
  it('reports no space honestly only when the whole useful area is blocked', () => {
    const dock = resolveCompanionDock({ viewport: { left: 8, top: 80, right: 312, bottom: 700 }, preferred: { x: 150, y: 400 }, body: { left: -30, top: -45, right: 30, bottom: 30 }, obstacles: [{ left: 0, top: 0, right: 320, bottom: 800 }], minimumScale: 0.82 })
    expect(dock.visible).toBe(false)
    expect(dock.dock).toBe('no-space')
  })
  it('shrinks modestly near the hero gutter rather than sending the full-size C to the bottom', () => {
    const dock = resolveCompanionDock({ viewport: { left: 8, top: 84, right: 1432, bottom: 800 }, preferred: { x: 820, y: 180 }, body: { left: -110, right: 110, top: -80, bottom: 80 }, obstacles: [{ left: 0, top: 84, right: 720, bottom: 650 }, { left: 920, top: 84, right: 1440, bottom: 650 }], minimumScale: 0.8 })
    expect(dock.visible).toBe(true)
    expect(dock.scale).toBe(0.8)
    expect(dock.anchor.y).toBe(180)
    expect(dock.bounds.left).toBeGreaterThanOrEqual(732)
    expect(dock.bounds.right).toBeLessThanOrEqual(908)
  })
})
