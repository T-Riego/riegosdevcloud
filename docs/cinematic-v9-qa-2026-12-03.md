# RiegosDev V9 — correções após vídeo dos founders

## Intenção e limites

Daniel pediu notebook mais realista, conteúdo girável dentro do vidro, clique
fora para fechar inspeção, personagem com saltos/interação por scroll comoCutuca,
logo sem atravessar o notebook, loop contínuo das trilhas, carroT-Cross brasileiro
vindo pela estrada do mesmo corredor e quebrando vidro ao entrar. Também corrigir
quadros/arraste e fluidez de cada vídeo. Fonts/copy preservadas. Transição exata
Printers/restaurante AGUARDA gravaçãoSolen anunciada pelo user, sem inventar aceite.

## Evidência recebida

VID-20261203-WA0021.mp4:21.53s/478×850/H264~59.35fps, filmagem da tela real.
Amostras .temp/edolus-qa/cinematic-v9/user-{review-contact,first5s,car-10to18}.jpg.
Em0–1s e4s PCB/Ponto atravessam vidro; personagem fica acima da prova em9–11s;
carro aparece perto nas chegadas13/17/18s; quadros retornam entre reentradas14–16s.
Foto image-1796335379363.jpg confirma logo atravessando a tela. Não é prova deFPS.

## Preservação

RepoG:/VendingProjects/riegosdevcloud, branchcodex/rebranding-ponto, base6302627,
dirty anterior preservado. Backup sem.env/Git/cache/node_modules em
C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-03-before-v9-notebook-tcross.
Local4175 mantém buildV8 enquantodev4174 recebe ajustes. MesmoSites público
appgprj_6b1188db27f48191978582bdf12f7798, versão4; helper aberto/reconciliado no
commitdf3ed8fafd7a5f408ca09f8f37c1b9b95300b503 antes de alterar.
Não publicar WIP, originalGithub/VPS/domíniooficial fora do escopo.

## Ownership

Root: coordenação/QA/docs/mesmoSites. Neo: runtimeTS/TSX/CSS/testes/gate/notebook.
Robson: direçãoV9 e assetsSUV/.blend/.py/GLB/MP4, sem tocar runtime.
Duas frentes existentes reutilizadas, modelos/esforços preservados.

## Diagnóstico em andamento

TechnologyScene.endDrag só trata abrir tela/personagem; não fecha missraycast no
modoexpanded. Notebook.setFrame aplica yaw/pitch ao chassis físico, sem grupo
independente de conteúdo. Gating de notebook/PCB cruza a presença dos dois.
Neoverifica visibilidade dos rigs e frame-loop/clock da chegada. Testes e pixels
novos ainda pendentes; baselineV8152testes não provaV9.

TicketRobson9853b558b6411998b6f8bf464351c525 será fechado --sem-licao; nenhuma
persistência de aprendizado autorizada neste turno.

## Referência Cutuca revista em execução

Servidor local4181 executado sem proxy e encerrado depois. Referência sóleitura,
nenhum download/appinstalado. Preferência no-preference emulada apenas na aba
referência e restaurada antes de fechar. Hero corpo inteiro; emscrollY~937 de
viewport1706×960 mascotepequeno junto aomanifesto; emOnde~1680+ viranotch no
notebook e conversa abre conforme scroll. Capturascutuca-v9-hero/scroll1200/devices.
Série24frames1312→2093 mostra notch/painel, não prova saltointeiro (início posterior
àtravessia). Princípio transmitido aoNeo sem copiar assets ou identidadeCutuca.

## Diagnóstico reproduzido e primeiro GREEN

Neo demonstrou RED: navegação rápida progress.55→.98 deixava renderer em.7688
(restaurante) enquanto DOM já eraContato. GREEN troca imediatamente para capítulo
real nas fronteiras e conserva suavização dentro do mesmo beat, sem nova direção
Printers/restaurante. Cliquefora RED→GREEN cobre hitnull emexpanded e acumulação
de movimento: drag que volta àorigem e soltafora não fecha.17/17testesdeinteração
passaram; notebook e restante daV9 ainda em integração, não publicar esteestado.

Carroprimeirocut revisto porroot: curvasmelhores, cabinebaixa/capôlongo/janelatriangular
não sustentavam leituraT-Cross. Segundo cut solicitado antesdefilme. Referência
primária doRobson: manualVW MY25, Fig187/p273 (PDF275):
https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/my25/25B.5L1.TCR.66_Manual_de_instrucoes.pdf
Fontewebabertatambém porroot; desenhoautoral, semasset3D baixado.

