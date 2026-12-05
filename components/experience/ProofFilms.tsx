'use client'

import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'
import { CinematicVideo } from './CinematicVideo'

export type ProofFilm = {
  id: string
  title: string
  description: string
  poster: string
  previewSrc: string
  fullSrc: string
  hasAudio?: boolean
  posterWidth?: number
  posterHeight?: number
  manualLabel?: string
}

export type ProofCopy = {
  eyebrow: string
  title: string
  description: string
  play: string
  pause: string
  originalLanguage: string
  cta: string
  mute: string
  sound: string
  close?: string
}

type ProofFilmsProps = {
  cases: readonly ProofFilm[]
  copy: ProofCopy
  activeCase: string
  reducedMotion: boolean
}

export function ProofFilms({ cases, copy, activeCase, reducedMotion }: ProofFilmsProps) {
  return (
    <section id="sites-em-movimento" className="tc-proof-section" aria-labelledby="proof-films-title">
      <div className="tc-proof-intro">
        <p className="tc-eyebrow">{copy.eyebrow}</p>
        <h2 id="proof-films-title">{copy.title}</h2>
        <p>{copy.description}</p>
      </div>
      {cases.map((film) => <article key={film.id} id={film.id} className="tc-proof-case" data-cinematic-beat={film.id} data-case-id={film.id} aria-labelledby={`${film.id}-title`}>
        <div className="tc-proof-body" data-section-id={film.id}>
          <CinematicVideo film={film} copy={copy} active={activeCase === film.id} reducedMotion={reducedMotion} />
          <div className="tc-proof-copy">
            <p className="tc-eyebrow">{copy.eyebrow}</p>
            <h3 id={`${film.id}-title`}>{film.title}</h3>
            <p>{film.description}</p>
            <TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" className="tc-text-link" ctaId={film.id === 'proof-perse3d' ? 'proof_perse3d_whatsapp' : 'proof_restaurant_whatsapp'} ctaLocation="cinematic_proof">{copy.cta}</TrackedWhatsAppLink>
          </div>
        </div>
      </article>)}
    </section>
  )
}
