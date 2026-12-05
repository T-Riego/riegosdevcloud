/** Shared UI contract; this module has no renderer or third-party SDK imports. */
export type NotebookScreenProjection = { corners: readonly { x: number; y: number }[]; frontFacing: boolean }
export type NotebookViewerController = {
  setActive: (active: boolean) => void
  inspect: (expanded: boolean, reducedMotion: boolean) => void
  rotate: (yaw: number, pitch: number) => void
  reset: () => void
  dispose: () => void
  setVideo?: (video: HTMLVideoElement | null) => void
  getScreenProjection?: () => NotebookScreenProjection | null
}
