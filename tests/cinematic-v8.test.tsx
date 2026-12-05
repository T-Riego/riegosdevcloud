import { act, fireEvent, render } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LocaleProvider } from '@/context/LocaleContext'
import { ImmersiveExperience } from '@/components/experience/ImmersiveExperience'
import * as progressHook from '@/components/experience/useCinematicProgress'
import { getCinematicPose } from '@/components/experience/experience-timeline'

vi.mock('@/components/experience/TechnologyScene', () => ({ TechnologyScene: ({ progress, expanded, onToggleExpanded }: { progress: number; expanded: boolean; onToggleExpanded: () => void }) => <div data-inspection-progress={progress} data-inspecting={String(expanded)}><button onClick={onToggleExpanded}>Inspect physical screen</button></div> }))
beforeEach(() => {
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: false }))
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
})
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('V8 remains an accessible page while its physical scene changes', () => {
  it('ships one notebook fallback, the existing copy and the original launch film without eager media', () => {
    const doc = new DOMParser().parseFromString(renderToStaticMarkup(<LocaleProvider><ImmersiveExperience /></LocaleProvider>), 'text/html')
    expect(doc.querySelector('[data-experience="cinematic-v9"]')).not.toBeNull()
    expect(doc.querySelectorAll('#inicio [data-hero-notebook] img')).toHaveLength(1)
    expect(doc.querySelector('#projetos h2')?.textContent).toBe('Tecnologia que sai da tela.')
    expect(doc.querySelector('#projetos [data-case-id="conecta-launch-film"]')).not.toBeNull()
    expect(doc.querySelectorAll('video')).toHaveLength(5)
    expect(doc.querySelectorAll('video[src],source')).toHaveLength(0)
  })
  it('holds the inspected pose until explicit close even when the underlying chapter progress changes', () => {
    let progress = 0.03
    vi.spyOn(progressHook, 'useCinematicProgress').mockImplementation(() => ({ progress, reducedMotion: false, systemReducedMotion: false, visible: true, opacity: 1, pose: getCinematicPose(progress) }))
    const { container, rerender } = render(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    fireEvent.click(container.querySelector('[data-inspection-progress] button')!)
    expect(document.body.style.overflow).toBe('hidden')
    progress = 0.7
    rerender(<LocaleProvider><ImmersiveExperience /></LocaleProvider>)
    expect(container.querySelector('[data-inspection-progress]')).toHaveAttribute('data-inspection-progress', '0.03')
    expect(container.querySelector('[data-inspecting]')).toHaveAttribute('data-inspecting', 'true')
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
    expect(container.querySelector('[data-inspection-progress]')).toHaveAttribute('data-inspection-progress', '0.7')
    expect(document.body.style.overflow).toBe('')
  })
})
