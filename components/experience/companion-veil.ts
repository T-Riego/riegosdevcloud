type Bounds = { left: number; right: number; top: number; bottom: number }
const properties = ['--companion-veil-x', '--companion-veil-y', '--companion-veil-rx', '--companion-veil-ry']

/** Open only decorative ink-free veils, leaving the narrative and its hit targets intact. */
export function createCompanionVeil(scope: ParentNode = document) {
  let active: HTMLElement | null = null
  const reset = () => { properties.forEach(property => active?.style.removeProperty(property)); active = null }
  return {
    update(beat: string, bounds: Bounds | null, visible: boolean) {
      const selector = beat === 'contato' ? '#contato' : beat === 'construir' ? '#construir .tc-copy' : null
      const next = selector ? scope.querySelector<HTMLElement>(selector) : null
      if (next !== active) { reset(); active = next }
      if (!active || !visible || !bounds || !Object.values(bounds).every(Number.isFinite)) { reset(); return }
      const rect = active.getBoundingClientRect(), pseudo = window.getComputedStyle(active, '::before')
      const x = (bounds.left + bounds.right) / 2 - rect.left - (Number.parseFloat(pseudo.left) || 0)
      const y = (bounds.top + bounds.bottom) / 2 - rect.top - (Number.parseFloat(pseudo.top) || 0)
      const values = [x, y, (bounds.right - bounds.left) / 2 + 22, (bounds.bottom - bounds.top) / 2 + 22]
      properties.forEach((property, index) => {
        const value = `${+values[index].toFixed(1)}px`
        if (active!.style.getPropertyValue(property) !== value) active!.style.setProperty(property, value)
      })
    },
    reset, dispose: reset,
  }
}
