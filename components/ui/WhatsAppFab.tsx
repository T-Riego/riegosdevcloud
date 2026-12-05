'use client'

import { MessageCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'

export function WhatsAppFab() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(window.innerWidth >= 640 || window.scrollY > 520)
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('resize', updateVisibility)

    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('resize', updateVisibility)
    }
  }, [])

  return (
    <TrackedWhatsAppLink
      href={projectWhatsAppHref}
      target="_blank"
      rel="noopener noreferrer"
      ctaId="whatsapp_fab"
      ctaLocation="floating_fab"
      aria-label="WhatsApp"
      className={`${isVisible ? 'flex' : 'hidden'} fixed bottom-4 right-4 z-30 size-12 items-center justify-center rounded-full border border-ink/20 bg-accent text-ink shadow-lg transition-colors hover:bg-[var(--ui-accent-hover)] sm:bottom-6 sm:right-6`}
    >
      <MessageCircle className="size-5" aria-hidden="true" />
    </TrackedWhatsAppLink>
  )
}
