'use client'

import { CheckCircle2 } from 'lucide-react'
import { useLocale } from '@/context/LocaleContext'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'
import { buildWhatsAppHref } from '@/lib/whatsapp'

export function DiagnosticSection() {
  const { content } = useLocale()
  const diagnosticWhatsAppHref = buildWhatsAppHref(content.contact.whatsappMessage)

  return (
    <section id="diagnostico" data-section-id="diagnostico" className="section-space border-t border-outline-variant bg-surface-container-low">
      <div className="site-container grid items-start gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
        <div className="space-y-6">
          <p className="text-primary text-label-sm uppercase">
            {content.diagnostic.sectionTitle}
          </p>
          <h2 className="text-h2 max-w-3xl">
            {content.diagnostic.headline}
          </h2>
          <p className="text-secondary text-body-md max-w-2xl">
            {content.diagnostic.description}
          </p>
          <WhatsAppButton
            href={diagnosticWhatsAppHref}
            ctaId="diagnostic_whatsapp"
            ctaLocation="diagnostic"
          >
            {content.diagnostic.cta}
          </WhatsAppButton>
        </div>
        <aside className="site-card space-y-6 p-6 md:p-8">
          <h3 className="text-h3">{content.diagnostic.outcomesTitle}</h3>
          <ul className="space-y-4">
            {content.diagnostic.outcomes.map((outcome) => (
              <li key={outcome} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 text-primary shrink-0" aria-hidden="true" />
                <span className="text-secondary">{outcome}</span>
              </li>
            ))}
          </ul>
          <p className="text-sm text-secondary border-t border-outline-variant pt-5">
            {content.diagnostic.note}
          </p>
        </aside>
      </div>
    </section>
  )
}
