import { act, cleanup, fireEvent, render, waitFor, within } from '@testing-library/react'
import { renderToStaticMarkup } from 'react-dom/server'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProofFilms, type ProofCopy, type ProofFilm } from '@/components/experience/ProofFilms'
import { trackEvent } from '@/lib/analytics'
import { CinematicVideo } from '@/components/experience/CinematicVideo'

vi.mock('@/lib/analytics', () => ({ trackEvent: vi.fn(), trackWhatsAppClick: vi.fn() }))

const copy: ProofCopy = { eyebrow: 'Sites em movimento', title: 'Experiências reais.', description: 'Dois sites reais.', play: 'Assistir com som', pause: 'Pausar demonstração', originalLanguage: 'Demonstração original em português', cta: 'Quero um site para meu negócio', mute: 'Silenciar', sound: 'Ativar som', close: 'Fechar demonstração' }
const cases: ProofFilm[] = [
  { id: 'proof-perse3d', title: 'Perse 3D', description: 'Impressão 3D personalizada.', poster: '/Imagens/showreels/perse-3d.webp', previewSrc: '/Imagens/showreels/perse-3d-preview.mp4', fullSrc: '/Imagens/showreels/perse-3d.mp4' },
  { id: 'proof-restaurant', title: 'Tour imersivo de restaurante', description: 'Cardápio e reserva via WhatsApp.', poster: '/Imagens/showreels/tour-restaurante.webp', previewSrc: '/Imagens/showreels/tour-restaurante-preview.mp4', fullSrc: '/Imagens/showreels/tour-restaurante.mp4' },
]

let hidden: boolean
let playing: WeakMap<HTMLMediaElement, boolean>
let observers: Array<{ callback: IntersectionObserverCallback; targets: Element[] }>

function visible(id: string, ratio = 0.8) {
  act(() => {
    for (const observer of observers) for (const target of observer.targets) {
      if ((target as HTMLElement).dataset.caseId === id) observer.callback([{ target, isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry], {} as IntersectionObserver)
    }
  })
}

function frame(id: string) { return document.querySelector(`.tc-proof-media[data-case-id="${id}"]`)! as HTMLElement }
function video(id: string) { return frame(id).querySelector('video')! }

beforeEach(() => {
  vi.clearAllMocks()
  hidden = false
  playing = new WeakMap()
  observers = []
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden)
  Object.defineProperty(navigator, 'connection', { configurable: true, value: undefined })
  vi.stubGlobal('IntersectionObserver', class {
    entry: typeof observers[number]
    constructor(callback: IntersectionObserverCallback) { this.entry = { callback, targets: [] }; observers.push(this.entry) }
    observe(target: Element) { this.entry.targets.push(target) }
    disconnect() { this.entry.targets = [] }
  })
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(function (this: HTMLMediaElement) { return !playing.get(this) })
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    playing.set(this, true)
    this.dispatchEvent(new Event('play'))
    return Promise.resolve()
  })
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    const wasPlaying = playing.get(this)
    playing.set(this, false)
    if (wasPlaying) this.dispatchEvent(new Event('pause'))
  })
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  Object.defineProperties(HTMLDialogElement.prototype, {
    showModal: { configurable: true, value: vi.fn(function (this: HTMLDialogElement) { this.open = true; this.querySelector<HTMLButtonElement>('button')?.focus() }) },
    close: { configurable: true, value: vi.fn(function (this: HTMLDialogElement) { this.open = false; this.dispatchEvent(new Event('close')) }) },
  })
})

afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('cinematic proof media', () => {
  it('keeps the single manual video inside a closed SSR dialog with no source', () => {
    const html = renderToStaticMarkup(<CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} manualDialog />)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelectorAll('video')).toHaveLength(1)
    expect(doc.querySelector('dialog')?.hasAttribute('open')).toBe(false)
    expect(doc.querySelector('dialog video')).not.toBeNull()
    expect(doc.querySelector('video[src]')).toBeNull()
    expect(doc.querySelector('.tc-proof-media img')?.hasAttribute('hidden')).toBe(false)
  })

  it('opens the same manual video in a named dialog before assigning its source', async () => {
    render(<><div id="dialog-controls" /><CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} controlsPortalId="dialog-controls" manualDialog /></>)
    const dialog = document.querySelector('dialog')!
    const media = dialog?.querySelector('video')
    const button = within(document.getElementById('dialog-controls')!).getByRole('button', { name: copy.play })
    const show = vi.mocked(HTMLDialogElement.prototype.showModal)
    show.mockImplementationOnce(function (this: HTMLDialogElement) {
      expect(this.querySelector('video')).toBe(media)
      expect(media).not.toHaveAttribute('src')
      this.open = true
    })
    await userEvent.click(button)
    await waitFor(() => expect(within(document.body).getByRole('dialog', { name: cases[0].title })).toHaveAttribute('open'))
    expect(dialog.querySelector('video')).toBe(media)
    expect(media).toHaveAttribute('src', cases[0].fullSrc)
    expect(media).toHaveAttribute('controls')
    expect(media).toHaveFocus()
    expect(within(dialog).getByText(copy.originalLanguage)).toBeVisible()
    expect(media).toHaveAccessibleDescription(copy.originalLanguage)
    expect(frame(cases[0].id).querySelector('img')).not.toHaveAttribute('hidden')
  })

  it('pauses and restores the launching button after close or Escape without replacing the video', async () => {
    render(<CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} manualDialog />)
    const trigger = within(document.body).getByRole('button', { name: copy.play })
    await userEvent.click(trigger)
    const dialog = within(document.body).getByRole('dialog', { name: cases[0].title }) as HTMLDialogElement
    const media = dialog.querySelector('video')!
    await userEvent.click(within(dialog).getByRole('button', { name: copy.close }))
    expect(dialog.open).toBe(false)
    expect(media.paused).toBe(true)
    expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    expect(dialog.querySelector('video')).toBe(media)
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(dialog.open).toBe(false)
    expect(media.paused).toBe(true)
    expect(trigger).toHaveFocus()
  })

  it.each(['beat', 'hidden'])('closes a manual dialog on %s and never resumes it automatically', async reason => {
    const { rerender } = render(<CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} manualDialog />)
    await userEvent.click(within(document.body).getByRole('button', { name: copy.play }))
    const dialog = within(document.body).getByRole('dialog', { name: cases[0].title }) as HTMLDialogElement
    const media = dialog.querySelector('video')!
    const plays = vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length
    if (reason === 'beat') rerender(<CinematicVideo film={cases[0]} copy={copy} active={false} reducedMotion={false} autoplayPreview={false} manualDialog />)
    else { hidden = true; fireEvent(document, new Event('visibilitychange')) }
    expect(dialog.open).toBe(false)
    expect(media.paused).toBe(true)
    hidden = false
    fireEvent(document, new Event('visibilitychange'))
    rerender(<CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} manualDialog />)
    expect(dialog.open).toBe(false)
    expect(vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length).toBe(plays)
  })

  it('keeps an audio-free manual dialog silent and stops pending playback when unmounted', async () => {
    let finish!: () => void
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(function (this: HTMLMediaElement) { playing.set(this, true); return new Promise<void>(resolve => { finish = resolve }) })
    const { unmount } = render(<CinematicVideo film={{ ...cases[0], hasAudio: false }} copy={copy} active reducedMotion={false} autoplayPreview={false} manualDialog />)
    await userEvent.click(within(document.body).getByRole('button', { name: copy.play }))
    const dialog = within(document.body).getByRole('dialog', { name: cases[0].title }) as HTMLDialogElement
    const media = dialog.querySelector('video')!
    expect(media.muted).toBe(true)
    expect(within(dialog).queryByRole('button', { name: copy.sound })).toBeNull()
    expect(within(dialog).queryByRole('button', { name: copy.mute })).toBeNull()
    unmount()
    await act(async () => { finish(); await Promise.resolve() })
    expect(dialog.open).toBe(false)
    expect(media.paused).toBe(true)
    expect(media).not.toHaveAttribute('src')
  })

  it('portals manual controls into the copy area rather than over the physical frame', async () => {
    const { container } = render(<><div id="manual-controls" /><CinematicVideo film={cases[0]} copy={copy} active reducedMotion={false} autoplayPreview={false} controlsPortalId="manual-controls" /></>)
    const button = within(container).getByRole('button', { name: copy.play })
    await waitFor(() => expect(document.getElementById('manual-controls')).toContainElement(button))
    expect(button.closest('.tc-proof-player')).toBeNull()
    expect(container.querySelector('.tc-proof-media')?.querySelector('button')).toBeNull()
  })
  it('keeps a silent recorded surface silent on manual playback and exposes no sound toggle', async () => {
    render(<CinematicVideo film={{ ...cases[0], id: 'conecta-kanban', hasAudio: false }} copy={{ ...copy, play: 'Reproduzir demonstração' }} active reducedMotion={false} autoplayPreview={false} />)
    visible('conecta-kanban')
    expect(video('conecta-kanban')).not.toHaveAttribute('src')
    await userEvent.click(within(document.body).getByRole('button', { name: 'Reproduzir demonstração' }))
    await waitFor(() => expect(frame('conecta-kanban')).toHaveAttribute('data-media-state', 'playing'))
    expect(video('conecta-kanban').muted).toBe(true)
    expect(within(document.body).queryByRole('button', { name: copy.mute })).toBeNull()
    expect(within(document.body).queryByRole('button', { name: copy.sound })).toBeNull()
  })
  it('ships both cases, posters and direct WhatsApp links in SSR without MP4 sources', () => {
    const html = renderToStaticMarkup(<ProofFilms cases={cases} copy={copy} activeCase="inicio" reducedMotion={false} />)
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(doc.querySelectorAll('article[data-cinematic-beat]')).toHaveLength(2)
    expect(doc.querySelectorAll('video[src], source')).toHaveLength(0)
    expect(doc.querySelectorAll('img')).toHaveLength(2)
    expect(doc.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    expect(doc.body.textContent).toContain(copy.originalLanguage)
  })

  it('loads only a muted teaser after the current finite frame is at least 60 percent visible', async () => {
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    visible('proof-perse3d', 0.59)
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    visible('proof-perse3d', 0.8)
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-state', 'playing'))
    expect(video('proof-perse3d')).toHaveAttribute('src', cases[0].previewSrc)
    expect(video('proof-perse3d').muted).toBe(true)
    expect(video('proof-perse3d').loop).toBe(true)
    expect(video('proof-restaurant')).not.toHaveAttribute('src')
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('hands playback to the next dominant case and releases the previous teaser', async () => {
    const { rerender } = render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await waitFor(() => expect(video('proof-perse3d').paused).toBe(false))
    visible('proof-restaurant')
    rerender(<ProofFilms cases={cases} copy={copy} activeCase="proof-restaurant" reducedMotion={false} />)
    await waitFor(() => expect(video('proof-restaurant').paused).toBe(false))
    expect(video('proof-perse3d').paused).toBe(true)
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
  })

  it.each(['reduced-motion', 'save-data', '2g'])('does not request previews for %s', async (condition) => {
    if (condition !== 'reduced-motion') Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: condition === 'save-data', effectiveType: condition === '2g' ? '2g' : '4g' } })
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={condition === 'reduced-motion'} />)
    visible('proof-perse3d')
    await Promise.resolve()
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled()
  })

  it('loads the full original only after explicit sound opt-in and tracks that manual action', async () => {
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-mode', 'preview'))
    await userEvent.click(within(document.getElementById('proof-perse3d')!).getByRole('button', { name: copy.play }))
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-mode', 'full'))
    expect(video('proof-perse3d')).toHaveAttribute('src', cases[0].fullSrc)
    expect(video('proof-perse3d').muted).toBe(false)
    expect(video('proof-perse3d').controls).toBe(true)
    expect(video('proof-perse3d')).toHaveFocus()
    expect(trackEvent).toHaveBeenCalledWith('cta_clicked', { cta_id: 'proof_perse3d_play', cta_location: 'cinematic_proof', destination_type: 'video' })
    await userEvent.click(within(document.getElementById('proof-perse3d')!).getByRole('button', { name: copy.mute }))
    expect(video('proof-perse3d').muted).toBe(true)
  })

  it('pauses and aborts a teaser on hidden/offscreen and respects a manual pause', async () => {
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-state', 'playing'))
    hidden = true
    fireEvent(document, new Event('visibilitychange'))
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    hidden = false
    fireEvent(document, new Event('visibilitychange'))
    await waitFor(() => expect(video('proof-perse3d').paused).toBe(false))
    await userEvent.click(within(document.getElementById('proof-perse3d')!).getByRole('button', { name: copy.pause }))
    visible('proof-perse3d')
    await Promise.resolve()
    expect(video('proof-perse3d').paused).toBe(true)
  })

  it('leaves the poster and manual control usable when the browser refuses autoplay', async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValueOnce(new Error('NotAllowedError'))
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-state', 'blocked'))
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    expect(within(document.getElementById('proof-perse3d')!).getByRole('button', { name: copy.play })).toBeEnabled()
  })

  it('never resumes full audio automatically after a hidden tab or a different beat', async () => {
    const { rerender } = render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await userEvent.click(within(document.getElementById('proof-perse3d')!).getByRole('button', { name: copy.play }))
    await waitFor(() => expect(frame('proof-perse3d')).toHaveAttribute('data-media-state', 'playing'))
    const plays = vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length
    hidden = true
    fireEvent(document, new Event('visibilitychange'))
    expect(video('proof-perse3d').paused).toBe(true)
    hidden = false
    fireEvent(document, new Event('visibilitychange'))
    rerender(<ProofFilms cases={cases} copy={copy} activeCase="proof-restaurant" reducedMotion={false} />)
    rerender(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await Promise.resolve()
    expect(vi.mocked(HTMLMediaElement.prototype.play).mock.calls.length).toBe(plays)
    expect(frame('proof-perse3d')).toHaveAttribute('data-media-state', 'paused')
  })

  it('stops a teaser when an existing external demo begins playing', async () => {
    render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    await waitFor(() => expect(video('proof-perse3d').paused).toBe(false))
    const external = document.createElement('video')
    external.src = '/existing-demo.mp4'
    document.body.appendChild(external)
    await act(async () => { await external.play() })
    expect(video('proof-perse3d').paused).toBe(true)
    expect(video('proof-perse3d')).not.toHaveAttribute('src')
    visible('proof-perse3d')
    await Promise.resolve()
    expect(video('proof-perse3d').paused).toBe(true)
    external.remove()
  })

  it('discards pending playback and clears sources when the case unmounts', async () => {
    let finish!: () => void
    vi.mocked(HTMLMediaElement.prototype.play).mockImplementationOnce(() => new Promise<void>(resolve => { finish = resolve }))
    const { unmount } = render(<ProofFilms cases={cases} copy={copy} activeCase="proof-perse3d" reducedMotion={false} />)
    visible('proof-perse3d')
    const pending = video('proof-perse3d')
    expect(pending).toHaveAttribute('src', cases[0].previewSrc)
    unmount()
    await act(async () => { finish(); await Promise.resolve() })
    expect(pending).not.toHaveAttribute('src')
    expect(pending.isConnected).toBe(false)
  })
})