Root conferiu scrubsPrinters/restaurante:16.63s/432×768/H264/24fps; keyframesI
regulares0.25s. Favoráveisaseek, não prova latênciaDOM nem motivo para transcode
indiscriminado. Originais/saneamento e decoderspreservados.

## Readback intermediário no navegador

Desktop1440×900/zoom75%: root clicou vidro dahero, ampliou; clique em espaço vazio
fora do vidro fechou, viewerExpandedfalse/bodyoverflowvisible. Nova abertura,
drag do vidro até o espaço vazio e soltura manteve expandedtrue/overflowhidden;
Escape retornou. Notebookvisual aindaV8 enquanto child prepara novo rig; esse
readback só aprova o comportamento de cliquefora, não o acabamento daV9.

ModeloSUV segundo cut comparado com perfiloficial alinhado, front3/4 e lateral.
Cabine avançada/janelas trapezoidais/perfilhatch melhoram leituraT-Cross; root
liberou para integração como representação3D autoral estilizada, sem afirmar
réplicafotorealista. Robson preservaeditáveis e finaliza GLB/clip neste cut.
Neo reusa corredor/estrada existentes, removendo túnel duplicado, para preservar
continuidade a partir de Sua próxima ideia. No ar.

## Handoff do relógio de chegada

Root assumiu ownership somente launch-arrival-cue.ts + teste. RED importausente;
GREEN7/7 + ESLint limpo. Helper espera0.28s de estabilidade (deslocamento acumulado
max0.003 deprogressglobal), aguardaassetready e inicia numframeapresentado; loading
não consome viagem. Depois disparo segue relógio, semresetpor scroll. Saída/reduced
rearmam; tempo monotônico/NaN cobertos. Neo integra no rig sem sharewrite.

Robson entregouGLB segundo cut866.100B/32.164tri,4pivôs, editável.blend e MP4mudo
2.50s/720p/24fps/60frames/439.275B. Readback independente doMP4 em
conecta-suv-refined/tcross-clip-readback.jpg: fundo, salto1.542s, vidro1.708s e
repouso2.333s. Isso não substitui comprovação do movimento no rendererWebGL.

## Estado de movimento na evidência do founder

Recorte de inspeção da foto original user-photo-controls-crop.png mostra botão
Ativar animações. Isso indica modo reduzido naquela foto e pode explicar parte
do relato de carroestático/loopsausentes. Não extrapolar para todo oMP4. Neo foi
orientado a esclarecer o estado e oferecer ativação explícita da chegada, sem
ignorar preferência do usuário. Gate notebook/PCB precisa funcionar também em
reduced. Marketing/fonts/copy não entram nesta alteração de status de controle.

Notebook parcial: drag mantém chassi/tampa/teclado, gira só conteúdo emhomografia
recortada ao vidro. UI semexpanded ao drag; evidências notebook-v9-normal-firstcut
+notebook-v9-content-drag. Normalmostracorreto, reducedprimeirocut ainda mostrou
moldura grande atrás; reportado antes de freeze. Acabamentofísico ainda pendente.

## Cut integrado antes do freeze

Neoinforma tsc0. Notebookfinal child6/6+lint; shader divide conteúdo e chassis.
Mascote por scroll cruza emZ, escala para dentro eusa4clippingplanes seguindo
WA/CRM; cliqueindependente. Estradareusa corredormundial, semtúnelduplicado, carro
começaZ−18 e vidrosórompe após chegada. Cueintegrado; duração2.5s. Testecontrole
reduced/opt-in e suiteafetada ainda em fechamento; QAvisual final nãoexecutada.

## Freeze técnico e pixels da composição

173/173 testes em29arquivos, TypeScript/lint/sintaxegate/diffcheck0 nofreezeV9.
Rootclicou notebook final efora: expandedtrue→false, overflowvisible. Capturas
notebook-final-before/after-drag mostram carcaça fixa econteúdo girável. Robson
revisou/aceitou notebook eoperaçãocom limite estilizado, semréplica fotorealista.

Sequência notebook-pcb-forward:36frames, DOMp.0097→.2588; notebook recua e deixa
placa/Ponto inteiros sem interpenetração (smooth intrabeat mantém notebook pequeno
por instantes emDOMp.135, sem mostrarPCBsimultâneo). Mascot-scroll-transfer:30frames
DOMp.263→.384, recorteWA→corpo no vão→recorteCRM. ArquivosJSON registram posições.

