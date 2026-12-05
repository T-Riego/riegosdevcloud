# V20 — cor da marca, continuidade do Turbo e docas livres

Principal: `G:/VendingProjects/riegosdevcloud`, `codex/rebranding-ponto`, base6302627.
Backup anterior: `C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-05-before-mascot-journey-v20`.
Referência5173 em lp-store continua SOMENTE LEITURA, com outro chat concorrente.
Snapshot de fontes e hashes em `.temp/edolus-qa/v20-review/reference` e root/reference-snapshot.json.

## Pedido e causa verificada

Daniel revogou a janela anterior que devolvia o C antes de Atender. Quer Turbo
permanente por mais tempo, avanço sobre o notebook, retorno menor em posição
inferior e reposicionamento por seção sem encobrir copy, marca ou vitrines.
O mapa V19 mantinha Turbo só entrep=.06–.10 e C em.125; o dock saía interpolando
de volta ao topo da Hero. Isso produzia o movimento curto de ida e volta.

O BG era marfim no claro e laranja multiplicado por.065 no escuro. As faces da
marca agora conservam #ff713d/opacity1 nos dois temas, desde o primeiro frame.
O PCB e os chips conservam seus acabamentos e contraste por tema. Shader e
geometria originais mantidos; sem recolorir GLB do personagem ou notebook.

O indicador de hover era anel84px translúcido com “Ponto”. Foi trocado por uma
esfera visual sólida que cresce de12 a24px, sem texto. Botão mantém nome acessível,
reação por teclado e foco; o texto visual de foco também foi removido.

## Contrato de jornada aprovado

- C inicial, morph .02–.06 e Turbo até .395; C pequeno reaparece .395–.455.
- Avanço pelo aro projetado em vez de regressar à posição inicial. Saída da Hero
  transfere para baixo e segue por WhatsApp/CRM antes do C dos projetos.
- Notebook permanece atép=.17, substituindo o corte anterior.13. Beats, geometria,
  câmera, iluminação, filme, dimensões e interação do notebook permanecem.
- Cada doca usa obstáculos medidos do conteúdo e das mídias, reservando header,
  HUD, marca e movimento do ator. Em Explicar, preferência abaixo de3DPrinters.
- Root: BG/cursor/integração/QA/Sites. Neo: jornada/docking/world/testes.
  Robson: direção e revisão. Direção em `cinematic-v20-direction-2026-12-05.md`.

## Verificações iniciais

- RED reproduziu3falhas: cap desbotado, indicador com texto e label visual de foco.
- GREEN root:36/36 em3arquivos (paleta, PCB, host), incluindo cor/coverage iguais
  ao alternar tema, ponteiro, limpeza de estados e interação acessível preservados.
- Fonte5173 inspecionada por scroll. Capturas em root/ref-crm, ref-pipeline e
  ref-projects; a amostra1800 do viewport1046×1298 não mostra o ator e não serve
  como prova de Turbo no Pipeline. Código da fonte e amostras desktop anteriores
  sustentam a direção; conferir o candidato diretamente, sem copiar esse defeito.

## Validação final local

- Suíte317/317 em49arquivos. Inclui RED/GREEN de cor inicial/troca de tema,
  jornada, docas, obstáculos, viewport, hitarea e limpeza dos véus. Runner Vitest,
  jsdom e Testing Library já existentes; nenhuma dependência nova.
- QA nativo1440×900: C inicial num espaço superior livre; Turbo aos500/850px e
  ainda acima de WhatsApp/Kanban aos2633px. Ao voltar850→500 mantém Turbo e
  travel.661→.234, sem salto de forma. C abaixo dePrinters/Tour e fora do SUV.
- Contact390×844 recuperado: antigo corteactive<.99 encerrava o C antes do
  fechamento; corrigido para<1. C visível com56px numa faixa livre apósCTA.
- Mobile320×740EN: Printers eContato sem overflow horizontal, C visível e fora
  dos textos. Controles claros confirmadosbg246,244,239/text52,56,64.
- Bounds/projeções e obstacles registrados no DOM do candidato, poses assentadas
  comvisibletrue/overlap0. O solver pode ocultar transitoriamente quando não existe
  espaço; não confundir isso com a amostra anterior deContato que foi corrigida.
- Hitarea usa bboxfinal+4px, sem região antiga invisível sobre cards. Véu deTour e
  Contato não cobre o C. No escuro desktop foi adotado feather amplo30vw×40vh no
  quadrante direito para evitar a janela circular que expunha o piso.
- Robson aprovou imagens finais locais deCRM/Turbo, Contatoescuro e mobilePT/EN.
  Evidências em.temp/edolus-qa/v20-review/root e direçãoV20. Não alegar igualdade
  absoluta de raster, CWV/FPS ou aparelho físico.

Lint dos17arquivosTS/TSX afetados, TypeScript/buildNext9páginas eSEO16/16 passaram.
GateHTTPprodução4176:200, narrativa eCTA presentes noHTML, zero fontedeMP4inicial,
GLB oficial entregue com12clipes. Relatório emroot/production-delivery.json.
O texto descritivo do gate foi atualizado para não repetir o retorno antigo V19.
## Export e publicação

- Export estáticoNext aprovado, mesmas9páginas. GateHTTP4177 também200, semMP4
  inicial e com os12clipes oficiais. Export-native confirmouTurbo emAtender2633px
  no claro1440×900 eContato390×844 comCvisível/overlap0/semoverflow.
- Screenshot padrão doIAB nessa origem75% deslocou o enquadramento parafora da
  viewport; não usarroot/export-turbo-crm.png como aceitevisual. CDPPage.captureScreenshot
  comcaptureBeyondViewportfalse resolveu a captura, sem alterar app: evidências
  export-turbo-crm-cdp.png eexport-mobile-contact-cdp.png. Overrideviewportresetado.
- MesmoSite público preservado, versão14→15, fonte
  d528dae14b1bdf0849bed54415b31cd554f7373d.
- Versãoappgprj_6b1188db27f48191978582bdf12f7798~appgver_0ba91e86c49c8191b1541fd417ac30bc.
- Deployappgdep_6b139e680bb8819198bfd8b4fa5bdc63 succeeded em05/12/2026.
- https://riegosdev-experience-20261203.blackblock4.chatgpt.site
- ArchiveSHA256d35e6656ff0e0aba62d3893d775b3b6986fd127452f6573ff9c2ce5a88b68d61,
 119arquivos/38973440bytes. Relato final de publicação fica local, posterior ao
  commit empacotado; não altera o arquivo servido ou sua identidade.

Protegidos GLBs, vídeo, animações/sourcecontract e cenário byte-idênticos ao
backup;6arquivos confirmados emroot/preserved-assets.json. Nenhum install,
mudança de dependências, GitHubpush, VPS ou escrita em memória persistente.
ServidoresQA4176/4177 próprios encerrados;4175PID11328 e5173 do outrochat preservados.
Sidepanel público solicitado viaopen_in_codex; resultado de handoff registrado
separadamente, sem inferir visibilidade a partir da publicação.
