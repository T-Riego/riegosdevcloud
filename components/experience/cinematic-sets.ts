import * as THREE from 'three'
import { SceneResources } from './scene-resources'
import { easeBetween, type CinematicPose } from './experience-timeline'
import type { TechnologyFrame } from './technology-world'
import { createVideoSurface } from './video-surface'
import { SURFACE_ASSETS, surfaceForBeat } from './surface-assets'
import { dockProjectedObject, fitProjectedObject, setProjectedHeight } from './projected-frame'
import { createConectaOperationRig } from './conecta-operation-rig'
import { createNotebookRig } from './notebook-rig'
import { getSiteJourneyPose } from './site-journey-pose'
import { getHeroLayer } from './hero-visibility'
import { createTemporalSceneRig } from './temporal-scene-rig'
import { TEMPORAL_SCENES } from './temporal-scene-assets'
import { createNotebookHeroMedia } from './notebook-hero-media'
import { getExperiencePalette } from './experience-palette'
import type { ExperienceTheme } from '@/lib/theme'

export function createCinematicSets(host: HTMLElement, invalidate: () => void) {
  const resources = new SceneResources()
  const root = new THREE.Group()
  root.name = 'cinematic-architecture'
  const room = new THREE.Group(); room.name = 'perspective-corridor'
  const routing = new THREE.Group(); routing.name = 'routing-hub'
  const blades = new THREE.Group(); blades.name = 'glass-gallery'
  const portal = new THREE.Group(); portal.name = 'editorial-portrait-portal'
  const gallery = new THREE.Group(); gallery.name = 'project-gallery'
  root.add(room, routing, blades, portal, gallery)
  const box = resources.geometry(new THREE.BoxGeometry(1, 1, 1))
  const graphite = resources.material(new THREE.MeshStandardMaterial({ color: 0x121b22, metalness: 0.76, roughness: 0.3 }))
  const silver = resources.material(new THREE.MeshStandardMaterial({ color: 0x8ca3ae, metalness: 0.89, roughness: 0.26, envMapIntensity: 0.65 }))
  const orange = resources.material(new THREE.MeshStandardMaterial({ color: 0xea591d, emissive: 0x8b2607, emissiveIntensity: 0.45, metalness: 0.3, roughness: 0.4, envMapIntensity: 0.28 }))
  const led = resources.material(new THREE.MeshBasicMaterial({ color: 0xff9a62 }))
  const ink = resources.material(new THREE.MeshBasicMaterial({ color: 0x91aab8, transparent: true, opacity: 0.56 }))
  const glass = resources.material(new THREE.MeshPhysicalMaterial({ color: 0x527a91, roughness: 0.14, metalness: 0.25, clearcoat: 0.9, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }))
  const screen = resources.material(new THREE.MeshStandardMaterial({ color: 0x07121b, metalness: 0.28, roughness: 0.44, emissive: 0x04121c, emissiveIntensity: 0.5 }))
  const floorMaterial = resources.material(new THREE.MeshStandardMaterial({ color: 0x040609, metalness: 0.02, roughness: 0.98, envMapIntensity: 0.04 }))
  const cold = new THREE.Color(0x040609)
  const warm = new THREE.Color(0x100a06)
  const corridorPillars: THREE.Object3D[] = []
  const cameraSpace = new THREE.Vector3()

  function block(parent: THREE.Object3D, surface: THREE.Material, size: readonly number[], position: readonly number[]) {
    const mesh = new THREE.Mesh(box, surface)
    mesh.scale.set(size[0], size[1], size[2])
    mesh.position.set(position[0], position[1], position[2])
    parent.add(mesh)
    return mesh
  }
  function bezel(parent: THREE.Group, width: number, height: number, depth = 0.12) {
    block(parent, silver, [width + 0.12, 0.075, depth], [0, height / 2, 0])
    block(parent, graphite, [width + 0.12, 0.12, depth], [0, -height / 2, 0])
    block(parent, silver, [0.075, height, depth], [-width / 2, 0, 0])
    block(parent, graphite, [0.075, height, depth], [width / 2, 0, 0])
  }

  // A perspective room with physical long rails and structural columns. No
  // particle system, remote model, postprocessing or video texture is needed.
  block(room, floorMaterial, [38, 0.15, 70], [0, -2.75, -15])
  for (const side of [-1, 1]) {
    block(room, graphite, [0.22, 0.24, 46], [side * 3.4, -2.57, -10])
    block(room, orange, [0.025, 0.026, 46], [side * 3.4, -2.43, -10])
    for (let index = 0; index < 7; index++) {
      corridorPillars.push(block(room, graphite, [0.25, 7.2, 0.55], [side * 5.4, 0.7, 9 - index * 5.3]))
      corridorPillars.push(block(room, silver, [0.045, 6.4, 0.1], [side * 5.24, 0.5, 9.1 - index * 5.3]))
      block(room, led, [0.045, 0.28, 0.14], [side * 5.19, -1.7, 9.2 - index * 5.3])
    }
  }
  for (let index = 0; index < 6; index++) block(room, graphite, [11, 0.2, 0.3], [0, 4.2, 8 - index * 5.3])

  const curves = [-1, 0, 1].map((lane, index) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(lane * 3.1, 1.2 - index * 1.3, -1.4),
    new THREE.Vector3(lane * 2.45, 1 - index * 0.8, 0.2),
    new THREE.Vector3(lane * 1.4, 0.25 - index * 0.25, 0.8),
    new THREE.Vector3(0, 0, 0),
  ]))
  const packetGeometry = resources.geometry(new THREE.SphereGeometry(0.068, 8, 6))
  const packets = curves.map((curve, index) => {
    const rail = resources.geometry(new THREE.TubeGeometry(curve, 36, 0.055, 6, false))
    routing.add(new THREE.Mesh(rail, silver))
    const stripe = resources.geometry(new THREE.TubeGeometry(curve, 36, 0.018, 5, false))
    const line = new THREE.Mesh(stripe, orange); line.position.y = 0.05; routing.add(line)
    const entry = curve.getPoint(0)
    block(routing, graphite, [0.8, 0.5, 0.35], [entry.x, entry.y, entry.z])
    block(routing, orange, [0.6, 0.06, 0.06], [entry.x, entry.y + 0.03, entry.z + 0.21])
    for (let mark = 0; mark < 4; mark++) block(routing, ink, [0.075, 0.025, 0.025], [entry.x - 0.2 + mark * 0.13, entry.y - 0.11, entry.z + 0.2])
    const packet = new THREE.Mesh(packetGeometry, led)
    packet.name = `routing-packet-${index}`
    routing.add(packet)
    return packet
  })
  const hubGeometry = resources.geometry(new THREE.CylinderGeometry(0.93, 1.04, 0.32, 28))
  const hub = new THREE.Mesh(hubGeometry, graphite); hub.rotation.x = Math.PI / 2; routing.add(hub)
  const hubRim = new THREE.Mesh(resources.geometry(new THREE.TorusGeometry(0.83, 0.035, 6, 44)), orange)
  hubRim.position.z = 0.19; routing.add(hubRim)
  for (let mark = 0; mark < 12; mark++) {
    const angle = mark / 12 * Math.PI * 2
    const tooth = block(routing, silver, [0.12, 0.04, 0.08], [Math.cos(angle) * 1.02, Math.sin(angle) * 1.02, 0.05])
    tooth.rotation.z = angle
  }

  const leaves = Array.from({ length: 5 }, (_, index) => {
    const leaf = new THREE.Group(); leaf.name = `editorial-blade-${index}`
    bezel(leaf, 1.36, 2.45, 0.1)
    block(leaf, glass, [1.3, 2.35, 0.06], [0, 0, -0.015])
    block(leaf, orange, [0.032, 2.3, 0.04], [-0.58, 0, 0.05])
    for (let line = 0; line < 5; line++) block(leaf, line === 0 ? led : ink, [0.8 - line * 0.09, 0.025, 0.012], [-line * 0.045, 0.7 - line * 0.26, 0.065])
    blades.add(leaf)
    return leaf
  })
  let externalNotebookActive = false
  const surfaces = {
    printers: createVideoSurface(host, SURFACE_ASSETS.printers, invalidate),
    restaurant: createVideoSurface(host, SURFACE_ASSETS.restaurant, invalidate),
    'conecta-whatsapp': createVideoSurface(host, SURFACE_ASSETS['conecta-whatsapp'], invalidate),
    'conecta-kanban': createVideoSurface(host, SURFACE_ASSETS['conecta-kanban'], invalidate),
  }
  const operation = createConectaOperationRig(host, { surfaces: { whatsapp: surfaces['conecta-whatsapp'], kanban: surfaces['conecta-kanban'] }, image: '/Imagens/vitrine/conectaseguro.png', invalidate })
  const notebookMedia = createNotebookHeroMedia(host, () => { if (!externalNotebookActive) invalidate() })
  const notebook = createNotebookRig(notebookMedia.material)
  const commerce = operation.group
  const temporal = {
    printers: createTemporalSceneRig(surfaces.printers, { caseId: 'printers', ...TEMPORAL_SCENES.printers }, invalidate),
    restaurant: createTemporalSceneRig(surfaces.restaurant, { caseId: 'restaurant', ...TEMPORAL_SCENES.restaurant }, invalidate),
  }
  root.add(temporal.printers.group, temporal.restaurant.group)

  bezel(portal, 1.8, 3.2, 0.18)
  block(portal, screen, [1.7, 3.1, 0.05], [0, 0, -0.025])
  block(portal, orange, [1.68, 0.022, 0.025], [0, -1.5, 0.1])
  for (let line = 0; line < 5; line++) block(portal, ink, [1.2 - line * 0.11, 0.015, 0.008], [0, 0.7 - line * 0.29, 0.02])
  const satellites = [-1, 1].map(side => {
    const arm = new THREE.Group()
    block(arm, graphite, [0.14, 2.7, 0.23], [0, 0, 0])
    block(arm, orange, [0.035, 2.35, 0.06], [-side * 0.085, 0, 0.02])
    portal.add(arm)
    return arm
  })

  const projectFrames = Array.from({ length: 3 }, (_, index) => {
    const panel = new THREE.Group()
    bezel(panel, 2.5, 1.55, 0.12)
    block(panel, screen, [2.42, 1.45, 0.05], [0, 0, -0.03])
    for (let row = 0; row < 4; row++) block(panel, row === 0 ? orange : ink, [1.75 - row * 0.27, 0.035, 0.02], [-row * 0.13, 0.43 - row * 0.25, 0.015])
    panel.position.set((index - 1) * 3.3, (index % 2) * 0.28, -Math.abs(index - 1) * 1.2)
    gallery.add(panel)
    return panel
  })

  const foreground = new THREE.Group(); foreground.name = 'physical-lens-occluder'
  const shutter = block(foreground, graphite, [1, 1, 0.14], [0, 0, 0])
  const edge = block(foreground, silver, [0.04, 1, 0.18], [0.5, 0, 0.02])
  const sliver = block(foreground, orange, [0.016, 1, 0.19], [-0.5, 0, 0.025])
  const irisLeft = block(foreground, graphite, [1, 1, 0.12], [-1, 0, 0])
  const irisRight = block(foreground, graphite, [1, 1, 0.12], [1, 0, 0])

  function weight(object: THREE.Group, value: number) { object.visible = value > 0.002; object.scale.setScalar(Math.max(0.001, value)) }
  function placeMedia(object: THREE.Group, nominalHeight: number, frame: TechnologyFrame, camera: THREE.PerspectiveCamera, aspect: number) {
    if (object.parent !== camera) camera.add(object)
    const safe = frame.safeFrame || { left: 0.07, right: 0.93, top: 0.13, bottom: 0.86 }
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 5
    const centerX = frame.expanded ? (safe.left + safe.right) / 2 : frame.mediaDock ? frame.mediaDock.x + frame.mediaDock.width / 2 : 0.52
    const centerY = (safe.top + safe.bottom) / 2
    const mobileTemporal = object.name.startsWith('temporal-sequence-') && window.innerWidth < 768
    const wantedHeight = frame.expanded ? 0.82 : mobileTemporal ? 0.74 : object === commerce ? 0.66 : Math.min(0.58, frame.mediaDock?.height || 0.58)
    object.position.set((centerX - 0.5) * h * aspect, (0.5 - centerY) * h, -5)
    object.scale.setScalar(wantedHeight * h / nominalHeight)
    if (object === commerce) setProjectedHeight(object, object, camera, wantedHeight)
    fitProjectedObject(object, camera, safe)
  }
  return {
    root, foreground, room, routing, blades, portal, gallery, commerce, temporal, notebook,
    notebookVideo: notebookMedia.video,
    setTheme(theme: ExperienceTheme) {
      const palette = getExperiencePalette(theme)
      cold.set(palette.floorCold); warm.set(palette.floorWarm)
      graphite.color.set(palette.structure); silver.color.set(palette.metal); ink.color.set(palette.ink)
      glass.color.set(palette.glass); screen.color.set(palette.screen)
    },
    setFrame(pose: CinematicPose, frame: TechnologyFrame, camera: THREE.PerspectiveCamera, aspect: number) {
      const time = frame.animate ? frame.time : 0
      root.rotation.y = pose.beat.id === 'inicio' ? 0 : frame.yaw * 0.45
      root.rotation.x = pose.beat.id === 'inicio' ? 0 : frame.pitch * 0.35
      room.visible = !frame.expanded
      room.position.z = -pose.progress * 1.2
      floorMaterial.color.lerpColors(cold, warm, pose.warm)
      weight(routing, pose.weights.routing)
      routing.position.set(0, 0, -0.35)
      routing.rotation.y = -0.08 + frame.yaw * 0.25
      curves.forEach((curve, index) => { packets[index].position.copy(curve.getPoint((time * 0.24 + index * 0.29) % 1)) })
      weight(blades, pose.weights.blades * (1 - easeBetween(pose.progress, 0.445, 0.48)))
      leaves.forEach((leaf, index) => {
        const spread = easeBetween(pose.progress, 0.29, 0.43)
        leaf.position.set((index - 2) * (0.62 + spread * 0.88), Math.sin(index * 0.7) * 0.13, Math.abs(index - 2) * -0.45 + spread * (index - 2) * 0.2)
        leaf.rotation.y = (index - 2) * (0.32 - spread * 0.09) + (frame.animate ? Math.sin(time * 0.22 + index) * 0.018 : 0)
        leaf.scale.setScalar(index === 2 ? 1.2 + spread * 0.3 : 0.8)
        leaf.visible = pose.beat.id !== 'explicar' || index === 2
      })
      // The temporal scenes replace both old empty display decorations.
      blades.visible = false
      weight(portal, pose.weights.portal * (1 - easeBetween(pose.progress, 0.58, 0.615)))
      if (pose.beat.id === 'construir') {
        portal.rotation.set(frame.pitch * 0.5, frame.yaw * 0.65, 0)
        placeMedia(portal, 3.32, frame, camera, aspect)
      } else {
        if (portal.parent !== root) root.add(portal)
        portal.position.set(0, 0.05, 0.4)
        portal.rotation.set(-0.025, 0.3 * (1 - easeBetween(pose.progress, 0.48, 0.58)), 0)
      }
      satellites.forEach((arm, index) => {
        const side = index === 0 ? -1 : 1
        arm.position.set(side * (1.02 + (1 - easeBetween(pose.progress, 0.5, 0.59)) * 0.6), 0, -0.16)
        arm.rotation.y = side * (1 - easeBetween(pose.progress, 0.5, 0.59)) * 0.55
      })
      portal.visible = false
      weight(gallery, pose.weights.gallery * (1 - easeBetween(pose.progress, 0.815, 0.83)))
      gallery.position.z = -1.5
      projectFrames.forEach((panel, index) => { panel.rotation.y = (1 - index) * 0.22 + frame.yaw * 0.08 })

      // One physical gallery, two surfaces. They remain siblings during focus
      // changes and the visitor rotates their common parent, including frames.
      if (commerce.parent !== camera) camera.add(commerce)
      commerce.visible = pose.beat.id === 'atender'
      const targetId = frame.expanded ? frame.inspectionTarget?.id : undefined
      const activeSurface = targetId ? targetId === 'notebook' ? 'conecta-kanban' : targetId : surfaceForBeat(pose.beat.id, pose.local)
      if (notebook.group.parent !== camera) camera.add(notebook.group)
      const notebookActive = pose.beat.id === 'inicio' && (getHeroLayer(pose.progress) === 'notebook' || Boolean(frame.expanded))
      externalNotebookActive = notebookActive && Boolean(frame.externalNotebookReady)
      notebook.group.visible = notebookActive && !externalNotebookActive
      if (notebook.group.visible) {
        notebook.setFrame(pose.local, frame.yaw, frame.pitch)
        const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 5
        notebook.group.position.set(frame.expanded ? 0 : aspect > 0.95 ? h * aspect * 0.09 : 0, h * 0.02, -5)
        notebook.group.scale.setScalar(1)
        const safe = frame.safeFrame || { left: 0.04, right: 0.96, top: 0.1, bottom: 0.88 }
        if (frame.expanded) {
          const wanted = Math.min(0.84, safe.bottom - safe.top - 0.025, (safe.right - safe.left) * aspect / (16 / 9))
          dockProjectedObject(notebook.group, notebook.screen, camera, { x: (safe.left + safe.right) / 2, y: (safe.top + safe.bottom) / 2, height: wanted, distance: 5 })
          fitProjectedObject(notebook.group, camera, safe, notebook.screen)
        } else {
          setProjectedHeight(notebook.group, notebook.group, camera, (aspect < 0.95 ? 0.66 : 0.65) * (1 - easeBetween(pose.progress, 0.09, 0.13) * 0.65))
          fitProjectedObject(notebook.group, camera, safe)
        }
      }
      if (commerce.visible) {
        for (const id of ['conecta-whatsapp', 'conecta-kanban'] as const) surfaces[id].group.visible = true
        const inspect = frame.expanded && (activeSurface === 'conecta-whatsapp' || activeSurface === 'conecta-kanban') ? activeSurface : undefined
        operation.setFrame({ progress: pose.local, yaw: frame.yaw * 0.7, pitch: frame.pitch * 0.6, animate: frame.animate, inspect }, aspect)
        if (inspect) {
          const selected = surfaces[inspect], safe = frame.safeFrame || { left: 0.04, right: 0.96, top: 0.1, bottom: 0.9 }
          const wanted = Math.min(0.84, safe.bottom - safe.top - 0.025, (safe.right - safe.left) * aspect / SURFACE_ASSETS[inspect].aspect)
          dockProjectedObject(commerce, selected.screen, camera, { x: (safe.left + safe.right) / 2, y: (safe.top + safe.bottom) / 2, height: wanted, distance: 5 })
          fitProjectedObject(commerce, camera, safe, selected.screen)
        } else placeMedia(commerce, operation.nominalHeight, frame, camera, aspect)
      }
      const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
      const eligible = !document.hidden && Boolean((!frame.reducedMotion && !connection?.saveData && !['2g', 'slow-2g'].includes(connection?.effectiveType || '')) || frame.expanded && frame.inspectionMediaAuthorized)
      notebookMedia.video.dataset.scrubEligible = String(eligible && notebookActive)
      notebookMedia.video.dataset.scrubReduced = String(Boolean(frame.reducedMotion))
      notebookMedia.video.dataset.scrubReason = !notebookActive ? 'inactive' : frame.reducedMotion ? 'reduced' : document.hidden ? 'hidden' : !eligible ? 'data' : 'active'
      notebookMedia.update(eligible && notebookActive, notebookActive, frame.notebookPlaying === false)
      for (const id of ['printers', 'restaurant'] as const) {
        temporal[id].group.visible = activeSurface === id
        if (activeSurface !== id && temporal[id].group.parent !== root) root.add(temporal[id].group)
      }
      for (const [id, surface] of Object.entries(surfaces)) {
        const visible = id === 'printers' ? pose.weights.blades > 0.02 : id === 'restaurant' ? pose.beat.id === 'construir' : commerce.visible
        const manualPlayer = host.ownerDocument.querySelector(`[data-surface-case="${id}"] dialog[open]`)
        const allowed = eligible && pose.beat.id !== 'inicio' && activeSurface === id && !manualPlayer
        surface.video.dataset.scrubEligible = String(allowed)
        surface.video.dataset.scrubReduced = String(Boolean(frame.reducedMotion))
        surface.video.dataset.scrubReason = activeSurface !== id ? 'inactive' : frame.reducedMotion ? 'reduced' : document.hidden ? 'hidden' : manualPlayer ? 'manual' : !eligible ? 'data' : 'active'
        if (id === 'printers' || id === 'restaurant') {
          const sequence = temporal[id]
          if (activeSurface === id) {
            const scenePose = sequence.setFrame(pose.local, Boolean(frame.reducedMotion), allowed, aspect, frame.expanded ? frame.inspectionTarget?.sceneId || 'current' : undefined, Boolean(frame.expanded))
            sequence.group.rotation.set(frame.pitch * 0.5, frame.yaw * 0.65, 0)
            placeMedia(sequence.group, id === 'printers' ? 2.53 : 3.32, frame, camera, aspect)
            if (frame.expanded) {
              const face = sequence.cards[scenePose.frontIndex % 3].screen
              const safe = frame.safeFrame || { left: 0.04, right: 0.96, top: 0.1, bottom: 0.9 }
              const wanted = Math.min(0.84, safe.bottom - safe.top - 0.025, (safe.right - safe.left) * aspect / SURFACE_ASSETS[id].aspect)
              dockProjectedObject(sequence.group, face, camera, { x: (safe.left + safe.right) / 2, y: (safe.top + safe.bottom) / 2, height: wanted, distance: 5 })
              fitProjectedObject(sequence.group, camera, safe, face)
            }
            if (!frame.expanded) {
              const travel = getSiteJourneyPose(id, pose.local, Boolean(frame.reducedMotion))
              const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 5
              sequence.group.position.x += travel.x * viewHeight * aspect
              sequence.group.position.y += travel.y * viewHeight
              sequence.group.position.z += travel.z
              sequence.group.rotation.y += travel.yaw; sequence.group.rotation.x += travel.pitch
              sequence.group.scale.multiplyScalar(travel.scale)
              fitProjectedObject(sequence.group, camera, frame.safeFrame || { left: 0.04, right: 0.96, top: 0.1, bottom: 0.88 })
            }
            const duration = Number.isFinite(surface.video.duration) && surface.video.duration > 0 ? surface.video.duration : TEMPORAL_SCENES[id].duration
            surface.update(scenePose.targetTime / duration, allowed, true, Boolean(frame.expanded), Boolean(frame.expanded && frame.inspectionPlaying === false))
          } else {
            surface.video.dataset.sequenceActive = 'false'
            surface.video.dataset.visibleScenes = ''
            surface.update(0, false, false)
          }
        } else {
          const mediaProgress = id === 'conecta-whatsapp' ? Math.min(1, pose.local * 2) : Math.max(0, (pose.local - 0.5) * 2)
          surface.update(mediaProgress, allowed, visible, Boolean(frame.expanded), Boolean(frame.expanded && frame.inspectionPlaying === false))
        }
      }
      room.updateWorldMatrix(true, true)
      camera.updateMatrixWorld(true)
      for (const pillar of corridorPillars) {
        cameraSpace.setFromMatrixPosition(pillar.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
        // These room columns are scenery, not the temporal plates' occluder.
        // Keep them behind the entire active trio, including during a drag.
        pillar.visible = !temporal.printers.group.visible && !temporal.restaurant.group.visible || cameraSpace.z <= -8
      }

      if (foreground.parent !== camera) camera.add(foreground)
      foreground.visible = !frame.expanded && pose.occlusion > 0.001
      const depth = 0.9
      const h = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * depth
      const w = h * aspect
      foreground.position.set((0.5 - pose.cutPhase) * w * 2.8, 0, -depth)
      foreground.rotation.z = pose.transition === 'glass' ? -0.19 : 0.19
      shutter.scale.set(w * 0.84, h * 2.4, 0.14)
      edge.scale.y = sliver.scale.y = h * 2.4
      edge.position.x = w * 0.42
      sliver.position.x = -w * 0.42
      shutter.visible = edge.visible = sliver.visible = pose.transition !== 'iris'
      irisLeft.visible = irisRight.visible = pose.transition === 'iris'
      if (pose.transition === 'iris') {
        foreground.position.x = 0
        foreground.rotation.z = 0
        const opening = 1 - pose.occlusion
        irisLeft.scale.set(w * 0.54, h * 1.6, 0.12)
        irisRight.scale.copy(irisLeft.scale)
        irisLeft.position.set(-w * (0.26 + opening), 0, 0)
        irisRight.position.set(w * (0.26 + opening), 0, 0)
      }
    },
    suspend() { notebookMedia.update(false, false); Object.values(surfaces).forEach(surface => {
      surface.video.dataset.scrubEligible = 'false'
      surface.video.dataset.scrubReason = document.hidden ? 'hidden' : 'inactive'
      surface.update(0, false)
    }) },
    dispose() {
      temporal.printers.dispose()
      temporal.restaurant.dispose()
      operation.dispose()
      notebook.dispose()
      notebookMedia.dispose()
      Object.values(surfaces).forEach(surface => surface.dispose())
      leaves[2].removeFromParent()
      commerce.removeFromParent()
      portal.removeFromParent()
      foreground.removeFromParent()
      root.clear()
      foreground.clear()
      resources.dispose()
    },
  }
}
