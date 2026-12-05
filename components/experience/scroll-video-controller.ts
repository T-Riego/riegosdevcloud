export type ScrollVideoSnapshot = {
  state: 'poster' | 'loading' | 'seeking' | 'ready' | 'blocked'
  targetTime: number
  currentTime: number
}

export type ScrollVideoOptions = {
  src: string
  onFrame: (video: HTMLVideoElement) => void
  onState?: (snapshot: ScrollVideoSnapshot) => void
  now?: () => number
  schedule?: (callback: () => void, delayMs: number) => number
  cancel?: (token: number) => void
}

export type ScrollVideoController = {
  update: (progress: number, eligible: boolean, playback?: boolean, paused?: boolean) => void
  dispose: () => void
}

const SEEK_INTERVAL_MS = 45
const POSITION_TOLERANCE = 0.025

/** A paused, muted media resource whose decoded frame follows the scroll position. */
export function createScrollVideoController(video: HTMLVideoElement, options: ScrollVideoOptions): ScrollVideoController {
  const doc = video.ownerDocument
  const view = doc.defaultView!
  const now = options.now ?? (() => view.performance.now())
  const schedule = options.schedule ?? ((callback, delayMs) => view.setTimeout(callback, delayMs))
  const cancel = options.cancel ?? (token => view.clearTimeout(token))
  const expectedSource = new URL(options.src, doc.baseURI).href
  let disposed = false
  let wantedEligible = false
  let active = false
  let playback = false
  let playbackPaused = false
  let blockedUntilExit = false
  let generation = 0
  let activationStamp = 0
  let progress = 0
  let duration = 0
  let metadataReady = false
  let seekInFlight = false
  let inFlightTarget = 0
  let lastSeekAt = Number.NEGATIVE_INFINITY
  let lastDecodedTime = Number.NaN
  let lastSnapshot: ScrollVideoSnapshot | null = null
  let timer: number | null = null
  let detach: (() => void) | null = null

  video.muted = true
  video.defaultMuted = true
  video.autoplay = false
  video.loop = false
  video.playsInline = true
  video.preload = 'none'

  const currentTime = () => Number.isFinite(video.currentTime) ? video.currentTime : 0
  const targetTime = () => playback ? currentTime() : metadataReady ? Math.min(progress * duration, Math.max(0, duration - 0.05)) : 0
  const publish = (state: ScrollVideoSnapshot['state']) => {
    if (disposed) return
    const snapshot = { state, targetTime: targetTime(), currentTime: currentTime() }
    if (lastSnapshot?.state === state && lastSnapshot.targetTime === snapshot.targetTime && lastSnapshot.currentTime === snapshot.currentTime) return
    lastSnapshot = snapshot
    options.onState?.(snapshot)
  }
  const clearTimer = () => {
    if (timer !== null) cancel(timer)
    timer = null
  }
  const valid = (epoch: number, event?: Event, requireSelectedSource = true) => {
    if (disposed || !active || !wantedEligible || doc.hidden || epoch !== generation) return false
    if (video.getAttribute('src') !== options.src) return false
    if (event && event.timeStamp < activationStamp) return false
    return requireSelectedSource ? video.currentSrc === expectedSource : !video.currentSrc || video.currentSrc === expectedSource
  }
  const releaseResource = () => {
    active = false
    generation += 1
    clearTimer()
    detach?.()
    detach = null
    metadataReady = false
    duration = 0
    seekInFlight = false
    // Removing the source followed by load also cancels an outstanding network/seek operation.
    video.pause()
    if (video.hasAttribute('src')) {
      video.removeAttribute('src')
      video.load()
    }
    video.preload = 'none'
  }
  const block = () => {
    blockedUntilExit = true
    releaseResource()
    publish('blocked')
  }

  const pump = () => {
    if (playback) return
    const epoch = generation
    if (!valid(epoch) || !metadataReady || seekInFlight) return
    const target = targetTime()
    if (Math.abs(currentTime() - target) <= POSITION_TOLERANCE) {
      clearTimer()
      publish(video.readyState >= 2 ? 'ready' : 'loading')
      return
    }
    const wait = SEEK_INTERVAL_MS - (now() - lastSeekAt)
    if (wait > 0) {
      if (timer === null) timer = schedule(() => {
        timer = null
        if (valid(epoch)) pump()
      }, wait)
      publish('seeking')
      return
    }
    clearTimer()
    seekInFlight = true
    inFlightTarget = target
    lastSeekAt = now()
    try {
      video.currentTime = target
      publish('seeking')
    } catch {
      block()
    }
  }

  const activate = () => {
    if (disposed || active || !wantedEligible || doc.hidden || blockedUntilExit) return
    active = true
    const epoch = ++generation
    activationStamp = view.performance.now()
    metadataReady = false
    duration = 0
    seekInFlight = false
    lastSeekAt = Number.NEGATIVE_INFINITY
    lastDecodedTime = Number.NaN

    const metadata = (event: Event) => {
      if (!valid(epoch, event) || video.readyState < 1) return
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        block()
        return
      }
      duration = video.duration
      metadataReady = true
      if (playback) {
        video.loop = true
        try { if (Math.abs(currentTime() - progress * duration) > POSITION_TOLERANCE) video.currentTime = Math.min(progress * duration, Math.max(0, duration - 0.05)) } catch { block(); return }
        if (!playbackPaused) void video.play().catch(() => { if (valid(epoch)) block() })
      } else pump()
    }
    const decoded = (event: Event) => {
      if (!valid(epoch, event) || !metadataReady || video.readyState < 2 || video.seeking) return
      if (playback) { options.onFrame(video); publish('ready'); return }
      if (event.type === 'seeked' && !seekInFlight) return
      if (seekInFlight && Math.abs(currentTime() - inFlightTarget) > POSITION_TOLERANCE) return
      seekInFlight = false
      if (!Number.isFinite(lastDecodedTime) || Math.abs(currentTime() - lastDecodedTime) > 0.001) {
        lastDecodedTime = currentTime()
        options.onFrame(video)
      }
      pump()
    }
    const error = (event: Event) => {
      if (valid(epoch, event, false)) block()
    }
    const stopPlayback = () => {
      video.muted = true
      if (!playback || playbackPaused) video.pause()
    }
    video.addEventListener('loadedmetadata', metadata)
    video.addEventListener('durationchange', metadata)
    video.addEventListener('loadeddata', decoded)
    video.addEventListener('seeked', decoded)
    video.addEventListener('error', error)
    video.addEventListener('play', stopPlayback)
    detach = () => {
      video.removeEventListener('loadedmetadata', metadata)
      video.removeEventListener('durationchange', metadata)
      video.removeEventListener('loadeddata', decoded)
      video.removeEventListener('seeked', decoded)
      video.removeEventListener('error', error)
      video.removeEventListener('play', stopPlayback)
    }
    video.muted = true
    video.pause()
    video.loop = playback
    video.preload = 'metadata'
    video.setAttribute('src', options.src)
    publish('loading')
    try {
      video.load()
    } catch {
      block()
    }
  }
  const visibilityChanged = () => {
    if (doc.hidden) {
      if (active) releaseResource()
      publish(blockedUntilExit ? 'blocked' : 'poster')
    } else {
      activate()
    }
  }
  doc.addEventListener('visibilitychange', visibilityChanged)

  return {
    update(nextProgress, eligible, nextPlayback = false, nextPaused = false) {
      if (disposed) return
      if (playback !== nextPlayback) { if (active) releaseResource(); playback = nextPlayback }
      const pauseChanged = playbackPaused !== nextPaused
      playbackPaused = nextPaused
      progress = Number.isFinite(nextProgress) ? Math.min(1, Math.max(0, nextProgress)) : 0
      wantedEligible = eligible
      if (!eligible) {
        blockedUntilExit = false
        if (active) releaseResource()
        publish('poster')
        return
      }
      if (doc.hidden) {
        if (active) releaseResource()
        return
      }
      if (!active) activate()
      else if (playback && metadataReady && pauseChanged) {
        const epoch = generation
        if (playbackPaused) video.pause()
        else void video.play().catch(() => { if (valid(epoch)) block() })
      } else pump()
    },
    dispose() {
      if (disposed) return
      disposed = true
      wantedEligible = false
      releaseResource()
      doc.removeEventListener('visibilitychange', visibilityChanged)
    },
  }
}
