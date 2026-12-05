/** One authority for all notebook/processor meshes, including the Ponto core. */
export function getHeroLayer(value: number): 'notebook' | 'processor' | 'none' {
  const p = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0
  return p < 0.17 ? 'notebook' : p < 0.215 ? 'processor' : 'none'
}
