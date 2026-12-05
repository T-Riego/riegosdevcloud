import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3 } from 'three'
import { createTechnologyWorld } from '@/components/experience/technology-world'
import * as companionFactory from '@/components/experience/thiago-ponto-companion'

const capture = vi.hoisted(() => ({ scene: null as Scene | null, camera: null as PerspectiveCamera | null, background: null as Scene | null, backdropCamera: null as PerspectiveCamera | null }))
vi.mock('three', async () => {
  const actual = await vi.importActual<typeof import('three')>('three')
  return { ...actual,
    WebGLRenderer: class {
      domElement = document.createElement('canvas')
      renderLists = { dispose() {} }
      setClearColor() {} setPixelRatio() {} setSize() {} dispose() {} forceContextLoss() {}
      setViewport() {} setScissor() {} setScissorTest() {} clear() {} clearDepth() {}
      render(scene: Scene, camera: PerspectiveCamera) {
        scene.updateMatrixWorld(true); camera.updateMatrixWorld(true)
        if (scene.name === 'technology-foreground') { capture.scene = scene; capture.camera = camera }
        if (scene.name === 'persistent-processor-backdrop') { capture.background = scene; capture.backdropCamera = camera }
      }
    },
    PMREMGenerator: class { fromScene() { return { texture: new actual.Texture(), dispose() {} } } dispose() {} },
  }
})
vi.mock('three/addons/loaders/GLTFLoader.js', () => ({ GLTFLoader: class { load(_url: string, done: (value: { scene: Group }) => void) {
  const car = new Group(); car.name = 'ConectaSUV'
  const body = new Mesh(new BoxGeometry(2.05, 1.7, 4.35), new MeshStandardMaterial()); body.name = 'test-suv-body'; body.position.y = 0.85; car.add(body); done({ scene: car })
} } }))
beforeEach(() => { vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {}); vi.spyOn(HTMLMediaElement.prototype, 'load').mockImplementation(() => {}) })
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

