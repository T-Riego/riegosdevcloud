export type TemporalSceneMark = { id: string; time: number; poster: string }
export const TEMPORAL_SCENES = {
  printers: {
    direction: 1 as const, duration: 16.625,
    scenes: [
      { id: 'printers-01', time: 2, poster: '/Imagens/showreels/scenes/printers-01.webp' },
      { id: 'printers-02', time: 7.167, poster: '/Imagens/showreels/scenes/printers-02.webp' },
      { id: 'printers-03', time: 10.833, poster: '/Imagens/showreels/scenes/printers-03.webp' },
      { id: 'printers-04', time: 14.458, poster: '/Imagens/showreels/scenes/printers-04.webp' },
      { id: 'printers-05', time: 16.167, poster: '/Imagens/showreels/scenes/printers-05.webp' },
    ],
  },
  restaurant: {
    direction: -1 as const, duration: 16.625,
    scenes: [
      { id: 'restaurant-01', time: 0.458, poster: '/Imagens/showreels/scenes/restaurant-01.webp' },
      { id: 'restaurant-02', time: 5.167, poster: '/Imagens/showreels/scenes/restaurant-02.webp' },
      { id: 'restaurant-03', time: 7.417, poster: '/Imagens/showreels/scenes/restaurant-03.webp' },
      { id: 'restaurant-04', time: 11.708, poster: '/Imagens/showreels/scenes/restaurant-04.webp' },
      { id: 'restaurant-05', time: 15.5, poster: '/Imagens/showreels/scenes/restaurant-05.webp' },
    ],
  },
}
