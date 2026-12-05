export type CompanionPointerSample = { gazeX: number; gazeY: number; hoverAmount: number; pointerPresent?: boolean }
const clamp = (value: number) => Math.max(-1, Math.min(1, Number.isFinite(value) ? value : 0))
/** Passive input only. The existing scene owns the clock and pointer routing. */
export function createCompanionPointer() {
  let x = 0, y = 0, present = false, hovered = false, pressed = false
  const current: CompanionPointerSample = { gazeX: 0, gazeY: 0, hoverAmount: 0 }
  const clear = () => { x = y = 0; present = hovered = pressed = false; current.gazeX = current.gazeY = current.hoverAmount = 0 }
  return {
    get pointer() { return { x, y, present, pressed } },
    move(clientX: number, clientY: number, width: number, height: number, type: string) {
      if (type !== 'mouse') { clear(); return }
      x = clamp(clientX / Math.max(1, width) * 2 - 1); y = clamp(1 - clientY / Math.max(1, height) * 2); present = true
    },
    setHovered(value: boolean) { hovered = value },
    setPressed(value: boolean) { pressed = value },
    clear,
    sample(seconds: number, reducedMotion = false, enabled = true): CompanionPointerSample {
      if (!enabled) { clear(); return { ...current } }
      const blend = reducedMotion ? 1 : 1 - Math.exp(-7 * Math.max(0, Number.isFinite(seconds) ? seconds : 0))
      current.gazeX += ((reducedMotion ? 0 : x) - current.gazeX) * blend
      current.gazeY += ((reducedMotion ? 0 : y) - current.gazeY) * blend
      current.hoverAmount += ((hovered && !pressed ? 1 : 0) - current.hoverAmount) * blend
      return { ...current }
    },
  }
}
