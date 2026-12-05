# Mapa do Código — RiegosDev

## Rodada V9 — feedback dos founders — 03/12/2026

Correções validadas, após vídeoVID-20261203-WA0021 e foto de Daniel. Escopo:
notebook realista com carcaça fixa e conteúdo girável no vidro; clique fora fecha
inspeção sem confundir drag; troca exclusiva notebook/PCB; mascote cruza e entra
nas provas por scroll; trilhas em loop; T-Cross autoral pela estrada compartilhada.
Rever movimento reduzido e tornar ativação explícita legível, sem ignorar preferência.
Erro de quadros antigos foi reproduzido como atraso de progress entre capítulos.

Root QA/docs/helperdechegada/Sites, Neo runtime/testes, Robson direção/assetsSUV.
Fontes/copy/PT/EN e saneamento preservados. Transição específica de Solen aguarda
a nova gravação anunciada; não a considerar implementada nem aprovada nesta rodada.
Resultado real, artefatos e limites em docs/cinematic-v9-qa-2026-12-03.md e direção
em cinematic-v9-direction-2026-12-03.md. Atualizar local4175/mesmoSites após freeze.
Repooriginal/VPS/domíniooficial fora do escopo. Blocos V8 e anteriores são históricos.

## Direção vigente — V8 — 03/12/2026

Esta rodada substitui a direção visual V7 rejeitada por Daniel. Hero em notebook
físico 3D; PCB com chips/trilhas restaurados e sinais contínuos; Ponto transforma
em bonequinho completo com reação ao clique. WhatsApp e CRM permanecem no fluxo
único; clique curto na tela abre zoom persistente da face exata com playback mudo,
pausa e giro. Escape/fechar/reset recuperam a navegação. Drag não abre o zoom.
Printers/restaurante mantêm cinco momentos e ganham viagem física reversível.
Tecnologia que sai da tela recebe SUV original saindo do túnel, saltando e rompendo
vidro por relógio; vitrine CarFort/Serginho e capa plana atrás do atendimento saem
desta Home. Fontes/copies preservadas, exceto Construir→Ver tour imersivo.

Root integra, valida no navegador e publica; Robson dirige/revisa motion e mídia;
Neo implementa/testa. Evidências/limites e publicação em
`docs/cinematic-v8-qa-2026-12-03.md`; direção em `cinematic-v8-direction-2026-12-03.md`.
Atualizar local4175 e mesmo Sites público após validação. Nenhum push no repositório
original nem deploy na VPS/domínio oficial. Blocos V7 e anteriores são históricos.

## Atualização vigente — V7 — 03/12/2026

ImmersiveExperience/experience-timeline: seis capítulos, abertura Conecta e aliases.
ConectaHeroProof + ConectaGallery + conecta-operation-rig: prévias/fluxo WA→CRM.
ponto-mascot/ponto-mascot-pose + ponto-symbol/technology-machine/world: transformação
e pulso ambiente. SceneConnections/scene-connections: geometria medida e scroll
reversível; cinematic-v7.css: composição/reveal. QA vigente em docs/cinematic-v7-*.
Atualizar local e mesma hospedagem Sites a cada rodada validada.

## Base preservada — V6 — 03/12/2026

Printers/restaurante: temporal-scene-assets.ts define os cinco marcos reais;
temporal-scene-timeline.ts resolve os três slots e a reversão;
temporal-scene-rig.ts monta placas e promove o decoder ao frame apresentado.
Integração em cinematic-sets.ts, SurfaceCase.tsx e cinematic.css.
113 testes, lint/TypeScript/build passaram. Direção e QA em docs/cinematic-v6-*.
Mesmo Sites público; Ponto/Conecta/Projetos mantêm V5.

## Base preservada — V5 — 03/12/2026

Ponto com aproximação/recuo por scroll; duas abas solidárias com a mesma textura
por caso; conversa WhatsApp com mais respiro/profundidade. Em Projetos, Conecta
usa capa recuada e dois monitores reais de WhatsApp/Kanban, sem gate de reprodução,
com scroll/giro e alternativas acessíveis. Car Fort e Serginho continuam na vitrine.
Mídia saneada V4 reutilizada, originais preservados e sem dependências adicionais.

