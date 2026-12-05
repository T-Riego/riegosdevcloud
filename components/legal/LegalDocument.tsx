import Link from 'next/link'
import type { ReactNode } from 'react'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SmoothScroll } from '@/components/ui/SmoothScroll'

type LegalSection = {
  id: string
  title: string
  content: ReactNode
}

type LegalDocumentProps = {
  eyebrow: string
  title: string
  description: string
  updatedAt: string
  sections: LegalSection[]
}

const legalLinks = [
  { href: '/privacidade', label: 'Privacidade' },
  { href: '/termos', label: 'Termos' },
  { href: '/exclusao-de-dados', label: 'Exclusao de dados' },
]

export function LegalDocument({
  eyebrow,
  title,
  description,
  updatedAt,
  sections,
}: LegalDocumentProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <Header />
      <main className="flex-1" lang="pt-BR">
        <section className="section-space border-b border-outline-variant bg-surface-container-low">
          <div className="site-container grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end">
            <div className="max-w-3xl">
              <p className="text-label-sm uppercase text-primary">{eyebrow}</p>
              <h1 className="mt-5 text-h1 text-on-background">{title}</h1>
              <p className="mt-6 text-body-lg text-on-surface-variant">{description}</p>
              <p className="mt-6 text-sm font-semibold text-secondary">Ultima atualizacao: {updatedAt}</p>
            </div>
            <nav
              aria-label="Paginas legais"
              className="site-card p-4"
            >
              <p className="px-3 text-label-sm uppercase text-primary">Documentos</p>
              <div className="mt-3 grid gap-2">
                {legalLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-md px-3 py-3 text-sm font-semibold text-secondary transition-colors hover:bg-surface-container-low hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </section>

        <section className="section-space">
          <div className="site-container grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
            <aside className="hidden lg:block">
              <div className="site-card sticky top-24 p-5">
                <p className="text-label-sm uppercase text-primary">Nesta pagina</p>
                <nav className="mt-4 grid gap-2" aria-label="Secoes do documento">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      className="rounded-md px-3 py-3 text-sm font-medium text-secondary transition-colors hover:bg-surface-container-low hover:text-primary"
                    >
                      {section.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>

            <article className="site-card min-w-0 p-5 md:p-10">
              <div className="space-y-12">
                {sections.map((section) => (
                  <section key={section.id} id={section.id}>
                    <h2 className="text-h3">{section.title}</h2>
                    <div className="mt-5 space-y-4 text-body-md text-secondary [overflow-wrap:anywhere] [&_a]:font-semibold [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                      {section.content}
                    </div>
                  </section>
                ))}
              </div>
            </article>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
