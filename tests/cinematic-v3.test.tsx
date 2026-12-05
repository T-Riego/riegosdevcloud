import { render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@/context/LocaleContext'
import { ImmersiveExperience } from '@/components/experience/ImmersiveExperience'
import * as cinematicProgress from '@/components/experience/useCinematicProgress'
import { getCinematicPose } from '@/components/experience/experience-timeline'

vi.mock('@/components/experience/TechnologyScene', () => ({ TechnologyScene: () => <div aria-label="Optional WebGL scene" /> }))

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

function serverDocument() {
  return new DOMParser().parseFromString(renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>), 'text/html')
}

describe('the integrated cinematic delivery contract', () => {
  it('delivers the signature, concrete offer and conversation before the optional 3D runtime', () => {
    const doc = serverDocument()
    const hero = doc.querySelector('[data-immersive-hero]')!
    expect(doc.querySelectorAll('h1')).toHaveLength(1)
    expect(hero.querySelector('h1')?.textContent).toBe('Automatize seu atendimento.')
    expect(hero.textContent).toContain('Automações Riegos Dev')
    expect(hero.textContent).toContain('Sob medida para o seu negócio.')
    const explanation = 'Com o Conecta Seguro, sua equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato ao próximo passo.'
    expect(hero.textContent).toContain(explanation)
    expect(hero.textContent!.indexOf(explanation)).toBeLessThan(hero.textContent!.indexOf('Sob medida para o seu negócio.'))
    expect(hero.querySelector('a[href^="https://wa.me/"]')?.textContent).toContain('Conversar no WhatsApp')
    expect(hero.querySelector('a[href="#explicar"]')?.textContent).toContain('Ver sites em movimento')
    expect(hero.querySelector('video, canvas, iframe')).toBeNull()
    expect(doc.querySelector('button[aria-label="Ativar tema escuro"]')).not.toBeNull()
  })

  it('keeps the six merged narrative chapters in document order through projects and closing', () => {
    const doc = serverDocument()
    expect([...doc.querySelectorAll('[data-cinematic-beat]')].map(section => section.getAttribute('data-cinematic-beat'))).toEqual([
      'inicio', 'atender', 'explicar', 'construir', 'projetos', 'contato',
    ])
    expect(doc.querySelector('#sites-em-movimento')).not.toBeNull()
    expect(doc.querySelector('#portfolio')).not.toBeNull()
    expect(doc.querySelector('#servicos')).not.toBeNull()
  })

  it('places real sites inside their service chapters and both Conecta surfaces in one gallery without initial MP4 sources', () => {
    const doc = serverDocument()
    const cases = [...doc.querySelectorAll('[data-surface-case]')]
    expect(cases).toHaveLength(4)
    expect(doc.querySelector('#explicar [data-surface-case="printers"]')?.textContent).toContain('3D Printers')
    expect(doc.querySelector('#construir [data-surface-case="restaurant"]')?.textContent).toContain('Tour imersivo de restaurante')
    expect(doc.querySelector('#atender')?.querySelectorAll('[data-surface-case]')).toHaveLength(2)
    const aspects = { printers: 9 / 16, restaurant: 9 / 16, 'conecta-whatsapp': 4 / 3, 'conecta-kanban': 16 / 9 }
    for (const article of cases) {
      const poster = article.querySelector('img')!
      expect(Number(poster.getAttribute('width')) / Number(poster.getAttribute('height'))).toBe(aspects[article.getAttribute('data-surface-case') as keyof typeof aspects])
      expect(article.querySelector('video[src], source')).toBeNull()
      expect(article.querySelector('video')?.getAttribute('preload')).toBe('none')
    }
    expect(doc.querySelectorAll('#atender a[href^="https://wa.me/"]')).toHaveLength(2)
    expect(doc.querySelector('[data-case-id="proof-perse3d"]')).toBeNull()
  })

  it('finishes with the actual official logo and a usable WhatsApp CTA', () => {
    const doc = serverDocument()
    const closing = doc.querySelector('#contato')!
    expect(closing.querySelector('.tc-closing-logo img')?.getAttribute('src')).toBe('/marca/logo-riegos-dev-ponto-ink.svg')
    expect(closing.querySelector('.tc-closing-logo img')?.getAttribute('alt')).toBe('Riegos Dev')
    expect(closing.querySelector('h2')?.textContent).toContain('O que precisa se conectar')
    expect(closing.querySelector('a[href^="https://wa.me/"]')?.getAttribute('target')).toBe('_blank')
  })

  it('retracts the drag HUD during proof and projects and removes progress from the final conversation', () => {
    let progress = 0
    vi.spyOn(cinematicProgress, 'useCinematicProgress').mockImplementation(() => ({
      progress, reducedMotion: false, systemReducedMotion: false, visible: true, opacity: 1, pose: getCinematicPose(progress),
    }))
    const { container, rerender } = render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const controls = () => container.querySelector('#cinematic-scene-controls')!
    expect(controls()).not.toHaveAttribute('hidden')
    for (const position of [0.65, 0.77, 0.88]) {
      progress = position
      rerender(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
      expect(controls()).not.toHaveAttribute('hidden')
    }
    for (const position of [0.97]) {
      progress = position
      rerender(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
      expect(controls()).toHaveAttribute('hidden')
      expect(controls()).toHaveAttribute('inert')
    }
    expect(container.querySelector('nav.tc-progress')).toBeNull()
    expect(screen.getAllByRole('link', { name: /Conversar no WhatsApp/i }).length).toBeGreaterThan(0)
  })

  it('translates the experience while clearly retaining the original Portuguese demonstrations', async () => {
    render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const trigger = screen.getByRole('button', { name: 'Abrir navegação' })
    await userEvent.click(trigger)
    const menu = screen.getByRole('dialog', { name: 'Navegação RiegosDev' })
    expect(within(menu).getByRole('link', { name: 'Ver sites em movimento' })).toHaveAttribute('href', '#explicar')
    await userEvent.click(within(menu).getByRole('button', { name: 'English' }))
    await userEvent.keyboard('{Escape}')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Automate your customer service.')
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible()
    expect(screen.getByText('Built for your business.')).toBeVisible()
    expect(screen.getByText('Conecta Seguro', { selector: 'strong' }).closest('p')).toHaveTextContent('With Conecta Seguro, your team serves customers on WhatsApp and follows each conversation in the CRM, from the first contact to the next step.')
    expect(screen.getAllByText('Demo in Portuguese')).toHaveLength(4)
    expect(screen.getAllByRole('button', { name: 'Watch with sound' })).toHaveLength(2)
    expect(screen.queryByText(/demo in english/i)).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })
})
