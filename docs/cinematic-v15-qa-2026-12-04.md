# V15 · processador de fundo e personagem · 04/12/2026

## Pedido vigente

Duas frentes: integrar o processador/placa-mãe ao fundo persistente, mantendo as trilhas e os sinais em movimento contínuo, sem piscadas entre seções; incorporar o primeiro mascote oficial da Riegos Dev, criado pelo Thiago, e seu acompanhamento da navegação. Notebook V14 e demais projetos/copies ficam preservados. Local4175 e mesmo Sites público serão atualizados após validação.

## Referências observadas

Página do Thiago https://riegos-dev-ponto-preview.blackblock4.chatgpt.site/ observada pela aba explícita255556733. Na abertura, Ponto C espesso laranja/preto com olhos ovais brancos, pés redondos e ponto esférico; na navegação diminui, no Conecta vira mini-carro e retorna C nos projetos. Evidências reference-top.png, reference-transfer.png, reference-conecta-entry.png, reference-projects.png. O personagem desta página é o primeiro mascote oficial da Riegos Dev, não uma referência para criar outro; sua incorporação usa o ativo original. A coreografia da página orienta a integração, preservando copy, notebook e layout da experiência atual.

ZIP original riegos_dev_ponto_preview_blackblock4_chatgpt_site.zip preservado; inventário910arquivos e extração seletiva sob .temp/edolus-qa/processor-mascot-v15/reference. Bundles são lidos como dados, não executados. processador.mp4 tem13,8s/1680×1002/30fps, prova do defeito atual e da movimentação desejada, sem substituir filmes da vitrine. Contato visual em processor-contact.jpg.

## Estado e ownership

Root G:/VendingProjects/riegosdevcloud, branch codex/rebranding-ponto/base6302627, com alterações históricas preservadas. Backup integral anterior: C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-04-before-processor-mascot-v15. Sites público aberto na versão9/SHA5f22678dc141b5e415dcea05d320d050c8bf3f2d antes dos edits de produto.

Neo é owner único do runtime/integração/timeline/visibilidade/testes; Robson do novo factory de companion e direção; root coordena, faz QA navegador/build e publica. API e arquivos exclusivos combinados antes da implementação. Analytics fora. Notebook GLB1dae3c… e filme8081e71d… congelados. Nenhum software instalado ou memória persistente escrita.

## Diagnóstico e validação

Em andamento. Precisam ser demonstrados: placa de fundo persistente na navegação (ida/volta), loop em repouso independente do scroll, nenhum reaparecimento abrupto/colisão com notebook/copy, personagem legível como referência, acompanhamento/reação/salto/carrinho e retorno ao C. Preservar teclado/toque, inspeção dos projetos, exclusividade de mídia e movimento reduzido/economia de dados/aba oculta.

## Causa demonstrada e contrato de correção

Neo correlacionou: janela de processor em getHeroLayer(0,13–0,215); assembly reparentado entre scene/camera; processing-core extraído para virar mascote, alterando bounds/fit; assembly seguindo yaw/pitch/escala/dolly das provas; tc-canvas inteiro ocultado pelo CSS quando notebook está pronto; loop vinculado a mascot.pulse até0,44 e time zerado quando animate=false. Baseline DOM confirma canvas hidden e pulsefalse na abertura.

Correção aprovada pelo root: compositor no mesmo WebGLRenderer principal, com fundo PCB/CPU/trilhas em projeção fixa própria por viewport, sem reparent nem drag. Foreground e notebook preservados; só desaparece a regra de ocultação global do canvas. Sinais têm relógio contínuo independente do scroll,30fps em repouso/60durante interação e pausa hidden/reduced/saveData.

Robson confirmou GLB duotone completo do Thiago,2.615.076B,12clips, semURI externa, junto da geometria do ponto-turbo. Owner da factory thiago-ponto-companion.ts e public/Imagens/vitrine/ponto-thiago.glb; carga lazy não bloqueia palco e falha não remove fundo/provas. API imediata group/status/readyPromise/setFrame(active,time,morph,reaction,gazeX,gazeY,reducedMotion)/setClipping/dispose. Neo controla anchors/escala, morph0=C/1=Turbo, ida/volta e reações acessíveis.

Gates de TDD definidos: fronteiras.129/.131/.214/.216, pose de fundo invariável a progresso/giro, avanço de loop parado em todos os beats, freeze de preferências e aba oculta, anchors/morph reversíveis, late-load/dispose. Notebook, cinematic-sets, filmes e conteúdo PT/EN congelados em preserve-contract.json.

## Fonte original do personagem

