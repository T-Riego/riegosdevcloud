import { act, renderHook } from '@testing-library/react'
import { useRef } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { useCinematicProgress } from '@/components/experience/useCinematicProgress'

afterEach(() => vi.unstubAllGlobals())

it('keeps reduced motion by default and only overrides it while the visitor explicitly enables motion', () => {
  const preference = Object.assign(new EventTarget(), { matches: true })
  vi.stubGlobal('matchMedia', () => preference)
  let frame: FrameRequestCallback | null = null
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => { frame = callback; return 1 })
  vi.stubGlobal('cancelAnimationFrame', () => {})
  const container = document.createElement('main')
  const { result, rerender } = renderHook(({ allow }) => useCinematicProgress(useRef(container), allow), { initialProps: { allow: false } })
  act(() => frame?.(16))
  expect(result.current.systemReducedMotion).toBe(true)
  expect(result.current.reducedMotion).toBe(true)
  rerender({ allow: true })
  expect(result.current.systemReducedMotion).toBe(true)
  expect(result.current.reducedMotion).toBe(false)
  rerender({ allow: false })
  expect(result.current.reducedMotion).toBe(true)
})