Root integra/QA/publicação; Robson dirige e Neo implementa. Relatório atual:
`docs/cinematic-v5-qa-2026-12-03.md`, direção em `cinematic-v5-direction-2026-12-03.md`.
Daniel autorizou hospedagem Sites com visualização pública; sem promoção ao domínio
oficial/VPS e sem push no repositório original. Site: appgprj_6b1188db27f48191978582bdf12f7798,
checkout isolado `.temp/sites/riegosdev-cinematic-v5`, export Next em `out/`.
Blocos V4 e anteriores abaixo são históricos; confira o relatório para checks e link final.

## Arquitetura vigente — V4 — 03/12/2026

- Home → ImmersiveExperience → oito beats: início, Atender, Explicar/Printers,
  Construir/restaurante, Conecta WhatsApp, Conecta Kanban, Projetos e Contato.
- SurfaceCase e ConectaGallery: HTML acessível, pôster/manual e slots de controles.
- surface-assets: IDs, proporções, fonte derivada, pôster e reprodução manual.
- video-surface: VideoTexture no mesmo plano/transform da moldura física.
- scroll-video-controller: seek pausado/mudo, metadata, latest-wins, throttle45ms,
  troca de fonte/geração e cleanup. Sem MP4 inicial.
- ponto-symbol: path/círculo oficial via SVGLoader, extrusão/chanfro e materiais.
- technology-world/cinematic-sets: poses e enquadramento das quatro superfícies.
- TechnologyScene: interação, expansão, fallback, import e RAF adaptativo até60;
  render cessa após estabilizar. Limite não equivale a benchmark.
- ProjectShowcase e carro inferior preservados nesta rodada.
- cinematic.css e copy PT/EN; controles fora das faces, aviso de mídia gravada.
- tests: mídia/seek, geometria, lifecycle, timeline, navegação e UI acessível.
- check-home-delivery: V4, oito beats, quatro pôsteres/superfícies e HTML sem src MP4.
- docs/cinematic-v4-{direction,conversion,qa}-2026-12-03.md: fonte atual da entrega.

O mapa V3 abaixo é histórico; as decisões atuais estão em Instrucoes.md e CLAUDE.md.

## Arquitetura histórica — V3 cinematográfica — 02/12/2026

- Home: app/page.tsx → ImmersiveExperience → oito beats com oferta/prova/contato.
- experience-timeline.ts: câmera/alvo/FOV/oclusão e pesos de rigs, funções puras.
- useCinematicProgress.ts: âncoras reais e preferências/visibilidade.
- technology-world.ts: renderer/câmera/luz; technology-machine.ts: núcleo/carcaças.
- cinematic-sets.ts e scene-resources.ts: corredor, lâminas, portal, galeria e íris.
- TechnologyScene.tsx: fallback/import/drag/teclado/pausa e HUD sem máscara.
- ProofFilms/CinematicVideo/media-coordinator/proof-assets: dois casos e política
  de mídia única; previews visíveis e completos com som opt-in.
- ProjectShowcase: vitrine real e demo ConectaSeguro sob demanda.
- cinematic.css: layout V3; app/globals.css mantém tokens/regras legadas.
- lib/content/pt-BR.ts e en.ts: grupo immersive/proof tipado.
- public/Imagens/showreels: dois posters, dois teasers de 6s e dois completos de 20s.
- tests: timeline, mídia/coordenador, GPU/lifecycle e comportamento de navegação.
- scripts/check-home-delivery.mjs: HTML/prerender/oito beats/posters/zero src inicial.
- docs/cinematic-direction, cinematic-conversion, cinematic-v3-qa e edolus-performance
  de02/12/2026 registram direção, hipótese, validação e limites.

Next 16.5.0, React 19.2.4, Three 0.187.0. Home pré-renderizada, engine progressiva.
As seções Ponto/CSS e a V2 de quatro poses são históricas, sem montagem ativa.
A direção vigente é Instrucoes.md. O mapa abaixo é histórico de outras versões.

Atualizado em: 2026-05-14

## Raiz

