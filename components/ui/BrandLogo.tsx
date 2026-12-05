'use client'

import Image from 'next/image'
import { useTheme } from '@/hooks/useTheme'

export function BrandLogo() {
  const { theme } = useTheme()
  return (
    <Image
      src={theme === 'light' ? '/marca/logo-riegos-dev-ponto-ink.svg' : '/marca/logo-riegos-dev-ponto.svg'}
      alt="Riegos Dev"
      width={600}
      height={101}
      unoptimized
      className="brand-logo"
    />
  )
}
