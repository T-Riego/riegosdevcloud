'use client'

import { useEffect } from 'react'

const scrollKeys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '])

export function SmoothScroll() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false
    let loading = false
    let instance: { destroy: () => void } | null = null

    async function startSmoothing() {
      if (disposed || loading || instance || reducedMotion.matches) return
      loading = true
      try {
        // The first gesture stays native. Optional motion never delays the
        // content, navigation or links while this separate chunk downloads.
        const { default: Lenis } = await import('lenis')
        if (disposed || reducedMotion.matches) return
        instance = new Lenis({
          autoRaf: true,
          duration: 1.2,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        })
      } catch {
        // Native scrolling remains available if the enhancement cannot load.
      } finally {
        loading = false
      }
    }

    function onIntent(event: Event) {
      if (event.defaultPrevented) return
      if (event.type === 'keydown') {
        const key = event as KeyboardEvent
        if (!scrollKeys.has(key.key) || key.altKey || key.ctrlKey || key.metaKey) return
        if (key.target instanceof HTMLElement && key.target.closest('input, textarea, select, button, a, [contenteditable]')) return
      }
      void startSmoothing()
    }

    function onMotionPreferenceChange() {
      if (reducedMotion.matches) {
        instance?.destroy()
        instance = null
      }
    }

    window.addEventListener('wheel', onIntent, { passive: true })
    window.addEventListener('touchmove', onIntent, { passive: true })
    window.addEventListener('keydown', onIntent)
    reducedMotion.addEventListener('change', onMotionPreferenceChange)

    return () => {
      disposed = true
      window.removeEventListener('wheel', onIntent)
      window.removeEventListener('touchmove', onIntent)
      window.removeEventListener('keydown', onIntent)
      reducedMotion.removeEventListener('change', onMotionPreferenceChange)
      instance?.destroy()
      instance = null
    }
  }, [])

  return null
}
