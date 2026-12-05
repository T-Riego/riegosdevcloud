import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Header } from '@/components/layout/Header'
import { HeroSection } from '@/components/sections/HeroSection'
import { LocaleProvider } from '@/context/LocaleContext'

describe('home navigation', () => {
  it('offers the approved introduction and opens the project conversation directly', () => {
    render(<LocaleProvider><HeroSection /></LocaleProvider>)

    expect(screen.getByRole('heading', { level: 1, name: 'Sites, automações e sistemas sob medida' })).toBeVisible()
    const whatsapp = screen.getByRole('link', { name: 'Conversar no WhatsApp' })
    expect(whatsapp).toHaveAttribute('href', 'https://wa.me/5531988969661?text=Ol%C3%A1%21+Quero+conversar+sobre+um+projeto+com+a+Riegos+Dev.')
    expect(whatsapp).toHaveAttribute('target', '_blank')
    expect(screen.getByRole('link', { name: 'Ver sistemas e sites' })).toHaveAttribute('href', '#portfolio')
  })

  it('opens the mobile navigation and returns focus to its trigger on Escape', async () => {
    const user = userEvent.setup()
    render(<LocaleProvider><Header /></LocaleProvider>)

    const trigger = screen.getByRole('button', { name: 'Abrir menu' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')

    const menu = screen.getByRole('navigation', { name: 'Menu móvel' })
    const showcase = within(menu).getByRole('link', { name: 'Sistemas e sites' })
    expect(showcase).toHaveAttribute('href', '/#portfolio')
    await user.tab()
    expect(within(menu).getByRole('link', { name: 'O que fazemos' })).toHaveFocus()
    await user.keyboard('{Escape}')

    expect(menu).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveFocus()
  })
})