- `package.json`: dependencias e scripts.
- `next.config.ts`: configuracao do Next.js.
- `tsconfig.json`: aliases e configuracao TypeScript.
- `eslint.config.mjs`: ESLint.
- `CLAUDE.md`: contexto atual para agentes.
- `PRD-LOVABLE.md`: PRD atual do site.
- `public/robots.txt`: liberacao de crawlers, incluindo Meta/Facebook para verificacao e Sharing Debugger.
- `.env.local`: variaveis locais ignoradas pelo Git; atualmente guarda `NEXT_PUBLIC_CLARITY_PROJECT_ID=wqzbfoy9h9`.

## App Router

- `app/layout.tsx`: layout raiz, fonte Inter, metadata e provider de locale.
- `app/page.tsx`: composicao da SPA e montagem do `PageEngagementTracker`.
- `app/globals.css`: Tailwind v4, tokens do tema claro e utilitarios globais.
- `app/sitemap.ts`: sitemap com `https://riegosdev.cloud` e paginas legais.
- `app/privacidade/page.tsx`: Politica de Privacidade.
- `app/termos/page.tsx`: Termos de Servico.
- `app/exclusao-de-dados/page.tsx`: instrucoes de exclusao de dados para Meta/LGPD.

## Conteudo

- `lib/content/pt-BR.ts`: fonte principal de conteudo e tipo `SiteContent`.
- `lib/content/en.ts`: traducao inglesa validada contra `SiteContent`.
- `lib/types.ts`: tipos publicos de locale e conteudo.

## Estado global

- `context/LocaleContext.tsx`: contexto de idioma, leitura de `localStorage`, toggle e hook `useLocale`.

## Layout

- `components/layout/Header.tsx`: logo, links, idioma, menu mobile e scroll lock.
- `components/layout/Footer.tsx`: logo, links sociais, links legais e copyright.
- `components/legal/LegalDocument.tsx`: layout compartilhado das paginas legais.

## Analytics e Tracking

- `components/analytics/ClarityAnalytics.tsx`: injeta Microsoft Clarity via `next/script`, usando `NEXT_PUBLIC_CLARITY_PROJECT_ID`.
- `components/analytics/PageEngagementTracker.tsx`: dispara `page_viewed`, `scroll_depth_reached` e `section_viewed`.
- `components/analytics/TrackedWhatsAppLink.tsx`: encapsula links de WhatsApp e dispara `whatsapp_clicked`.
- `lib/analytics.ts`: wrapper central de eventos, sanitizacao de query params sensiveis e ponte para `window.clarity`.
- `scripts/check-seo-phase1.mjs`: check local para SEO, JSON-LD, sitemap, Clarity e eventos principais.

## Secoes ativas

- `components/sections/HeroSection.tsx`: hero claro em duas colunas, CTAs e imagem.
- `components/sections/ServicesSection.tsx`: bento/grid de servicos com imagens e video.
- `components/sections/PortfolioSection.tsx`: processo e portfolio com cards/chips.
- `components/sections/CtaSection.tsx`: CTA final para WhatsApp.
- `components/sections/DiagnosticSection.tsx`: diagnostico gratuito antes do CTA final.

## UI compartilhada

- `components/ui/SmoothScroll.tsx`: Lenis.
- `components/ui/WhatsAppFab.tsx`: botao flutuante do WhatsApp.
- `components/ui/AnimateOnScroll.tsx`, `ScrollAnimator.tsx`, `ScrollAnimations.tsx`, `ProcessLine.tsx`: utilitarios legados ou compartilhados; conferir uso antes de remover.

## Observacao importante

Nao existe requisito atual para particulas, typewriter ou dark theme. Se algum arquivo antigo citar isso, deve ser tratado como desatualizado.

## Notas Operacionais

- [[Meta - Verificacao de Dominio e Crawlers]]: diagnostico completo da verificacao de dominio Meta, metatag, TXT DNS, `robots.txt`, Sharing Debugger e passos para VPS/Hostinger.
- [[Tracking e Clarity - Riegos Dev]]: contexto do Microsoft Clarity, project ID, eventos rastreados, privacidade e checklist de validacao.
