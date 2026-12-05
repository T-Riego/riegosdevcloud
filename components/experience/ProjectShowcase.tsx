'use client'

import Image from 'next/image'
import { useRef, useState, type KeyboardEvent } from 'react'
import { useLocale } from '@/context/LocaleContext'

const assets = {
  conectaseguro: { image: '/Imagens/vitrine/conectaseguro.png', href: null },
  'car-fort': { image: '/Imagens/vitrine/car-fort.png', href: 'https://car-fort-preview.vercel.app/' },
  'serginho-barbosa': { image: '/Imagens/vitrine/serginho-barbosa.webp', href: 'https://t-riego.github.io/serginho-preview/' },
} as const

export function ProjectShowcase({ reducedMotion = false, active = true }: { reducedMotion?: boolean; active?: boolean }) {
  const { content } = useLocale()
  const projects = content.portfolio.items.filter(item => item.id !== 'conectaseguro')
  const [selected, setSelected] = useState(0)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const project = projects[selected]
  const media = assets[project.id]
  const count = projects.length

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % count
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + count - 1) % count
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    else return
    event.preventDefault()
    setSelected(next)
    tabs.current[next]?.focus()
  }

  return (
    <section id="projetos" className="tc-projects" data-cinematic-beat="projetos" data-project-active={active} data-reduced-motion={reducedMotion}>
      <span id="portfolio" className="tc-anchor" />
      <div className="tc-section-heading" data-section-id="portfolio">
        <p className="tc-eyebrow">{content.immersive.projectsEyebrow}</p>
        <h2>{content.immersive.projectsTitle}</h2>
        <p>{content.immersive.projectsDescription}</p>
      </div>
      <div className="tc-project-tabs" role="tablist" aria-label={content.immersive.projectTabs}>
        {projects.map((item, index) => (
          <button key={item.id} role="tab" id={`project-tab-${item.id}`} aria-controls="project-panel" aria-selected={selected === index} tabIndex={selected === index ? 0 : -1}
            ref={el => { tabs.current[index] = el }} onClick={() => setSelected(index)} onKeyDown={event => navigate(event, index)} type="button">
            <span>{item.title}</span><span className="tc-project-tab-indicator" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div id="project-panel" className={`tc-project-panel tc-project-${project.id}`} role="tabpanel" aria-labelledby={`project-tab-${project.id}`}>
        <div className="tc-project-frame" key={project.id}>
          <Image src={media.image} alt={project.title} fill sizes="(max-width: 767px) 92vw, 65vw" className="tc-project-image tc-project-logo" />
        </div>
        <div className="tc-project-copy">
          <p className="tc-eyebrow">RiegosDev / {content.immersive.projectsNav}</p>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          {media.href && <a href={media.href} target="_blank" rel="noopener noreferrer" className="tc-text-link">{content.immersive.projectLink}</a>}
        </div>
      </div>
    </section>
  )
}