GLB do Thiago: SHA645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f,2.615.076B,16meshes/35nós e12clips (idle,interact,notify,connecting,connected,processing,success,error,enter,exit,look-left,look-right). Gerador original THREE.GLTFExporter r170; port carrega com Three187 instalado. Hash, clips e zero dependências externas constam em reference/character-manifest.json. Não foi importado o bundle/renderer do outro site.

Robson entregou factory + cópia byte a byte do GLB e testes com Three real sem WebGL/pixels. Duas provas passaram lazy única, reversibilidade C→Turbo→C, reação/reduced, clipping e cancelamento. Qualidade visual, limites de tela e composição continuam sujeitos a QA de navegador. Gate de entrega foi ampliado por root para exigir HTTP200 do GLB, bytes servidos idênticos,12clips e zeroURI externa.

## Alinhamento explícito de marca

Daniel corrigiu a interpretação durante a rodada: “O primeiro mascote oficial da Riegos Dev é ele”. A autoria é do Thiago. O produto incorpora o ativo original, não uma releitura. Geometria, materiais e12clips do GLB seguem preservados byte a byte; a factory porta o morph Turbo já criado na página e só o host ajusta posição, escala e coreografia dentro desta experiência. Esse alinhamento não reinicia as duas frentes em andamento.

## Primeira prévia e ajustes exigidos pelo QA

Compositor carregou no browser e mostrou processorVisible/loopActive=true, clock avançando sem scroll e companionStatus=ready. Turbo no Conecta e retorno C em explicar/Printers confirmados. Evidências preview-first.png, preview-hero.png e preview-printers.png.

Duas reprovações visuais: mascote ficou creme/quase branco (luz da cena incompatível com aparência oficial laranja); canvas opaco do notebook mostrou um retângulo preto de borda dura sobre o cenário agora persistente. O corredor foreground também apareceu por trás do H1 da hero onde antes era ocultado. Material GLB auditado contém base laranja linear[1,.165,.0467], então o pipeline de luz/tom precisa ser comparado ao palco oficial antes de alterar o ativo.

Exceção técnica delimitada autorizada pelo root em local-notebook-world.ts: somente composição alpha/clear, se necessária, mantendo malha, câmeras/fit, luzes, vídeo e controles congelados. Candidato alpha/premultipliedAlpha com clear transparente deve ser validado pelas arestas em vários giros; se piorar AA, reverter o experimento. Máscara CSS que corte equipamento não atende. Na hero com notebook ativo, ocultar só foreground do corredor, mantendo backdrop e loop. Reduzir brilho do ponto/placa de fundo para preservar hierarquia da copy.

## Aceite parcial do polimento

Fonte oficial comparada por Robson: NeutralToneMapping7/exposure1, hemisférica.6, chave1.5/rim.8 e softboxes; integração inicial herdava ACES1.18 e luzes3.6/2.7/1.7/env1. O passe do actor recebeu rig próprio e Neutral1 com restauração, sem repintar o GLB. Amostras oficiais e integradas em poses distintas serviram só para confirmar perda de saturação, não igualdade pixel a pixel.

Readback root aprovou C laranja em polished-printers.png e PCB sóbrio/notebook integrado em polished-hero.png. Transparência AA do notebook testada em zoom/frente/giro, tela rigidamente presa e pausa mantida ao clique fora. O único delta em local-notebook-world.ts está restrito aos flagsalpha/premultiply e clear/background.

QA mobile390×844 identificou Turbo invisível sob o painelDOM da copy emscroll2150, embora statusready/anchor(293,169) existissem. Evidência mobile-turbo.png. Neo ajustará apenas dock/escala para uma faixa livre; dadosde render não substituem observação visual. Sem overflow horizontal. Publicação segue aguardando correção mobile e gates finais.

## Validação adicional

Suite completa root260/260 em41arquivos eSEO16/16 passaram antes do último ajuste responsivo. Novo delta móvel terá verificação focal e novo build final. Contrato de preservação relido: cinematic-sets/LocalNotebookViewer/GLB/filme/pôster e copyPT/EN byte-idênticos; somente local-notebook-world.ts mudou nos flagsalpha/clear autorizados.

Emulado prefers-reduced-motion no browser: dois readbacks consecutivos mantiveram processorFrame601/time32.770 e loopActivefalse (reduced-a/b.json). Retorno a no-preference retomou relógio. Tentativa de medir aba oculta no browser é inconclusiva porque a API de leitura reativa a aba; hidden conserva evidência unitária, sem alegar prova nativa.

Escape, reação por clique e Return funcionaram pelo wrapper de acessibilidade nativo. O mecanismo Playwright.press falhou depois de uma troca de métricas e chegou a uma expansão não pretendida; estado foi relido e controles conferidos nativamente. Não se abriu incidente de produto a partir dessa falha de ferramenta.

