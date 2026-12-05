import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@/context/LocaleContext'
import { ImmersiveExperience } from '@/components/experience/ImmersiveExperience'

vi.mock('@/components/experience/TechnologyScene', () => ({ TechnologyScene: () => <div /> }))

describe('the single Conecta operation journey', () => {
  it('opens with the approved automation copy and retains the custom-service support line', () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>), 'text/html')
    expect(doc.querySelectorAll('h1')).toHaveLength(1)
    expect(doc.querySelector('h1')?.textContent).toBe('Automatize seu atendimento.')
    const hero = doc.querySelector('#inicio')!
    expect(hero.textContent).toContain('ConectaSeguro')
    expect(hero.textContent).toContain('Sob medida para o seu negócio.')
    expect(hero.textContent).toContain('Com o Conecta Seguro, sua equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato ao próximo passo.')
    expect(hero.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    expect(hero.querySelectorAll('[data-hero-notebook] img')).toHaveLength(1)
    expect(doc.querySelectorAll('video[src], source')).toHaveLength(0)
  })

  it('merges service and operation before the real site cases and removes the repeated product from projects', () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>), 'text/html')
    expect([...doc.querySelectorAll('[data-cinematic-beat]')].map(element => element.getAttribute('data-cinematic-beat'))).toEqual(['inicio', 'atender', 'explicar', 'construir', 'projetos', 'contato'])
    expect(doc.querySelectorAll('#atender')).toHaveLength(1)
    expect(doc.querySelectorAll('#atender [data-surface-case]')).toHaveLength(2)
    expect(doc.querySelector('#projetos')?.querySelector('[data-project-scene="conectaseguro"]')).toBeNull()
    expect(doc.querySelector('#projetos')?.getAttribute('data-launch-scene')).toBe('conectaseguro')
    expect(doc.querySelector('#projetos')?.textContent).not.toMatch(/Car Fort|Serginho Barbosa/)
    expect(doc.querySelector('#conecta-whatsapp')).not.toBeNull()
    expect(doc.querySelector('#conecta-kanban')).not.toBeNull()
  })
})
