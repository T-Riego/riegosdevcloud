import { afterEach, expect, it, vi } from 'vitest'
import { createCompanionVeil } from '@/components/experience/companion-veil'

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks() })
it('opens the decorative veil at the real actor position while keeping copy and controls intact', () => {
  document.body.innerHTML = '<section id="construir"><div class="tc-copy"><h2>Sua próxima ideia.</h2></div></section><section id="contato"><h2>Vamos conversar</h2><button>WhatsApp</button></section>'
  const copy = document.querySelector<HTMLElement>('.tc-copy')!, closing = document.querySelector<HTMLElement>('#contato')!
  vi.spyOn(copy, 'getBoundingClientRect').mockReturnValue({ left: 50, top: 100 } as DOMRect)
  vi.spyOn(closing, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 200 } as DOMRect)
  vi.spyOn(window, 'getComputedStyle').mockImplementation(element => ({ left: element === copy ? '-100px' : '0px', top: element === copy ? '-80px' : '0px' }) as CSSStyleDeclaration)
  const veil = createCompanionVeil()
  veil.update('construir', { left: 600, right: 680, top: 500, bottom: 574 }, true)
  expect(copy.style.getPropertyValue('--companion-veil-x')).toBe('690px')
  expect(copy.style.getPropertyValue('--companion-veil-y')).toBe('517px')
  expect(copy.style.getPropertyValue('--companion-veil-rx')).toBe('62px')
  veil.update('contato', { left: 1100, right: 1180, top: 580, bottom: 654 }, true)
  expect(copy.style.getPropertyValue('--companion-veil-rx')).toBe('')
  expect(closing.style.getPropertyValue('--companion-veil-x')).toBe('1140px')
  expect(closing.style.getPropertyValue('--companion-veil-y')).toBe('417px')
  expect(document.querySelectorAll('h2')).toHaveLength(2)
  expect(closing.querySelector('button')?.textContent).toBe('WhatsApp')
  veil.update('contato', null, false)
  expect(closing.style.getPropertyValue('--companion-veil-rx')).toBe('')
  veil.update('contato', { left: 1100, right: 1180, top: 580, bottom: 654 }, true)
  veil.dispose()
  expect(closing.style.getPropertyValue('--companion-veil-rx')).toBe('')
})
