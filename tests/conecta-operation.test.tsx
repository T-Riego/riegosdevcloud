import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Mesh, PerspectiveCamera, Texture, TextureLoader, type BufferGeometry, type Material } from 'three'
import { ConectaGallery } from '@/components/experience/ConectaGallery'
import { createConectaOperationRig } from '@/components/experience/conecta-operation-rig'
import { createVideoSurface } from '@/components/experience/video-surface'
import { SURFACE_ASSETS } from '@/components/experience/surface-assets'
import { ptBR } from '@/lib/content/pt-BR'
import { fitProjectedObject, projectedBounds } from '@/components/experience/projected-frame'

vi.mock('@/components/experience/SurfaceCase', () => ({ SurfaceCase: ({ id, active }: { id: string; active: boolean }) => <div data-surface-case={id} data-active={active} /> }))
vi.mock('@/components/analytics/TrackedWhatsAppLink', () => ({ TrackedWhatsAppLink: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a> }))
const copy = { ...ptBR.immersive.surfaces, galeriaTitle: 'Uma operação conectada.', galeriaDescription: 'Do primeiro contato ao acompanhamento.' }
const galleryProps = { copy, filmCopy: ptBR.immersive.proof, activeBeat: 'atender', reducedMotion: false, sceneReady: true }
afterEach(() => vi.restoreAllMocks())

function fixture() {
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {})
  const host = document.createElement('div')
  const whatsapp = createVideoSurface(host, SURFACE_ASSETS['conecta-whatsapp'], () => {})
  const kanban = createVideoSurface(host, SURFACE_ASSETS['conecta-kanban'], () => {})
  vi.spyOn(whatsapp, 'update'); vi.spyOn(kanban, 'update')
  vi.spyOn(whatsapp, 'dispose'); vi.spyOn(kanban, 'dispose')
  const invalidate = vi.fn()
  const image = document.createElement('img')
  image.width = image.height = 1000
  const texture = new Texture<HTMLImageElement>(image)
  const load = vi.spyOn(TextureLoader.prototype, 'load').mockImplementation(() => texture)
  const rig = createConectaOperationRig(host, { surfaces: { whatsapp, kanban }, image: '/Imagens/vitrine/conectaseguro.png', invalidate })
  return { host, whatsapp, kanban, rig, load, texture, invalidate, cleanup() { rig.dispose(); whatsapp.dispose(); kanban.dispose() } }
}

