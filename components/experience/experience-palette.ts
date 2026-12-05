import type { ExperienceTheme } from '@/lib/theme'

const palettes = Object.freeze({
  light: Object.freeze({
    background: '#f6f4ef', fog: '#f6f4ef', floorCold: '#efece5', floorWarm: '#eee5d8',
    structure: '#aab2b0', metal: '#7b8c94', ink: '#35434b', glass: '#9ab7bc', screen: '#d8dfdc',
    machineGraphite: '#eee9e0', machineAluminium: '#e2ddd5', machineCarbon: '#dcd6cb',
    pcb: '#fbf6ee', trace: '#b0a89c', flow: '#ca4d25', pulse: '#b8441c', engraving: '#a89d8e', panelInk: '#70675b',
    processorCap: '#ff713d', backdropOpacity: 0.4,
  }),
  dark: Object.freeze({
    background: '#030406', fog: '#06090d', floorCold: '#040609', floorWarm: '#100a06',
    structure: '#121b22', metal: '#8ca3ae', ink: '#91aab8', glass: '#527a91', screen: '#07121b',
    machineGraphite: '#192026', machineAluminium: '#9ba9b2', machineCarbon: '#080f14',
    pcb: '#0c2427', trace: '#598e82', flow: '#ff8c54', pulse: '#ffbd72', engraving: '#adc1ca', panelInk: '#d9e5e8',
    processorCap: '#ff713d', backdropOpacity: 1,
  }),
})

/** Stable, allocation-free palette lookup. Only procedural scenery consumes it. */
export function getExperiencePalette(theme: ExperienceTheme = 'light') { return palettes[theme] }
