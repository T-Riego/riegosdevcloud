'use client'

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import Link from 'next/link'
import { MessageCircle } from 'lucide-react'
import { useLocale } from '@/context/LocaleContext'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { InstagramLink } from '@/components/ui/InstagramLink'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { useTheme } from '@/hooks/useTheme'
import { TrackedWhatsAppLink } from '@/components/analytics/TrackedWhatsAppLink'
import { projectWhatsAppHref } from '@/lib/whatsapp'
import { TechnologyScene } from './TechnologyScene'
import type { TechnologyScreenTarget } from './technology-world'
import { ConectaLaunchSection } from './ConectaLaunchSection'
import { SurfaceCase } from './SurfaceCase'
import { ConectaGallery } from './ConectaGallery'
import { ConectaHeroProof } from './ConectaHeroProof'
import { SceneConnections } from './SceneConnections'
import { surfaceForBeat } from './surface-assets'
import { useCinematicProgress } from './useCinematicProgress'
import { easeBetween } from './experience-timeline'
import './cinematic.css'
import './project-conecta.css'
import './cinematic-v7.css'
import './cinematic-v8.css'
import './cinematic-v9.css'
import './cinematic-v15.css'
import './cinematic-theme.css'
import './cinematic-typography.css'

export function ImmersiveExperience() {
  const { theme } = useTheme()
  const { content, toggleLocale } = useLocale()
  const t = content.immersive
  const narrative = useRef<HTMLElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [expandedBeat, setExpandedBeat] = useState<string | null>(null)
  const [inspectionProgress, setInspectionProgress] = useState(0)
  const [inspectionTarget, setInspectionTarget] = useState<TechnologyScreenTarget | null>(null)
  const [inspectionPlaying, setInspectionPlaying] = useState(false)
  const [notebookPlaying, setNotebookPlaying] = useState(true)
  const [inspectionMediaAuthorized, setInspectionMediaAuthorized] = useState(false)
  const [allowMotion, setAllowMotion] = useState(false)
  const { progress, reducedMotion, systemReducedMotion, visible, opacity, pose } = useCinematicProgress(narrative, allowMotion)
  const chapters = [{ id: 'inicio', label: 'ConectaSeguro' }, ...t.chapters, { id: 'projetos', label: t.projectsNav }, { id: 'contato', label: t.contactNav }]
  const active = chapters.findIndex(chapter => chapter.id === pose.beat.id)
  const controlsVisible = (visible || expandedBeat !== null) && !menuOpen && (expandedBeat !== null || pose.beat.id !== 'contato')
  const expanded = expandedBeat !== null
  const canExpand = surfaceForBeat(pose.beat.id, pose.local) !== null
  const explainShift = easeBetween(progress, 0.42, 0.47) * (1 - easeBetween(progress, 0.64, 0.69))
  const proofDock = easeBetween(progress, 0.15, 0.22) * (1 - easeBetween(progress, 0.4, 0.46))
  const closing = easeBetween(progress, 0.94, 0.98)
  const variables = {
    '--page-progress': progress, '--beat-progress': pose.local, '--cinema-cut': pose.occlusion,
    '--cinema-warm': pose.warm, '--proof-reveal': easeBetween(progress, pose.beat.start, pose.beat.start + 0.025),
    '--stage-left': `${12 - 35 * explainShift + 13 * proofDock - 12 * closing}vw`,
    '--stage-width': `${88 - 20 * proofDock + 12 * closing}vw`,
  } as CSSProperties

  useEffect(() => {
    if (!menuOpen) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.current?.querySelector<HTMLElement>('a, button')?.focus()
    return () => { document.body.style.overflow = old }
  }, [menuOpen])

  useEffect(() => {
    if (!expanded) return
    const close = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setExpandedBeat(null) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [expanded])

  useEffect(() => {
    if (!expanded) return
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = old }
  }, [expanded])

  function inspect(target: TechnologyScreenTarget) {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const autoplay = !reducedMotion && !connection?.saveData && !['2g', 'slow-2g'].includes(connection?.effectiveType || '')
    setInspectionTarget(target); setInspectionProgress(progress); setInspectionPlaying(target.id === 'notebook' ? notebookPlaying && autoplay : autoplay); setInspectionMediaAuthorized(autoplay); setExpandedBeat(pose.beat.id)
  }
  function toggleInspection() {
    if (expanded) { setExpandedBeat(null); return }
    inspect({ id: pose.beat.id === 'inicio' ? 'notebook' : surfaceForBeat(pose.beat.id, pose.local)! })
  }

  function closeMenu() { setMenuOpen(false); menuTrigger.current?.focus() }
  function menuKeys(event: KeyboardEvent) {
    if (event.key === 'Escape') { event.preventDefault(); closeMenu(); return }
    if (event.key !== 'Tab') return
    const controls = dialog.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled])')
    if (!controls?.length) return
    const first = controls[0]
    const last = controls[controls.length - 1]
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }

  return (
    <div className="tc-shell tc-cinematic-v3 tc-cinematic-v4 tc-cinematic-v5 tc-cinematic-v6 tc-cinematic-v7 tc-cinematic-v8 tc-cinematic-v9 tc-cinematic-v15" data-experience="cinematic-v9" data-processor-backdrop="persistent" data-active-beat={pose.beat.id} data-active-chapter={active} data-reduced-motion={reducedMotion} data-scene-ready={sceneReady} data-viewer-expanded={expanded} style={variables}>
      <header className="tc-header" inert={expanded}>
        <div className="header-brand-group">
          <Link href="/" aria-label="Riegos Dev" className="tc-brand"><BrandLogo /></Link>
          <InstagramLink />
        </div>
        <div className="tc-header-right">
          <ThemeToggle />
          <TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" ctaId="header_whatsapp" ctaLocation="desktop_header" aria-label={content.hero.ctaPrimary} className="tc-header-contact"><MessageCircle size={17} aria-hidden="true" /><span>{t.contactWord}</span></TrackedWhatsAppLink>
          <button ref={menuTrigger} type="button" className="tc-menu-toggle" aria-label={menuOpen ? t.closeMenu : t.openMenu} aria-expanded={menuOpen} aria-controls={menuOpen ? 'experience-navigation' : undefined} onClick={() => menuOpen ? closeMenu() : setMenuOpen(true)}>
            <span>{t.menuWord}</span><span className="tc-menu-lines" data-open={menuOpen} aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </header>

      <div className="tc-stage tc-cinematic-stage" style={{ display: menuOpen ? 'none' : undefined, opacity: expanded ? 1 : opacity }} inert={menuOpen || !expanded && opacity <= 0.2}>
        {(visible || expanded) && <TechnologyScene theme={theme} enableNotebookViewer companionReactLabel={t.surfaces.react} notebookPlaying={notebookPlaying} onToggleNotebookPlayback={() => { const next = !notebookPlaying; setNotebookPlaying(next); if (expanded && inspectionTarget?.id === 'notebook') setInspectionPlaying(next) }} progress={expanded ? inspectionProgress : progress} reducedMotion={reducedMotion} dragLabel={t.drag} resetLabel={t.reset} fallbackLabel={t.fallback} controlsPortalId="cinematic-scene-controls" onStatusChange={setSceneReady} expanded={expanded} inspectionTarget={inspectionTarget ?? undefined} inspectionPlaying={inspectionPlaying} inspectionMediaAuthorized={inspectionMediaAuthorized} inspectionLabel={t.surfaces.inspectionInstruction} inspectionPlayLabel={t.surfaces.inspectionPlay} inspectionPauseLabel={t.surfaces.inspectionPause} onToggleInspectionPlayback={() => { const next = !inspectionPlaying; setInspectionMediaAuthorized(true); setInspectionPlaying(next); if (inspectionTarget?.id === 'notebook') setNotebookPlaying(next) }} onInspect={inspect} expandLabel={t.surfaces.expand} collapseLabel={t.surfaces.collapse} onToggleExpanded={canExpand || expanded ? toggleInspection : undefined} motionLabel={allowMotion ? t.surfaces.reduceMotion : t.surfaces.enableMotion} motionEnabled={allowMotion} reducedStatusLabel={t.surfaces.reducedStatus} reactLabel={pose.beat.id === 'projetos' ? reducedMotion ? t.launch.enableReplay : t.launch.replay : t.surfaces.react} onMotionToggle={systemReducedMotion ? () => setAllowMotion(previous => !previous) : undefined} />}
      </div>
      <div id="cinematic-scene-controls" className="tc-controls-layer" hidden={!controlsVisible} inert={!controlsVisible} />

      <main ref={narrative} inert={menuOpen || expanded} className="tc-cinematic-narrative">
        <section id="inicio" className="tc-chapter tc-hero tc-cinematic-hero" data-cinematic-beat="inicio" data-immersive-hero>
          <div className="tc-copy tc-hero-copy" data-section-id="hero">
            <p className="tc-eyebrow"><span className="tc-label-line" />{t.eyebrow}</p>
            <h1>{t.title.map((line, index) => <span key={line}>{index > 0 && ' '}{line}</span>)}</h1>
            <p className="tc-description">{t.description.split(/(Conecta Seguro)/).map((part, index) => part === 'Conecta Seguro' ? <strong key={index}>{part}</strong> : part)}</p>
            <p className="tc-offer">{t.offer}</p>
            <div className="tc-hero-actions">
              <TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" ctaId="hero_whatsapp" ctaLocation="hero" className="tc-primary-link">{content.hero.ctaPrimary}<span aria-hidden="true" /></TrackedWhatsAppLink>
              <a href="#explicar" className="tc-text-link">{t.proofNav}<span aria-hidden="true" /></a>
            </div>
          </div>
          <ConectaHeroProof label={t.surfaces.notebookDemo} />
          <a href="#atender" className="tc-scroll-cue"><span aria-hidden="true" />{t.scroll}</a>
        </section>

        <ConectaGallery copy={t.surfaces} filmCopy={t.proof} activeBeat={pose.beat.id} progress={pose.local} reducedMotion={reducedMotion} sceneReady={sceneReady} />

        {t.chapters.filter(chapter => chapter.id !== 'atender').map((chapter, index) => (
          <section key={chapter.id} id={chapter.id} data-cinematic-beat={chapter.id} className={`tc-chapter tc-story tc-story-${index + 1}`}>
            <span id={chapter.alias} className="tc-anchor" />
            {index === 0 && <span id="sites-em-movimento" className="tc-anchor" />}
            <div className="tc-copy" data-section-id={chapter.id}>
              <p className="tc-eyebrow"><span className="tc-label-line" />{chapter.category}</p>
              <h2>{chapter.title}</h2>
              <p className="tc-description">{chapter.description}</p>
              <div id={`surface-${index === 0 ? 'printers' : 'restaurant'}-controls`} className="tc-inline-media-controls"><p className="tc-inline-media-label">{t.proof.cases[index].title}</p></div>
              <a href={index === 1 ? '#projetos' : '#construir'} className="tc-next-chapter">{index === 1 ? t.projectsNav : t.chapters[2].label}<span aria-hidden="true" /></a>
            </div>
            <SurfaceCase id={index === 0 ? 'printers' : 'restaurant'} title={t.proof.cases[index].title} label={index === 0 ? t.surfaces.printers : t.surfaces.restaurant} copy={t.proof} active={pose.beat.id === chapter.id} reducedMotion={reducedMotion} sceneReady={sceneReady} />
            <span className="tc-scene-index" aria-hidden="true">{String(index + 2).padStart(2, '0')}</span>
          </section>
        ))}

        <ConectaLaunchSection copy={{ ...t.launch, title: t.projectsTitle, description: t.projectsDescription }} proofCopy={t.proof} reducedMotion={reducedMotion} active={pose.beat.id === 'projetos'} />

        <section id="contato" className="tc-contact tc-cinematic-closing" data-cinematic-beat="contato">
          <span id="processo" className="tc-anchor" /><span id="diagnostico" className="tc-anchor" />
          <div className="tc-closing-copy" data-section-id="final_cta">
            <p className="tc-eyebrow">{t.footerNote}</p>
            <div className="tc-closing-logo"><BrandLogo /></div>
            <h2>{t.contactTitle}</h2>
            <div className="tc-contact-bottom">
              <div><p>{t.contactDescription}</p><TrackedWhatsAppLink href={projectWhatsAppHref} target="_blank" rel="noopener noreferrer" ctaId="final_whatsapp" ctaLocation="final_cta" className="tc-primary-link">{content.hero.ctaPrimary}<span aria-hidden="true" /></TrackedWhatsAppLink></div>
              <ol className="tc-process">{t.process.map(step => <li key={step}>{step}</li>)}</ol>
            </div>
          </div>
        </section>
        <SceneConnections rootRef={narrative} reducedMotion={reducedMotion} />
      </main>

      {visible && !expanded && pose.beat.id !== 'contato' && <nav className="tc-progress" aria-label={t.navigationLabel} inert={menuOpen}>
        {chapters.map((chapter, index) => <a key={chapter.id} href={`#${chapter.id}`} aria-label={chapter.label} aria-current={active === index ? 'step' : undefined} title={chapter.label}><span /></a>)}
        <span className="tc-progress-caption" aria-hidden="true">{String(active + 1).padStart(2, '0')} / 06</span>
      </nav>}

      <footer className="tc-footer" inert={menuOpen || expanded}>
        <div><BrandLogo /><p>{t.footerNote}</p></div>
        <nav aria-label={content.footer.legal.privacy}><Link href="/privacidade">{content.footer.legal.privacy}</Link><Link href="/termos">{content.footer.legal.terms}</Link><Link href="/exclusao-de-dados">{content.footer.legal.dataDeletion}</Link></nav>
        <p>© {new Date().getFullYear()} RiegosDev</p>
      </footer>

      {menuOpen && <div id="experience-navigation" ref={dialog} role="dialog" aria-modal="true" aria-label={t.menuLabel} className="tc-menu-overlay" onKeyDown={menuKeys}>
        <p className="tc-eyebrow">RiegosDev / {t.menuWord}</p>
        <nav>{t.chapters.map(chapter => <a key={chapter.id} href={`#${chapter.id}`} onClick={closeMenu}>{chapter.label}</a>)}<a href="#explicar" onClick={closeMenu}>{t.proofNav}</a><a href="#conecta-whatsapp" onClick={closeMenu}>ConectaSeguro</a><a href="#projetos" onClick={closeMenu}>{t.projectsNav}</a><a href="#contato" onClick={closeMenu}>{t.contactNav}</a></nav>
        <div className="tc-menu-bottom"><p>{t.footerNote}</p><button type="button" onClick={toggleLocale}>{t.language}</button></div>
      </div>}
    </div>
  )
}
