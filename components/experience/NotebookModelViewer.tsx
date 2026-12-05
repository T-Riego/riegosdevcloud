'use client'

import { useEffect, useRef, useState } from 'react'
import { createSketchfabNotebookAdapter, NOTEBOOK_MODEL_ID, NOTEBOOK_MODEL_URL, type NotebookViewerHandle } from './sketchfab-notebook-adapter'
import { createNotebookFrameBridge } from './notebook-frame-bridge'
import { HERO_NOTEBOOK_MEDIA } from './notebook-hero-assets'
import './notebook-model-viewer.css'

type Connection = EventTarget & { saveData?: boolean; effectiveType?: string }
type Props = {
  active: boolean
  visible: boolean
  reducedMotion: boolean
  sourceVideo: HTMLVideoElement | null
  expanded: boolean
  onController?: (controller: NotebookViewerHandle | null) => void
  creditLabel?: string
  onReady: (ready: boolean) => void
  onInspect: () => void
  onClose: () => void
  onInteraction: () => void
}
async function assetDataUri(src: string, signal: AbortSignal) {
  const response = await fetch(src, { signal })
  if (!response.ok) throw new Error('Notebook poster unavailable')
  const blob = await response.blob()
  if (signal.aborted) throw new DOMException('Notebook cancelled', 'AbortError')
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    const abort = () => { reader.abort(); reject(new DOMException('Notebook cancelled', 'AbortError')) }
    const clean = () => signal.removeEventListener('abort', abort)
    reader.onload = () => { clean(); resolve(String(reader.result)) }
    reader.onerror = () => { clean(); reject(new Error('Notebook poster could not be read')) }
    reader.onabort = clean
    signal.addEventListener('abort', abort, { once: true })
    reader.readAsDataURL(blob)
  })
}

/** Progressive embed. The existing Three surface keeps ownership of the video. */
export function NotebookModelViewer(props: Props) {
  const { onReady, onController } = props
  const frame = useRef<HTMLIFrameElement>(null)
  const wrapper = useRef<HTMLDivElement>(null)
  const adapter = useRef<NotebookViewerHandle | null>(null)
  const bridge = useRef<ReturnType<typeof createNotebookFrameBridge> | null>(null)
  const latest = useRef(props)
  const init = useRef<AbortController | null>(null)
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
        init.current?.abort()
        queueMicrotask(() => { setStarted(false); setStatus('idle') })
      }
      return
    }
    if (started) return
    // No iframe/src/SDK belongs to the first HTML or the first paint.
    const id = requestAnimationFrame(() => { setStatus('loading'); setStarted(true) })
    return () => cancelAnimationFrame(id)
  }, [enabled, started, status, connectionRevision])

  useEffect(() => {
    if (!started || !frame.current) return
    const controller = new AbortController()
    init.current = controller
    const currentFrame = frame.current
    void Promise.all([assetDataUri(HERO_NOTEBOOK_MEDIA.poster, controller.signal), assetDataUri('/marca/notebook-riegos-dev-atlas.png', controller.signal)]).then(([poster, brand]) => createSketchfabNotebookAdapter(currentFrame, {
      poster, brand, signal: controller.signal,
      onInteraction: () => latest.current.onInteraction(),
      onPick(hit) {
        if (!enabledRef.current) return
        if (hit === 'screen' && !latest.current.expanded) latest.current.onInspect()
        else if (hit === 'outside' && latest.current.expanded) latest.current.onClose()
      },
    })).then(viewer => {
      if (controller.signal.aborted) { viewer.dispose(); return }
      adapter.current = viewer
      setStatus('ready')
    }).catch(() => { if (!controller.signal.aborted) setStatus('fallback') })
    return () => {
      controller.abort()
      adapter.current?.dispose(); adapter.current = null
      init.current = null
    }
  }, [started])

  useEffect(() => {
    if (status !== 'ready' || !props.sourceVideo || !adapter.current) return
    const viewer = adapter.current
    const video = props.sourceVideo
    let disposed = false, acknowledgements = 0, lastPublished = -Infinity
    const next = createNotebookFrameBridge({ video, upload: (uri, done) => {
      const mediaTime = video.currentTime
      viewer.upload(uri, error => {
        if (!disposed && !error) {
          acknowledgements++
          const now = performance.now(), host = wrapper.current
          if (host && now - lastPublished >= 1000) {
            lastPublished = now
            // ACK means the SDK accepted the texture; pixel presentation is still a visual QA gate.
            host.dataset.notebookMediaTime = mediaTime.toFixed(3)
            host.dataset.notebookFrameAck = String(acknowledgements)
            host.dataset.notebookAckAt = now.toFixed(0)
          }
        }
        done(error)
      })
    }, onError: () => setStatus('fallback') })
    bridge.current = next
    next.setActive(enabledRef.current)
    return () => { disposed = true; next.dispose(); if (bridge.current === next) bridge.current = null }
  }, [props.sourceVideo, status])

  useEffect(() => {
    const ready = status === 'ready' && enabled
    adapter.current?.setActive(ready)
    bridge.current?.setActive(ready)
    onReady(ready)
    onController?.(ready ? adapter.current : null)
  }, [enabled, status, onReady, onController])

  useEffect(() => { if (status === 'ready') adapter.current?.inspect(props.expanded, props.reducedMotion) }, [props.expanded, props.reducedMotion, status])
  useEffect(() => () => { latest.current.onReady(false); latest.current.onController?.(null) }, [])

  const ready = status === 'ready' && enabled
  return <div ref={wrapper} className="tc-notebook-official" data-notebook-viewer-status={status} data-notebook-active={ready} data-notebook-expanded={props.expanded} data-notebook-model={NOTEBOOK_MODEL_ID} aria-hidden={!ready}>
    {started && <iframe ref={frame} title="Notebook 3D · Studioclip" allow="autoplay; fullscreen" tabIndex={ready ? 0 : -1} />}
    {ready && <a href={NOTEBOOK_MODEL_URL} target="_blank" rel="noopener noreferrer" className="tc-notebook-credit">{props.creditLabel || 'Modelo 3D'}: Studioclip / Sketchfab</a>}
  </div>
}
