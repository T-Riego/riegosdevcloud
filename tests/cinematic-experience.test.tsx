import { render, screen, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HeroSection } from '@/components/sections/HeroSection'
import { Header } from '@/components/layout/Header'
import { ServicesSection } from '@/components/sections/ServicesSection'
import { LocaleProvider } from '@/context/LocaleContext'

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
})
afterEach(() => vi.unstubAllGlobals())

describe('cinematic experience with immediate content', () => {
  it('offers native chapter links to every service, without an enter-screen gate', () => {
    render(<LocaleProvider><HeroSection /><ServicesSection /></LocaleProvider>)
    const chapters = screen.getByRole('navigation', { name: 'Explorar as soluções' })
    for (const [name, id, title] of [
      ['Atendimento inteligente', 'whatsapp', 'Atendimento com IA no WhatsApp'],
      ['Conteúdo e vídeo', 'videos', 'Vídeos que explicam e vendem enquanto você trabalha'],
      ['Plataformas e sites', 'sites', 'Site e página de vendas'],
    ]) {
      expect(within(chapters).getByRole('link', { name })).toHaveAttribute('href', `#servico-${id}`)
      expect(screen.getByRole('article', { name: title })).toHaveAttribute('id', `servico-${id}`)
    }
    expect(screen.getByRole('link', { name: 'Conversar no WhatsApp' })).toBeVisible()
  })

  it('includes the approved headline, conversation and chapters in server-rendered HTML', () => {
    const html = renderToStaticMarkup(<LocaleProvider><HeroSection /></LocaleProvider>)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelector('h1')?.textContent).toBe('Sites, automações e sistemas sob medida')
    expect(doc.querySelector('a[href^="https://wa.me/"]')?.textContent).toContain('Conversar no WhatsApp')
    expect(doc.querySelector('a[href="#servico-whatsapp"]')).not.toBeNull()
    expect(doc.querySelector('video,canvas,iframe')).toBeNull()
    expect(doc.querySelector('h1')?.closest('[hidden]')).toBeNull()
  })

  it('translates chapter navigation while keeping the same native destinations', async () => {
    render(<LocaleProvider><Header /><HeroSection /></LocaleProvider>)
    await userEvent.click(screen.getByRole('button', { name: 'EN' }))
    const chapters = screen.getByRole('navigation', { name: 'Explore our solutions' })
    expect(within(chapters).getByRole('link', { name: 'Intelligent service' })).toHaveAttribute('href', '#servico-whatsapp')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Websites, automation and custom systems')
  })
})
