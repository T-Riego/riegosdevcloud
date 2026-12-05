'use client'

import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Button } from 'uiux-base'
import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'

type WhatsAppButtonProps = {
  children: ReactNode
  ctaId: string
  ctaLocation: string
  href?: string
  size?: 'md' | 'lg'
}

export function WhatsAppButton({
  children,
  ctaId,
  ctaLocation,
  href = projectWhatsAppHref,
  size = 'lg',
}: WhatsAppButtonProps) {
  return (
    <Button asChild size={size} className={size === 'lg' ? 'site-button min-h-12 text-base font-bold' : 'site-button font-bold'}>
      <TrackedWhatsAppLink href={href} target="_blank" rel="noopener noreferrer" ctaId={ctaId} ctaLocation={ctaLocation}>
        {children}
        <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
      </TrackedWhatsAppLink>
    </Button>
  )
}
