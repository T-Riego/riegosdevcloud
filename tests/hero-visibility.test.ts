import { describe, expect, it } from 'vitest'
import { getHeroLayer } from '@/components/experience/hero-visibility'

describe('the physical notebook and processor share one exclusive cut', () => {
  it('gives the whole stage to exactly one object and reverses through the same gate', () => {
    for (const p of [0, 0.09, 0.12, 0.1299, 0.13, 0.16, 0.1699, 0.17, 0.2, 0.16, 0.09, 0]) {
      const layer = getHeroLayer(p)
      expect(layer).toBe(p < 0.17 ? 'notebook' : 'processor')
    }
    expect(getHeroLayer(0.3)).toBe('none')
    expect(getHeroLayer(Number.NaN)).toBe('notebook')
  })
})
