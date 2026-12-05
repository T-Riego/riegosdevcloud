import { afterEach, describe, expect, it, vi } from 'vitest'
import { measureCompanionObstacles } from '@/components/experience/companion-obstacles'

afterEach(() => { document.body.replaceChildren(); vi.restoreAllMocks() })
const viewport = { left: 0, top: 0, right: 390, bottom: 844 }
function rect(element: Element, value: typeof viewport) {
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue({ ...value, width: value.right - value.left, height: value.bottom - value.top } as DOMRect)
}

describe('public DOM obstacles for the companion', () => {
  it('uses visible ink and keeps padded or offscreen containers out of a stage above the copy', () => {
    document.body.innerHTML = '<div class="tc-cinematic-stage" style="z-index:3"></div><main class="tc-cinematic-narrative" style="z-index:2"><div class="tc-copy">Proof</div><div class="tc-copy" hidden>Other chapter</div></main>'
    const [copy, other] = document.querySelectorAll('.tc-copy')
    rect(copy, { left: 15, top: 100, right: 375, bottom: 700 })
    rect(other, { left: 0, top: 900, right: 390, bottom: 1400 })
    const ink = { left: 20, top: 560, right: 355, bottom: 640 }
    vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents() {}, getBoundingClientRect: () => ink } as unknown as Range)
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { top: '-96px', bottom: '-96px', backgroundImage: 'linear-gradient(black, transparent)' } as CSSStyleDeclaration : originalStyle(element))
    expect(measureCompanionObstacles(document, viewport)).toEqual([ink])
  })
  it('protects the actual opaque panel and its lower veil when the actor is behind narrative', () => {
    document.body.innerHTML = '<div class="tc-copy" style="background:rgb(3,4,6)">Operation</div>'
    const copy = document.querySelector('.tc-copy')!
    const panel = { left: 20, top: -200, right: 370, bottom: 377 }
    rect(copy, panel)
    const ink = { left: 25, top: -165, right: 360, bottom: 350 }
    vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents() {}, getBoundingClientRect: () => ink } as unknown as Range)
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { top: '0px', bottom: '-96px', backgroundImage: 'linear-gradient(black, transparent)' } as CSSStyleDeclaration : originalStyle(element))
    const obstacles = measureCompanionObstacles(document, viewport)
    expect(obstacles).toContainEqual(panel)
    expect(obstacles).toContainEqual({ left: 20, top: -165, right: 370, bottom: 473 })
  })
  it('protects interactive controls and the official signature but ignores hidden duplicates', () => {
    document.body.innerHTML = '<div class="tc-controls">Rotate</div><a class="tc-closing-logo">Brand</a><div class="tc-controls" style="display:none">Old</div>'
    const [hud, brand, old] = document.querySelectorAll('.tc-controls,.tc-closing-logo')
    const hudRect = { left: 40, top: 720, right: 350, bottom: 800 }, brandRect = { left: 20, top: 100, right: 370, bottom: 230 }
    rect(hud, hudRect); rect(brand, brandRect); rect(old, viewport)
    expect(measureCompanionObstacles(document, viewport)).toEqual([hudRect, brandRect])
  })
  it('leaves the transparent closing columns available instead of blocking their viewport-wide union', () => {
    document.body.innerHTML = '<div class="tc-closing-copy"><h2>Start here</h2><div class="tc-contact-bottom"><a>Contact</a><ol class="tc-process"><li>Discover</li></ol></div></div>'
    const closing = document.querySelector('.tc-closing-copy')!, contact = document.querySelector('a')!, step = document.querySelector('li')!
    const union = { left: 20, top: 100, right: 370, bottom: 830 }, title = { left: 20, top: 100, right: 200, bottom: 145 }, cta = { left: 20, top: 650, right: 200, bottom: 700 }, list = { left: 250, top: 650, right: 360, bottom: 680 }
    rect(closing, union); rect(contact, cta); rect(step, list)
    let current: Node | null = null
    vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents(node: Node) { current = node }, getBoundingClientRect: () => union, getClientRects: () => [current?.textContent === 'Start here' ? title : current?.textContent === 'Contact' ? cta : list] } as unknown as Range)
    const obstacles = measureCompanionObstacles(document, viewport)
    expect(obstacles).not.toContainEqual(union)
    expect(obstacles).toEqual(expect.arrayContaining([title, cta, list]))
    expect(obstacles.every(item => !(item.left < 225 && item.right > 225 && item.top < 400 && item.bottom > 400))).toBe(true)
  })
})
