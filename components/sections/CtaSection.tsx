'use client'

import { useLocale } from '@/context/LocaleContext'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'

export function CtaSection() {
  const { content } = useLocale()

  return (
    <section data-section-id="final_cta" className="dark-surface section-space border-b border-white/10">
      <div className="site-container flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl space-y-4">
          <h2 className="text-h2">{content.finalCta.headline}</h2>
          <p className="text-secondary text-body-md">{content.finalCta.subheadline}</p>
        </div>
        <div className="shrink-0">
          <WhatsAppButton ctaId="final_whatsapp" ctaLocation="final_cta">
            {content.hero.ctaPrimary}
          </WhatsAppButton>
        </div>
      </div>
    </section>
  )
}