Chegada real noWebGL:car-shared-road-arrival,38frames/3.018s com navTour→Projetos,
carro dofundo→aproximação→vidro→repouso e estradacompartilhada. Falha de composição
identificada antesdepublicar: repousodesktop invadecopy/HUD àesquerda e vidro cinza
ficamuitoopaco. Neo recebeu ajuste limitado de fit/lado e transparência. Nenhuma
nova direção de sites aberta. Robson revisou percurso/modelo, pendentes essesajustes.

Mobile320×750: hero CTA571.2–623.7, semoverflow, notebook/modelo estático legível.
Cliquevidro abre, cliqueespaçovaziofecha e libera body. Movimento reduzido temstatus
Animações reduzidas. EmProjetos Animar chegada dáopt-in, reducedfalse, relógioinicia
0 e labelviraRever chegada. Repouso mobile car completo no palco ANTESdofitdesktop
(mobile-arrival-rest-before-fit.jpg); preservar enquadramento móvel. Preferência
só foi modificada por UI, nenhuma emulaçãofoiaplicada ao produto.

## Validação final do cut corrigido

- Neo confirmou173/173 em29arquivos após fit/vidro, tsc semincremental/lint/diffcheck0.
- Primeiroreplay apóspatch ainda usava factoryantiga emmemória; rootrecarregou a
  página antesdo parecer. car-desktop-loaded-fit-final.jpg e car-final-loaded-replay
  (32frames/2.851s) mostram carroàdireita completo, copy/HUD livres e vidroleve.
  car-desktop-fit-final.jpg e car-final-replay anteriores NÃO são o cutcarregado.
- Drag real emPrinters e restaurante gira as placas semabririnspeção; mudança
  rápida paraContato não mantémquadrosanteriores (fast-navigation-contact-final).
- LoopPCB normal comscrollY884/p.1607 fixo: pcb-loop-final-b/c.jpg têm diferença
  bbox(663,171,901,420), restrita àplaca; pulseActivetrue/reducedfalse. Reverso
  notebook-pcb-reverse24frames p.155→.026 devolve notebook semPCBsimultâneo.
- Build otimizado originalPASS, start4175 sessão37707. GateHTTP200, V9,6beats,
 4superfícies/5cenas por site e0MP4src inicial. HTML40.885B/gzip8.241B, JSgzip
 211.235B/CSSgzip21.871B estimados de arquivos, semCWV/FPS medidos. SEO16/16.
- Ticket9853b558b6411998b6f8bf464351c525 fechado --sem-licao, sempersistiraprendizado.
- Nova transição solicitada com Solen PENDENTE da gravação anunciada. Esta rodada
 corrigeinteração/composição e preserva coreografia/mídias dos dois sites.

## Artefato final salvo e encerramento

Helperoficial sincronizou/exportou fonte no commit2acbd591d9bde991e3c642c53d8c0487dabf95b4,
checkoutSiteslimpo. Archive riegosdev-v9-sites.tar.gz SHA256local
43911dbea72c2f78437d45df18a6bc62c2b1b9f4a2c6e150577376e4d4b8f6df.
Save nativo: versão5 do mesmoSite, ID
appgprj_6b1188db27f48191978582bdf12f7798~appgver_2af3cbcd8b108191b8264d7869036a80.
Artefato normalizadoSites109arquivos/31.651.840B.

QAdoexport4177: notebookinspecionado/playbackKanbanmudo/ready4, clique fora fecha
eliberaoverflow. Mobile320×750 estrada/GLBready/clock2.500complete, carrointeiro e
semoverflow; sites-export-mobile-road-beginning/rest.jpg. Prévia4175 otimizada
aberta, viewporttemporário resetado, dev4174/static4177 e referência4181 encerrados.
Somente4175 permanece. Nenhuma ferramentanova instalada; package/lockmantidos.
DuranteHMR deWIP houve factoryGLTFantiga; reloadreal resolveu e export/produção
semHMR foi revisado. Não afirmar que logsantigosdeHMR são erro doartefato final.

Ticketrevisado --sem-licao. Sem escrita emmemórias. Sem Githuboriginal/VPS/domínio.
Transição específica do Solen permanecependente da nova gravação anunciada.
Publicação nativa será registrada abaixo; não executar polling após publish.
Publicação nativa03/12/2026: appgdep_6b11f22e0f508191981a227bc7c08725, versão5, statusretornado succeeded.
URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site. Abertura solicitada no painel; sem polling pós-publicação.