Mobile390 passou após medir primeira linha real (DOMRange), sem usar padding do contêiner como limite. Turbo visível95×58px entre header e copy (mobile-turbo-final.png), C em mobile-official-final.png. Mobile320 revelou ausência de faixa superior quando a copy cruza o header; falso fallback foi reprovado, e o dock inferior real entre fim do véu e HUD está sendo aplicado.

## Aceite visual final

Mobile320×800: quando a copy já atravessa o header, o dock usa o fim real do painel+véu e a faixa antes do HUD. A captura mobile-320-approved.png confirmou Turbo totalmente visível (bounds184,489→300,553,116×64px), sem cobrir copy/CTA/controles. Mobile390×844 conserva dock acima da copy, bounds254,78→333,126,78×48px (mobile-390-approved.png). Tablet900 aprovado, sem overflow, Turbo acima das provas (tablet-900-approved.png).

O ajuste final mede linhas por DOMRange e limites do pseudo-elemento; exclui malhas invisíveis ao medir a formaTurbo. O primeiro fallback foi reprovado por inventar uma faixa sobre a copy. Não se validou por status/altura proxy: as capturas e os bounds visíveis são a prova. Root fechou aceite e solicitou freeze, sem ampliar escopo de aparência. Robson fechou desktopC/Turbo/hero e recebeu as capturas mobile finais.

## Freeze e gates finais

Robson e root aceitaram C/Turbo oficiais no desktop e nos dois docks mobile; tablet900 também aprovado. Runtime congelado por Neo, com TypeScript global e lint focal aprovados; delta final10/10 em dock/composição. Root executou novamente a suíte completa após o delta:263/263 em41arquivos, build Next aprovado e SEO16/16 (entradas de conteúdo congeladas). Gate HTTP200 da produção local4176 passou, inclusive bytes servidos do GLB iguais ao ativo oficial e12clipes/zero dependências externas.

Notebook GLB1dae3c…, filme8081e71d…, pôster, LocalNotebookViewer, cinematic-sets e conteúdoPT/EN preservados por SHA. Única exceção do contrato: local-notebook-world.ts,3ajustes de composição (alpha/premultiply, clearalpha, backgroundnull), diff revisado pelo root sem mudanças de câmera/luz/malha/fit/vídeo/gestos. SHA do mascote oficial segue645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f.

Nenhuma dependência instalada, novo renderer/decoder ou push no GitHub original. Um WebGLRenderer do palco compõe fundo/provas/mascote; o renderer já existente do notebook mantém seus recursos e agora compõe transparente. Em inspeção modal, o fundo se recolhe para leitura do equipamento e volta ao encerrar; persistência refere-se à navegação normal.

## Artefato e publicação concluída

Helper Sites1.1.7 compilou e enviou exatamente fonte7dfd576250d77d00edd82abac00ec8074ed7a81f, com artefato118arquivos/38.922.240B, hashsha256:e5e42d82d6d28140cc110acfd3d3815d1570c9bed02db730295a7d36b9888418. Sourceout GLBs coincidem com hashes oficiais/congelados. Checkout Sites limpo após push. Arquivo final preservado em .temp/edolus-qa/processor-mascot-v15/riegosdev-v15-sites.tar.gz.

QA CUA do export final: hero com companionStatusidle (carga não bloqueia abertura), PCB visível e relógio ativo; Conecta com arquivo oficial carregado/statusready, morphTurbo; retorno C ao Printers, C no restaurante, C/chegadaSUV em projetos e PCB/loop ainda ativos no contato. Leituras/artifacts em artifact-*.png/json. Foram observados os6beats; nenhuma leitura de shader/pixels foi inferida apenas de status.

Sites público preservado, versão10: appgprj_6b1188db27f48191978582bdf12f7798~appgver_9f0fd984960c8191a55ca6e7adda0d37. Deployappgdep_6b135ec9dc48819191875f2f456e656d retornou succeeded em04/12/2026 às21:46 de São Paulo. URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site. Resultado nativo confirma publicação; sem polling/visita redundantes.

Abertura viaopen_in_codex foi solicitada ao sidepanel; respostaqueued significa enfileirada, sem confirmação visual de abertura. Prévia4176 foi encerrada após gateHTTP;4177 temporária encerrada apósQA do export. Dev4175/PID11328 preservado. TabsQA fechadas, overridesviewport/reduced removidos, aba original do Thiago mantida. Sem instalação de ferramentas, pushGitHub original, alteraçãoVPS ou gravação emmemória persistente. TicketRobson e6778824212ef8babc411f06b91a222b revisado semlição conforme limite desta sessão.
