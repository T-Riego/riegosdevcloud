import { fireEvent, render } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SmoothScroll } from '@/components/ui/SmoothScroll'

const lenis = vi.hoisted(() => ({ create: vi.fn(), destroy: vi.fn() }))

vi.mock('lenis', () => ({
  default: class {
    constructor(options: unknown) { lenis.create(options) }
    destroy() { lenis.destroy() }
  },
}))

function motionPreference(reduced = false) {
  const listeners = new Set<() => void>()
  const media = {
    matches: reduced,
    addEventListener: vi.fn((_type: string, listener: () => void) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: () => void) => listeners.delete(listener)),
  }
  vi.stubGlobal('matchMedia', vi.fn(() => media))
  return {
    setReduced(value: boolean) {
      media.matches = value
      listeners.forEach((listener) => listener())
    },
    media,
  }
}

beforeEach(() => { vi.clearAllMocks() })

describe('progressive smooth scrolling', () => {
  it('leaves the initial page native and initializes once after wheel intent', async () => {
    motionPreference()
    render(<SmoothScroll />)
    expect(lenis.create).not.toHaveBeenCalled()

    const wheel = new WheelEvent('wheel', { deltaY: 100, cancelable: true })
    window.dispatchEvent(wheel)
    await vi.waitFor(() => expect(lenis.create).toHaveBeenCalledTimes(1))
    expect(wheel.defaultPrevented).toBe(false)
    fireEvent.wheel(window, { deltaY: 200 })
    expect(lenis.create).toHaveBeenCalledTimes(1)
  })

  it('keeps native scrolling for reduced motion, including after user intent', async () => {
    motionPreference(true)
    render(<SmoothScroll />)
    fireEvent.wheel(window, { deltaY: 100 })
    fireEvent.keyDown(window, { key: 'PageDown' })
    await import('lenis')
    expect(lenis.create).not.toHaveBeenCalled()
  })

  it('ignores typing in a field and accepts page-navigation keyboard intent', async () => {
    motionPreference()
    const { getByRole } = render(<><SmoothScroll /><input aria-label="Message" /></>)
    fireEvent.keyDown(getByRole('textbox'), { key: 'ArrowDown' })
    expect(lenis.create).not.toHaveBeenCalled()
    fireEvent.keyDown(window, { key: 'PageDown' })
    await vi.waitFor(() => expect(lenis.create).toHaveBeenCalledTimes(1))
  })

  it('destroys the active instance and removes intent listeners on unmount', async () => {
    motionPreference()
    const { unmount } = render(<SmoothScroll />)
    fireEvent.wheel(window, { deltaY: 100 })
    await vi.waitFor(() => expect(lenis.create).toHaveBeenCalledTimes(1))
    unmount()
    expect(lenis.destroy).toHaveBeenCalledTimes(1)
    fireEvent.wheel(window, { deltaY: 100 })
    fireEvent.keyDown(window, { key: 'PageDown' })
    expect(lenis.create).toHaveBeenCalledTimes(1)
  })

  it('does not create an instance when unmounted while the module is loading', async () => {
    motionPreference()
    const { unmount } = render(<SmoothScroll />)
    fireEvent.wheel(window, { deltaY: 100 })
    unmount()
    await import('lenis')
    await Promise.resolve()
    expect(lenis.create).not.toHaveBeenCalled()
  })

  it('stops smoothing when the user enables reduced motion', async () => {
    const preference = motionPreference()
    const { unmount } = render(<SmoothScroll />)
    fireEvent.wheel(window, { deltaY: 100 })
    await vi.waitFor(() => expect(lenis.create).toHaveBeenCalledTimes(1))
    preference.setReduced(true)
    expect(lenis.destroy).toHaveBeenCalledTimes(1)
    fireEvent.wheel(window, { deltaY: 100 })
    expect(lenis.create).toHaveBeenCalledTimes(1)
    unmount()
    expect(lenis.destroy).toHaveBeenCalledTimes(1)
    expect(preference.media.removeEventListener).toHaveBeenCalled()
  })
})
