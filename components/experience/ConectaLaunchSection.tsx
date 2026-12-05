'use client'
import { CinematicVideo } from './CinematicVideo'
import type { ProofCopy } from './ProofFilms'
import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'
export type LaunchCopy = { title: string; description: string; film: string; replay: string; caption: string; cta: string }
export function ConectaLaunchSection({ copy, proofCopy, active, reducedMotion }: { copy: LaunchCopy; proofCopy: ProofCopy; active: boolean; reducedMotion: boolean }) {
  return <section id="projetos" data-cinematic-beat="projetos" data-launch-scene="conectaseguro" className="tc-launch-section">
    <span id="portfolio" className="tc-anchor" />
    <div className="tc-copy tc-launch-copy" data-section-id="conecta-launch"><p className="tc-eyebrow">ConectaSeguro</p><h2>{copy.title}</h2><p>{copy.description}</p><div id="launch-media-controls" /><TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" ctaId="launch_whatsapp" ctaLocation="cinematic_launch" className="tc-text-link">{copy.cta}</TrackedWhatsAppLink></div>
    <CinematicVideo film={{ id: 'conecta-launch-film', title: copy.title, description: copy.description, poster: '/Imagens/vitrine/conectaseguro.png', previewSrc: '', fullSrc: '/Imagens/showreels/conecta-suv-tunnel.mp4', hasAudio: false, posterWidth: 1280, posterHeight: 720 }} copy={{ ...proofCopy, play: copy.film, originalLanguage: copy.caption }} active={active} reducedMotion={reducedMotion} autoplayPreview={false} manualDialog controlsPortalId="launch-media-controls" />
  </section>
}
