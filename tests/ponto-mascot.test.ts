import { describe, expect, it } from 'vitest'
import { createPontoSymbol } from '@/components/experience/ponto-symbol'
import { getMascotPose } from '@/components/experience/ponto-mascot-pose'
import { createTechnologyAssembly } from '@/components/experience/technology-machine'

describe('the original Ponto becomes its own character', () => {
  it('unfolds a head, two expressive eyes, arms, hands and feet, then jumps with both shoes airborne', () => {
    const symbol = createPontoSymbol()
    symbol.setMorph(1, 0, 0, 0, 0)
    for (const name of ['character-eye-left', 'character-eye-right', 'character-mouth', 'character-arm-left', 'character-arm-right', 'character-hand-left', 'character-hand-right', 'ponto-support-left', 'ponto-support-right']) expect(symbol.group.getObjectByName(name)).toBeDefined()
    const dot = symbol.group.getObjectByName('ponto-dot')!
    const foot = symbol.group.getObjectByName('ponto-support-left')!
    const standing = foot.getWorldPosition(new (dot.position.constructor as typeof import('three').Vector3)()).y
    symbol.setMorph(1, 0, 0, 0, 0.45)
    expect(foot.getWorldPosition(dot.position.clone()).y).toBeGreaterThan(standing + 0.2)
    symbol.setMorph(0, 0, 0, 0, 0)
    expect(dot.position.length()).toBeLessThan(0.00001)
    symbol.dispose()
  })
  it('moves the six signals by clock without moving the intact body at a fixed scroll position', () => {
    const assembly = createTechnologyAssembly()
    const frame = { progress: 0, yaw: 0, pitch: 0, time: 0, animate: true, pointPulse: true }
    assembly.setFrame(frame)
    const rotation = assembly.group.rotation.clone()
    const position = assembly.group.position.clone()
    const packets: import('three').Object3D[] = []
    assembly.group.traverse(object => { if (object.name === 'symbol-signal-packet') packets.push(object) })
    expect(packets).toHaveLength(6)
    const initial = packets.map(packet => packet.position.clone())
    assembly.setFrame({ ...frame, time: 0.65 })
    expect(packets.every((packet, index) => packet.visible && packet.position.distanceTo(initial[index]) > 0.1)).toBe(true)
    expect(assembly.group.rotation.toArray()).toEqual(rotation.toArray())
    expect(assembly.group.position.toArray()).toEqual(position.toArray())
    assembly.setFrame({ ...frame, time: 2.6 })
    packets.forEach((packet, index) => expect(packet.position.distanceTo(initial[index])).toBeLessThan(0.00001))
    assembly.dispose()
  })
  it('moves the original disk, unfolds supports and returns exactly on reverse', () => {
    const symbol = createPontoSymbol()
    const disk = symbol.group.getObjectByName('ponto-dot')!
    const original = disk.position.clone()
    symbol.setMorph(1, 1, 0.2, 0)
    expect(disk.position.distanceTo(original)).toBeGreaterThan(0.2)
    expect(symbol.group.getObjectByName('ponto-support-right')?.scale.y).toBeGreaterThan(1)
    expect(symbol.group.getObjectByName('ponto-lens-iris')?.scale.x).toBeGreaterThan(0.5)
    symbol.setMorph(0, 0, 0, 0)
    expect(disk.position.distanceTo(original)).toBeLessThan(0.00001)
    expect(disk.rotation.y).toBe(0)
    symbol.dispose()
  })

  it('uses scroll for reversible morph and gesture, with idle pulse only while intact', () => {
    expect(getMascotPose(0).pulse).toBe(true)
    expect(getMascotPose(0).amount).toBe(0)
    const working = getMascotPose(0.3)
    expect(working.amount).toBe(1)
    expect(working.reach).toBeGreaterThan(0.5)
    expect(working.pulse).toBe(true)
    expect(getMascotPose(0).amount).toBe(0)
    expect(getMascotPose(0)).toEqual(getMascotPose(0))
    expect(getMascotPose(0, true).pulse).toBe(false)
  })
})
