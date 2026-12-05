export type NotebookFrameDone = (error?: unknown) => void
export type NotebookFrameBridgeOptions = { video: HTMLVideoElement; upload: (dataUri: string, done: NotebookFrameDone) => void; onError?: (error: unknown) => void; maxFps?: number; width?: number; height?: number }
export type NotebookFrameBridge = { setActive: (active: boolean) => void; dispose: () => void }

/** Borrows media playback; only decoded pixels and one SDK upload reservation belong here. */
export function createNotebookFrameBridge(options: NotebookFrameBridgeOptions): NotebookFrameBridge {
  const { video } = options
  const doc = video.ownerDocument
  const view = doc.defaultView!
  const size = (value: number | undefined, fallback: number) => value && Number.isFinite(value) && value > 0 ? Math.max(1, Math.round(value)) : fallback
  const width = size(options.width, 640), height = size(options.height, 360)
  const fps = Number.isFinite(options.maxFps) ? Math.max(1, Math.min(60, options.maxFps!)) : 25
  const interval = 1000 / fps
  const canvas = doc.createElement('canvas')
  canvas.width = width; canvas.height = height
  let context: CanvasRenderingContext2D | null = null
  let disposed = false
  let wanted = false
  let blocked = false
  let generation = 0
  let videoFrame: number | null = null
  let animationFrame: number | null = null
  let timer: number | null = null
  let latest: { time: number; generation: number } | null = null
  let lastObserved = Number.NaN
  let lastSubmitted = Number.NaN
  let lastUploadAt = Number.NEGATIVE_INFINITY
  type Upload = { generation: number; completed: boolean }
  let inFlight: Upload | null = null
  const now = () => view.performance.now()
  const valid = (epoch = generation) => !disposed && wanted && !blocked && !doc.hidden && epoch === generation
  const ready = () => video.readyState >= 2 && !video.seeking && video.videoWidth > 0 && video.videoHeight > 0

  function stopSession() {
    generation++
    if (videoFrame !== null) video.cancelVideoFrameCallback?.(videoFrame)
    if (animationFrame !== null) view.cancelAnimationFrame(animationFrame)
    if (timer !== null) view.clearTimeout(timer)
    videoFrame = animationFrame = timer = null
    latest = null
    lastObserved = lastSubmitted = Number.NaN
  }
  function fail(error: unknown) {
    if (disposed || blocked) return
    blocked = true
    stopSession()
    options.onError?.(error)
  }
  function finish(upload: Upload, error?: unknown) {
    if (upload.completed) return
    upload.completed = true
    if (inFlight !== upload) return
    inFlight = null
    if (disposed) return
    if (error != null && valid(upload.generation)) { fail(error); return }
    // A stale ACK may release its own reservation, but only the current session's
    // latest candidate can be drained. Its error cannot poison a newer session.
    pump()
  }
  function pump() {
    if (!valid() || !latest || latest.generation !== generation || inFlight || !ready()) return
    if (Math.abs(lastSubmitted - latest.time) < 0.00001) { latest = null; return }
    const wait = interval - (now() - lastUploadAt)
    if (wait > 0) {
      if (timer === null) {
        const epoch = generation
        timer = view.setTimeout(() => {
          if (!valid(epoch)) return
          timer = null
          pump()
        }, wait)
      }
      return
    }
    if (timer !== null) { view.clearTimeout(timer); timer = null }
    const frame = latest
    latest = null
    try {
      context ??= canvas.getContext('2d', { alpha: false })
      if (!context) throw new Error('Canvas 2D is unavailable')
      context.drawImage(video, 0, 0, width, height)
      const dataUri = canvas.toDataURL('image/jpeg', 0.78)
      if (!dataUri.startsWith('data:image/jpeg')) throw new Error('JPEG frame encoding failed')
      if (!valid(frame.generation)) return
      const upload: Upload = { generation, completed: false }
      inFlight = upload
      lastSubmitted = frame.time
      lastUploadAt = now()
      try { options.upload(dataUri, error => finish(upload, error)) }
      catch (error) { finish(upload, error) }
    } catch (error) { fail(error) }
  }
  function observe(time: number, epoch: number) {
    if (!valid(epoch) || !ready() || !Number.isFinite(time)) return
    if (Math.abs(lastObserved - time) < 0.00001) return
    lastObserved = time
    latest = { time, generation: epoch }
    pump()
  }
  function arm() {
    if (!valid() || videoFrame !== null || animationFrame !== null) return
    const epoch = generation
    if (typeof video.requestVideoFrameCallback === 'function') {
      videoFrame = video.requestVideoFrameCallback((_timestamp, metadata) => {
        if (!valid(epoch)) return
        videoFrame = null
        observe(metadata.mediaTime, epoch)
        arm()
      })
    } else {
      animationFrame = view.requestAnimationFrame(() => {
        if (!valid(epoch)) return
        animationFrame = null
        observe(video.currentTime, epoch)
        arm()
      })
    }
  }
  function startSession() {
    stopSession()
    if (!valid()) return
    // Resizing also resets origin-clean state for an explicitly retried source.
    canvas.width = width; canvas.height = height
    observe(video.currentTime, generation)
    arm()
  }
  function visibilityChanged() {
    if (disposed || !wanted) return
    if (doc.hidden) stopSession()
    else if (!blocked) startSession()
  }
  doc.addEventListener('visibilitychange', visibilityChanged)
  return {
    setActive(active) {
      if (disposed || active === wanted) return
      wanted = active
      if (!active) { blocked = false; stopSession() }
      else startSession()
    },
    dispose() {
      if (disposed) return
      disposed = true
      wanted = false
      stopSession()
      inFlight = null
      context = null
      canvas.width = canvas.height = 0
      doc.removeEventListener('visibilitychange', visibilityChanged)
    },
  }
}
