'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import type { ProofCopy, ProofFilm } from './ProofFilms'
import { trackEvent } from '@/lib/analytics'
import { releasePlayback, requestPlayback } from './media-coordinator'

type CinematicVideoProps = { film: ProofFilm; copy: ProofCopy; active: boolean; reducedMotion: boolean; autoplayPreview?: boolean; controlsPortalId?: string; manualDialog?: boolean }
const subscribeControls = () => () => {}
const serverControls = () => null

type Snapshot = { mode: 'poster' | 'preview' | 'full'; state: 'idle' | 'loading' | 'playing' | 'paused' | 'blocked'; muted: boolean }
type Controller = { sync: () => void; full: (trigger?: HTMLElement) => void; close: () => void; pause: () => void; audio: () => void; played: () => void; paused: () => void; ended: () => void }

export function CinematicVideo({ film, copy, active, reducedMotion, autoplayPreview = true, controlsPortalId, manualDialog = false }: CinematicVideoProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const activeRef = useRef(active)
  const reducedRef = useRef(reducedMotion)
  const controller = useRef<Controller | null>(null)
  const [snapshot, setSnapshot] = useState<Snapshot>({ mode: 'poster', state: 'idle', muted: true })
  const controlsHost = useSyncExternalStore(subscribeControls, () => controlsPortalId ? document.getElementById(controlsPortalId) : null, serverControls)

  useEffect(() => {
    const media = videoRef.current
    const frame = frameRef.current
    const dialog = dialogRef.current
    if (!media || !frame) return
    let disposed = false
    let generation = 0
    let ratio = 0
    let mode: Snapshot['mode'] = 'poster'
    let state: Snapshot['state'] = 'idle'
    let manualPause = false
    let blockedPreview = false
    let returnFocus: HTMLElement | null = null
    const connection = (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean; effectiveType?: string } }).connection

    function update(nextMode: Snapshot['mode'], nextState: Snapshot['state']) {
      mode = nextMode
      state = nextState
      if (!disposed) setSnapshot(previous => previous.mode === mode && previous.state === state && previous.muted === media!.muted ? previous : { mode, state, muted: media!.muted })
    }

    function clearSource() {
      if (media!.hasAttribute('src')) {
        media!.removeAttribute('src')
        media!.load()
      }
    }

    function stopPreview(next: Snapshot['state'] = 'idle') {
      generation++
      releasePlayback(media!)
      if (!media!.paused) media!.pause()
      clearSource()
      media!.muted = true
      update('poster', next)
    }

    function pauseFull() {
      generation++
      releasePlayback(media!)
      if (!media!.paused) media!.pause()
      update('full', 'paused')
    }

    function closeManual() {
      manualPause = true
      if (mode === 'full' && (!media!.paused || state !== 'paused')) pauseFull()
      const target = returnFocus
      returnFocus = null
      if (dialog?.open) dialog.close()
      if (target?.isConnected) target.focus({ preventScroll: true })
    }

    function eligible() {
      return !manualDialog && autoplayPreview && activeRef.current && ratio >= 0.6 && !document.hidden && !reducedRef.current && !connection?.saveData && !['2g', 'slow-2g'].includes(connection?.effectiveType || '')
    }

    async function start(next: 'preview' | 'full') {
      if (disposed || !requestPlayback(media!, next)) return
      const token = ++generation
      const source = next === 'preview' ? film.previewSrc : film.fullSrc
      if (media!.getAttribute('src') !== source) {
        if (!media!.paused) media!.pause()
        media!.src = source
        media!.load()
      }
      media!.muted = next === 'preview' || film.hasAudio === false
      media!.loop = next === 'preview'
      media!.controls = next === 'full'
      update(next, 'loading')
      try {
        await media!.play()
        if (disposed || token !== generation) return
        if (next === 'preview' && !eligible()) { stopPreview(); return }
        if (next === 'full' && manualDialog && (!dialog?.open || !activeRef.current || document.hidden)) { closeManual(); return }
        update(next, 'playing')
        if (next === 'full') media!.focus({ preventScroll: true })
      } catch {
        if (disposed || token !== generation) return
        releasePlayback(media!)
        if (next === 'preview') { blockedPreview = true; clearSource() }
        update(next, 'blocked')
      }
    }

    function sync() {
      if (disposed) return
      if (mode === 'full') {
        // Sound is a one-time explicit opt-in, never an automatic resume when
        // the tab or chapter becomes visible again.
        if (manualDialog) {
          if (!activeRef.current || document.hidden) closeManual()
        } else if ((!activeRef.current || ratio <= 0.05 || document.hidden) && state !== 'paused') pauseFull()
        return
      }
      if (!eligible()) {
        blockedPreview = false
        if (mode !== 'poster' || media!.hasAttribute('src')) stopPreview()
        return
      }
      if (!manualPause && !blockedPreview && state !== 'loading' && state !== 'playing') void start('preview')
    }

    function otherPlayback(event: Event) {
      if (!(event.target instanceof HTMLVideoElement) || event.target === media) return
      if (mode === 'preview' && (state === 'playing' || state === 'loading')) stopPreview('paused')
      else if (mode === 'full' && !media!.paused) {
        if (manualDialog) closeManual()
        else pauseFull()
      }
    }

    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => {
      ratio = entry.isIntersecting ? entry.intersectionRatio : 0
      sync()
    }, { threshold: [0, 0.05, 0.6, 1] })
    observer?.observe(frame)
    document.addEventListener('visibilitychange', sync)
    document.addEventListener('play', otherPlayback, true)
    connection?.addEventListener?.('change', sync)
    controller.current = {
      sync,
      full(trigger) {
        if (manualDialog) {
          returnFocus = trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null)
          try {
            if (!dialog?.open) dialog?.showModal()
            if (!dialog?.open) { update('full', 'blocked'); return }
          } catch {
            update('full', 'blocked')
            return
          }
        }
        manualPause = false
        trackEvent('cta_clicked', { cta_id: film.id === 'proof-perse3d' ? 'proof_perse3d_play' : film.id === 'proof-restaurant' ? 'proof_restaurant_play' : `surface_${film.id.replaceAll('-', '_')}_play`, cta_location: 'cinematic_proof', destination_type: 'video' })
        void start('full')
      },
      close: closeManual,
      pause() {
        manualPause = true
        if (mode === 'full') pauseFull()
        else stopPreview('paused')
      },
      audio() {
        if (film.hasAudio === false) return
        media.muted = !media.muted
        update(mode, state)
      },
      played() {
        if (disposed) return
        if (mode === 'poster' || (mode === 'preview' && !eligible()) || (mode === 'full' && manualDialog && !dialog?.open)) { media.pause(); return }
        if (mode === 'full') requestPlayback(media, 'full')
        update(mode, 'playing')
      },
      paused() {
        if (disposed || !media.paused || state === 'loading' || mode === 'poster') return
        releasePlayback(media)
        update(mode, 'paused')
      },
      ended() { releasePlayback(media); update(mode, 'paused') },
    }

    return () => {
      disposed = true
      generation++
      if (manualDialog) closeManual()
      observer?.disconnect()
      document.removeEventListener('visibilitychange', sync)
      document.removeEventListener('play', otherPlayback, true)
      connection?.removeEventListener?.('change', sync)
      controller.current = null
      releasePlayback(media)
      if (!media.paused) media.pause()
      clearSource()
    }
  }, [film.id, film.previewSrc, film.fullSrc, film.hasAudio, autoplayPreview, manualDialog])

  useEffect(() => {
    activeRef.current = active
    reducedRef.current = reducedMotion
    controller.current?.sync()
  }, [active, reducedMotion])

  const showVideo = snapshot.state === 'playing' || snapshot.mode === 'full' && snapshot.state === 'paused'
  const fullPlaying = snapshot.mode === 'full' && snapshot.state === 'playing'
  const controls = <div className="tc-proof-controls">
    <button type="button" className="tc-proof-play" aria-haspopup={manualDialog ? 'dialog' : undefined} onClick={event => fullPlaying ? controller.current?.pause() : controller.current?.full(event.currentTarget)}>{fullPlaying ? copy.pause : copy.play}</button>
    {snapshot.mode === 'preview' && snapshot.state === 'playing' && <button type="button" className="tc-proof-pause" onClick={() => controller.current?.pause()}>{copy.pause}</button>}
    {snapshot.mode === 'full' && film.hasAudio !== false && <button type="button" className="tc-proof-audio" aria-pressed={!snapshot.muted} onClick={() => controller.current?.audio()}>{snapshot.muted ? copy.sound : copy.mute}</button>}
    <span id={`${film.id}-original-language`} className="tc-proof-language">{copy.originalLanguage}</span>
  </div>
  const languageId = `${film.id}-${manualDialog ? 'manual' : 'original'}-language`
  const media = <video ref={videoRef} aria-label={film.title} aria-describedby={languageId} tabIndex={snapshot.mode === 'full' ? 0 : -1} preload="none" playsInline muted={snapshot.muted} loop={snapshot.mode === 'preview'} controls={snapshot.mode === 'full'} hidden={!manualDialog && !showVideo} className="tc-proof-video" onPlay={() => controller.current?.played()} onPause={() => controller.current?.paused()} onEnded={() => controller.current?.ended()} />

  return <div className="tc-proof-player">
    <div ref={frameRef} className="tc-proof-media" data-case-id={film.id} data-proof-poster data-media-mode={snapshot.mode} data-media-state={snapshot.state}>
      <Image src={film.poster} alt={film.title} width={film.posterWidth || 540} height={film.posterHeight || 960} sizes="(max-width: 767px) 92vw, 500px" className="tc-proof-poster" hidden={!manualDialog && showVideo} />
      {!manualDialog && media}
    </div>
    {manualDialog && <dialog ref={dialogRef} className="tc-manual-dialog" aria-label={film.title} aria-describedby={languageId} onCancel={event => { event.preventDefault(); controller.current?.close() }} onClose={() => { if (!dialogRef.current?.open) controller.current?.close() }}>
      <button type="button" className="tc-manual-close" onClick={() => controller.current?.close()}>{copy.close ?? copy.pause}</button>
      <div className="tc-manual-stage">{media}</div>
      <p id={languageId} className="tc-proof-language">{copy.originalLanguage}</p>
    </dialog>}
    {controlsHost ? createPortal(controls, controlsHost) : controls}
  </div>
}
