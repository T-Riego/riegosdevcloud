import * as THREE from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { SceneResources } from './scene-resources'
import { createPontoMascot } from './ponto-mascot'

// Exact contents of public/marca/simbolo-ponto.svg. The parity test makes the
// approved asset the authority while avoiding a request before scene creation.
export const PONTO_SYMBOL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="9 9 82 82" fill="#FF713D">
  <path d="M50 9a41 41 0 1 0 41 41H61a11 11 0 1 1-11-11z"/>
  <circle cx="77" cy="23" r="14"/>
</svg>`

export function createPontoSymbol() {
  const resources = new SceneResources()
  const group = new THREE.Group()
  group.name = 'official-ponto-volume'
  // Brand-lit caps retain their sRGB hue under the scene's filmic lights.
  // Neutral modulation keeps the cap legible in a turn; bevel/walls remain PBR.
  const face = resources.material(new THREE.ShaderMaterial({
    uniforms: { brandTint: { value: new THREE.Color('#ff713d') } },
    toneMapped: false,
    vertexShader: 'varying vec3 brandNormal; void main(){ brandNormal = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 brandTint; varying vec3 brandNormal; void main(){ float neutralLight = 0.86 + 0.14 * max(dot(normalize(brandNormal), normalize(vec3(-0.15, 0.25, 1.0))), 0.0); gl_FragColor = vec4(brandTint * neutralLight, 1.0);\n#include <colorspace_fragment>\n}',
  }))
  const side = resources.material(new THREE.MeshStandardMaterial({ color: 0x3f1a11, metalness: 0.6, roughness: 0.38 }))
  face.clipping = true
  face.vertexShader = 'varying vec3 brandNormal;\n#include <clipping_planes_pars_vertex>\nvoid main(){brandNormal=normalize(normalMatrix*normal); vec4 mvPosition=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mvPosition;\n#include <clipping_planes_vertex>\n}'
  face.fragmentShader = 'uniform vec3 brandTint; varying vec3 brandNormal;\n#include <clipping_planes_pars_fragment>\nvoid main(){\n#include <clipping_planes_fragment>\nfloat neutralLight=0.86+0.14*max(dot(normalize(brandNormal),normalize(vec3(-0.15,0.25,1.0))),0.0);gl_FragColor=vec4(brandTint*neutralLight,1.0);\n#include <colorspace_fragment>\n}'
  const parsed = new SVGLoader().parse(PONTO_SYMBOL_SVG)
  for (const [index, path] of parsed.paths.entries()) {
    for (const shape of path.toShapes()) {
      const geometry = resources.geometry(new THREE.ExtrudeGeometry(shape, { depth: 14, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.65, bevelSegments: 2, steps: 1, curveSegments: 32 }))
      geometry.translate(-50, -50, -7)
      geometry.scale(1.8 / 82, 1.8 / 82, 1.8 / 82)
      const mesh = new THREE.Mesh(geometry, [face, side])
      // Object reflection lets Three select front-face winding correctly and
      // preserves cap normals. Reflecting the geometry itself reversed them.
      mesh.scale.y = -1
      mesh.name = index === 0 ? 'ponto-curve' : 'ponto-dot'
      group.add(mesh)
    }
  }
  const mascot = createPontoMascot(group, group.getObjectByName('ponto-dot')!)
  return { group, setMorph: mascot.setFrame, setClipping(planes: THREE.Plane[]) { for (const material of [face, side]) { const changed = material.clippingPlanes?.length !== planes.length; material.clippingPlanes = planes; if (changed) material.needsUpdate = true }; mascot.setClipping(planes) }, dispose: () => { mascot.dispose(); group.clear(); resources.dispose() } }
}
