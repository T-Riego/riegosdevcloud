'use client'

import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { NotebookViewerController } from './notebook-viewer-types'
import { HERO_NOTEBOOK_MEDIA } from './notebook-hero-assets'
import './notebook-model-viewer.css'

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string }
type Props = {
  active: boolean
  visible: boolean
  reducedMotion: boolean
  sourceVideo: HTMLVideoElement | null
  expanded: boolean
  onController?: (controller: NotebookViewerController | null) => void
  onReady: (ready: boolean) => void
  onInspect: () => void
  onClose: () => void
  onInteraction: () => void
}
const stopPointer = (event: PointerEvent<HTMLDivElement>) => event.stopPropagation()

/** Owned GLB renderer. The media set retains sole ownership of source playback. */
export function LocalNotebookViewer(props: Props) {
  const { onReady, onController } = props
  const host = useRef<HTMLDivElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const world = useRef<NotebookViewerController | null>(null)
  const latest = useRef(props)
  const pending = useRef<AbortController | null>(null)
  const [started, setStarted] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle')
  const [hidden, setHidden] = useState(false)
  const [connectionRevision, setConnectionRevision] = useState(0)
  const connection = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { connection?: Connection }).connection
  const restricted = connection?.saveData || ['2g', 'slow-2g'].includes(connection?.effectiveType || '')
  const enabled = props.active && props.visible && !props.reducedMotion && !restricted && !hidden
  const enabledRef = useRef(enabled)

  useEffect(() => { latest.current = props; enabledRef.current = enabled })
  useEffect(() => {
    const visibility = () => setHidden(document.hidden)
    const data = () => setConnectionRevision(value => value + 1)
    visibility()
    document.addEventListener('visibilitychange', visibility)
    connection?.addEventListener?.('change', data)
    return () => { document.removeEventListener('visibilitychange', visibility); connection?.removeEventListener?.('change', data) }
  }, [connection])

  useEffect(() => {
    if (!enabled || status === 'fallback') {
      if (status === 'loading') {
        pending.current?.abort()
        queueMicrotask(() => { setStarted(false); setStatus('idle') })
      }
      return
    }
    if (started) return
    const id = requestAnimationFrame(() => { setStatus('loading'); setStarted(true) })
    return () => cancelAnimationFrame(id)
  }, [enabled, started, status, connectionRevision])

  useEffect(() => {
    if (!started || !host.current) return
    const element = host.current, controller = new AbortController()
    pending.current = controller
    void import('./local-notebook-world').then(async ({ createLocalNotebookWorld }) => {
      if (controller.signal.aborted) return
      const renderer: NotebookViewerController = await createLocalNotebookWorld(element, {
        video: latest.current.sourceVideo,
        asset: '/Imagens/vitrine/riegos-notebook.glb',
        poster: HERO_NOTEBOOK_MEDIA.poster,
        signal: controller.signal,
        onInteraction: () => latest.current.onInteraction(),
        onError: () => { if (!controller.signal.aborted) setStatus('fallback') },
        onPick(hit: 'screen' | 'outside') {
          if (!enabledRef.current) return
          if (hit === 'screen' && !latest.current.expanded) latest.current.onInspect()
          else if (hit === 'outside' && latest.current.expanded) latest.current.onClose()
        },
      })
      if (controller.signal.aborted) { renderer.dispose(); return }
      world.current = renderer
      renderer.setVideo?.(latest.current.sourceVideo)
      renderer.setActive(enabledRef.current)
      setStatus('ready')
    }).catch(() => { if (!controller.signal.aborted) setStatus('fallback') })
    return () => {
      controller.abort()
      world.current?.dispose(); world.current = null
      pending.current = null
    }
  }, [started])

  useEffect(() => { if (status === 'ready') world.current?.setVideo?.(props.sourceVideo) }, [props.sourceVideo, status])
  useEffect(() => {
    const ready = status === 'ready' && enabled
    world.current?.setActive(ready)
    onReady(ready)
    onController?.(ready ? world.current : null)
  }, [enabled, status, onReady, onController])
  useEffect(() => { if (status === 'ready') world.current?.inspect(props.expanded, props.reducedMotion) }, [props.expanded, props.reducedMotion, status])
  useEffect(() => {
    const video = props.sourceVideo
    if (status !== 'ready' || !video) return
    let lastPublished = -Infinity
    const publish = () => {
      const element = wrapper.current, now = performance.now()
      if (!enabledRef.current || !element || now - lastPublished < 1000) return
      lastPublished = now
      element.dataset.notebookMediaTime = video.currentTime.toFixed(3)
    }
    video.addEventListener('timeupdate', publish); publish()
    return () => video.removeEventListener('timeupdate', publish)
  }, [props.sourceVideo, status])
  useEffect(() => () => { latest.current.onReady(false); latest.current.onController?.(null) }, [])

  const ready = status === 'ready' && enabled
  return <div ref={wrapper} className="tc-notebook-official tc-notebook-local" data-notebook-viewer-status={status} data-notebook-active={ready} data-notebook-expanded={props.expanded} data-notebook-model="riegos-notebook" data-notebook-source="local" aria-hidden={!ready}>
    <div ref={host} className="tc-local-notebook-canvas" data-local-notebook-surface aria-hidden="true" onPointerDown={stopPointer} onPointerMove={stopPointer} onPointerUp={stopPointer} onPointerCancel={stopPointer} onLostPointerCapture={stopPointer} />
  </div>
}