function readyCompanion() {
  const group = new Group(), effectsGroup = new Group()
  const body = new Mesh(new BoxGeometry(0.6, 1, 0.3), new MeshStandardMaterial())
  group.add(body)
  vi.spyOn(companionFactory, 'createThiagoPontoCompanion').mockReturnValue({ group, effectsGroup, status: 'ready', readyPromise: null, setFrame(frame) { group.visible = frame.active }, setClipping() {}, suspend() {}, dispose() { body.geometry.dispose(); body.material.dispose() } })
  return body
}
function box(element: Element, left: number, top: number, width: number, height: number) {
  const rect = { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(rect as DOMRect)
  return rect
}

describe('the launch composition in a real perspective camera', () => {
  it.each([[1440, 900, 0.85], [390, 844, 0.78]])('keeps the closing preferred dock in its own desktop/phone gutter at %s pixels', (width, height, x) => {
    readyCompanion()
    const world = createTechnologyWorld(document.createElement('div')); world.resize(width, height, 1)
    world.render({ progress: 0.97, yaw: 0, pitch: 0, time: 1, animate: true })
    expect(world.canvas.dataset.companionVisible).toBe('true')
    const anchor = JSON.parse(world.canvas.dataset.companionAnchor!)
    expect(anchor.x).toBeCloseTo(width * x, 0)
    world.dispose()
  })
  it('keeps a gesture effect out of the mascot hit region and projected body bounds', () => {
    const group = new Group(), effectsGroup = new Group()
    const body = new Mesh(new BoxGeometry(0.6, 1, 0.3), new MeshStandardMaterial())
    const ball = new Mesh(new BoxGeometry(0.1, 0.1, 0.1), new MeshStandardMaterial()); ball.position.x = 20
    group.add(body); effectsGroup.add(ball)
    vi.spyOn(companionFactory, 'createThiagoPontoCompanion').mockReturnValue({ group, effectsGroup, status: 'ready', readyPromise: null, setFrame() {}, setClipping() {}, suspend() {}, dispose() {} })
    const queried: unknown[][] = []
    vi.spyOn(Raycaster.prototype, 'intersectObjects').mockImplementation(objects => { queried.push(objects); return [] })
    const world = createTechnologyWorld(document.createElement('div')); world.resize(1440, 900, 1)
    world.render({ progress: 0, yaw: 0, pitch: 0, time: 0.2, animate: true })
    world.hitTest!(0, 0)
    expect(queried[0]).toContain(body)
    expect(queried[0]).not.toContain(ball)
    const bounds = JSON.parse(world.canvas.dataset.companionBounds!)
    expect(bounds.right).toBeLessThan(1440)
    world.dispose(); body.geometry.dispose(); body.material.dispose(); ball.geometry.dispose(); ball.material.dispose()
  })
  it('switches the same scene resources between light and dark without changing media or accumulating colors', () => {
    const world = createTechnologyWorld(document.createElement('div')); world.resize(1440, 900, 1)
    const frame = { progress: 0.3, yaw: 0, pitch: 0, time: 1, animate: false }
    const media = world.notebookVideo
    world.render({ ...frame, theme: 'light' })
    const originalScene = capture.scene!, room = originalScene.getObjectByName('perspective-corridor')!
    const floor = (room.children[0] as Mesh).material as MeshStandardMaterial
    const structure = (room.children[1] as Mesh).material as MeshStandardMaterial
    const floorLight = floor.color.clone(), fogLight = originalScene.fog!.color.clone()
    const setColor = vi.spyOn(structure.color, 'set')
    world.render({ ...frame, theme: 'light' })
    expect(setColor).not.toHaveBeenCalled()
    world.render({ ...frame, theme: 'dark' })
    expect(floor.color.equals(floorLight)).toBe(false)
    expect(originalScene.fog!.color.equals(fogLight)).toBe(false)
    world.render({ ...frame, theme: 'dark' })
    expect(setColor).toHaveBeenCalledTimes(1)
    world.render({ ...frame, theme: 'light' })
    expect(floor.color.equals(floorLight)).toBe(true)
    expect(originalScene.fog!.color.equals(fogLight)).toBe(true)
    expect(capture.scene).toBe(originalScene)
    expect(world.notebookVideo).toBe(media)
    expect(world.canvas.dataset.experienceTheme).toBe('light')
    world.dispose()
  })
  it.each([
    { width: 390, height: 844, progress: 0.09597, bottom: 184.375, center: 211.375, notebookBottom: undefined },
    { width: 320, height: 740, progress: 0.08027, bottom: 256.6875, center: 283.6875, notebookBottom: undefined },
    { width: 390, height: 844, progress: 0.07678, bottom: 274.375, center: 417, notebookBottom: 390 },
    { width: 320, height: 740, progress: 0.08027, bottom: 256.6875, center: 365, notebookBottom: 338 },
  ])('docks the hero Turbo below copy and any active notebook at $width pixels', ({ width, height, progress, bottom, center, notebookBottom }) => {
    const header = document.createElement('header'); header.className = 'tc-header'
    Object.defineProperty(header, 'getBoundingClientRect', { value: () => ({ bottom: 76, height: 76 }) })
    const hero = document.createElement('section'); hero.id = 'inicio'
    const copy = document.createElement('div'); copy.className = 'tc-copy tc-hero-copy'
    const notebook = document.createElement('div'); notebook.className = 'tc-notebook-local'; notebook.dataset.notebookActive = 'true'
    Object.defineProperty(notebook, 'getBoundingClientRect', { value: () => ({ bottom: notebookBottom }) })
    Object.defineProperty(copy, 'getBoundingClientRect', { value: () => ({ top: -180, bottom }) })
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { backgroundImage: 'none' } as CSSStyleDeclaration : originalStyle(element))
    hero.append(copy); document.body.append(header, hero)
    if (notebookBottom !== undefined) document.body.append(notebook)
    const world = createTechnologyWorld(document.createElement('div')); world.resize(width, height, 1)
    try {
      world.render({ progress, yaw: 0, pitch: 0, time: 1, animate: true, externalNotebookReady: notebookBottom !== undefined })
      expect(world.canvas.dataset.companionForm).toBe('Turbo')
      expect(world.canvas.dataset.companionDock).toBe('hero-below-copy')
      expect(JSON.parse(world.canvas.dataset.companionHitCenter!).y).toBeCloseTo(center, 1)
    } finally { world.dispose(); header.remove(); hero.remove(); notebook.remove() }
  })
  it('keeps Turbo through CRM outside real copy and visible media rather than returning to the header C dock', () => {
    readyCompanion()
    vi.stubGlobal('innerWidth', 390)
    const header = document.createElement('header'); header.className = 'tc-header'
    box(header, 0, 0, 390, 76)
    const article = document.createElement('article'); article.id = 'conecta-whatsapp'
    const copy = document.createElement('div'); copy.className = 'tc-copy'
    const firstLine = document.createElement('p'); firstLine.className = 'tc-eyebrow'; firstLine.textContent = 'ConectaSeguro / 01'
    box(copy, 20, 95, 350, 305)
    const ink = { left: 20, right: 370, top: 130, bottom: 360 }
    vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents() {}, getBoundingClientRect: () => ink } as unknown as Range)
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { bottom: '-96px' } as CSSStyleDeclaration : originalStyle(element))
    copy.append(firstLine); article.append(copy); document.body.append(header, article)
    const world = createTechnologyWorld(document.createElement('div')); world.resize(390, 844, 1)
    world.render({ progress: 0.3, yaw: 0, pitch: 0, time: 1, animate: true })
    expect(world.canvas.dataset.companionForm).toBe('Turbo')
    expect(world.canvas.dataset.companionVisible).toBe('true')
    expect(Number(world.canvas.dataset.companionOverlap)).toBe(0)
    const bounds = JSON.parse(world.canvas.dataset.companionBounds!)
    expect(bounds.top).toBeGreaterThanOrEqual(ink.bottom + 12)
    expect(bounds.bottom).toBeLessThan(844)
    const media = JSON.parse(world.canvas.dataset.companionMediaBounds!)
    expect(bounds.top >= media.bottom + 11 || bounds.right <= media.left - 11 || bounds.left >= media.right + 11).toBe(true)
    expect(copy.style.getPropertyValue('--companion-veil-start')).toBe('33.0px')
    world.dispose(); header.remove(); article.remove()
  })
  it('keeps the operation Turbo below the real mobile copy veil and above the HUD when the header gap closes', () => {
    readyCompanion()
    vi.stubGlobal('innerWidth', 320)
    const header = document.createElement('header'); header.className = 'tc-header'
    box(header, 0, 0, 320, 76)
    const article = document.createElement('article'); article.id = 'conecta-whatsapp'
    const copy = document.createElement('div'); copy.className = 'tc-copy'
    const firstLine = document.createElement('p'); firstLine.className = 'tc-eyebrow'; firstLine.textContent = 'ConectaSeguro / 01'
    box(copy, 20, -200, 280, 577)
    vi.spyOn(document, 'createRange').mockReturnValue({ selectNodeContents() {}, getBoundingClientRect: () => ({ left: 20, right: 300, top: -165, bottom: 360 }) } as unknown as Range)
    Object.defineProperty(firstLine, 'getBoundingClientRect', { value: () => ({ top: -165 }) })
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { bottom: '-96px', backgroundImage: 'linear-gradient(black, transparent)' } as CSSStyleDeclaration : originalStyle(element))
    const hud = document.createElement('div'); hud.id = 'cinematic-scene-controls'
    const controls = document.createElement('div'); controls.className = 'tc-controls'
    box(controls, 20, 700, 280, 44)
    copy.append(firstLine); article.append(copy); hud.append(controls); document.body.append(header, article, hud)
    const world = createTechnologyWorld(document.createElement('div')); world.resize(320, 800, 1)
    world.render({ progress: 0.3, yaw: 0, pitch: 0, time: 1, animate: true })
    expect(world.canvas.dataset.companionForm).toBe('Turbo')
    expect(world.canvas.dataset.companionVisible).toBe('true')
    const bounds = JSON.parse(world.canvas.dataset.companionBounds!)
    expect(bounds.top).toBeGreaterThanOrEqual(473 + 11)
    expect(bounds.bottom).toBeLessThan(700 - 8)
    expect(bounds.height).toBeGreaterThan(38)
    world.dispose(); header.remove(); article.remove(); hud.remove()
  })
  it('does not raycast an actor whose ancestor has no collision-free pocket, and restores it on reverse', () => {
    const body = readyCompanion()
    const copy = document.createElement('div'); copy.className = 'tc-copy'; document.body.append(copy)
    box(copy, 0, 0, 1440, 900)
    const originalStyle = window.getComputedStyle.bind(window)
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => pseudo ? { backgroundImage: 'none' } as CSSStyleDeclaration : originalStyle(element))
    const queried: unknown[][] = []
    vi.spyOn(Raycaster.prototype, 'intersectObjects').mockImplementation(objects => { queried.push(objects); return [] })
    const world = createTechnologyWorld(document.createElement('div')); world.resize(1440, 900, 1)
    world.render({ progress: 0.5, yaw: 0, pitch: 0, time: 1, animate: true })
    expect(world.canvas.dataset.companionVisible).toBe('false')
    expect(world.canvas.dataset.companionDock).toBe('no-space')
    world.hitTest!(0, 0)
    expect(queried.every(objects => !objects.includes(body))).toBe(true)
    copy.remove()
    world.render({ progress: 0.1, yaw: 0, pitch: 0, time: 1, animate: true })
    expect(world.canvas.dataset.companionVisible).toBe('true')
    world.dispose()
  })
  it('keeps the PCB parent and screen projection fixed while the authored foreground moves and reverses', () => {
    const world = createTechnologyWorld(document.createElement('div')); world.resize(1440, 900, 1)
    let original: number[] | undefined
    for (const progress of [0.129, 0.131, 0.214, 0.216, 0.5, 0.75, 0.86, 0.97, 0.214, 0.129]) {
      world.render({ progress, yaw: progress * 3, pitch: progress * 0.5, time: 2, animate: true })
      const board = capture.background!.getObjectByName('riegos-technology-system')!
      const projected = board.getWorldPosition(new Vector3()).project(capture.backdropCamera!).toArray()
      original ??= projected
      expect(projected).toEqual(original)
      expect(board.parent).toBe(capture.background)
      expect(world.canvas.dataset.processorVisible).toBe('true')
    }
    world.dispose()
  })
  it('does not leave camera-mounted temporal plates in launch or closing after fast forward/reverse navigation', () => {
    const world = createTechnologyWorld(document.createElement('div'))
    world.resize(1440, 900, 1)
    for (const progress of [0.55, 0.72, 0.86, 0.98, 0.55, 0.98]) {
      world.render({ progress, yaw: 0, pitch: 0, time: 0, animate: false })
      if (progress < 0.82) continue
      const visible: string[] = []
      capture.scene!.traverseVisible(object => { if (object.name === 'temporal-scene-image') visible.push(object.name) })
      expect(visible).toEqual([])
      expect(capture.scene!.getObjectByName('temporal-sequence-printers')?.parent?.name).toBe('cinematic-architecture')
      expect(capture.scene!.getObjectByName('temporal-sequence-restaurant')?.parent?.name).toBe('cinematic-architecture')
    }
    world.dispose()
  })
  it.each([[320, 420.35], [1440, 900]])('keeps the SUV in front of the previous environment at %sx%s', async (width, height) => {
    vi.stubGlobal('innerWidth', width)
    const world = createTechnologyWorld(document.createElement('div'))
    world.resize(width, height, 1)
    const frame = { progress: 0.84, yaw: 0, pitch: 0, time: 0, animate: true }
    world.render(frame)
    await vi.waitFor(() => expect(capture.scene?.getObjectByName('ConectaSUV')).toBeDefined())
    world.render(frame); world.render({ ...frame, time: 0.3 }); world.render({ ...frame, time: 3 })
    const scene = capture.scene!, camera = capture.camera!
    expect(scene.getObjectByName('cinematic-architecture')?.visible).toBe(true)
    expect(scene.getObjectByName('conecta-launch-tunnel')?.visible).toBe(false)
    expect(scene.getObjectByName('conecta-launch-rig')?.parent).toBe(scene)
    expect(scene.getObjectByName('physical-lens-occluder')?.visible).toBe(false)
    const car = scene.getObjectByName('test-suv-body')!
    const center = car.getWorldPosition(new Vector3()).project(camera)
    expect(Math.abs(center.x)).toBeLessThan(0.9)
    expect(Math.abs(center.y)).toBeLessThan(0.9)
    if (width > 1000) {
      expect(center.x).toBeGreaterThan(0.3)
      expect(car.getWorldPosition(new Vector3()).x).toBeCloseTo(2.2)
    } else expect(car.getWorldPosition(new Vector3()).x).toBeCloseTo(0.25)
    const ray = new Raycaster(); ray.setFromCamera(new Vector2(center.x, center.y), camera)
    const visible: Mesh[] = []
    scene.traverseVisible(object => { if (object instanceof Mesh && (Array.isArray(object.material) ? object.material : [object.material]).some(material => !material.transparent || material.opacity >= 0.5)) visible.push(object) })
    const hits = ray.intersectObjects(visible, false)
    expect(hits[0]?.object.name).toBe('test-suv-body')
    world.dispose()
  })
})
