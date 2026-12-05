import { AnimationMixer, LoopOnce, LoopRepeat, MathUtils, type AnimationAction, type AnimationClip, type Object3D } from 'three'

export type CompanionStage = 'hero' | 'statement' | 'conecta' | 'win' | 'android' | 'features' | 'projects' | 'final'
export type CompanionAnimationFrame = { time: number; reaction: number; reactionIndex?: number; stage?: CompanionStage; gazeX?: number; gazeY?: number; pointerPresent?: boolean; follow?: number; reducedMotion: boolean; releaseEnabled?: boolean }
export const NOTIFY_RELEASE_TIME = 2.125
const looping = new Set(['idle', 'interact', 'connecting', 'processing'])
const clicks = ['notify', 'interact', 'success', 'connected'] as const
const stages = {
  hero: { yaw: 0.12, pitch: 0.14, follow: 1, bob: 0.05, arrive: '' },
  statement: { yaw: 0.08, pitch: 0.07, follow: 0.66, bob: 0.012, arrive: 'look-right' },
  conecta: { yaw: 0.08, pitch: 0.07, follow: 0.66, bob: 0.012, arrive: 'look-left' },
  win: { yaw: 0.08, pitch: 0.07, follow: 0.66, bob: 0.012, arrive: 'look-right' },
  android: { yaw: 0.08, pitch: 0.07, follow: 0.66, bob: 0.012, arrive: 'look-left' },
  features: { yaw: 0.08, pitch: 0.07, follow: 0.66, bob: 0.012, arrive: 'look-right' },
  projects: { yaw: 0.08, pitch: 0.08, follow: 0.66, bob: 0.022, arrive: 'look-left' },
  final: { yaw: -0.18, pitch: 0.1, follow: 1, bob: 0.05, arrive: 'success' },
} as const
const finite = (value: number | undefined, fallback = 0) => Number.isFinite(value) ? value! : fallback

