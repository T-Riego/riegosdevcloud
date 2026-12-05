type PlaybackMode = 'preview' | 'full'
type Owner = { video: HTMLVideoElement; mode: PlaybackMode }

// Empty during SSR. Each browser document has one synchronous reservation, so
// concurrent play() promises cannot start two competing previews.
const owners = new WeakMap<Document, Owner>()

export function requestPlayback(video: HTMLVideoElement, mode: PlaybackMode) {
  const doc = video.ownerDocument
  const owner = owners.get(doc)
  if (mode === 'preview') {
    if (owner && owner.video !== video && owner.mode === 'full' && owner.video.isConnected) return false
    const external = [...doc.querySelectorAll('video')].some(other => other !== video && other !== owner?.video && !other.paused && !other.ended)
    if (external) return false
  }
  owners.set(doc, { video, mode })
  doc.querySelectorAll('video').forEach(other => {
    if (other !== video && (other.hasAttribute('src') || !other.paused)) other.pause()
  })
  return true
}

export function releasePlayback(video: HTMLVideoElement) {
  if (owners.get(video.ownerDocument)?.video === video) owners.delete(video.ownerDocument)
}
