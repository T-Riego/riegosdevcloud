'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import type { ProofCopy, ProofFilm } from './ProofFilms'
import { CinematicVideo } from './CinematicVideo'
import type { ProjectConectaWorld } from './project-conecta-world'

export type ProjectConectaSceneProps = { image: string; imageAlt: string; reducedMotion: boolean; active?: boolean; dragLabel: string; resetLabel: string; fallbackLabel: string; films: readonly ProofFilm[]; copy: ProofCopy }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
type Drag = { id: number; active: boolean; x: number; y: number; originX: number; originY: number }

export function ProjectConectaScene({ image, imageAlt, reducedMotion, active = true, dragLabel, resetLabel, fallbackLabel, films, copy }: ProjectConectaSceneProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<ProjectConectaWorld | null>(null)
  const redrawRef = useRef<(() => void) | null>(null)
  const reducedRef = useRef(reducedMotion)
  const activeRef = useRef(active)
  const rotationRef = useRef({ yaw: 0, pitch: 0 })
  const dragRef = useRef<Drag | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')
  const [onscreen, setOnscreen] = useState(false)

  useEffect(() => {
    const viewer = viewerRef.current!
    const host = hostRef.current!
    let disposed = false
    let visible = false
    let loading = false
    let failed = false
    let frame = 0
    let bootFrame = 0
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection
    const enabled = () => !disposed && visible && !document.hidden && !failed
    const mediaAllowed = () => activeRef.current && !reducedRef.current && !connection?.saveData && !['2g', 'slow-2g'].includes(connection?.effectiveType || '') && !document.querySelector('.tc-manual-dialog[open]')

    function stop() {
      if (frame) cancelAnimationFrame(frame)
      if (bootFrame) cancelAnimationFrame(bootFrame)
      frame = bootFrame = 0
      worldRef.current?.suspend()
    }
    function fail() {
      if (disposed) return
      failed = true
      stop()
      worldRef.current?.dispose()
      worldRef.current = null
      setStatus('fallback')
    }
    function contextLost(event: Event) { event.preventDefault(); fail() }
    function draw() {
      frame = 0
      const world = worldRef.current
      if (!enabled() || !world) return
      const bounds = viewer.getBoundingClientRect()
      const height = window.innerHeight || 1
      const progress = reducedRef.current ? 0.5 : clamp((height - bounds.top) / (height + bounds.height), 0, 1)
      viewer.dataset.localProgress = progress.toFixed(3)
      try {
        world.render({ progress, ...rotationRef.current, eligible: mediaAllowed(), visible: true })
        setStatus(previous => previous === 'ready' ? previous : 'ready')
      } catch { fail() }
    }
    function redraw() {
      if (enabled() && worldRef.current && !frame) frame = requestAnimationFrame(draw)
    }
    function resize() {
      const bounds = viewer.getBoundingClientRect()
      worldRef.current?.resize(Math.max(1, bounds.width), Math.max(1, bounds.height), Math.min(window.devicePixelRatio || 1, 1.5))
      redraw()
    }
    async function initialize() {
      if (!enabled() || loading || worldRef.current) return
      loading = true
      try {
        const { createProjectConectaWorld } = await import('./project-conecta-world')
        if (!enabled()) return
        const world = createProjectConectaWorld(host, { image, invalidate: redraw })
        if (disposed) { world.dispose(); return }
        worldRef.current = world
        world.canvas.addEventListener('webglcontextlost', contextLost)
        resize()
      } catch { fail() }
      finally { loading = false }
    }
    function resume() {
      setOnscreen(visible && !document.hidden)
      if (!enabled()) { stop(); return }
      if (worldRef.current) { redraw(); return }
      if (!bootFrame && !loading) bootFrame = requestAnimationFrame(() => { bootFrame = 0; void initialize() })
    }
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; resume() }, { threshold: 0.01 })
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    observer?.observe(viewer)
    resizeObserver?.observe(viewer)
    window.addEventListener('scroll', redraw, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    document.addEventListener('visibilitychange', resume)
    document.addEventListener('play', redraw, true)
    document.addEventListener('pause', redraw, true)
    document.addEventListener('close', redraw, true)
    connection?.addEventListener?.('change', redraw)
    redrawRef.current = redraw
    if (!observer) { visible = true; resume() }
    return () => {
      disposed = true
      stop()
      observer?.disconnect()
      resizeObserver?.disconnect()
      window.removeEventListener('scroll', redraw)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', resume)
      document.removeEventListener('play', redraw, true)
      document.removeEventListener('pause', redraw, true)
      document.removeEventListener('close', redraw, true)
      connection?.removeEventListener?.('change', redraw)
      redrawRef.current = null
      const drag = dragRef.current
      dragRef.current = null
      if (drag && viewer.hasPointerCapture?.(drag.id)) viewer.releasePointerCapture(drag.id)
      worldRef.current?.canvas.removeEventListener('webglcontextlost', contextLost)
      worldRef.current?.dispose()
      worldRef.current = null
    }
  }, [image])

  useEffect(() => {
    reducedRef.current = reducedMotion
    activeRef.current = active
    if (reducedMotion || !active) worldRef.current?.suspend()
    redrawRef.current?.()
  }, [reducedMotion, active])

  function reset() { rotationRef.current = { yaw: 0, pitch: 0 }; redrawRef.current?.() }
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status === 'fallback' || event.button !== 0 || !event.isPrimary || dragRef.current) return
    const active = event.pointerType !== 'touch'
    dragRef.current = { id: event.pointerId, active, x: event.clientX, y: event.clientY, originX: event.clientX, originY: event.clientY }
    if (active) { event.currentTarget.setPointerCapture?.(event.pointerId); event.currentTarget.focus({ preventScroll: true }); event.currentTarget.dataset.dragging = 'true' }
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.active) {
      const x = Math.abs(event.clientX - drag.originX), y = Math.abs(event.clientY - drag.originY)
      if (y > 9 && y > x * 1.15) { dragRef.current = null; return }
      if (x < 9 || x < y * 1.25) return
      drag.active = true
      event.currentTarget.setPointerCapture?.(drag.id)
      event.currentTarget.dataset.dragging = 'true'
    }
    if (event.cancelable) event.preventDefault()
    rotationRef.current.yaw = clamp(rotationRef.current.yaw + (event.clientX - drag.x) * 0.008, -0.9, 0.9)
    rotationRef.current.pitch = clamp(rotationRef.current.pitch + (event.clientY - drag.y) * 0.005, -0.42, 0.42)
    drag.x = event.clientX; drag.y = event.clientY
    redrawRef.current?.()
  }
  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    dragRef.current = null
    event.currentTarget.dataset.dragging = 'false'
    if (event.currentTarget.hasPointerCapture?.(drag.id)) event.currentTarget.releasePointerCapture(drag.id)
  }
  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || status === 'fallback' || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Home') { event.preventDefault(); reset(); return }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    rotationRef.current.yaw = clamp(rotationRef.current.yaw + (event.key === 'ArrowRight' ? 0.14 : event.key === 'ArrowLeft' ? -0.14 : 0), -0.9, 0.9)
    rotationRef.current.pitch = clamp(rotationRef.current.pitch + (event.key === 'ArrowDown' ? 0.1 : event.key === 'ArrowUp' ? -0.1 : 0), -0.42, 0.42)
    redrawRef.current?.()
  }

  return <div className="pc-scene" data-project-scene="conectaseguro" data-scene-status={status}>
    <div ref={viewerRef} className="pc-viewer" role="group" aria-label={status === 'fallback' ? fallbackLabel : dragLabel} data-scene-status={status} data-local-progress="0" data-dragging="false" tabIndex={status === 'fallback' ? -1 : 0} aria-keyshortcuts="ArrowLeft ArrowRight ArrowUp ArrowDown Home" style={{ touchAction: 'pan-y pinch-zoom' }} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd} onKeyDown={keyDown}>
      <div ref={hostRef} className="pc-canvas" aria-hidden="true" />
      <div className="pc-fallback" hidden={status === 'ready'}><Image src={image} alt={imageAlt} fill sizes="(max-width: 767px) 92vw, 65vw" className="tc-project-image" /></div>
    </div>
    <div className="pc-controls"><span className="pc-instructions">{status === 'fallback' ? fallbackLabel : dragLabel}</span><button type="button" className="tc-reset" onClick={reset} disabled={status === 'fallback'}>{resetLabel}</button>
      <div className="pc-manual">{films.map(film => <CinematicVideo key={film.id} film={film} copy={{ ...copy, play: film.manualLabel ?? `${copy.play} · ${film.title}` }} active={active && onscreen} reducedMotion={reducedMotion} autoplayPreview={false} manualDialog />)}</div>
    </div>
  </div>
}
