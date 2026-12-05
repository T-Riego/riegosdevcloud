'use client'

import { trackEvent } from '@/lib/analytics'
import { instagramHref } from '@/lib/social'

export function InstagramLink() {
  return (
    <a
      href={instagramHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Instagram · Riegos Dev"
      className="header-instagram"
      onClick={() => trackEvent('outbound_link_clicked', { destination_type: 'instagram', link_location: 'header' })}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r=".9" fill="currentColor" stroke="none" />
      </svg>
    </a>
  )
}
