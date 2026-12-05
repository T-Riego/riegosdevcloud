// Editable choreography shared by the captured renderer and the page hooks.
export const mascotAnchors = [
  "hero",
  "statement",
  "conecta",
  "win",
  "android",
  "features",
  "projects",
  "growth",
  "final",
];

export const mascotPoses = {
  hero: { yaw: 0.12, pitch: 0.14, follow: 1, base: "idle", bob: 0.05 },
  statement: {
    yaw: 0.08,
    pitch: 0.07,
    follow: 0.66,
    base: "idle",
    arrive: "look-right",
    bob: 0.012,
  },
  conecta: {
    yaw: 0.08,
    pitch: 0.07,
    follow: 0.66,
    base: "idle",
    arrive: "look-left",
    bob: 0.012,
  },
  win: {
    yaw: 0.08,
    pitch: 0.07,
    follow: 0.66,
    base: "idle",
    arrive: "look-right",
    bob: 0.012,
  },
  android: {
    yaw: 0.08,
    pitch: 0.07,
    follow: 0.66,
    base: "idle",
    arrive: "look-left",
    bob: 0.012,
  },
  features: {
    yaw: 0.08,
    pitch: 0.07,
    follow: 0.66,
    base: "idle",
    arrive: "look-right",
    bob: 0.012,
  },
  projects: {
    yaw: 0.08,
    pitch: 0.08,
    follow: 0.66,
    base: "idle",
    arrive: "look-left",
    bob: 0.022,
  },
  growth: {
    yaw: -0.08,
    pitch: 0.08,
    follow: 0.66,
    base: "idle",
    arrive: "look-right",
    bob: 0.022,
  },
  final: {
    yaw: -0.18,
    pitch: 0.1,
    follow: 1,
    base: "idle",
    arrive: "success",
    bob: 0.05,
  },
};

export function mascotSegmentFor(anchor) {
  const index = mascotAnchors.indexOf(anchor);
  if (index <= 0)
    throw new RangeError(`No incoming mascot segment for ${anchor}`);
  return index - 1;
}
