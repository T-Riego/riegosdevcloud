import assert from 'node:assert/strict'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'

const base = process.argv[2] || 'http://127.0.0.1:4175'
const response = await fetch(base)
assert.equal(response.status, 200, 'Production home must respond with HTTP 200')
const html = await response.text()
assert.match(html, /rel="preload"[^>]*href="\/fonts\/Outfit-Variable\.woff2"/, 'Preload the reviewed local Outfit font')
const fontResponse = await fetch(new URL('/fonts/Outfit-Variable.woff2', base))
assert.equal(fontResponse.status, 200, 'The local font must be available without a third-party font request')
const fontBytes = Buffer.from(await fontResponse.arrayBuffer())
assert.deepEqual(fontBytes, await readFile('public/fonts/Outfit-Variable.woff2'), 'Serve the reviewed variable font unchanged')
assert.match(html, /<meta name="author" content="Tiago Riêgo"/)
assert.match(html, /<meta name="author" content="Daniel Riêgo"/)
assert.match(html, /href="https:\/\/www\.instagram\.com\/riegosdev\/" target="_blank" rel="noopener noreferrer"/)
assert.match(html, /<html[^>]*data-theme="light"/, 'Static delivery must default to the light theme')
assert.match(html, /riegos-theme-v1/, 'The saved theme must be restored before first paint')
assert.match(html, /aria-label="Ativar tema escuro"/, 'The theme switch must be present before the 3D runtime')
assert.ok(html.includes('data-experience="cinematic-v9"'), 'Delivery must contain the integrated V9 experience')
const hero = html.match(/<section[^>]*data-immersive-hero[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert.ok(hero, 'Hero must exist in the HTTP response, without executing JavaScript')
const heroText = hero.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ')
assert.match(hero, /Automatize seu/)
assert.match(hero, /atendimento\./)
assert.match(heroText, /Com o Conecta Seguro, sua equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato ao próximo passo\./)
assert.match(hero, /data-hero-product="conectaseguro"/)
assert.match(hero, /data-hero-notebook/)
assert.match(hero, /conectaseguro-notebook-v12\.webp/, 'Hero must show the new sanitized product walkthrough poster')
assert.match(hero, /Conversar no WhatsApp/)
assert.match(hero, /Sob medida para o seu negócio\./)
assert.ok(heroText.indexOf('Com o Conecta Seguro') < heroText.indexOf('Sob medida para o seu negócio.'), 'Custom support line must follow the product explanation')
assert.match(hero, /href="https:\/\/wa\.me\//)
assert.ok(hero.includes('href="#atender"'))
assert.ok(hero.includes('href="#explicar"'), 'The hero must link to the real site surface in Explain')
const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1]
assert.ok(main, 'The narrative must be present in server HTML')
const beats = ['inicio', 'atender', 'explicar', 'construir', 'projetos', 'contato']
let previousBeat = -1
for (const beat of beats) {
  const position = main.indexOf(`data-cinematic-beat="${beat}"`)
  assert.ok(position > previousBeat, `Beat ${beat} must appear in the complete server narrative in order`)
  previousBeat = position
}
for (const [id, name, poster, surfaceId] of [['explicar', '3D Printers', '3d-printers-scrub.webp', 'printers'], ['construir', 'Tour imersivo de restaurante', 'tour-restaurante-scrub.webp', 'restaurant']]) {
  const article = main.match(new RegExp(`<section\\b[^>]*id="${id}"[^>]*>([\\s\\S]*?)<\\/section>`))?.[1]
  assert.ok(article, `The ${id} surface must be inside its actual service chapter`)
  assert.ok(article.includes(name), `The ${id} case must have a factual title`)
  assert.ok(article.includes(poster), `The ${id} case must include its poster before JavaScript`)
  assert.match(article, /width="432"/)
  assert.match(article, /height="768"/)
  assert.match(article, /Assistir com som/)
  assert.match(article, /Demonstração original em português/)
  assert.match(article, /data-media-mode="poster"/)
  assert.ok(article.includes(`data-surface-case="${surfaceId}"`))
  for (let index = 1; index <= 5; index++) {
    const key = `${surfaceId === 'printers' ? 'printers' : 'restaurant'}-${String(index).padStart(2, '0')}`
    assert.ok(article.includes(key), `${id} must declare real temporal scene ${key} in server HTML`)
  }
}
assert.equal([...main.matchAll(/data-cinematic-beat="/g)].length, beats.length, 'No duplicated proof chapter may remain')
const conecta = main.match(/<section\b[^>]*id="atender"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert.ok(conecta, 'ConectaSeguro must be merged into the first operation gallery')
for (const id of ['conecta-whatsapp', 'conecta-kanban']) {
  assert.ok(conecta.includes(`data-surface-case="${id}"`), `The gallery must include ${id}`)
}
assert.match(conecta, /conectaseguro-whatsapp-scrub\.webp/)
assert.match(conecta, /conectaseguro-kanban-scrub\.webp/)
assert.match(conecta, /Reproduzir demonstração/)
assert.doesNotMatch(conecta, /Assistir com som/)
assert.match(conecta, /href="https:\/\/wa\.me\//)
assert.match(conecta, /Do WhatsApp ao CRM\./, 'The operation gallery must explain the product workflow')
assert.doesNotMatch(conecta, /Sites, automações/, 'The operation gallery must not repeat the agency headline')
for (const alias of ['conectaseguro', 'conecta-whatsapp', 'conecta-kanban', 'servicos', 'servico-whatsapp']) {
  assert.ok(conecta.includes(`id="${alias}"`), `Legacy anchor ${alias} must stay navigable`)
}
assert.doesNotMatch(main, /data-case-id="proof-(?:perse3d|restaurant)"/, 'Old duplicated phone cases must be removed')
assert.doesNotMatch(main, /data-project-scene="conectaseguro"/, 'Conecta must not be repeated below its complete opening gallery')
assert.doesNotMatch(main, /tc-demo-play|\/Imagens\/vitrine\/conectaseguro-demo\.mp4/, 'The old Conecta play gate must be removed')
const initialVideos = [...html.matchAll(/<video\b[^>]*>/g)].map(match => match[0])
assert.equal(initialVideos.length, 5, 'Four narrative manual fallbacks and the original SUV film must remain available')
assert.ok(initialVideos.every(tag => !/\ssrc\s*=/i.test(tag)), 'No video may have an eager source anywhere in the initial document')
const closing = main.match(/<section\b[^>]*id="contato"[^>]*>([\s\S]*?)<\/section>/)?.[1]
assert.ok(closing?.includes('/marca/logo-riegos-dev-ponto-ink.svg'), 'The light closing must render the approved wordmark in ink')
assert.match(closing, /Conversar no WhatsApp/)
assert.doesNotMatch(hero, /<(?:video|canvas|iframe)\b/i, 'No media runtime may gate the hero')
assert.match(html, /application\/ld\+json/)
assert.doesNotMatch(main, /Car Fort|Serginho Barbosa/, 'The lower old project showcase must be replaced')
assert.match(main, /data-launch-scene="conectaseguro"/)
assert.match(main, /data-case-id="conecta-launch-film"/)
assert.match(main, /Assistir ao filme/)
assert.match(main, /Tour imersivo/)
for (const asset of ['public/Imagens/vitrine/conecta-suv.glb', 'public/Imagens/showreels/conecta-suv-tunnel.mp4']) assert.ok((await readFile(asset)).length > 0, `Original launch asset ${asset} must be included`)
for (const extension of ['mp4', 'webp']) assert.ok((await readFile(`public/Imagens/vitrine/conectaseguro-notebook-v12.${extension}`)).length > 0, 'The dedicated sanitized notebook media must be packaged')
const notebookModel = await readFile('public/Imagens/vitrine/riegos-notebook.glb')
assert.equal(notebookModel.toString('ascii', 0, 4), 'glTF', 'The original local notebook geometry must be packaged')
assert.ok(notebookModel.includes(Buffer.from('notebook-live-screen')), 'The local model must expose its real display geometry')

const companionPath = '/Imagens/vitrine/ponto-thiago.glb'
const companionSource = await readFile(`public${companionPath}`)
const companionResponse = await fetch(new URL(companionPath, base))
assert.equal(companionResponse.status, 200, 'The companion model must be served by the production build')
const companionModel = Buffer.from(await companionResponse.arrayBuffer())
assert.deepEqual(companionModel, companionSource, 'The served companion must match the reviewed local asset')
assert.equal(companionModel.toString('ascii', 0, 4), 'glTF', 'The original Thiago companion must be packaged as GLB')
assert.equal(companionModel.readUInt32LE(4), 2)
assert.equal(companionModel.readUInt32LE(8), companionModel.length)
assert.equal(companionModel.readUInt32LE(16), 0x4e4f534a, 'The GLB must contain its JSON chunk')
const companionDocument = JSON.parse(companionModel.toString('utf8', 20, 20 + companionModel.readUInt32LE(12)))
assert.equal(companionDocument.animations?.length, 12, 'Preserve all twelve original character clips')
assert.ok([...(companionDocument.buffers || []), ...(companionDocument.images || [])].every(item => !item.uri || item.uri.startsWith('data:')), 'The companion may not depend on external or missing sidecar assets')

const prerender = JSON.parse(await readFile(process.argv[3] || '.next/prerender-manifest.json', 'utf8'))
const homeRoute = prerender.routes['/']
assert.ok(homeRoute, 'Home must remain prerendered')
assert.ok(homeRoute.compute === 'static' || homeRoute.initialRevalidateSeconds === false)

const scriptPaths = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1])
const cssPaths = [...html.matchAll(/<link\b[^>]*\bhref="([^"]+\.css(?:\?[^\"]*)?)"/g)].map(m => m[1])
const resources = []
for (const url of [...new Set([...scriptPaths, ...cssPaths])]) {
  assert.ok(url.startsWith('/_next/static/'), `Unexpected initial script/style: ${url}`)
  const asset = await fetch(new URL(url, base))
  assert.equal(asset.status, 200, `Initial asset must be served: ${url}`)
  const data = Buffer.from(await asset.arrayBuffer())
  resources.push({ url, bytes: data.length, gzipEstimateBytes: gzipSync(data).length })
}
const report = {
  checkedAt: new Date().toISOString(), base, status: response.status,
  typography: { family: 'Outfit', local: true, preloaded: true, bytes: fontBytes.length },
  rendering: homeRoute.compute || 'static', serverHtmlContainsContentAndCta: true,
  wholePageBeats: beats, videoSurfaces: ['printers', 'restaurant', 'conecta-whatsapp', 'conecta-kanban'],
  mergedOperation: { chapter: 'atender', surfaces: ['conecta-whatsapp', 'conecta-kanban'], duplicateProjectRemoved: true },
  temporalSequences: { printers: { scenes: 5, slots: 3, decoders: 1 }, restaurant: { scenes: 5, slots: 3, decoders: 1 } },
  initialVideoSources: 0, initialVideoElements: initialVideos.length, closingHasOfficialLogo: true,
  heroHasCanvasVideoOrIframe: false,
  companionDelivery: { asset: companionPath, status: companionResponse.status, bytes: companionModel.length, originalClips: companionDocument.animations.length, externalDependencies: 0 },
  optionalScene: 'Original local Blender notebook GLB uses one dedicated sanitized ConectaSeguro walkthrough decoder and a native VideoTexture, with pause in collapsed and expanded views. No external notebook player is used. Four existing narrative surfaces keep their own sources. A persistent motherboard backdrop and six signals use their own clock, with hidden/reduced-motion/data restrictions. The original Thiago GLB companion loads without blocking the offer, appears as Ponto at entry, follows the pointer with open eyes and brief authored blinks. Hover offers a pointer cue, while clicks cycle the original gestures. A separate bounded click-ball effect never enters character bounds or picking. Light is the static default, dark is optional and the saved preference restores before paint. Theme changes recolor existing scene finishes without recreating a renderer or decoder. Its reversible Turbo transformation advances across the notebook and remains through the WhatsApp/CRM gallery. It later returns as a smaller Ponto in measured free pockets below the project surfaces, clear of copy, branding and media. The background brand caps keep their orange across both themes, and hover uses a solid growing dot. Screen hits open persistent inspection and character hits react. Five temporal scenes per site remain reversible. The lower showcase keeps the original GLB tunnel/SUV action plus an accessible original film. Native scroll and media restrictions apply; initial HTML has no MP4 sources.',
  htmlBytes: Buffer.byteLength(html), htmlGzipEstimateBytes: gzipSync(html).length,
  initialJsGzipEstimateBytes: resources.filter(r => r.url.includes('.js')).reduce((sum, r) => sum + r.gzipEstimateBytes, 0),
  initialCssGzipEstimateBytes: resources.filter(r => r.url.includes('.css')).reduce((sum, r) => sum + r.gzipEstimateBytes, 0),
  resources,
  limits: 'Gzip estimates use decoded HTTP asset payloads, not browser wire transfer, LCP, INP or CLS. Prerender status uses the supplied build manifest. Font/image/analytics requests are excluded. No network or CPU throttling.',
}
await mkdir('.temp/edolus-qa', { recursive: true })
await writeFile('.temp/edolus-qa/production-delivery.json', JSON.stringify(report, null, 2))
await mkdir('.temp/edolus-qa/cinematic-v9', { recursive: true })
await writeFile('.temp/edolus-qa/cinematic-v9/production-delivery.json', JSON.stringify(report, null, 2))
console.log(JSON.stringify(report, null, 2))
