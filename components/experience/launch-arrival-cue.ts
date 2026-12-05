import { CONECTA_LAUNCH_DURATION } from './conecta-launch-timeline'

export type LaunchArrivalInput = {
  /** Seconds on the visible rendering clock, excluding hidden-tab time. */
  time: number
  /** Global normalized page progress. */
  progress: number
  active: boolean
  ready: boolean
  reduced: boolean
}

export type LaunchArrivalState = { elapsed: number; waiting: boolean; needsAnimation: boolean }

const SETTLE_SECONDS = 0.28
const PROGRESS_TOLERANCE = 0.003

/** Keep the approach in the distance until the arriving chapter is readable. */
export function createLaunchArrivalCue(duration = CONECTA_LAUNCH_DURATION) {
  const shotDuration = Number.isFinite(duration) && duration > 0 ? duration : CONECTA_LAUNCH_DURATION
  let lastTime = 0
  let stableSince: number | null = null
  let stableProgress = 0
  let startedAt: number | null = null
  let elapsed = 0

  function reset() {
    stableSince = null
    startedAt = null
    elapsed = 0
  }

  return {
    update(input: LaunchArrivalInput): LaunchArrivalState {
      const now = Number.isFinite(input.time) ? Math.max(lastTime, input.time) : lastTime
      lastTime = now
      if (!input.active || input.reduced) {
        reset()
        return { elapsed: 0, waiting: false, needsAnimation: false }
      }
      if (!input.ready) {
        reset()
        return { elapsed: 0, waiting: true, needsAnimation: false }
      }
      if (startedAt !== null) {
        elapsed = Math.min(shotDuration, Math.max(elapsed, now - startedAt))
        return { elapsed, waiting: false, needsAnimation: elapsed < shotDuration }
      }

      const progress = Number.isFinite(input.progress) ? Math.max(0, Math.min(1, input.progress)) : stableProgress
      if (stableSince === null || Math.abs(progress - stableProgress) > PROGRESS_TOLERANCE) {
        stableSince = now
        stableProgress = progress
      }
      if (now - stableSince < SETTLE_SECONDS - 1e-9) {
        return { elapsed: 0, waiting: true, needsAnimation: true }
      }
      // Start on a presented frame; an interrupted tick cannot skip the approach.
      startedAt = now
      return { elapsed: 0, waiting: false, needsAnimation: true }
    },
  }
}
