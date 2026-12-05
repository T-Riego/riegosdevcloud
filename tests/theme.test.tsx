import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToStaticMarkup } from 'react-dom/server'
import { runInNewContext } from 'node:vm'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@/context/LocaleContext'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { BrandLogo } from '@/components/ui/BrandLogo'
import { THEME_BOOTSTRAP, THEME_STORAGE_KEY } from '@/lib/theme'

function Controls() { return <LocaleProvider><ThemeToggle /><BrandLogo /></LocaleProvider> }
beforeEach(() => { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light'; localStorage.clear() })
afterEach(() => { vi.restoreAllMocks(); document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'light' })

it('renders a stable light default on the server even when the browser has saved dark', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(<Controls />), 'text/html')
  expect(doc.querySelector('button')?.getAttribute('aria-label')).toBe('Ativar tema escuro')
  expect(doc.querySelector('img')?.getAttribute('src')).toBe('/marca/logo-riegos-dev-ponto-ink.svg')
})
it('switches accessibly, persists the choice and changes only the wordmark color variant', async () => {
  const user = userEvent.setup()
  render(<Controls />)
  const button = screen.getByRole('button', { name: 'Ativar tema escuro' })
  await user.click(button)
  expect(button).toHaveFocus()
  expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toHaveAttribute('aria-pressed', 'true')
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  expect(document.documentElement.style.colorScheme).toBe('dark')
  expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  expect(screen.getByRole('img', { name: 'Riegos Dev' })).toHaveAttribute('src', '/marca/logo-riegos-dev-ponto.svg')
  await user.keyboard(' ')
  expect(button).toHaveAttribute('aria-pressed', 'false')
  expect(document.documentElement).toHaveAttribute('data-theme', 'light')
})
it('restores a saved choice and synchronizes a change from another tab', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')
  render(<Controls />)
  expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toBeVisible()
  act(() => { localStorage.setItem(THEME_STORAGE_KEY, 'light'); fireEvent(window, new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'light' })) })
  expect(screen.getByRole('button', { name: 'Ativar tema escuro' })).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByRole('img', { name: 'Riegos Dev' })).toHaveAttribute('src', '/marca/logo-riegos-dev-ponto-ink.svg')
})
it('keeps the switch usable when saving the preference fails', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  render(<Controls />)
  await userEvent.click(screen.getByRole('button', { name: 'Ativar tema escuro' }))
  expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toBeVisible()
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
})
it('applies only validated preferences before paint and falls back to light', () => {
  localStorage.setItem(THEME_STORAGE_KEY, 'dark')
  runInNewContext(THEME_BOOTSTRAP, { document, localStorage })
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
  localStorage.setItem(THEME_STORAGE_KEY, 'unexpected')
  runInNewContext(THEME_BOOTSTRAP, { document, localStorage })
  expect(document.documentElement).toHaveAttribute('data-theme', 'light')
})
