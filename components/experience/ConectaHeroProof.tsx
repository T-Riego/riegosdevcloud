import Image from 'next/image'
import { HERO_NOTEBOOK_MEDIA } from './notebook-hero-assets'

export function ConectaHeroProof({ label }: { label: string }) {
  return <div className="tc-hero-product tc-notebook-fallback" data-hero-product="conectaseguro" data-hero-notebook aria-label={label}>
    <figure><Image src={HERO_NOTEBOOK_MEDIA.poster} alt={label} width={960} height={540} sizes="(max-width: 767px) 90vw, 52vw" /><figcaption>{label}</figcaption></figure><div className="tc-notebook-base" aria-hidden="true"><span /></div>
  </div>
}
