# RiegosDev: arquitetura e carregamento, V4

Atualização local03/12/2026. Os números V3 abaixo são histórico, não orçamento V4.
A decisão continua: Next App Router com Home estática/pré-renderizada. SSR por
requisição não elimina custo de engine, vídeo e GPU. Não há loader bloqueante.

## V4 — prova nas superfícies

Explicar e Construir recebem as gravações nos próprios quadros 3D. ConectaSeguro
tem uma galeria física com WhatsApp4:3 e Kanban16:9. Oito beats permanecem, agora
com as duas etapas Conecta no lugar dos telefones de prova duplicados. A vitrine
inferior e seu carro não mudaram nesta rodada. O núcleo usa o SVG Ponto extrudido.

SurfaceCase/ConectaGallery mantêm pôster e player acessível no HTML. surface-assets
centraliza os arquivos/aspectos; video-surface cria VideoTexture na face física;
scroll-video-controller trata metadata, seeked, throttle45ms, coalescência e geração.
O vídeo fica pausado/mudo; não existe playback automático para a textura. Fonte só
no capítulo elegível. Ao sair/hidden ou restringir movimento/dados, liberar fonte e
manter pôster. O player manual é separado e não retoma som sozinho.

Renderer tem DPR até1.5 e RAF adaptativo até60 durante interação, parando quando
estabiliza. Esse teto não garante FPS. A suavização usa delta de tempo, sem trocar
rolagem nativa por scroll sequestrado. Escala/aspecto e enquadramento da moldura
precisam ser testados no browser após drag, expansão e avanço/reversão.

Quatro recortes mudos somam5.241.155B de MP4: Printers1.654.582B,
restaurante1.993.643B, WhatsApp1.328.229B e Kanban264.701B. GOP máximo250ms,
24fps e faststart. Os dois completos de20s anteriores mantêm áudio original.
3D Printers é placa editorial no derivado; o original Perse3D não foi alterado.
Dados privados do Conecta são mascarados no arquivo derivado, não por CSS.

Gate HTTP e testes estão atualizados para V4. Resultados finais, orçamento do build
e limites estão em cinematic-v4-qa-2026-12-03.md. Evidências ignoradas pelo Git em
.temp/edolus-qa/cinematic-v4. Nenhum benchmark de FPS físico/CWV/conversão deve ser
inferido dos testes. Zero dependências novas nesta rodada; package/lock iguais ao
backup before-v4. Sem publicação remota.

---

## Histórico V3 — 02/12/2026

02/12/2026. Etapa local em `codex/rebranding-ponto`, base 6302627, com alterações
anteriores preservadas. Esta versão substitui a composição V2 de quatro poses.

## Decisão Next/SSR

Manter Next App Router e a Home estática/pré-renderizada. HTML inicial contém
oferta, H1, serviços, dois casos com posters/controles, vitrine, contato e JSON-LD.
Não forçar SSR por requisição para conteúdo institucional estável. O custo de
modelos, shaders, vídeo e GPU não desaparece ao renderizar HTML no servidor.

