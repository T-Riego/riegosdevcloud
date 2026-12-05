const ease = (p: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (p - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function getMascotPose(progress: number, reducedMotion = false) {
  const p = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0
  const amount = reducedMotion ? Number(p >= 0.22 && p < 0.44) : ease(p, 0.18, 0.26) * (1 - ease(p, 0.39, 0.46))
  const reach = reducedMotion ? 0 : ease(p, 0.22, 0.29) * (1 - ease(p, 0.32, 0.39))
  return { amount, reach, pulse: !reducedMotion && p < 0.44, phase: amount < 0.01 ? 'symbol' : amount > 0.99 ? 'mascot' : 'transforming' }
}
