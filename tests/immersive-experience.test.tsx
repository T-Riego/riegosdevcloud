import { render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@/context/LocaleContext'
import { ImmersiveExperience } from '@/components/experience/ImmersiveExperience'
import { ptBR } from '@/lib/content/pt-BR'
import { en } from '@/lib/content/en'

vi.mock('@/components/experience/TechnologyScene', () => ({ TechnologyScene: () => <div aria-label="Interactive 3D scene" /> }))

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('a new interactive, cinematic RiegosDev', () => {
  it('places the Instagram profile after the brand and opens it in another tab', () => {
    render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const header = screen.getByRole('banner')
    const brand = within(header).getByRole('link', { name: 'Riegos Dev' })
    const instagram = within(header).getByRole('link', { name: 'Instagram · Riegos Dev' })
    expect(instagram).toHaveAttribute('href', 'https://www.instagram.com/riegosdev/')
    expect(instagram).toHaveAttribute('target', '_blank')
    expect(instagram).toHaveAttribute('rel', 'noopener noreferrer')
    expect(brand.nextElementSibling).toBe(instagram)
  })

  it('renders its new story and usable conversation before any 3D runtime', () => {
    const html = renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelector('h1')?.textContent).toBe(ptBR.immersive.title.join(' '))
    expect(doc.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    expect(doc.querySelector('a[href="#atender"]')).not.toBeNull()
    expect(doc.querySelector('#conecta-whatsapp [data-surface-case="conecta-whatsapp"]')).not.toBeNull()
    expect(doc.querySelector('#conecta-kanban [data-surface-case="conecta-kanban"]')).not.toBeNull()
    expect(doc.querySelector('[id="explicar"]')).not.toBeNull()
    expect(doc.querySelector('[id="construir"]')).not.toBeNull()
  })

  it('opens a full-screen navigation, translates it and returns focus with Escape', async () => {
    const user = userEvent.setup()
    render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const trigger = screen.getByRole('button', { name: 'Abrir navegação' })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Navegação RiegosDev' })
    expect(within(dialog).getByRole('link', { name: 'Atender' })).toHaveAttribute('href', '#atender')
    await user.click(within(dialog).getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(en.immersive.title.join(' '))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('replaces the lower showcase with one original Conecta launch and an accessible manual film', () => {
    const html = renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const launch = doc.querySelector('#projetos')!
    expect(launch.getAttribute('data-launch-scene')).toBe('conectaseguro')
    expect(launch.querySelector('[data-case-id="conecta-launch-film"]')).not.toBeNull()
    expect(launch.textContent).not.toMatch(/Car Fort|Serginho Barbosa/)
    expect(launch.querySelector('video[src]')).toBeNull()
    expect(launch.querySelector('video')?.getAttribute('preload')).toBe('none')
    expect(launch.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    expect(doc.querySelector('[role="tablist"]')).toBeNull()
  })

  it('names the real restaurant destination instead of an unavailable build action', async () => {
    render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'Abrir navegação' }))
    const menu = screen.getByRole('dialog', { name: 'Navegação RiegosDev' })
    expect(within(menu).getByRole('link', { name: 'Tour imersivo' })).toHaveAttribute('href', '#construir')
    expect(within(menu).queryByRole('link', { name: 'Construir' })).toBeNull()
  })
})
