import * as THREE from 'three'

/** Lighting and optics of Thiago's local SceneCanvas, isolated from the PCB/notebook. */
export function createPontoStudio() {
  const scene = new THREE.Scene()
  scene.name = 'technology-companion-overlay'
  scene.environmentIntensity = 1
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
  camera.position.set(0, 0, 14)
  camera.updateMatrixWorld()
  const key = new THREE.DirectionalLight(0xffffff, 1.5)
  key.position.set(-4, 6, 6)
  const rim = new THREE.DirectionalLight(0xffe4da, 0.8)
  rim.position.set(5, 2, -3)
  scene.add(key, rim, new THREE.HemisphereLight(0xffffff, 0xb9bcc2, 0.6))

  const probe = new THREE.Scene()
  probe.name = 'ponto-reflection-studio'
  probe.background = new THREE.Color('#9da1a8')
  const plane = new THREE.PlaneGeometry(1, 1)
  const circle = new THREE.RingGeometry(0, 0.5, 64)
  const cards = [
    { color: '#ffffff', intensity: 2.6, position: [0, 6, 2], scale: [12, 6], geometry: plane },
    { color: '#f4f6fa', intensity: 1.8, position: [-6, 1, 3], scale: [6, 6], geometry: plane },
    { color: '#ffffff', intensity: 1.2, position: [6, 0.5, -2], scale: [5, 5], geometry: plane },
    { color: '#ffffff', intensity: 0.6, position: [0, -4, 4], scale: [4, 4], geometry: circle },
  ]
  const materials = cards.map((card, index) => {
    const material = new THREE.MeshBasicMaterial({ color: card.color, side: THREE.DoubleSide, toneMapped: false })
    material.color.multiplyScalar(card.intensity)
    const mesh = new THREE.Mesh(card.geometry, material)
    mesh.name = `ponto-lightformer-${index}`
    mesh.position.set(card.position[0], card.position[1], card.position[2])
    mesh.scale.set(card.scale[0], card.scale[1], 1)
    // The original Lightformer's layout effect aims all cards at the origin.
    mesh.lookAt(0, 0, 0)
    probe.add(mesh)
    return material
  })
  let environment: THREE.WebGLCubeRenderTarget | null = null
  let disposed = false
  return {
    scene, camera, probe,
    captureEnvironment(renderer: THREE.WebGLRenderer) {
      if (disposed || environment) return
      const target = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType })
      const autoClear = renderer.autoClear
      try {
        renderer.autoClear = true
        new THREE.CubeCamera(0.1, 1000, target).update(renderer, probe)
        scene.environment = target.texture
        environment = target
      } catch {
        target.dispose() // Direct studio lights remain available on limited GPUs.
      } finally { renderer.autoClear = autoClear }
    },
    dispose() {
      if (disposed) return
      disposed = true
      scene.environment = null
      environment?.dispose()
      materials.forEach(material => material.dispose())
      plane.dispose(); circle.dispose()
      probe.clear(); scene.clear()
    },
  }
}
