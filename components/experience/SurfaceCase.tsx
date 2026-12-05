'use client'

import { CinematicVideo } from './CinematicVideo'
import type { ProofCopy } from './ProofFilms'
import { SURFACE_ASSETS, type SurfaceId } from './surface-assets'
import type { CSSProperties } from 'react'
import { TEMPORAL_SCENES } from './temporal-scene-assets'

export function SurfaceCase({ id, title, label, copy, active, reducedMotion, sceneReady }: { id: SurfaceId; title: string; label: string; copy: ProofCopy; active: boolean; reducedMotion: boolean; sceneReady: boolean }) {
  const asset = SURFACE_ASSETS[id]
  const portrait = asset.aspect === 9 / 16
  const temporal = id === 'printers' || id === 'restaurant' ? TEMPORAL_SCENES[id] : null
  return <div className="tc-surface-case" data-surface-case={id} data-temporal-scenes={temporal?.scenes.map(scene => scene.id).join(',')} data-scene-ready={sceneReady} role="group" aria-label={label} style={{ '--surface-aspect': asset.aspect } as CSSProperties}>
    <p className="tc-surface-caption">{title}<span>{label}</span></p>
    <CinematicVideo film={{ id, title, description: label, poster: asset.poster, previewSrc: asset.src, fullSrc: asset.fullSrc, hasAudio: asset.hasAudio, posterWidth: portrait ? 432 : 960, posterHeight: portrait ? 768 : id === 'conecta-whatsapp' ? 720 : 540 }} copy={copy} active={active} reducedMotion={reducedMotion} autoplayPreview={false} controlsPortalId={sceneReady ? `surface-${id}-controls` : undefined} manualDialog />
  </div>
}
