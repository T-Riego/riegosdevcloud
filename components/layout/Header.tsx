'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { Button } from 'uiux-base'
import { useLocale } from '@/context/LocaleContext'
import { trackEvent } from '@/lib/analytics'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { InstagramLink } from '@/components/ui/InstagramLink'
import { WhatsAppButton } from '@/components/ui/WhatsAppButton'

export function Header() {
  const { content, toggleLocale } = useLocale()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const navKeys = ['servicos', 'processo', 'portfolio'] as const

  function renderLinks(location: 'desktop_header' | 'mobile_menu') {
    return navKeys.map((key) => (
      <Link
        key={key}
        href={`/#${key}`}
        onClick={() => {
          trackEvent('nav_clicked', { nav_id: key, target_id: key, nav_location: location })
          setMenuOpen(false)
        }}
        className="nav-link"
      >
        {content.nav.links[key]}
      </Link>
    ))
  }

  return (
    <header
      className="dark-surface site-header"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && menuOpen) {
          setMenuOpen(false)
          menuTrigger.current?.focus()
        }
      }}
      onBlur={(event) => {
        if (menuOpen && !event.currentTarget.contains(event.relatedTarget)) setMenuOpen(false)
      }}
    >
      <div className="site-container header-row">
        <div className="header-brand-group">
          <Link href="/" className="inline-flex min-h-11 items-center" onClick={() => setMenuOpen(false)}>
            <BrandLogo />
          </Link>
          <InstagramLink />
        </div>
        <nav aria-label={content.nav.primaryNav} className="hidden items-center gap-7 md:flex">
          {renderLinks('desktop_header')}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost" className="nav-control" onClick={toggleLocale}>
            {content.nav.langToggle}
          </Button>
          <WhatsAppButton ctaId="header_whatsapp" ctaLocation="desktop_header" size="md">
            {content.footer.social.whatsapp}
          </WhatsAppButton>
        </div>
        <div className="md:hidden">
          <Button
            ref={menuTrigger}
            variant="ghost"
            size="icon"
            className="nav-control"
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? 'mobile-navigation' : undefined}
            aria-label={menuOpen ? content.nav.closeMenu : content.nav.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X aria-hidden="true" size={22} /> : <Menu aria-hidden="true" size={22} />}
          </Button>
        </div>
      </div>
      {menuOpen && (
        <div id="mobile-navigation" className="mobile-navigation md:hidden">
          <nav aria-label={content.nav.mobileNav} className="site-container flex flex-col items-start gap-1 py-4">
            {renderLinks('mobile_menu')}
            <Button variant="ghost" className="nav-control" onClick={toggleLocale}>
              {content.nav.langToggle}
            </Button>
          </nav>
        </div>
      )}
    </header>
  )
}
