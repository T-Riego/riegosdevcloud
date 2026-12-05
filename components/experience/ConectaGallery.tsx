'use client'

import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'
import type { SiteContent } from '@/lib/content/pt-BR'
import type { ProofCopy } from './ProofFilms'
import { SurfaceCase } from './SurfaceCase'

type OperationCopy = SiteContent['immersive']['surfaces'] & { galeriaTitle?: string; galeriaDescription?: string }

export function ConectaGallery({ copy, filmCopy, activeBeat, reducedMotion, sceneReady, progress = activeBeat === 'conecta-kanban' ? 1 : 0 }: { copy: OperationCopy; filmCopy: ProofCopy; activeBeat: string; reducedMotion: boolean; sceneReady: boolean; progress?: number }) {
  const local = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0
  const focus = local < 0.5 ? 0 : 1
  const active = ['atender', 'conecta-whatsapp', 'conecta-kanban'].includes(activeBeat)
  return <section id="atender" className="tc-conecta-gallery" data-cinematic-beat="atender" data-operation-focus={focus === 0 ? 'whatsapp' : 'kanban'} aria-labelledby="conecta-gallery-title">
    <span id="conectaseguro" className="tc-anchor" /><span id="servicos" className="tc-anchor" /><span id="servico-whatsapp" className="tc-anchor" />
    <div className="tc-conecta-heading" data-section-id="conecta-gallery"><p className="tc-eyebrow">ConectaSeguro</p><h2 id="conecta-gallery-title">{copy.galeriaTitle ?? copy.conectaTitle}</h2><p>{copy.galeriaDescription ?? copy.conectaDescription}</p></div>
    {(['conecta-whatsapp', 'conecta-kanban'] as const).map((id, index) => <article key={id} id={id} className="tc-conecta-beat">
      <div className="tc-copy" data-section-id={id}><p className="tc-eyebrow">ConectaSeguro / 0{index + 1}</p><h3>{index === 0 ? copy.whatsapp : copy.kanban}</h3><div id={`surface-${id}-controls`} className="tc-inline-media-controls" /><TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" ctaId={`${id.replaceAll('-', '_')}_whatsapp`} ctaLocation="cinematic_conecta" className="tc-text-link">{copy.conectaCta}</TrackedWhatsAppLink></div>
      <SurfaceCase id={id} title={`ConectaSeguro · ${index === 0 ? copy.whatsapp : copy.kanban}`} label={copy.recorded} copy={{ ...filmCopy, play: copy.play, originalLanguage: copy.recorded }} active={active && focus === index} reducedMotion={reducedMotion} sceneReady={sceneReady} />
    </article>)}
  </section>
}
