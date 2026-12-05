import { describe, expect, it, vi, afterEach } from 'vitest'
import { metadata } from '@/app/layout'
import { buildHomeJsonLd } from '@/lib/jsonLd'
import { trackEvent } from '@/lib/analytics'

afterEach(() => { history.replaceState(null, '', '/'); vi.restoreAllMocks() })

describe('SEO and campaign attribution', () => {
  it('keeps both authors, canonical URL and indexability', () => {
    expect(metadata.authors).toEqual([{ name: 'Tiago Riêgo' }, { name: 'Daniel Riêgo' }])
    expect(metadata.alternates?.canonical).toBe('https://riegosdev.cloud')
    expect(metadata.robots).toEqual({ index: true, follow: true })
    const graph = buildHomeJsonLd()['@graph']
    const page = graph.find(item => item['@type'] === 'WebPage')!
    expect(page).toHaveProperty('author', [
      { '@type': 'Person', name: 'Tiago Riêgo' },
      { '@type': 'Person', name: 'Daniel Riêgo' },
    ])
  })

  it('preserves all existing UTMs in analytics while removing sensitive query data', () => {
    history.replaceState(null, '', '/?utm_source=instagram&utm_medium=bio&utm_campaign=ponto&utm_content=header&utm_term=site&token=private&email=private#atender')
    const listener = vi.fn()
    window.addEventListener('riegosdev:analytics', listener)
    trackEvent('outbound_link_clicked', { destination_type: 'instagram' })
    window.removeEventListener('riegosdev:analytics', listener)
    const path = listener.mock.calls[0][0].detail.page_path
    expect(path).toBe('/?utm_source=instagram&utm_medium=bio&utm_campaign=ponto&utm_content=header&utm_term=site#atender')
  })
})
