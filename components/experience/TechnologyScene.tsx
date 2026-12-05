'use client'

import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { TechnologyWorld, TechnologyScreenTarget } from './technology-world'
import { getCinematicPose } from './experience-timeline'
import { surfaceForBeat } from './surface-assets'
import { getHeroLayer } from './hero-visibility'
import { getCompanionScrollPose } from './companion-scroll-pose'
import { createCompanionPointer } from './companion-pointer'
import { LocalNotebookViewer } from './LocalNotebookViewer'
import type { NotebookViewerController } from './notebook-viewer-types'
import type { ExperienceTheme } from '@/lib/theme'
import './companion-interaction.css'
import { createCompanionVeil } from './companion-veil'

export type TechnologySceneProps = {
  theme?: ExperienceTheme
  progress: number
  reducedMotion: boolean
  dragLabel: string
  resetLabel: string
  fallbackLabel: string
  controlsPortalId?: string
  onStatusChange?: (ready: boolean) => void
  expanded?: boolean
  expandLabel?: string
  collapseLabel?: string
  onToggleExpanded?: () => void
  motionLabel?: string
  motionEnabled?: boolean
  reducedStatusLabel?: string
  onMotionToggle?: () => void
  reactLabel?: string
  inspectionTarget?: TechnologyScreenTarget
  onInspect?: (target: TechnologyScreenTarget) => void
  inspectionPlaying?: boolean
  inspectionMediaAuthorized?: boolean
  inspectionLabel?: string
  inspectionPlayLabel?: string
  inspectionPauseLabel?: string
  onToggleInspectionPlayback?: () => void
  enableNotebookViewer?: boolean
  notebookPlaying?: boolean
  onToggleNotebookPlayback?: () => void
  companionReactLabel?: string
}

type Drag = { id: number; touch: boolean; active: boolean; moved: boolean; originX: number; originY: number; x: number; y: number }
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const subscribeControls = () => () => {}
const serverControls = () => null

