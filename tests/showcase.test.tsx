import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { PortfolioSection } from '@/components/sections/PortfolioSection'
import { ServicesSection } from '@/components/sections/ServicesSection'
import { LocaleProvider } from '@/context/LocaleContext'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('lists the two sites with their own logos and direct links', () => {
  render(<LocaleProvider><PortfolioSection /></LocaleProvider>)

  expect(screen.getByRole('heading', { name: 'Conheça nossos sistemas e sites' })).toBeVisible()
  const carfort = within(screen.getByRole('article', { name: 'Car Fort Proteção Veicular' }))
  const serginho = within(screen.getByRole('article', { name: 'Serginho Barbosa' }))
  expect(carfort.getByRole('img', { name: 'Car Fort' })).toBeVisible()
  expect(carfort.getByRole('link', { name: /visitar site/i })).toHaveAttribute('href', 'https://car-fort-preview.vercel.app/')
  expect(serginho.getByRole('img', { name: 'Serginho Barbosa' })).toBeVisible()
  expect(serginho.getByRole('link', { name: /visitar site/i })).toHaveAttribute('href', 'https://t-riego.github.io/serginho-preview/')
})

it('autoplays the visible service video and pauses it when the ConectaSeguro demo starts', async () => {
  let intersect: IntersectionObserverCallback
  vi.stubGlobal('IntersectionObserver', class {
    constructor(callback: IntersectionObserverCallback) { intersect = callback }
    observe() {}
    disconnect() {}
  })
  vi.stubGlobal('matchMedia', () => new EventTarget())
  const playing = new Set<HTMLMediaElement>()
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function (this: HTMLMediaElement) {
    return !playing.has(this)
  })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    playing.add(this)
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    if (playing.delete(this)) this.dispatchEvent(new Event('pause'))
  })

  render(<LocaleProvider><ServicesSection /><PortfolioSection /></LocaleProvider>)
  const service = screen.getByLabelText('Vídeos que explicam e vendem enquanto você trabalha', { selector: 'video' }) as HTMLVideoElement
  const demo = screen.getByLabelText('Demonstração do ConectaSeguro', { selector: 'video' }) as HTMLVideoElement
  expect(demo).not.toHaveAttribute('src')
  act(() => intersect([{ isIntersecting: true, intersectionRatio: 0.8 }] as IntersectionObserverEntry[], {} as IntersectionObserver))
  expect(service.paused).toBe(false)
  expect(service.muted).toBe(true)

  await userEvent.click(screen.getByRole('button', { name: 'Assistir à demonstração' }))
  expect(demo).toHaveAttribute('src', '/Imagens/vitrine/conectaseguro-demo.mp4')
  expect(demo.paused).toBe(false)
  expect(service.paused).toBe(true)
})
