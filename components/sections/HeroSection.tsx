'use client'

import { Fragment } from 'react'
import { useLocale } from '@/context/LocaleContext'
import { trackEvent } from '@/lib/analytics'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { PontoScene } from '@/components/ui/PontoScene'
import { CinematicMotion } from '@/components/ui/CinematicMotion'

export function HeroSection() {
  const { content } = useLocale()

  return (
    <section data-section-id="hero" data-cinematic-hero className="dark-surface hero">
      <CinematicMotion />
      <div className="site-container hero-content">
        <div className="hero-copy">
        <p className="hero-eyebrow"><span aria-hidden="true" />{content.experience.eyebrow}</p>
        <h1 className="hero-title">
          {content.hero.headline.map((phrase, index) => (
            <Fragment key={phrase}>
              {index > 0 && ' '}
              <span className="hero-phrase">{phrase}</span>
            </Fragment>
          ))}
        </h1>
        <p className="hero-description">{content.hero.subheadline}</p>
        <div className="hero-actions">
          <WhatsAppButton ctaId="hero_whatsapp" ctaLocation="hero">
            {content.hero.ctaPrimary}
          </WhatsAppButton>
          <a
            href="#portfolio"
            onClick={() => trackEvent('cta_clicked', { cta_id: 'hero_portfolio', cta_location: 'hero', destination_type: 'anchor' })}
            className="hero-secondary-link"
          >
            {content.hero.ctaSecondary}
          </a>
        </div>
        </div>
        <PontoScene />
      </div>
      <div className="site-container hero-bottom">
        <p className="hero-caption">{content.experience.caption}</p>
        <nav className="chapter-nav" aria-label={content.experience.navigationLabel}>
          {content.experience.chapters.map(chapter => (
            <a key={chapter.id} href={`#servico-${chapter.id}`}>
              <span className="chapter-link-mark" aria-hidden="true" />
              {chapter.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  )
}