describe('one ConectaSeguro operation', () => {
  it('has one Atender beat, ordered WhatsApp/Kanban cases and preserved deep links', () => {
    const { container } = render(<ConectaGallery {...galleryProps} progress={0.2} />)
    expect(container.querySelectorAll('[data-cinematic-beat]')).toHaveLength(1)
    expect(container.querySelector('[data-cinematic-beat]')).toHaveAttribute('id', 'atender')
    expect(container.querySelector('#conectaseguro')).not.toBeNull()
    expect(container.querySelectorAll('#conecta-whatsapp, #conecta-kanban')).toHaveLength(2)
    expect([...container.querySelectorAll('[data-surface-case]')].map(el => el.getAttribute('data-surface-case'))).toEqual(['conecta-whatsapp', 'conecta-kanban'])
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(copy.galeriaTitle)
    expect(screen.getAllByText(copy.galeriaDescription)).toHaveLength(1)
    expect(container.querySelectorAll('a[href^="https://wa.me/"]')).toHaveLength(2)
  })
  it('hands the focus from WhatsApp to Kanban at the midpoint and disables both outside Atender', () => {
    const { container, rerender } = render(<ConectaGallery {...galleryProps} progress={0.49} />)
    const states = () => [...container.querySelectorAll('[data-surface-case]')].map(el => el.getAttribute('data-active'))
    expect(states()).toEqual(['true', 'false'])
    rerender(<ConectaGallery {...galleryProps} progress={0.5} />)
    expect(states()).toEqual(['false', 'true'])
    rerender(<ConectaGallery {...galleryProps} progress={0.8} activeBeat="explicar" />)
    expect(states()).toEqual(['false', 'false'])
  })
  it('borrows exactly two existing decoders and never updates or disposes them', () => {
    const f = fixture()
    expect(f.host.querySelectorAll('video')).toHaveLength(2)
    expect(f.rig.group.getObjectByName('video-surface-conecta-whatsapp')).toBe(f.whatsapp.group)
    expect(f.rig.group.getObjectByName('video-surface-conecta-kanban')).toBe(f.kanban.group)
    f.rig.group.visible = false
    f.rig.setFrame({ progress: 0.1, yaw: 0, pitch: 0 }, 1.6)
    f.rig.dispose(); f.rig.dispose()
    expect(f.whatsapp.update).not.toHaveBeenCalled(); expect(f.kanban.update).not.toHaveBeenCalled()
    expect(f.whatsapp.dispose).not.toHaveBeenCalled(); expect(f.kanban.dispose).not.toHaveBeenCalled()
    expect(f.host.querySelectorAll('video')).toHaveLength(2)
    f.cleanup()
  })
  it('changes screen focus with scroll without the rejected flat car cover and keeps mobile media readable', () => {
    const f = fixture()
    f.rig.group.visible = true
    const camera = new PerspectiveCamera(36, 0.58, 0.05, 50)
    camera.add(f.rig.group)
    expect(f.rig.group.getObjectByName('conecta-operation-brand')?.position.z).toBeLessThan(0)
    const ratios: number[] = []
    for (const progress of [0, 1]) {
      f.rig.setFrame({ progress, yaw: 0, pitch: 0 }, 0.58)
      expect(f.rig.group.getObjectByName('conecta-operation-brand')?.visible).toBe(false)
      const primary = progress === 0 ? f.whatsapp.group : f.kanban.group
      const secondary = progress === 0 ? f.kanban.group : f.whatsapp.group
      expect(primary.scale.x).toBeGreaterThan(secondary.scale.x)
      f.rig.group.position.set(0, -0.15, -8.8); f.rig.group.scale.setScalar(1)
      fitProjectedObject(f.rig.group, camera, { left: 0.045, right: 0.955, top: 0.045, bottom: 0.94 })
      const all = projectedBounds(f.rig.group, camera), focus = projectedBounds(primary, camera)
      ratios.push((focus.right - focus.left) / (all.right - all.left))
    }
    expect(ratios.every(ratio => ratio > 0.7)).toBe(true)
    f.rig.setFrame({ progress: 0.5, yaw: 0.4, pitch: 0.1 }, 1.6)
    expect(f.rig.group.rotation.y).toBeCloseTo(0.4)
    f.cleanup()
  })
  it('never fetches the retired flat car cover and releases owned geometry only once', () => {
    const f = fixture()
    expect(f.load).not.toHaveBeenCalled()
    f.rig.group.visible = false; f.rig.setFrame({ progress: 0, yaw: 0, pitch: 0 }, 1.6)
    expect(f.load).not.toHaveBeenCalled()
    f.rig.group.visible = true; f.rig.setFrame({ progress: 0.2, yaw: 0, pitch: 0 }, 1.6)
    expect(f.load).not.toHaveBeenCalled()
    expect(f.invalidate).not.toHaveBeenCalled()
    const owned = new Set<BufferGeometry | Material>()
    for (const node of f.rig.group.children) if (node instanceof Mesh) { owned.add(node.geometry); for (const material of Array.isArray(node.material) ? node.material : [node.material]) owned.add(material) }
    const counts = new Map<object, number>()
    owned.forEach(resource => resource.addEventListener('dispose', () => counts.set(resource, (counts.get(resource) || 0) + 1)))
    const textureDispose = vi.spyOn(f.texture, 'dispose')
    f.rig.dispose(); f.rig.dispose()
    expect(counts.size).toBe(owned.size)
    expect([...counts.values()].every(count => count === 1)).toBe(true)
    expect(textureDispose).not.toHaveBeenCalled()
    expect(f.whatsapp.dispose).not.toHaveBeenCalled()
    f.cleanup()
    f.texture.dispose()
  })
})
