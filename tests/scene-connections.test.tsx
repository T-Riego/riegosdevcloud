import { createRef } from 'react'
import { act, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SceneConnections } from '@/components/experience/SceneConnections'
import { connectionProgress, createConnection, pointOnConnection } from '@/components/experience/scene-connections'

afterEach(() => vi.restoreAllMocks())

describe('connections between narrative titles', () => {
  it('connects the two real margins and stays in the gutter on small screens', () => {
    const wire = createConnection({ left: 24, right: 296, top: 180, bottom: 260 }, { left: 24, right: 296, top: 1000, bottom: 1080 }, 320)
    expect(wire.from).toEqual({ x: 12, y: 260 })
    expect(wire.to).toEqual({ x: 12, y: 1000 })
    expect(pointOnConnection(wire, 0)).toEqual(wire.from)
    expect(pointOnConnection(wire, 1)).toEqual(wire.to)
    expect(pointOnConnection(wire, 0.5).x).toBeLessThan(24)
  })

  it('draws forward and backward from scroll position without a timed queue', () => {
    const wire = createConnection({ left: 60, right: 600, top: 100, bottom: 230 }, { left: 820, right: 1380, top: 1600, bottom: 1750 }, 1440)
    const start = connectionProgress(wire, 0, 800)
    const middle = connectionProgress(wire, 600, 800)
    const end = connectionProgress(wire, 2000, 800)
    expect(middle).toBeGreaterThan(start)
    expect(end).toBe(1)
    expect(connectionProgress(wire, 600, 800)).toBe(middle)
    expect(connectionProgress(wire, -1000, 800)).toBe(0)
    expect(wire.path).toContain('M 618 230')
    expect(wire.path).toContain('802 1600')
  })

  it('remeasures a moved title after resize and releases observers on unmount', () => {
    let resized: () => void = () => {}
    const disconnected = vi.fn()
    class Observer {
      constructor(callback: () => void) { resized = callback }
      observe() {}
      disconnect = disconnected
    }
    vi.stubGlobal('ResizeObserver', Observer)
    let nextFrame: FrameRequestCallback | undefined
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(callback => { nextFrame = callback; return 1 })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => { nextFrame = undefined })
    const root = document.createElement('main')
    root.innerHTML = '<section id="inicio"><div class="tc-copy"><h1>Da conversa ao acompanhamento.</h1></div></section><section id="atender"><div class="tc-copy"><h2>WhatsApp e CRM</h2></div></section>'
    document.body.append(root)
    let secondTop = 1200
    root.getBoundingClientRect = () => ({ top: 0, left: 0, width: 1440, height: 2500 } as DOMRect)
    for (const title of root.querySelectorAll('h1,h2')) {
      title.getBoundingClientRect = () => ({ left: 60, right: 600, top: title.tagName === 'H1' ? 100 : secondTop, bottom: title.tagName === 'H1' ? 220 : secondTop + 100, width: 540, height: 100 } as DOMRect)
    }
    const rootRef = createRef<HTMLElement>()
    rootRef.current = root
    const view = render(<SceneConnections rootRef={rootRef} reducedMotion={false} />)
    act(() => { nextFrame?.(0) })
    const initial = view.container.querySelector('path')?.getAttribute('d')
    secondTop = 1500
    act(() => { resized(); nextFrame?.(16) })
    expect(view.container.querySelector('path')?.getAttribute('d')).not.toBe(initial)
    expect(view.container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    view.rerender(<SceneConnections rootRef={rootRef} reducedMotion />)
    act(() => { nextFrame?.(32) })
    expect(view.container.querySelector<SVGPathElement>('.tc-connection-draw')?.style.strokeDashoffset).toBe('0')
    expect(view.container.querySelector<SVGCircleElement>('.tc-connection-head')?.style.opacity).toBe('0')
    view.unmount()
    expect(disconnected).toHaveBeenCalled()
    root.remove()
    vi.unstubAllGlobals()
  })
})
