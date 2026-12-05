'use client'

// components/layout/Footer.tsx

import Link from 'next/link'
import { useLocale } from '@/context/LocaleContext'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { projectWhatsAppHref } from '@/lib/whatsapp'
import { instagramHref } from '@/lib/social'

export function Footer() {
  const { content } = useLocale()
  const year = new Date().getFullYear()
  const socialLinks = [
    {
      href: instagramHref,
      label: content.footer.social.instagram,
    },
    {
      href: projectWhatsAppHref,
      label: content.footer.social.whatsapp,
    },
    {
      href: 'https://linkedin.com',
      label: content.footer.social.linkedin,
    },
  ]
  const legalLinks = [
    {
      href: '/privacidade',
      label: content.footer.legal.privacy,
    },
    {
      href: '/termos',
      label: content.footer.legal.terms,
    },
    {
      href: '/exclusao-de-dados',
      label: content.footer.legal.dataDeletion,
    },
  ]

  return (
    <footer className="dark-surface pb-20 pt-12">
      <div className="site-container flex flex-col justify-between gap-6 md:flex-row">
        <div className="flex flex-col items-start gap-2">
          <Link href="/" className="inline-flex min-h-11 items-center">
            <BrandLogo />
          </Link>
          <p className="text-sm text-secondary">{content.footer.tagline}</p>
          <p className="text-sm text-secondary">
            &copy; {year} Riegos Dev. {content.footer.copyright}
          </p>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <div className="flex flex-wrap gap-x-5 md:justify-end">
            {socialLinks.map((link) => (
              <a
                key={link.href}
                className="nav-link text-sm"
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-5 md:justify-end">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                className="nav-link text-sm"
                href={link.href}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