/** Same clip loops, transitions and integration constants as the frozen official source. No clock of its own. */
export function createCompanionAnimation(root: Object3D, clips: readonly AnimationClip[], random: () => number = Math.random) {
  const mixer = new AnimationMixer(root), actions = new Map<string, AnimationAction>()
  for (const clip of clips) {
    const action = mixer.clipAction(clip)
    if (looping.has(clip.name)) action.setLoop(LoopRepeat, Infinity)
    else { action.setLoop(LoopOnce, 1); action.clampWhenFinished = true }
    actions.set(clip.name, action)
  }
  if (!actions.has('idle')) throw new Error('Missing Ponto idle clip')
  let current = 'idle', gesture = false, stage: CompanionStage = 'hero', lastStage: CompanionStage | undefined
  let previousTime: number | undefined, lastCounter: number | undefined, legacyReaction = 0, nextNudge = Infinity, releaseArmed = 0
  let yaw = 0, pitch = 0, lookX = 0, lookY = 0, jump = 0, jumpV = 0, squash = 0, squashV = 0
  let shifted = false, shiftX = 0, shiftY = 0, velocityX = 0, lean = 0
  let reduced = false
  const roll = () => MathUtils.clamp(finite(random()), 0, 0.999999)
  function play(name: string, duration = 0.35, once = false) {
    const action = actions.get(name), old = actions.get(current)
    if (!action || action === old && looping.has(name) && !once) return
    releaseArmed = 0
    action.setLoop(once || !looping.has(name) ? LoopOnce : LoopRepeat, once || !looping.has(name) ? 1 : Infinity)
    action.clampWhenFinished = once || !looping.has(name)
    action.reset().setEffectiveWeight(1); action.enabled = true
    if (old && old !== action) action.crossFadeFrom(old, duration, false)
    action.play(); current = name; gesture = once || !looping.has(name)
  }
  const finished = (event: { action: AnimationAction }) => { if (event.action === actions.get(current) && gesture) play('idle', 0.45) }
  mixer.addEventListener('finished', finished)
  actions.get('idle')!.play(); mixer.update(0)
  return {
    sample(next: CompanionAnimationFrame, bodyHeight: number) {
      const clock = Math.max(0, finite(next.time)), dt = previousTime === undefined ? 1 / 60 : Math.min(0.05, Math.max(0, clock - previousTime))
      previousTime = clock
      const counter = Math.max(0, Math.trunc(finite(next.reactionIndex)))
      if (lastCounter === undefined) { lastCounter = counter; legacyReaction = next.reaction }
      if (next.releaseEnabled === false) releaseArmed = 0
      stage = next.stage || 'hero'
      const pose = stages[stage], follow = MathUtils.clamp(finite(next.follow, pose.follow), 0, 1)
      if (next.reducedMotion) {
        if (!reduced) { mixer.stopAllAction(); actions.get('idle')!.reset().play(); mixer.update(0); current = 'idle'; gesture = false }
        reduced = true; releaseArmed = 0; jump = jumpV = squash = squashV = lookX = lookY = velocityX = lean = 0; yaw = pose.yaw; pitch = pose.pitch; shifted = false
        lastCounter = Math.max(0, finite(next.reactionIndex)); legacyReaction = next.reaction
        return { yaw, pitch, lookX, lookY, shiftX: 0, shiftY: 0, roll: 0, squash: 0, clip: current, gesture, click: false, clipTime: 0, release: null }
      }
      reduced = false
      const pointer = next.pointerPresent ?? (next.gazeX !== undefined || next.gazeY !== undefined)
      const x = pointer ? MathUtils.clamp(finite(next.gazeX), -1, 1) : Math.sin(clock * 0.45) * 0.45
      const y = pointer ? MathUtils.clamp(finite(next.gazeY), -1, 1) : Math.cos(clock * 0.37) * 0.25
      const targetX = x * follow * 0.18 / bodyHeight, targetY = y * follow * 0.10 / bodyHeight + Math.sin(clock * 1.6) * pose.bob
      const oldX = shiftX
      if (!shifted) { shiftX = targetX; shiftY = targetY; shifted = true }
      shiftX = MathUtils.damp(shiftX, targetX, 9, dt); shiftY = MathUtils.damp(shiftY, targetY, 9, dt)
      velocityX = MathUtils.damp(velocityX, (shiftX - oldX) * bodyHeight / Math.max(dt, 0.0001), 8, dt)
      lean = MathUtils.damp(lean, MathUtils.clamp(-velocityX * 0.012, -0.35, 0.35), 8, dt)
      jumpV -= 34 * dt; jump += jumpV * dt
      if (jump < 0) { if (jumpV < -3) squashV -= Math.min(6, -jumpV * 0.5); jump = jumpV = 0 }
      squashV += (-260 * squash - 11 * squashV) * dt; squash += squashV * dt
      yaw = MathUtils.damp(yaw, pose.yaw + x * 0.55 * follow, 6, dt)
      pitch = MathUtils.damp(pitch, pose.pitch - y * 0.22 * follow, 6, dt)
      lookX = MathUtils.damp(lookX, x * follow, 7, dt); lookY = MathUtils.damp(lookY, y * follow, 7, dt)
      if (stage !== lastStage) {
        lastStage = stage
        if (pose.arrive) play(pose.arrive)
        else if (!gesture) play('idle')
        nextNudge = clock + 6 + roll() * 3
      } else if (!gesture && current !== 'idle') play('idle')
      if (pose.arrive && !gesture && clock > nextNudge) { play(pose.arrive); nextNudge = clock + 7 + roll() * 4 }
      const before = actions.get('notify')?.time ?? 0
      mixer.update(dt)
      const after = actions.get('notify')?.time ?? 0
      let release = current === 'notify' && releaseArmed > 0 && before < NOTIFY_RELEASE_TIME && after >= NOTIFY_RELEASE_TIME ? { id: releaseArmed, clip: 'notify' as const, clipTime: NOTIFY_RELEASE_TIME } : null
      if (release) releaseArmed = 0
      const click = counter > lastCounter || next.reactionIndex === undefined && next.reaction > 0 && legacyReaction <= 0
      lastCounter = Math.max(lastCounter, counter); legacyReaction = next.reaction
      if (click) {
        squashV -= 9; jumpV = 7.5
        const name = clicks[Math.floor(roll() * clicks.length)]
        play(name, 0.15, true); nextNudge = clock + 8
        release = null
        if (name === 'notify' && next.releaseEnabled !== false) releaseArmed = counter || 1
      }
      return { yaw, pitch, lookX, lookY, shiftX, shiftY: shiftY + jump / bodyHeight, roll: lean, squash: MathUtils.clamp(squash, -0.45, 0.45), clip: current, gesture, click, clipTime: actions.get(current)?.time || 0, release }
    },
    cancelRelease() { releaseArmed = 0 },
    dispose() { mixer.removeEventListener('finished', finished); mixer.stopAllAction(); mixer.uncacheRoot(root) },
  }
}
