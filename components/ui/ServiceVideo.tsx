'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

type ServiceVideoProps = {
  label: string
  playLabel: string
  pauseLabel: string
}

const visibleThreshold = 0.35

export function ServiceVideo({ label, playLabel, pauseLabel }: ServiceVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const playbackPreference = useRef<boolean | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false

    function syncPlayback() {
      if (!video) return

      const otherVideoPlaying = Array.from(document.querySelectorAll('video')).some(
        (other) => other !== video && !other.paused && !other.ended,
      )
      const playbackAllowed = playbackPreference.current ?? !reducedMotion.matches

      if (inView && !document.hidden && playbackAllowed && !otherVideoPlaying) {
        if (video.paused) void video.play().catch(() => {})
      } else if (!video.paused) {
        video.pause()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting && entry.intersectionRatio >= visibleThreshold
      syncPlayback()
    }, { threshold: visibleThreshold })

    function handleOtherVideo(event: Event) {
      if (event.target instanceof HTMLVideoElement && event.target !== video) syncPlayback()
    }

    const mediaEvents = ['play', 'pause', 'ended'] as const
    observer.observe(video)
    document.addEventListener('visibilitychange', syncPlayback)
    reducedMotion.addEventListener('change', syncPlayback)
    mediaEvents.forEach((name) => document.addEventListener(name, handleOtherVideo, true))

    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', syncPlayback)
      reducedMotion.removeEventListener('change', syncPlayback)
      mediaEvents.forEach((name) => document.removeEventListener(name, handleOtherVideo, true))
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return

    playbackPreference.current = video.paused
    if (!video.paused) {
      video.pause()
      return
    }

    document.querySelectorAll('video').forEach((other) => {
      if (other !== video && !other.paused) other.pause()
    })
    void video.play().catch(() => {})
  }

  return (
    <>
      <video
        ref={videoRef}
        aria-label={label}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 size-full object-cover object-[50%_30%]"
        loop
        muted
        playsInline
        preload="none"
        poster="/Imagens/video-servico.jpg"
        src="/Imagens/Divulgacao%20lu%2002.mp4"
      />
      <button
        type="button"
        aria-label={playing ? pauseLabel : playLabel}
        onClick={togglePlayback}
        className="absolute bottom-3 right-3 grid size-11 cursor-pointer place-items-center rounded-full bg-ink text-cream [--ui-ring:var(--color-cream)] hover:bg-primary"
      >
        {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
      </button>
    </>
  )
}
