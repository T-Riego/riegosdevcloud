import * as THREE from 'three'
import { createTechnologyAssembly } from './technology-machine'
import type { TechnologyFrame } from './technology-world'
import { getExperiencePalette } from './experience-palette'
import type { ExperienceTheme } from '@/lib/theme'

/** One mounted PCB, never parented to the travelling foreground camera. */
export function createPersistentProcessor() {
  const assembly = createTechnologyAssembly(), scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.05, 110)
  scene.name = 'persistent-processor-backdrop'
  scene.fog = new THREE.FogExp2(0x030406, 0.1)
  scene.environmentIntensity = 0.12
  const brandedCaps = new Set<THREE.ShaderMaterial>()
  const surfaces = new Map<THREE.MeshStandardMaterial, { opacity: number; transparent: boolean; depthWrite: boolean }>()
  assembly.group.traverse(node => {
    if (node.name === 'symbol-signal-packet') node.scale.setScalar(0.38)
    if (!(node instanceof THREE.Mesh)) return
    for (const finish of Array.isArray(node.material) ? node.material : [node.material]) {
      if (finish instanceof THREE.MeshStandardMaterial && !surfaces.has(finish)) surfaces.set(finish, { opacity: finish.opacity, transparent: finish.transparent, depthWrite: finish.depthWrite })
      if (finish instanceof THREE.ShaderMaterial && finish.uniforms.brandTint) brandedCaps.add(finish)
    }
  })
  scene.add(assembly.group, new THREE.AmbientLight(0xa6bec4, 0.32))
  const light = new THREE.DirectionalLight(0x99b8c6, 0.75); light.position.set(-3, 5, 7); scene.add(light)
  camera.position.set(0, 0, 10); camera.lookAt(0, 0, 0)
  let disposed = false
  return {
    scene, camera, group: assembly.group,
    setTheme(theme: ExperienceTheme) {
      const palette = getExperiencePalette(theme)
      scene.fog!.color.set(palette.background)
      assembly.setTheme(theme)
      // Keep the mark's brand orange and coverage independent of the PCB finish.
      for (const finish of brandedCaps) finish.uniforms.brandTint.value.set(palette.processorCap)
      for (const [finish, authored] of surfaces) {
        const transparent = palette.backdropOpacity < 1 || authored.transparent
        if (finish.transparent !== transparent) { finish.transparent = transparent; finish.needsUpdate = true }
        finish.opacity = authored.opacity * palette.backdropOpacity
        finish.depthWrite = palette.backdropOpacity < 1 ? false : authored.depthWrite
      }
    },
    update(frame: Pick<TechnologyFrame, 'progress' | 'yaw' | 'pitch' | 'time' | 'animate'>, width: number, height: number) {
      if (disposed) return
      const aspect = Math.max(1, width) / Math.max(1, height), mobile = width < 768
      camera.aspect = aspect; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true)
      // Foreground progress, input and idle body animation never reach this rig.
      assembly.setFrame({ progress: 0, yaw: 0, pitch: 0, time: frame.time, animate: frame.animate, pointPulse: true })
      const viewHeight = 20 * Math.tan(34 * Math.PI / 360)
      assembly.group.scale.setScalar(viewHeight * (mobile ? 0.5 : 0.86) / 4.4)
      assembly.group.position.set((mobile ? 0 : 0.26) * viewHeight * aspect / 2, (mobile ? 0.4 : 0.04) * viewHeight / 2, 0)
      assembly.group.visible = true
      assembly.group.updateMatrixWorld(true)
    },
    dispose() { if (disposed) return; disposed = true; assembly.dispose(); light.dispose(); scene.clear() },
  }
}
