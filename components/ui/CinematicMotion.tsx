'use client'

import { useEffect } from 'react'

// A progressive visual enhancement. The shell, content, anchors and CTAs work
// before this effect, without JavaScript and with reduced motion enabled.
export function CinematicMotion() {
  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('[data-cinematic-hero]')
    if (!hero || typeof window.matchMedia !== 'function') return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0

    function update() {
      frame = 0
      if (!hero) return
      const progress = preference.matches ? 0 : Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight))
      hero.style.setProperty('--hero-progress', progress.toFixed(3))
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    preference.addEventListener('change', schedule)
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
    }
  }, [])

  return null
}
