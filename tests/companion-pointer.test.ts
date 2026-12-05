import { expect, it } from 'vitest'
import { createCompanionPointer } from '@/components/experience/companion-pointer'

it('follows the page pointer without requiring a drag, with time-based damping and positive Y upward', () => {
  const pointer = createCompanionPointer()
  pointer.move(1000, 0, 1000, 800, 'mouse')
  const first = pointer.sample(0.1)
  expect(first.gazeX).toBeGreaterThan(0); expect(first.gazeX).toBeLessThan(1)
  expect(first.gazeY).toBeGreaterThan(0)
  const other = createCompanionPointer(); other.move(1000, 0, 1000, 800, 'mouse')
  for (let index = 0; index < 10; index++) other.sample(0.01)
  expect(other.sample(0).gazeX).toBeCloseTo(first.gazeX, 10)
})
it('releases joy on press, touch or exit and offers a static reduced-motion response', () => {
  const pointer = createCompanionPointer()
  pointer.move(500, 300, 1000, 800, 'mouse'); pointer.setHovered(true)
  expect(pointer.sample(1).hoverAmount).toBeGreaterThan(0.9)
  pointer.setPressed(true)
  expect(pointer.sample(1).hoverAmount).toBeLessThan(0.01)
  pointer.setPressed(false); pointer.setHovered(true)
  expect(pointer.sample(0, true)).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 1 })
  pointer.move(200, 200, 1000, 800, 'touch')
  expect(pointer.sample(0)).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 0 })
  pointer.move(900, 10, 1000, 800, 'mouse'); pointer.clear()
  expect(pointer.sample(1)).toEqual({ gazeX: 0, gazeY: 0, hoverAmount: 0 })
})
