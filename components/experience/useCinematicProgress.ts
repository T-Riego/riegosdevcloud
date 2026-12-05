'use client'

import { useEffect, useState, type RefObject } from 'react'
import { getAnchoredProgress, getCinematicPose } from './experience-timeline'

export function useCinematicProgress(container: RefObject<HTMLElement | null>, allowMotion = false) {
  const [state, setState] = useState({ progress: 0, reducedMotion: false, visible: true, opacity: 1 })
  useEffect(() => {
    const preference = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    let frame = 0
    function measure() {
      frame = 0
      const root = container.current
      if (!root) return
      const viewport = window.innerHeight
      const scroll = window.scrollY
      const bounds = root.getBoundingClientRect()
      const anchors = Array.from(root.querySelectorAll<HTMLElement>('[data-cinematic-beat]')).map(element => {
        const rect = element.getBoundingClientRect()
        return { id: element.dataset.cinematicBeat || '', top: rect.top + scroll, height: rect.height }
      })
      const next = { progress: getAnchoredProgress(anchors, scroll, viewport), reducedMotion: preference?.matches ?? false, visible: bounds.bottom > viewport * 0.12 && bounds.top < viewport, opacity: Math.min(1, Math.max(0, bounds.bottom / (viewport * 0.5))) }
      setState(previous => Math.abs(previous.progress - next.progress) < 0.0006 && previous.reducedMotion === next.reducedMotion && previous.visible === next.visible && Math.abs(previous.opacity - next.opacity) < 0.005 ? previous : next)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(measure) }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    preference?.addEventListener('change', schedule)
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
    if (container.current) observer?.observe(container.current)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference?.removeEventListener('change', schedule)
      observer?.disconnect()
    }
  }, [container])
  const reducedMotion = state.reducedMotion && !allowMotion
  return { ...state, reducedMotion, systemReducedMotion: state.reducedMotion, pose: getCinematicPose(state.progress, reducedMotion) }
}
