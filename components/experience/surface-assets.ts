export type SurfaceId = 'printers' | 'restaurant' | 'conecta-whatsapp' | 'conecta-kanban'
export const SURFACE_ASSETS = {
  printers: { id: 'printers', src: '/Imagens/showreels/3d-printers-scrub.mp4', poster: '/Imagens/showreels/3d-printers-scrub.webp', fullSrc: '/Imagens/showreels/perse-3d.mp4', aspect: 9 / 16, width: 1.3, hasAudio: true },
  restaurant: { id: 'restaurant', src: '/Imagens/showreels/tour-restaurante-scrub.mp4', poster: '/Imagens/showreels/tour-restaurante-scrub.webp', fullSrc: '/Imagens/showreels/tour-restaurante.mp4', aspect: 9 / 16, width: 1.7, hasAudio: true },
  'conecta-whatsapp': { id: 'conecta-whatsapp', src: '/Imagens/showreels/conectaseguro-whatsapp-scrub.mp4', poster: '/Imagens/showreels/conectaseguro-whatsapp-scrub.webp', fullSrc: '/Imagens/showreels/conectaseguro-whatsapp-scrub.mp4', aspect: 4 / 3, width: 3.2, hasAudio: false },
  'conecta-kanban': { id: 'conecta-kanban', src: '/Imagens/showreels/conectaseguro-kanban-scrub.mp4', poster: '/Imagens/showreels/conectaseguro-kanban-scrub.webp', fullSrc: '/Imagens/showreels/conectaseguro-kanban-scrub.mp4', aspect: 16 / 9, width: 3.2, hasAudio: false },
} as const

export function surfaceForBeat(beat: string, local = 0): SurfaceId | null {
  return beat === 'inicio' ? 'conecta-kanban' : beat === 'atender' ? local < 0.5 ? 'conecta-whatsapp' : 'conecta-kanban' : beat === 'explicar' ? 'printers' : beat === 'construir' ? 'restaurant' : null
}