Componentes cliente do LocaleContext também têm HTML inicial pré-renderizado.
A engine é uma melhoria progressiva depois de viewport/primeiro frame, com SVG
estático enquanto isso. Nenhum loader impede ler a oferta ou abrir o WhatsApp.
[Server/Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components),
[lazy loading](https://nextjs.org/docs/app/guides/lazy-loading).

## Experiência V3

Founders Daniel e Tiago solicitaram direção mais próxima da EDOLUS pela página
inteira e dois vídeos de trabalhos reais. Robson dirigiu roteiro e mídia;
Ribeiro explicitou oferta/prova/contato e limites; Neo implementou arquitetura,
com worker responsável pelo módulo de mídia. O owner integra e valida no browser.
Decisões de implementação continuam sujeitas à revisão dos founders.

Oito beats ancorados em seções reais: início, Atender, Explicar, Construir,
Perse3D, tour de restaurante, Projetos e Contato. Timeline pura edita câmera,
alvo, FOV, pesos dos rigs e oclusões. Scroll nativo reversível, sem snap/velocidade
impostos. Drag gira o palco sem alterar o progresso; teclado/reset continuam.

Os rigs procedurais incluem corredor/trilhos, núcleo e carcaças, galeria de
lâminas, portal vertical alinhado ao quadro DOM, galeria e íris/longarina perto da
lente. Luz fria transita para âmbar e recolhe no fechamento com SVG oficial.
Não foram importados modelos, texturas, áudio ou engine da EDOLUS.

Estrutura editável em `components/experience/`:

- experience-timeline e useCinematicProgress: cues puros e âncoras/visibilidade.
- technology-world: renderer/câmera/luz, integra machine e cinematic-sets.
- technology-machine: máquina original como um dos rigs, sem acoplar a página.
- cinematic-sets e scene-resources: ambientes e descarte compartilhado idempotente.
- TechnologyScene: import, fallback, ponteiro/teclado, pausa e HUD fora da máscara.
- ImmersiveExperience/cinematic.css: composição, menu, oito beats e marca.
- ProofFilms/CinematicVideo/media-coordinator/proof-assets: política única de vídeo.
- ProjectShowcase: projetos existentes e demo ConectaSeguro sob demanda.

DPR até 1.5, render até 30fps, pausa em aba oculta/offscreen e política reduced motion.
O teto de 30fps não garante FPS real. Recursos compartilhados são descartados uma
vez; importação pendente após unmount e perda de contexto têm testes de fallback.

## Vídeo progressivo e originais

Os originais de Downloads não foram alterados. Robson inspecionou início/meio/fim,
recursos visíveis e cartelas; preparou versões web com faststart. O SHA-256 dos
pacotes AAC dos completos coincide com cada origem. FFprobe/SSIM e amostras estão
registrados em `cinematic-direction-2026-12-02.md`.

| Caso | Teaser sem áudio | Completo opt-in | Poster |
| --- | ---: | ---: | ---: |
| Perse3D |186.575B,6,042s |2.639.253B,20,067s |30.896B |
| Tour de restaurante |532.042B,6s |3.320.576B,20,067s |31.038B |

Na abertura, nenhum elemento video recebe src. Teaser só entra no caso dominante
quando o quadro finito está ao menos60% visível e a aba está visível. SaveData,
2G e movimento reduzido impedem automático. Uma reserva síncrona por Document
coordena reprodução; nenhum autoplay gera evento de clique fictício.

Assistir com som carrega o completo por ação explícita. Sair/ocultar pausa;
voltar não retoma áudio sozinho. Pausa manual da prévia persiste. EN informa Demo
in Portuguese; legendas/voz originais não foram apresentadas como traduzidas.
O nome do restaurante permanece descritivo porque a gravação não o identifica.

## Comparação com a referência

O clone EDOLUS validado antes desta V3 preservou118 recursos e56.882.059 bytes de
arquivos: cerca de27,32MB de modelos/binários/texturas,11,74MB de MP4,4,82MB de JS,
7,37MB de imagens,2,63MB de áudio,1,13MB de JSON e0,61MB de WASM. PlayCanvas sozinho
cerca de2,55MB. Não são bytes de transferência inicial nem Core Web Vitals.
Copiar esse runtime para Next manteria seus principais custos de carregamento.

## Versões, segurança e medição

Next/eslint-config-next16.5.0, React/DOM19.2.4, Three/@types/three0.187.0; Node local
24.16.0. A V3 não acrescentou dependências ao baseline V2. Auditoria de produção conferida: zero vulnerabilidades. Não foi executado audit fix. Findings completos de
tooling registrados na rodada anterior são históricos, não auditoria nova.

Usa analytics existente. Propriedades detalhadas estão no CustomEvent local;
Clarity recebe apenas o nome no contrato atual. Nenhum coletor/endpoint novo.
Ribeiro documenta hipóteses, fontes primárias e proposta de teste de compreensão
em `cinematic-conversion-2026-12-02.md`. Eventos locais não provam conversa ou venda.

## Evidência e limites

QA preliminar: oito beats observados no DOM sem overflow desktop1440; duas
fronteiras antes/durante/depois com aproximação, oclusão e revelação; mídia real
readyState4, duração20,066667s, exclusividade, pausa ao sair e sem retomada sonora.
CTA corrigido em mobile389×844 (PT bottom700/EN776) e320×844 (EN bottom708), com
header WhatsApp compacto. Readback final do HUD e aceites criativo/comercial locais foram concluídos.

Relatório integrado em `cinematic-v3-qa-2026-12-02.md`. Gate HTTP em
`scripts/check-home-delivery.mjs`, evidências em `.temp/edolus-qa/cinematic-v3/`.
Tamanhos/gzip estimado não são rede medida. Nenhum benchmark de CPU/rede controlados,
LCP/INP/CLS de campo ou FPS físico foi obtido. O IAB não suporta dispatch touch;
gesto em aparelho físico continua fora da evidência desta sessão.

Backup anterior em
`C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-02-before-cinematic-v3`.
Dev 4174/build 4175 locais. Sem commit, push, PR ou deploy nesta etapa.
### Build final e orçamento observado

50 testes/9arquivos, lint, TypeScript/build, SEO16/16 e auditoria produção0.
Home Static,9entradas estáticas, gateHTTP200 com8beats/2posters/logo/zero video[src].
HTML33.933B; gzip estimado HTML7.979B, CSS19.122B, scriptsmarkup206.907B e chunk
opcionalThree149.649B (595.360B bruto). Nenhum MP4 na abertura observada.
Relatório completo e limites em cinematic-v3-qa-2026-12-02.md. A última mudança
CSS recolheu o progresso no mobile e foi seguida por rebuild/readback320/389.
