import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { SceneResources } from './scene-resources'

/** Physical notebook borrowing the sanitized Kanban texture and decoder. */
export function createNotebookRig(display: THREE.Material) {
  const resources = new SceneResources()
  const source = display as THREE.MeshBasicMaterial
  const screenMaterial = resources.material(source.clone())
  const group = new THREE.Group(); group.name = 'conecta-notebook'
  const lid = new THREE.Group(); lid.name = 'notebook-lid'; lid.position.set(0, -0.764, -0.58); group.add(lid)
  const box = resources.geometry(new RoundedBoxGeometry(1, 1, 1, 2, 0.09))
  const graphite = resources.material(new THREE.MeshStandardMaterial({ color: 0x5f6b73, metalness: 0.78, roughness: 0.48 }))
  const bezel = resources.material(new THREE.MeshStandardMaterial({ color: 0x050709, metalness: 0.025, roughness: 0.9 }))
  const edge = resources.material(new THREE.MeshStandardMaterial({ color: 0x69747c, metalness: 0.78, roughness: 0.47 }))
  const keys = resources.material(new THREE.MeshStandardMaterial({ color: 0x0b0e12, roughness: 0.6, metalness: 0.04 }))
  const wellMaterial = resources.material(new THREE.MeshStandardMaterial({ color: 0x020304, roughness: 0.95, metalness: 0 }))
  const trackpadMaterial = resources.material(new THREE.MeshStandardMaterial({ color: 0x52616c, roughness: 0.6, metalness: 0.3 }))
  const accent = resources.material(new THREE.MeshBasicMaterial({ color: 0xff713d }))
  function block(parent: THREE.Group, material: THREE.Material, name: string, scale: [number, number, number], position: [number, number, number]) {
    const mesh = new THREE.Mesh(box, material); mesh.name = name; mesh.scale.set(...scale); mesh.position.set(...position); parent.add(mesh); return mesh
  }
  function rounded<T extends THREE.Path>(path: T, width: number, height: number, radius: number, cx = 0, cy = 0): T {
    const x = cx - width / 2, y = cy - height / 2
    path.moveTo(x + radius, y); path.lineTo(x + width - radius, y); path.quadraticCurveTo(x + width, y, x + width, y + radius)
    path.lineTo(x + width, y + height - radius); path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    path.lineTo(x + radius, y + height); path.quadraticCurveTo(x, y + height, x, y + height - radius)
    path.lineTo(x, y + radius); path.quadraticCurveTo(x, y, x + radius, y)
    return path
  }
  const baseGeometry = resources.geometry(new THREE.ExtrudeGeometry(rounded(new THREE.Shape(), 3.8, 2.45, 0.076), { depth: 0.173, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 6, steps: 1 }))
  baseGeometry.rotateX(-Math.PI / 2)
  const base = new THREE.Mesh(baseGeometry, graphite); base.name = 'notebook-base'; base.position.set(0, -0.9495, 0.57); group.add(base)
  // Actual openings keep the keyboard well and trackpad below the satin palm rest.
  const deckShape = rounded(new THREE.Shape(), 3.79, 2.44, 0.072)
  deckShape.holes.push(rounded(new THREE.Path(), 3.2, 1.2, 0.04, 0, 0.41), rounded(new THREE.Path(), 1.182, 0.642, 0.043, 0, -0.7))
  const deckGeometry = resources.geometry(new THREE.ExtrudeGeometry(deckShape, { depth: 0.007, bevelEnabled: false, curveSegments: 6, steps: 1 }))
  deckGeometry.rotateX(-Math.PI / 2)
  const deck = new THREE.Mesh(deckGeometry, graphite); deck.name = 'notebook-deck'; deck.position.set(0, -0.7705, 0.57); group.add(deck)
  const lidGeometry = resources.geometry(new THREE.ExtrudeGeometry(rounded(new THREE.Shape(), 3.8, 2.2, 0.076), { depth: 0.055, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 6, steps: 1 }))
  const lidBack = new THREE.Mesh(lidGeometry, graphite); lidBack.name = 'notebook-lid-back'; lidBack.position.set(0, 1.1, -0.058); lid.add(lidBack)
  const bezelFace = new THREE.Mesh(resources.geometry(new THREE.ShapeGeometry(rounded(new THREE.Shape(), 3.73, 2.13, 0.048), 6)), bezel)
  bezelFace.name = 'notebook-bezel'; bezelFace.position.set(0, 1.1, 0.006); lid.add(bezelFace)
  const screen = new THREE.Mesh(resources.geometry(new THREE.PlaneGeometry(3.66, 3.66 * 9 / 16)), screenMaterial)
  screen.name = 'notebook-live-screen'; screen.position.set(0, 1.1, 0.012); screen.userData.interaction = 'screen'; lid.add(screen)
  const camera = new THREE.Mesh(resources.geometry(new THREE.SphereGeometry(0.009, 10, 6)), bezel)
  camera.name = 'notebook-camera'; camera.position.set(0, 2.166, 0.014); lid.add(camera)
  const keyboard = new THREE.Group(); keyboard.name = 'notebook-keyboard'; group.add(keyboard)
  function inset(parent: THREE.Group, name: string, width: number, depth: number, radius: number, thickness: number, z: number, material: THREE.Material) {
    const geometry = resources.geometry(new THREE.ExtrudeGeometry(rounded(new THREE.Shape(), width, depth, radius), { depth: thickness, bevelEnabled: false, curveSegments: 6, steps: 1 }))
    geometry.rotateX(-Math.PI / 2)
    const mesh = new THREE.Mesh(geometry, material); mesh.name = name; mesh.position.set(0, -0.7705, z); parent.add(mesh)
    return mesh
  }
  inset(keyboard, 'notebook-keyboard-well', 3.16, 1.16, 0.035, 0.004, 0.16, wellMaterial)
  for (let row = 0; row < 4; row++) for (let column = 0; column < 13; column++) block(keyboard, keys, 'notebook-key', [0.205, 0.02, 0.146], [-1.41 + column * 0.235, -0.7565, -0.12 + row * 0.185])
  for (let column = 0; column < 13; column++) block(keyboard, keys, 'notebook-function-key', [0.205, 0.012, 0.09], [-1.41 + column * 0.235, -0.7605, -0.34])
  for (const x of [-1.41, -1.16, -0.91, 0.9, 1.14, 1.38]) block(keyboard, keys, 'notebook-modifier-key', [0.205, 0.02, 0.146], [x, -0.7565, 0.62])
  block(keyboard, keys, 'notebook-spacebar', [1.4, 0.02, 0.146], [-0.03, -0.7565, 0.62])
  inset(group, 'notebook-trackpad-recess', 1.182, 0.642, 0.043, 0.0015, 1.27, wellMaterial)
  inset(group, 'notebook-trackpad', 1.16, 0.62, 0.032, 0.004, 1.27, trackpadMaterial)
  block(group, accent, 'notebook-status-light', [0.035, 0.008, 0.009], [1.65, -0.83, 1.805])
  for (const x of [-1.69, 1.69]) for (let index = 0; index < 10; index++) block(group, keys, 'notebook-speaker-slot', [0.065, 0.002, 0.024], [x, -0.7625, -0.25 + index * 0.085])
  for (const side of [-1, 1]) {
    const hinge = new THREE.Mesh(resources.geometry(new THREE.CylinderGeometry(0.036, 0.036, 0.42, 16)), edge)
    hinge.name = 'notebook-hinge'; hinge.rotation.z = Math.PI / 2; hinge.position.set(side * 1.22, -0.765, -0.58); group.add(hinge)
    for (const z of [-0.37, 1.51]) block(group, wellMaterial, 'notebook-foot', [0.22, 0.028, 0.09], [side * 1.4, -0.97, z])
  }
  const shadowMaterial = resources.material(new THREE.ShaderMaterial({
    transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { contactOpacity: { value: 0.24 } },
    vertexShader: 'varying vec2 notebookShadowUv; void main() { notebookShadowUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 notebookShadowUv; uniform float contactOpacity;
      void main() {
        vec2 p = (notebookShadowUv - 0.5) * vec2(3.96, 2.59);
        vec2 q = abs(p) - vec2(1.83, 1.155);
        float distanceToBase = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.076;
        float alpha = contactOpacity * (1.0 - smoothstep(-0.01, 0.08, distanceToBase));
        gl_FragColor = vec4(0.0, 0.0, 0.0, alpha);
      }`,
  }))
  const shadow = new THREE.Mesh(resources.geometry(new THREE.PlaneGeometry(3.96, 2.59)), shadowMaterial)
  shadow.name = 'notebook-contact-shadow'; shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -0.9865, 0.57); group.add(shadow)
  let disposed = false
  return { group, lid, screen,
    setFrame(progress: number, yaw: number, pitch: number) {
      if (disposed) return
      lid.rotation.x = -0.24 + (Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0) * 0.09
      // Drag rotates the device as one rigid object; the glass keeps its native video UVs.
      group.rotation.set(
        THREE.MathUtils.clamp(0.055 + (Number.isFinite(pitch) ? pitch : 0), -0.65, 0.65),
        -0.22 + THREE.MathUtils.clamp(Number.isFinite(yaw) ? yaw : 0, -Math.PI, Math.PI),
        0,
      )
      if (screenMaterial.map !== source.map || screenMaterial.toneMapped !== source.toneMapped || screenMaterial.transparent !== source.transparent) screenMaterial.needsUpdate = true
      screenMaterial.map = source.map
      screenMaterial.color.copy(source.color)
      screenMaterial.toneMapped = source.toneMapped
      screenMaterial.opacity = source.opacity
      screenMaterial.transparent = source.transparent
    },
    dispose() { if (disposed) return; disposed = true; group.removeFromParent(); group.clear(); resources.dispose() },
  }
}
