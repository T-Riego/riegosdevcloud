'use client'

import { ArrowRight, ArrowUpRight, Play } from 'lucide-react'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { useLocale } from '@/context/LocaleContext'

const showcaseMedia = {
  conectaseguro: { type: 'demo', image: '/Imagens/vitrine/conectaseguro.png', background: 'bg-[#0d1623]' },
  'car-fort': {
    type: 'site',
    image: '/Imagens/vitrine/car-fort.png',
    background: 'bg-surface-container-low',
    alt: 'Car Fort',
    href: 'https://car-fort-preview.vercel.app/',
  },
  'serginho-barbosa': {
    type: 'site',
    image: '/Imagens/vitrine/serginho-barbosa.webp',
    background: 'bg-white',
    alt: 'Serginho Barbosa',
    href: 'https://t-riego.github.io/serginho-preview/',
  },
} as const

function ConectaSeguroDemo({ image, label, playLabel }: { image: string; label: string; playLabel: string }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    if (active) videoRef.current?.focus({ preventScroll: true })
  }, [active])

  function openDemo() {
    const video = videoRef.current
    if (!video) return

    video.src = '/Imagens/vitrine/conectaseguro-demo.mp4'
    setActive(true)
    void video.play().catch(() => {})
  }

  return (
    <>
      {!active && (
        <>
          <Image
            alt="ConectaSeguro"
            className="object-contain"
            src={image}
            fill
            sizes="(max-width: 767px) 100vw, 400px"
          />
          <button
            type="button"
            onClick={openDemo}
            className="absolute bottom-3 right-3 grid size-12 cursor-pointer place-items-center rounded-full bg-accent text-ink shadow-lg [--ui-ring:var(--color-cream)] hover:bg-[var(--ui-accent-hover)]"
            aria-label={playLabel}
            title={playLabel}
          >
            <Play size={22} aria-hidden="true" />
          </button>
        </>
      )}
      <video
        ref={videoRef}
        aria-label={label}
        hidden={!active}
        tabIndex={0}
        controls
        playsInline
        preload="none"
        className="absolute inset-0 size-full bg-ink object-contain [--ui-ring:var(--color-cream)] focus-visible:outline-offset-[-3px]"
      />
    </>
  )
}

export function PortfolioSection() {
  const { content } = useLocale()

  return (
    <>
      <section id="processo" data-section-id="processo" className="section-space border-y border-outline-variant bg-surface-container-low">
        <div className="site-container">
          <h2 className="text-h2 mb-9 text-center md:mb-12">{content.process.headline}</h2>
          <ol className="process-steps">
            {content.process.steps.map((step, index) => (
              <li key={step.id} className="site-card relative p-6 lg:p-8">
                <span aria-hidden="true" className="mb-4 block text-lg font-bold text-primary">{step.number}</span>
                <h3 className="text-h3 mb-3">{step.title}</h3>
                <p className="text-secondary">{step.description}</p>
                {index < content.process.steps.length - 1 && (
                  <ArrowRight aria-hidden="true" className="process-connector size-5 text-primary" />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="portfolio" data-section-id="portfolio" className="section-space showcase-section">
        <div className="site-container">
          <p className="text-label-sm mb-3 uppercase text-primary">{content.experience.projectsLabel}</p>
          <h2 className="text-h2 mb-9 max-w-4xl md:mb-12">{content.portfolio.headline}</h2>
          <div className="showcase-grid">
            {content.portfolio.items.map((item) => {
              const media = showcaseMedia[item.id]
              const titleId = `vitrine-${item.id}`

              return (
                <article key={item.id} aria-labelledby={titleId} className={`site-card showcase-card showcase-${item.id}`}>
                  <div className={`showcase-media relative aspect-[4/3] overflow-hidden border-b border-outline-variant ${media.background}`}>
                    {media.type === 'demo' ? (
                      <ConectaSeguroDemo image={media.image} label={content.portfolio.demoLabel} playLabel={content.portfolio.playDemo} />
                    ) : (
                      <Image
                        alt={media.alt}
                        className="object-contain p-[12%]"
                        src={media.image}
                        fill
                        sizes="(max-width: 767px) 80vw, 300px"
                      />
                    )}
                  </div>
                  <div className="showcase-copy flex flex-1 flex-col p-6">
                    <h3 id={titleId} className="text-h3 mb-3">{item.title}</h3>
                    <p className="mb-3 flex-1 text-secondary">{item.description}</p>
                    {media.type === 'site' && (
                      <a
                        href={media.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-primary underline underline-offset-4 hover:text-ink"
                      >
                        <span className="sr-only">{content.portfolio.visitSite} · </span>
                        <span className="[overflow-wrap:anywhere]">{media.href.replace(/^https:\/\//, '').replace(/\/$/, '')}</span>
                        <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