export function TechnologyScene({ theme = 'light', progress, reducedMotion, dragLabel, resetLabel, fallbackLabel, controlsPortalId, onStatusChange, expanded = false, expandLabel, collapseLabel, onToggleExpanded, motionLabel, motionEnabled, onMotionToggle, reducedStatusLabel, reactLabel, inspectionTarget, onInspect, inspectionPlaying = true, inspectionMediaAuthorized, inspectionLabel, inspectionPlayLabel, inspectionPauseLabel, onToggleInspectionPlayback, enableNotebookViewer = false, notebookPlaying = true, onToggleNotebookPlayback, companionReactLabel }: TechnologySceneProps) {
  const viewerRef = useRef<HTMLDivElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const worldRef = useRef<TechnologyWorld | null>(null)
  const controllerRef = useRef<{ redraw: () => void } | null>(null)
  const rotationRef = useRef({ yaw: 0, pitch: 0 })
  const velocityRef = useRef({ yaw: 0, pitch: 0 })
  const dragRef = useRef<Drag | null>(null)
  const progressRef = useRef(progress)
  const themeRef = useRef(theme)
  const previousBeatRef = useRef(getCinematicPose(progress).beat.id)
  const reducedRef = useRef(reducedMotion)
  const expandedRef = useRef(expanded)
  const inspectionTargetRef = useRef(inspectionTarget)
  const inspectionPlaybackRef = useRef({ playing: inspectionPlaying, authorized: inspectionMediaAuthorized, notebookPlaying })
  const reactionRef = useRef(0)
  const companionReactionRef = useRef(0)
  const companionPointerRef = useRef(createCompanionPointer())
  const companionHitRef = useRef<HTMLButtonElement>(null)
  const companionCursorRef = useRef<HTMLSpanElement>(null)
  const toggleInspectionRef = useRef(onToggleExpanded)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')
  const [notebookVideo, setNotebookVideo] = useState<HTMLVideoElement | null>(null)
  const [notebookVisible, setNotebookVisible] = useState(false)
  const [externalNotebookReady, setExternalNotebookReady] = useState(false)
  const externalNotebookRef = useRef(false)
  const notebookController = useRef<NotebookViewerController | null>(null)
  const bindNotebookController = useCallback((controller: NotebookViewerController | null) => { notebookController.current = controller }, [])
  const id = useId().replaceAll(':', '')
  const controlsHost = useSyncExternalStore(subscribeControls, () => controlsPortalId ? document.getElementById(controlsPortalId) : null, serverControls)

  useEffect(() => {
    const viewer = viewerRef.current
    const host = hostRef.current
    if (!viewer || !host) return
    const companionVeil = createCompanionVeil()
    let disposed = false
    let visible = false
    let failed = false
    let loading = false
    let ready = false
    let bootFrame = 0
    let frame = 0
    let lastTick = 0
    let lastRender = 0
    let elapsed = 0
    let dirty = true
    let boostFrames = 6
    let shownProgress = progressRef.current
    let pointerOverUi = false
    let actorGesture: { id: number; x: number; y: number; moved: boolean } | null = null
    viewer.dataset.engineStage = 'observing'

    const active = () => !disposed && !failed && visible && !document.hidden
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection
    const restricted = () => Boolean(connection?.saveData || ['2g', 'slow-2g'].includes(connection?.effectiveType || ''))

    function pause() {
      companionVeil.reset()
      companionPointerRef.current.clear(); actorGesture = null
      if (companionCursorRef.current) companionCursorRef.current.hidden = true
      viewer!.dataset.pulseActive = 'false'
      worldRef.current?.suspend?.()
      if (frame) cancelAnimationFrame(frame)
      if (bootFrame) cancelAnimationFrame(bootFrame)
      frame = bootFrame = 0
      lastTick = 0
    }

    function disposeWorld() {
      const world = worldRef.current
      worldRef.current = null
      if (!disposed) setNotebookVideo(null)
      world?.canvas.removeEventListener('webglcontextlost', onContextLost)
      world?.dispose()
    }

    function fallback() {
      if (disposed) return
      failed = true
      viewer!.dataset.engineStage = 'fallback'
      pause()
      disposeWorld()
      setStatus('fallback')
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      fallback()
    }

    function draw(timestamp: number) {
      frame = 0
      const world = worldRef.current
      if (!active() || !world) return
      const delta = lastTick ? Math.min(timestamp - lastTick, 48) : 16
      lastTick = timestamp
      const targetProgress = progressRef.current
      const chapterChanged = getCinematicPose(shownProgress).beat.id !== getCinematicPose(targetProgress).beat.id
      shownProgress = reducedRef.current || chapterChanged ? targetProgress : shownProgress + (targetProgress - shownProgress) * (1 - Math.exp(-delta / 45))
      if (Math.abs(targetProgress - shownProgress) < 0.0001) shownProgress = targetProgress
      const moving = Math.abs(targetProgress - shownProgress) > 0.0001 || Math.abs(velocityRef.current.yaw) + Math.abs(velocityRef.current.pitch) > 0.0002 || dragRef.current?.active
      const framePose = getCinematicPose(shownProgress, reducedRef.current)
      const dataRestricted = restricted()
      const mayAnimate = !reducedRef.current && !dataRestricted
      const pulse = mayAnimate && !(expandedRef.current && externalNotebookRef.current && inspectionTargetRef.current?.id === 'notebook')
      const interacting = Boolean(boostFrames > 0 || moving)
      const animate = mayAnimate && Boolean(interacting || pulse || world.needsAnimation?.())
      viewer!.dataset.pulseActive = String(pulse && active())
      viewer!.dataset.mascotPhase = framePose.mascot.phase
      viewer!.dataset.mascotAmount = framePose.mascot.amount.toFixed(3)
      viewer!.dataset.mascotReach = framePose.mascot.reach.toFixed(3)
      if (animate) elapsed += delta / 1000
      if (dirty || timestamp - lastRender >= 1000 / (interacting ? 60 : 30)) {
        boostFrames = Math.max(0, boostFrames - 1)
        if (animate && !dragRef.current?.active) {
          const scale = Math.min(3, (timestamp - lastRender || 16) / 16.667)
          rotationRef.current.yaw += velocityRef.current.yaw * scale
          rotationRef.current.pitch = clamp(rotationRef.current.pitch + velocityRef.current.pitch * scale, -0.65, 0.65)
          velocityRef.current.yaw *= Math.pow(0.87, scale)
          velocityRef.current.pitch *= Math.pow(0.87, scale)
        }
        try {
          const beat = getCinematicPose(shownProgress).beat.id
          const surface = surfaceForBeat(beat, getCinematicPose(shownProgress).local)
          const media = surface ? document.querySelector<HTMLElement>(`[data-surface-case="${surface}"] [data-proof-poster]`) : null
          const dock = media?.getBoundingClientRect()
          const canvas = viewer?.getBoundingClientRect()
          const fullCanvas = host?.getBoundingClientRect()
          const mediaDock = dock && canvas?.width && canvas?.height ? { x: (dock.left - canvas.left) / canvas.width, y: (dock.top - canvas.top) / canvas.height, width: dock.width / canvas.width, height: dock.height / canvas.height } : undefined
          const header = document.querySelector('.tc-header')?.getBoundingClientRect()
          const hud = document.querySelector('#cinematic-scene-controls .tc-controls')?.getBoundingClientRect()
          const safeFrame = canvas?.width && canvas.height ? {
            left: Math.max(surface ? 0.07 : 0.025, (16 - canvas.left) / canvas.width),
            right: Math.min(surface ? 0.93 : 0.975, (window.innerWidth - 16 - canvas.left) / canvas.width),
            top: Math.max(0.03, ((header?.bottom || 54) + 16 - canvas.top) / canvas.height),
            bottom: Math.min(0.97, ((hud?.height ? hud.top - 16 : window.innerHeight - 16) - canvas.top) / canvas.height),
          } : undefined
          const foregroundViewport = canvas?.width && canvas.height && fullCanvas?.width ? { left: canvas.left - fullCanvas.left, top: canvas.top - fullCanvas.top, width: canvas.width, height: canvas.height } : undefined
          const pointer = companionPointerRef.current.pointer
          const hovered = Boolean(pointer.present && !pointerOverUi && !expandedRef.current && world.hitTest?.(pointer.x, pointer.y) === 'mascot')
          companionPointerRef.current.setHovered(hovered)
          viewer!.dataset.companionHovered = String(hovered)
          const cursor = companionCursorRef.current
          if (cursor) {
            cursor.hidden = !hovered || pointer.pressed
            cursor.style.transform = `translate3d(${(pointer.x + 1) * window.innerWidth / 2}px, ${(1 - pointer.y) * window.innerHeight / 2}px, 0)`
          }
          const pointerEnabled = !reducedRef.current && !dataRestricted
          const companionPointer = {
            ...companionPointerRef.current.sample(delta / 1000, reducedRef.current, !dataRestricted),
            // The original actor owns its damping; keep host smoothing only for hover UI.
            gazeX: pointerEnabled ? pointer.x : 0,
            gazeY: pointerEnabled ? pointer.y : 0,
            pointerPresent: pointerEnabled && pointer.present,
          }
          cursor?.style.setProperty('--companion-dot-scale', String(0.5 + companionPointer.hoverAmount * 0.5))
          const notebookScreen = externalNotebookRef.current && !expandedRef.current ? notebookController.current?.getScreenProjection?.() : undefined
          world.render({ theme: themeRef.current, progress: shownProgress, ...rotationRef.current, time: elapsed, animate, dataRestricted, foregroundViewport, reducedMotion: reducedRef.current, mediaDock, safeFrame, expanded: expandedRef.current, reaction: reactionRef.current, companionReaction: companionReactionRef.current, companionPointer, notebookScreen, inspectionTarget: inspectionTargetRef.current, inspectionPlaying: inspectionPlaybackRef.current.playing, inspectionMediaAuthorized: inspectionPlaybackRef.current.authorized, externalNotebookReady: externalNotebookRef.current, notebookPlaying: inspectionPlaybackRef.current.notebookPlaying })
          const hit = companionHitRef.current, data = world.canvas.dataset
          const bounds = data.companionBounds ? JSON.parse(data.companionBounds) as { left: number; top: number; right: number; bottom: number } | null : null
          companionVeil.update(getCinematicPose(shownProgress).beat.id, bounds, data.companionStatus === 'ready' && data.companionVisible !== 'false' && !expandedRef.current)
          if (cursor && data.companionVisible === 'false') cursor.hidden = true
          if (hit) {
            hit.hidden = data.companionStatus !== 'ready' || data.companionVisible === 'false' || expandedRef.current || !getCompanionScrollPose(shownProgress).active
            if (!hit.hidden && data.companionAnchor) {
              if (bounds && [bounds.left, bounds.top, bounds.right, bounds.bottom].every(Number.isFinite)) {
                const left = Math.max(0, bounds.left - 4), top = Math.max(0, bounds.top - 4)
                const right = Math.min(window.innerWidth, bounds.right + 4), bottom = Math.min(window.innerHeight, bounds.bottom + 4)
                hit.style.left = `${left}px`; hit.style.top = `${top}px`
                hit.style.width = `${right - left}px`; hit.style.height = `${bottom - top}px`
              } else {
                const anchor = JSON.parse(data.companionHitCenter || data.companionAnchor) as { x: number; y: number }
                const size = (data.companionPixelHeight ? Number(data.companionPixelHeight) : window.innerHeight * 0.16)
                hit.style.left = `${anchor.x - size * 0.75}px`; hit.style.top = `${anchor.y - size * 0.58}px`
                hit.style.width = `${size * 1.5}px`; hit.style.height = `${size * 1.16}px`
              }
            }
          }
        } catch { fallback(); return }
        dirty = false
        lastRender = timestamp
        if (!ready) { ready = true; viewer!.dataset.engineStage = 'rendered'; setStatus('ready') }
      }
      if (animate || mayAnimate && world.needsAnimation?.()) frame = requestAnimationFrame(draw)
    }

    function redraw() {
      dirty = true
      boostFrames = 6
      if (active() && worldRef.current && !frame) frame = requestAnimationFrame(draw)
    }

    function resize() {
      companionPointerRef.current.clear()
      const bounds = host?.getBoundingClientRect()
      worldRef.current?.resize(Math.max(1, bounds?.width || viewer?.clientWidth || 1), Math.max(1, bounds?.height || viewer?.clientHeight || 1), Math.min(window.devicePixelRatio || 1, 1.5))
      redraw()
    }

    async function initialize() {
      if (loading || worldRef.current || !active()) return
      loading = true
      viewer!.dataset.engineStage = 'importing'
      try {
        // This separate module owns Three.js. Neither WebGL nor the library is
        // required for the first HTML/fallback paint.
        const { createTechnologyWorld } = await import('./technology-world')
        if (!active()) return
        viewer!.dataset.engineStage = 'constructing'
        const world = createTechnologyWorld(host!, { invalidate: redraw })
        if (disposed) { world.dispose(); return }
        worldRef.current = world
        viewer!.dataset.engineStage = 'mounted'
        setNotebookVideo(world.notebookVideo || null)
        world.canvas.addEventListener('webglcontextlost', onContextLost)
        resize()
      } catch { fallback() }
      finally { loading = false }
    }

    function resume() {
      setNotebookVisible(active())
      if (!active()) { pause(); return }
      if (worldRef.current) { redraw(); return }
      if (!bootFrame && !loading) bootFrame = requestAnimationFrame(() => {
        bootFrame = 0
        void initialize()
      })
      if (bootFrame) viewer!.dataset.engineStage = 'boot-queued'
    }

    const protectedTarget = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest('button, a, input, textarea, select, .tc-copy, .tc-header'))
    function actorAt(clientX: number, clientY: number) {
      const rect = host!.getBoundingClientRect()
      return worldRef.current?.hitTest?.((clientX - rect.left) / Math.max(1, rect.width) * 2 - 1, 1 - (clientY - rect.top) / Math.max(1, rect.height) * 2) === 'mascot'
    }
    function pointerMove(event: globalThis.PointerEvent) {
      if (!active()) return
      companionPointerRef.current.move(event.clientX, event.clientY, window.innerWidth, window.innerHeight, event.pointerType || 'mouse')
      pointerOverUi = protectedTarget(event.target) && !(event.target instanceof Node && companionHitRef.current?.contains(event.target))
      if (actorGesture && event.pointerId === actorGesture.id && Math.hypot(event.clientX - actorGesture.x, event.clientY - actorGesture.y) > 7) actorGesture.moved = true
    }
    function pointerDown(event: globalThis.PointerEvent) {
      if (!active()) return
      if (event.pointerType !== 'mouse') { companionPointerRef.current.clear(); return }
      companionPointerRef.current.setPressed(true)
      if (event.button !== 0 || expandedRef.current || protectedTarget(event.target) || !actorAt(event.clientX, event.clientY)) return
      // A transparent notebook canvas may cover the actor's DOM area. Route
      // only a real actor mesh hit, preserving all hardware and text targets.
      event.preventDefault(); event.stopPropagation()
      actorGesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
      viewer!.focus({ preventScroll: true }); redraw()
    }
    function pointerUp(event: globalThis.PointerEvent) {
      companionPointerRef.current.setPressed(false)
      const gesture = actorGesture
      if (!gesture || gesture.id !== event.pointerId) return
      actorGesture = null; event.preventDefault(); event.stopPropagation()
      if (!gesture.moved && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) <= 7) companionReactionRef.current++
      redraw()
    }
    function clearPointer() { companionPointerRef.current.clear(); actorGesture = null; pointerOverUi = false; if (active()) redraw() }
    function pointerOut(event: globalThis.PointerEvent) { if (!event.relatedTarget) clearPointer() }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      resume()
    }, { threshold: 0.01 })
    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(resize)
    observer?.observe(viewer)
    resizeObserver?.observe(host)
    document.addEventListener('visibilitychange', resume)
    const dataChanged = () => { lastTick = 0; redraw() }
    connection?.addEventListener?.('change', dataChanged)
    window.addEventListener('pointermove', pointerMove, { capture: true, passive: true })
    window.addEventListener('pointerdown', pointerDown, true)
    window.addEventListener('pointerup', pointerUp, true)
    window.addEventListener('pointercancel', clearPointer, true)
    window.addEventListener('pointerout', pointerOut, true)
    window.addEventListener('blur', clearPointer)
    controllerRef.current = { redraw }
    if (!observer) { visible = true; resume() }

    return () => {
      disposed = true
      companionVeil.dispose()
      pause()
      observer?.disconnect()
      resizeObserver?.disconnect()
      document.removeEventListener('visibilitychange', resume)
      connection?.removeEventListener?.('change', dataChanged)
      window.removeEventListener('pointermove', pointerMove, true)
      window.removeEventListener('pointerdown', pointerDown, true)
      window.removeEventListener('pointerup', pointerUp, true)
      window.removeEventListener('pointercancel', clearPointer, true)
      window.removeEventListener('pointerout', pointerOut, true)
      window.removeEventListener('blur', clearPointer)
      controllerRef.current = null
      const drag = dragRef.current
      dragRef.current = null
      if (drag && viewer.hasPointerCapture?.(drag.id)) viewer.releasePointerCapture(drag.id)
      disposeWorld()
    }
  }, [])

  useEffect(() => { externalNotebookRef.current = externalNotebookReady; controllerRef.current?.redraw() }, [externalNotebookReady])
  useEffect(() => { themeRef.current = theme; controllerRef.current?.redraw() }, [theme])
  useEffect(() => { companionPointerRef.current.clear(); controllerRef.current?.redraw() }, [expanded, reducedMotion])

  useEffect(() => {
    const nextBeat = getCinematicPose(progress).beat.id
    if (nextBeat !== previousBeatRef.current && !expanded) {
      rotationRef.current = { yaw: 0, pitch: 0 }; velocityRef.current = { yaw: 0, pitch: 0 }
      const drag = dragRef.current; dragRef.current = null
      if (drag && viewerRef.current?.hasPointerCapture?.(drag.id)) viewerRef.current.releasePointerCapture(drag.id)
      if (viewerRef.current) viewerRef.current.dataset.dragging = 'false'
    }
    previousBeatRef.current = nextBeat
    progressRef.current = Number.isFinite(progress) ? clamp(progress, 0, 1) : 0
    reducedRef.current = reducedMotion
    expandedRef.current = expanded
    inspectionTargetRef.current = inspectionTarget
    inspectionPlaybackRef.current = { playing: inspectionPlaying, authorized: inspectionMediaAuthorized, notebookPlaying }
    if (reducedMotion) velocityRef.current = { yaw: 0, pitch: 0 }
    controllerRef.current?.redraw()
  }, [progress, reducedMotion, expanded, inspectionTarget, inspectionPlaying, inspectionMediaAuthorized, notebookPlaying])

  useEffect(() => { onStatusChange?.(status === 'ready') }, [status, onStatusChange])
  useEffect(() => { toggleInspectionRef.current = onToggleExpanded }, [onToggleExpanded])

  useEffect(() => {
    if (!expanded) return
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    viewerRef.current?.focus({ preventScroll: true })
    const trap = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); toggleInspectionRef.current?.(); return }
      if (event.key !== 'Tab') return
      const viewer = viewerRef.current
      const host = controlsPortalId ? document.getElementById(controlsPortalId) : viewer
      const buttons = [...(host?.querySelectorAll<HTMLButtonElement>('button:not([disabled])') || [])]
      const first = viewer, last = buttons.at(-1) || viewer
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }
    document.addEventListener('keydown', trap, true)
    return () => { document.removeEventListener('keydown', trap, true); if (trigger?.isConnected) trigger.focus({ preventScroll: true }) }
  }, [expanded, controlsPortalId])

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || drag.id !== event.pointerId) return
    if (event.type === 'pointerup' && !drag.moved && Math.hypot(event.clientX - drag.originX, event.clientY - drag.originY) <= 7) {
      const rect = hostRef.current?.getBoundingClientRect()
      const hit = rect && worldRef.current?.hitTest?.((event.clientX - rect.left) / Math.max(1, rect.width) * 2 - 1, 1 - (event.clientY - rect.top) / Math.max(1, rect.height) * 2)
      if (hit === 'mascot') reactCompanion()
      else if (hit === 'screen' && !expanded) onToggleExpanded?.()
      else if (hit && typeof hit === 'object' && !expanded) onInspect?.(hit)
      else if (!hit && drag.touch && externalNotebookRef.current && !expanded) {
        if (onInspect) onInspect({ id: 'notebook' }); else onToggleExpanded?.()
      }
      else if (!hit && expanded) onToggleExpanded?.()
    }
    dragRef.current = null
    event.currentTarget.dataset.dragging = 'false'
    if (event.currentTarget.hasPointerCapture?.(drag.id)) event.currentTarget.releasePointerCapture(drag.id)
    if (reducedRef.current || event.type === 'pointercancel' || event.type === 'lostpointercapture') velocityRef.current = { yaw: 0, pitch: 0 }
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (status === 'fallback' || dragRef.current || event.button !== 0 || !event.isPrimary) return
    if (event.target instanceof HTMLElement && event.target.closest('button, a, input, textarea, select')) return
    const touch = event.pointerType === 'touch'
    dragRef.current = { id: event.pointerId, touch, active: !touch, moved: false, originX: event.clientX, originY: event.clientY, x: event.clientX, y: event.clientY }
    if (!touch) {
      // Own only the 3D pointer gesture; links/buttons were excluded above.
      if (externalNotebookRef.current && event.cancelable) event.preventDefault()
      event.currentTarget.setPointerCapture?.(event.pointerId)
      event.currentTarget.dataset.dragging = 'true'
      event.currentTarget.focus({ preventScroll: true })
      velocityRef.current = { yaw: 0, pitch: 0 }
    }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current
    if (!drag || event.pointerId !== drag.id) return
    if (!drag.moved && Math.hypot(event.clientX - drag.originX, event.clientY - drag.originY) <= 7) return
    drag.moved = true
    if (!drag.active) {
      const x = Math.abs(event.clientX - drag.originX)
      const y = Math.abs(event.clientY - drag.originY)
      if (y > 9 && y > x * 1.15) { dragRef.current = null; return }
      if (x < 9 || x < y * 1.25) return
      drag.active = true
      event.currentTarget.setPointerCapture?.(drag.id)
      event.currentTarget.dataset.dragging = 'true'
      velocityRef.current = { yaw: 0, pitch: 0 }
    }
    if (event.cancelable) event.preventDefault()
    const x = event.clientX - drag.x
    const y = event.clientY - drag.y
    if (notebookController.current) {
      notebookController.current.rotate(x * 0.009, y * 0.006)
      velocityRef.current = { yaw: 0, pitch: 0 }
      drag.x = event.clientX; drag.y = event.clientY
      return
    }
    rotationRef.current.yaw += x * 0.009
    rotationRef.current.pitch = clamp(rotationRef.current.pitch + y * 0.006, -0.65, 0.65)
    if (!reducedRef.current) velocityRef.current = { yaw: clamp(x * 0.002, -0.05, 0.05), pitch: clamp(y * 0.001, -0.025, 0.025) }
    drag.x = event.clientX
    drag.y = event.clientY
    controllerRef.current?.redraw()
  }

  function reset() {
    if (expanded) onToggleExpanded?.()
    notebookController.current?.reset()
    rotationRef.current = { yaw: 0, pitch: 0 }
    velocityRef.current = { yaw: 0, pitch: 0 }
    controllerRef.current?.redraw()
    viewerRef.current?.focus({ preventScroll: true })
  }

  function react() {
    if (getCinematicPose(progressRef.current).beat.id !== 'projetos') { reactCompanion(); return }
    if (reducedRef.current && getCinematicPose(progressRef.current).beat.id === 'projetos' && !motionEnabled) onMotionToggle?.()
    reactionRef.current++; velocityRef.current = { yaw: 0, pitch: 0 }; controllerRef.current?.redraw()
  }
  function reactCompanion() {
    companionReactionRef.current++; velocityRef.current = { yaw: 0, pitch: 0 }; controllerRef.current?.redraw()
    viewerRef.current?.focus({ preventScroll: true })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (status === 'fallback' || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'Home') { event.preventDefault(); reset(); return }
    if (event.key === 'Escape' && expanded) { event.preventDefault(); onToggleExpanded?.(); return }
    if ((event.key === 'Enter' || event.key === ' ') && onToggleExpanded) { event.preventDefault(); onToggleExpanded(); return }
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
    event.preventDefault()
    if (notebookController.current) {
      notebookController.current.rotate(event.key === 'ArrowRight' ? 0.16 : event.key === 'ArrowLeft' ? -0.16 : 0, event.key === 'ArrowDown' ? 0.12 : event.key === 'ArrowUp' ? -0.12 : 0)
      return
    }
    rotationRef.current.yaw += event.key === 'ArrowRight' ? 0.16 : event.key === 'ArrowLeft' ? -0.16 : 0
    rotationRef.current.pitch = clamp(rotationRef.current.pitch + (event.key === 'ArrowDown' ? 0.12 : event.key === 'ArrowUp' ? -0.12 : 0), -0.65, 0.65)
    velocityRef.current = { yaw: 0, pitch: 0 }
    controllerRef.current?.redraw()
  }

  const connection = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
  const notebookAutoplay = !reducedMotion && !connection?.saveData && !['2g', 'slow-2g'].includes(connection?.effectiveType || '')
  const notebookPlayback = enableNotebookViewer && getHeroLayer(progress) === 'notebook' && (!expanded || inspectionTarget?.id === 'notebook') && (notebookAutoplay || expanded && inspectionMediaAuthorized)
  const togglePlayback = notebookPlayback ? onToggleNotebookPlayback : expanded ? onToggleInspectionPlayback : undefined
  const playbackPlaying = notebookPlayback ? notebookPlaying : inspectionPlaying
  const controls = <div className="tc-controls"><span className="tc-instructions">{status === 'fallback' ? fallbackLabel : expanded ? inspectionLabel || dragLabel : reducedMotion ? reducedStatusLabel || dragLabel : dragLabel}</span>{togglePlayback && <button type="button" className="tc-reset" aria-pressed={playbackPlaying} onClick={togglePlayback}>{playbackPlaying ? inspectionPauseLabel : inspectionPlayLabel}</button>}{onMotionToggle && status === 'ready' && <button type="button" className="tc-reset" aria-pressed={motionEnabled} onClick={onMotionToggle}>{motionLabel}</button>}{onToggleExpanded && status === 'ready' && <button type="button" className="tc-reset" aria-pressed={expanded} onClick={onToggleExpanded}>{expanded ? collapseLabel : expandLabel}</button>}{reactLabel && !expanded && (getCinematicPose(progress).mascot.amount > 0.5 || getCinematicPose(progress).beat.id === 'projetos') && <button type="button" className="tc-reset" onClick={react}>{reactLabel}</button>}<button type="button" className="tc-reset" onClick={reset} disabled={status === 'fallback'}>{resetLabel}</button></div>

  return (
    <div ref={viewerRef} className="tc-scene" role={expanded ? "dialog" : "group"} aria-modal={expanded || undefined} aria-label={expanded ? expandLabel : status === 'fallback' ? fallbackLabel : dragLabel} aria-keyshortcuts={status === 'fallback' ? undefined : 'ArrowLeft ArrowRight ArrowUp ArrowDown Home'} tabIndex={status === 'fallback' ? -1 : 0} data-inspection-target={expanded ? inspectionTarget?.id : undefined} data-inspection-scene={expanded ? inspectionTarget?.sceneId : undefined} data-scene-status={status} data-scene-beat={getCinematicPose(progress).beat.id} data-dragging="false" style={{ touchAction: 'pan-y pinch-zoom' }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={onKeyDown}>
      <div ref={hostRef} className="tc-canvas" aria-hidden="true" />
      <button ref={companionHitRef} type="button" className="tc-companion-hit" aria-label={companionReactLabel || reactLabel || dragLabel} hidden onPointerEnter={event => { if (event.pointerType === 'mouse') controllerRef.current?.redraw() }} onPointerLeave={() => { companionPointerRef.current.setHovered(false); controllerRef.current?.redraw() }} onClick={reactCompanion} />
      <span ref={companionCursorRef} className="tc-companion-pointer" data-testid="companion-pointer" aria-hidden="true" hidden />
      {enableNotebookViewer && <LocalNotebookViewer active={getHeroLayer(progress) === 'notebook' && (!expanded || inspectionTarget?.id === 'notebook')} visible={notebookVisible && status === 'ready'} reducedMotion={reducedMotion} sourceVideo={notebookVideo} expanded={expanded} onController={bindNotebookController} onReady={setExternalNotebookReady} onInspect={() => onInspect ? onInspect({ id: 'notebook' }) : onToggleExpanded?.()} onClose={() => { if (expanded) onToggleExpanded?.() }} onInteraction={() => viewerRef.current?.focus({ preventScroll: true })} />}
      {status !== 'ready' && (
        <svg className="tc-fallback" role="img" aria-label={fallbackLabel} viewBox="0 0 800 640" fill="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
          <defs>
            <linearGradient id={`${id}-metal`} x1="190" y1="100" x2="610" y2="550" gradientUnits="userSpaceOnUse"><stop stopColor="#8c9ca6" /><stop offset=".34" stopColor="#202a30" /><stop offset="1" stopColor="#070b0f" /></linearGradient>
            <linearGradient id={`${id}-core`} x1="310" y1="250" x2="480" y2="390" gradientUnits="userSpaceOnUse"><stop stopColor="#ffab6e" /><stop offset="1" stopColor="#ff582b" /></linearGradient>
          </defs>
          <g transform={`translate(400 310) rotate(-18) skewY(9) scale(${getCinematicPose(progress, reducedMotion).heroDepth.scale})`}>
            {[1, 0.78, 0.57].map((scale, index) => <rect key={scale} x={-195 * scale} y={-165 * scale - index * 8} width={390 * scale} height={330 * scale} rx={29 * scale} stroke={`url(#${id}-metal)`} strokeWidth={28 - index * 3} fill="#0c1217" />)}
            <image href="/marca/simbolo-ponto.svg" x="-85" y="-85" width="170" height="170" />
            {[-110, -77, -44, 44, 77, 110].map((y) => <path key={y} d={`M -240 ${y} H -198 M 198 ${y} H 240`} stroke="#ff713d" strokeWidth="5" />)}
          </g>
        </svg>
      )}
      {controlsHost ? createPortal(controls, controlsHost) : controls}
    </div>
  )
}
