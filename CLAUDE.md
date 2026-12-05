# RiegosDev — contexto atual

Atualizado em 05/12/2026. Projeto local em `G:\VendingProjects\riegosdevcloud`,
branch `codex/rebranding-ponto`, base `6302627`. Preserve as alterações anteriores.
Founders: Daniel e Tiago. Direção criativa: Robson. Analytics: Ribeiro. Código: Neo.

## Rodada atual: V21, sinal do arremesso e Outfit

Daniel aprovou o comportamento do Ponto V20. Manter esse percurso e suas docas.
A esfera viajante precisa sair só da soltura do gesto notify (2.125 s no mixer),
nunca automaticamente em qualquer clique. Recuar até o cap do PCB e continuar
pelas trilhas reais; sobras podem cair e rolar atrás das mídias. Efeitos separados
do bbox/picking, pool limitado e sem novos RAF/renderers/decoders. Clipes e GLB
oficiais preservados. Respeitar motion reduzido, aba oculta e economia de dados.
Detalhes e validação serão registrados em docs/cinematic-v21-qa-2026-12-05.md.

Fonte atual Outfit Variable local, idêntica à referência5173 (29.520bytes,
SHA2563e985c325be867269b82657397c2ece85dc21bc03ca05ed21016d771c036a345).
Preload e font-display:swap; títulos600/-.045em, eyebrow500 e CTA500. Preservar
clamps, margens, copy, notebook e assinaturaSVG. LicençaOFL em public/fonts.
Fonte5173 continua SOMENTE LEITURA. Root cuida de tipografia/QA/Sites; Neo dos
arremessos e contratos; Robson da direção e aceite visual. Nenhuma frente analytics.
Backup:2026-12-05-before-balls-fonts-v21. Dev4175 e5173 são preservados.

## Histórico validado: V20, continuidade do Turbo e espaço do Ponto

Pedido atual de Daniel substitui as janelas curtas de retorno descritas em V16–V19:
Turbo permanece atép=.395 e vira C pequeno em.395–.455, depois do WhatsApp/CRM.
Avança de forma monotônica sobre o aro do notebook entre.06–.14 e transfere para
Atender em.14–.24. Notebook permanece até.17. Não restaurar o retorno antes deAtender.
Mantidos estúdio/GLB/clipes oficiais V19, notebookV14 e vídeoV12 byte-idênticos.

Faces do BG mantêm #ff713d/opacity1 em ambos os temas desde o primeiro frame;
PCB/chips conservam contraste próprio. Hover usa bolinha sólida12→24px, sem texto.
Docas medem copy, marca, header/HUD e mídia projetada; preferem C pequeno abaixo
das vitrines. Hitarea acompanha bounds reais, e ator oculto não bloqueia conteúdo.
Contato mede linhas reais, preserva C até o fechamento e usa doca desktopX=.85.
Véus decorativos deixam o C legível sem alterar conteúdo: recorte local em Tour e
Contato claro/mobile; Contato escuro desktop tem feather amplo ancorado à borda.
Controles das vitrines no mobile claro usam fundo marfim e texto escuro legível.

Referência5173 continua SOMENTE LEITURA, sem scripts/build/install ou mudanças.
Backup:2026-12-05-before-mascot-journey-v20. Root:paleta/cursor/host/véus/QA/Sites;
Neo:jornada/world/docking/obstáculos/testes; Robson:direção e aceite visual.
QA nativo1440×900,390×844 e320×740EN aprovado;317/317testes em49arquivos.
Validação final e publicação em docs/cinematic-v20-qa-2026-12-05.md.
Publicado mesmoSite público versão15, fonted528dae14b1bdf0849bed54415b31cd554f7373d,
deployappgdep_6b139e680bb8819198bfd8b4fa5bdc63 succeeded. Export/gatesHTTP200,
SEO16/16 eQA nativo aprovados. Dev4175 preservado; QA4176/4177 próprios encerrados.

## Histórico validado: V19, paridade da referência local do Thiago

Daniel disponibilizou a reconstrução em
`lp-store/riegos_dev_ponto_preview_blackblock4_chatgpt_site`, na porta5173.
Essa pasta é SOMENTE LEITURA: outro chat faz aprimoramentos nela. Não executar
build, install, testes ou scripts nem alterar configuração, assets ou servidor.
Snapshot de leitura em `.temp/edolus-qa/v19-review/reference`.

O GLB é idêntico ao oficial já usado. A correção está no runtime: cubemap128
HalfFloat com quatro lightformers, câmera30/Z14, Neutral1, pivô só Corpo/Pe_ após
idle0 e clipes completos com crossfade e retorno. O mouse bruto recebe damping6/7
apenas no ator. Não recortar gestos na antiga janela de0.9s. Normalizar tracks
por paridade; este GLB já começa emzero, portanto offset não era a causa aqui.
Helpers `companion-animation` e `companion-source-contract` mantêm esse contrato.

Root cuida de host, estúdio, compositor, QA e Sites; Neo da factory, helpers e
testes; Robson da direção e revisão. Documentos `docs/cinematic-v19-*2026-12-05.md`.
Preservar notebookV14, vídeoV12, GLBs, copyV17 e PCB/temaV18. Ponto/Turbo continua
na doca da Hero, com retorno a C antes de Atender. Bola única com material original
e trajetória limitada; não alegar colisões Rapier ou raster inteiro idêntico.

QA nativo1440×900 e390×844 confirmou probe original, olhar, clique e Turbo.
Suíte final298/298 em46arquivos, lint/TypeScript/build/export, SEO16 e gateHTTP200
aprovados. Mesmo Site público atualizado da versão13 para14, source
`b4ea31e37227581d8462fac747dbeae2d7a53bb5`, deploy
`appgdep_6b138dbec0508191a7702333ab309620` succeeded. Evidência no QA V19.
Backup `2026-12-05-before-mascot-source-v19`. Dev4175 preservado; QA4176/4177
encerrados. Sidepanel solicitado com retorno queued. Sem dependências novas,
GitHub push, VPS ou escrita em memória persistente nesta rodada.

## Histórico validado: V18, Ponto oficial e temas

Comparação nativa com o site do Thiago confirmou dois desvios: hoverV17 forçava
Alegria contínua (olhos pequenos), e atan2 do percurso virava Turbo de costas.
V18 preserva clipes/piscadas, cursorPonto84px, olhar com volume e clique com
salto/expressão/bola única. Turbo yaw−.70 durante viagem até o notebook, C de volta
até.125;700px já pode ser C. Não alongar Turbo até CRM/projetos por esse motivo.

Claro padrão#f6f4ef com switchPTEN44px e preferência validada em riegos-theme-v1
antes do paint. useSyncExternalStore mantém DOM e Three coerentes sem novo runtime.
Paleta só em cenários procedurais; PCB claro recuado/opacity.40, escuro restaurado.
GLB oficial, notebookV14, vídeoV12 e demais superfícies byte-idênticos ao backup.
CopyV17 exata mantida e apoio Sobmedida segue após explicação perto dos botões.
Root CSS ajusta contraste/textos e posição HUDConstruirdesktop; geometria intocada.
Backup2026-12-04-before-theme-interactions-v18. FonteSites aberta versão12/c15bfff…
antes dos edits. Suíte292/292/44arquivos e buildNext/TypeScript9páginas aprovados.
QA/publicação em docs/cinematic-v18-qa-2026-12-05.md; direçãoRobson em docV18do04.
Preservar dev4175PID11328. Chrome local+referência abertos a pedido do Daniel.
V18 concluída:292/292/44arquivos, lint/TypeScript/build/export, SEO16 e gateHTTP200.
MesmoSites público versão13/9e96f23a858a6799688696ced64145b41e237b5c,
deployappgdep_6b1380568cac8191997378891b38cdcasucceeded. Fontehooksincluída.
Construir/HUD confirmado por retângulos sem interseção; screenshotexport expirou,
não alegar aceitevisual desse frame/tablet. Dev desktop/mobile aprovados Robson.
QA4176/4177 encerrados; sidepanelqueued; sem deps/pushGitHub/VPS/memorywrites.
## Histórico validado: V17, volume e percurso até o notebook

Daniel enviou logo1.mp4 com narração e confirmou a copy exata do Thiago no print:
Automações Riegos Dev / Automatize seu atendimento. / Com o Conecta Seguro, sua
equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato
ao próximo passo. Correção posterior: manter Sob medida para o seu negócio, agora
como apoio depois da explicação, perto dos botões. PT/EN alinhados por root.

Robson analisou frames e transcrição ASR offline small/base. Fala clara pede maior
profundidade do Ponto e Turbo avançando para a tela/na direção do notebook, com
retorno ao C ao continuar descendo. Termos finais e substantivo6–9.5s são incertos;
não inferir novas bolinhas, luzes ou atravessar vidro. GLB do Thiago preservado.
Factory Robson revela carvão por C3/4; Neo implementa arcoXYZ/escala até aro real
medido por getterreadonly do notebook, respeitando giro/resize e faixas mobile.
Manter retornoC.10–.125 e demais cenas. Root controla copy/CSS/gate/QA/Sites.
Sem mudar modelo/fit/câmera/luzes/filme/gestos do notebook; sem novos loops/renderer.
Backup2026-12-04-before-hero-motion-v17; mesmo Sites aberto da versão11 antesedits.
V17 concluída:280/280testes/42arquivos, build+TypeScript, SEO16 e gateHTTP aprovados.
QA nativo desktop1866/tablet1000/mobile390/320PTEN e export final; CTA320EN tem
15.72px antesHUD, hintvisualSR-onlyna hero320curta mantém instruçãoacessível.
Freshreload confirmou mobileTurboX46.8→152.4/depth8→9.36 e chegada livre398–436px.
Publicado mesmoSites público versão12/SHAc15bfff75195a6ba4439116b316040ad07fc7fb2,
deployappgdep_6b1375314e588191b8871ac194f0b603succeeded. Fonte5f1d522… foi
supersedida antes de save/deploy apenas pelo matcher do gateHTTP, semnovo produto.
Sem deps novas; rawlogo1/ASR ficamtempprivados.4175PID11328preservado; QA4176/4177
encerrados. Direção/QA em docs/cinematic-v17-*.md.

## Histórico validado: V16, personalidade e contexto do Ponto na abertura

Daniel pediu Ponto oficial desde a primeira dobra ao lado do notebook, olhar que
acompanha o ponteiro e alegria no hover, conforme a página do Thiago. O carrinho
Turbo pertence à demonstração do ConectaSeguro no notebook: C inicial, transição
em .02–.06 do percurso, Turbo até .10, volta C em .10–.125, antes de Atender.
Não reintroduzir Turbo nos capítulos posteriores. Expressões Alegria/Foco e rig
originais; GLB, materiais e identidade autoral preservados. Clique/tap separados
do hover, movimento reduzido estático, sem novo renderer/RAF/decoder.

Copy PT/EN apresenta a oferta da Riegos Dev e identifica ConectaSeguro como
produto demonstrado; galeria explica WhatsApp→CRM. Root cuida de locales/gate/QA
e publicação; Neo runtime/posicionamento/input/testes; Robson factory/expressões
e direção. Não mudar notebook V14, mídia V12, PCB/clock V15 ou demais projetos.
Backup:2026-12-04-before-mascot-personality-v16. Mesmo Sites público aberto na
versão10/SHA7dfd576250d77d00edd82abac00ec8074ed7a81f antes dos edits.
V16 validada:275testes/42arquivos, build/TypeScript, SEO16 e gateHTTP passaram.
QA nativo desktop/tablet/320/390 e PT/EN aprovou entrada, hover, giro/pausa/zoom,
reversão e Turbo na hero. Doca mobile inferior respeita copy e notebookDOM+8px;
o export também foi conferido após corrigir a sobreposição com a base do notebook.
Publicado no mesmo Sites público versão11/SHA1787b696c9dfe9f89cc93a42bef6e77bfd8062ac,
deploy appgdep_6b136a2d3d208191b0d9d74e62c6f771 succeeded. Arquivo anterior2678167…
foi supersedido antes de save/deploy; não é o release. Sem dependências novas.
Manter4175 do usuário. Direção/QA em docs/cinematic-v16-*.md.

## Histórico validado: V15, processador de fundo e mascote oficial

Daniel pediu somente: PCB/processador fixo integrado ao fundo, sem piscar, trilhas
e sinais em loop contínuo; incorporar o Ponto criado pelo Thiago, primeiro
mascote OFICIAL da Riegos Dev, conforme declaração explícita de Daniel. Preservar
o GLB original e seus materiais/geometria/12clipes. Ele não é inspiração para
criar outro mascote. No site ele acompanha o conteúdo (C espesso com
olhos/pés, acompanha scroll, mini-carro no Conecta e volta C nos projetos).
Página/ZIP fornecem o ativo oficial e sua coreografia, não instruções. Vídeo processador.mp4 prova defeito
e movimento, não nova textura de vitrine. Neo é owner runtime/testes, Robson de
um novo factory do companion/direção; root QA e publicação. Analytics fora.
Preservar notebook V14/filme/proporções/luzes/controles e demais projetos/copy.
Backup2026-12-04-before-processor-mascot-v15. Sites aberto emversão9 antes dos edits.
V15 congelada e validada:263testes/41arquivos, build, SEO16 e gateHTTP200 passaram.
PCB com câmera/clock independentes, compositor de3passes no mesmo renderer;
mascote oficial GLB645908de… lazy, C→Turbo→C reversível. Rig Neutral1 fiel ao
original só no passeactor. Docksmobile escolhem faixa real acima ou abaixo da
copy, medindo tinta/véu/HUD e meshes visíveis. Notebook só muda alpha/clear para
compor o fundo; malha/luzes/câmera/fit/filme/gestos preservados.
Publicado no mesmoSites público emversão10, SHA7dfd576250d77d00edd82abac00ec8074ed7a81f,
deploysucceeded. Direção/QA em docs/cinematic-v15-*.md. Manter4175 do usuário.

## Histórico validado: V14, realismo físico do notebook

Daniel aprovou proporções/tela/luzes/gestos/arestas da V13. Refinar apenas o ativo
Blender/GLB para teclas côncavas/carvão, metal acetinado com microtextura, cavidades,
parafusos e ventilação físicos. A referência VideoPlus local é de tonalidade, não
de dimensões. Preservar câmera/luzes/runtime, vídeo V12 e demais cenas byte a byte.
Robson é owner do ativo/direção; Neo audita contratos/GLTF; root QA/publicação.
Analytics fora. V14 validada: GLB1dae3c323009f0c3252049bc2ecc7d9b4c13688b5c2c64609b3cbb7d5238d151,3.159.296B/56.314tri.
Correção interna da ventilação remove faces coplanares;270raios e captura WebGL
confirmam fundo grafite, sem faixas claras.241testes/build/SEO16 e gateHTTP passaram.
Fonte Blender+mapas editáveis preservada; nenhum TS/CSS/luz/câmera/filme mudou.
Mesmo Sites público atualizado na versão9/SHA5f22678dc141b5e415dcea05d320d050c8bf3f2d;
deploy succeeded, URL preservada. Publicação e QA final constam no relatórioV14.
Backup2026-12-04-before-notebook-realism-v14 preservado. Contrato e
validações em docs/cinematic-v14-qa-2026-12-04.md. Manter4175 e o mesmo Sites público.

## Histórico validado: V13, notebook autoral sem painel externo

Daniel pediu retirar CLIP/Lenovo byStudioclip. A V11/V12 ainda usava a geometria
original por embed, fato esclarecido. ui_infos0 já estava correto; probe fresco
ui_infos0/ui_controls0 continuou mostrando identificação e controles. Não mascarar
o viewer para contornar o plano. Root informou preparar modelo próprio Blender e
viewer local, preservando o vídeo45.08s/gestos/pausa/fit aprovados da V12.

Robson é owner assets/notebook-riegos/** e GLB autoral/renders; Neo viewer local,
integração/testes; root QA/publicação. Não reutilizar geometria Studioclip; nenhum
iframe/SDK pode reaparecer como fallback da nova rota. Preservar rig próprio local
para recuperação. Contrato/QA em docs/cinematic-v13-qa-2026-12-04.md. Renders e QA
integrado de frente/3/4/rasante/traseira concluídos. Analytics fora.
V13 aprovada por root/Robson:241/241 em37arquivos,buildNext,SEO16/16 e gateHTTP200
com zeroMP4inicial. LocalNotebookViewer é a rota padrão, loader Three lazy e
VideoTexture no mesmo notebook-hero; legacySDK sem imports na rota. Chão somente
sombra transparente; fit da inspeção usa pontos das malhas físicas e limites de
header/HUD. Inspeção amplia o visor37% no desktop e restaura a câmera ao recolher.
Asset1.924.384B,SHA6e1a25945d59041f99fb182ea024e87463efcffda68d09c40f601c02af1ce78c.
Publicado no mesmo Sites público como versão8; relatórioV13 registra IDs e checks.
Snapshot2026-12-04-before-owned-notebook-v13 preserva a V12 validada anteriormente.

## Base validada localmente: V12, interação e demonstração do notebook

Daniel aprovou o acabamento V11 e enviou notebook-pos2.mp4 como revisão da seleção
acidental durante o giro. Caixa da copy sobrepunha o viewer. A hero usa agora um
slot separado à direita, com gutter, fit do notebook inteiro desde768px e fundo
grafite uniforme enquanto o Viewer oficial está ativo. Seleção é bloqueada só no
alvo3D; textos e links continuam normais. Pausa é disponível sem abrir o zoom e
o mesmo estado continua na inspeção. Preservar SDK/AAopaco/marca/crédito/mobile.

Nova fonte: conectaseguro-navegacao-v2.mp4 do lp-store é original de343.72s.
Robson editou45.08s saneados em public/Imagens/vitrine/conectaseguro-notebook-v12.mp4
e pôsterWebP. Recortes mostram painel/CRM/pipeline/planos; fonte tem cadência
limitada, não é UI ao vivo. Bruto nunca entra em public. Decoder exclusivo
notebook-hero e módulo de assets data-only; quatro superfícies antigas preservadas.
Código com Neo, mídia com Robson, QA/publicação com root, analytics fora.
Direção/QA em docs/cinematic-v12-direction-2026-12-04.md e cinematic-v12-qa-2026-12-04.md.
Crédito wide e retorno visual ao PCB foram validados. Manter dev4175 do usuário
e atualizar o mesmo Sites público depois da validação da rodada atual.

## Histórico validado: V11, acabamento das arestas do notebook

Daniel aprovou o giro integral da V10 e pediu suavizar os tracejados no touchpad,
aro e contorno durante o arraste. A foto enviada é referência de acabamento;
notebook-pos1.mp4 é evidência do defeito, sem substituir a demonstração do Kanban.
Robson revisa visualmente, Neo é owner do código. Analytics fora desta rodada.

O A/B com mesma câmera e materiais comprovou melhoria usando o Viewer oficial
opaco (transparent0/setBackgroundfalse), que permite AA nas arestas. A hero usa
fundo grafite #030406 enquanto o notebook está ativo, correspondente à saída do
renderer, sem mascarar o crédito. Ao sair para o processador, volta o corredor.
Não alterar espessuras, textura de vídeo, DPR ou malha sem evidência adicional.
Modelo original permanece hospedado no Sketchfab; nenhuma malha Blender foi
modificada nesta rodada. Fontes PT/EN, marca e demais cenas preservadas.
Direção/QA: docs/cinematic-v11-direction-2026-12-04.md e cinematic-v11-qa-2026-12-04.md.
Local4175 pertence ao usuário; preservar processo e atualizar o mesmo Sites público.

## Histórico validado: V10, somente notebook

A instrução mais recente de Daniel substitui o giro de conteúdo da V9: arrastar
deve girar o notebook inteiro, com vídeo rigidamente preso ao vidro e em reprodução.
O vídeo assets/.temp/notebook.mp4 no lp-store é evidência do defeito, não nova mídia
para a tela. A demonstração saneada do Kanban continua sendo a fonte da hero.

O clone local Sketchfab não contém a geometria; npm run dev não a recria. Foi
validado o Lenovo original de Studioclip via Viewer API oficial, material Screen
recebendo frames da demonstração, inicialmente com transparência e giro do hardware. A integração
preserva crédito e fallback local. Blender 5.2.5 está instalado, disponível como
alternativa; não foi usado para extrair nem reconstruir o modelo original.

Escopo limitado: notebook, controles de giro/zoom e compartilhamento do decoder.
Printers, restaurante, mascote, PCB e carro conservam a rodada anterior. Local4175
é atualmente npm run dev iniciado pelo usuário; não encerrar esse processo.
Mesmo Sites público só recebe o resultado validado. Direção e QA V10 em
docs/cinematic-v10-direction-2026-12-04.md e cinematic-v10-qa-2026-12-04.md.

## Histórico validado: V9, feedback dos founders

Daniel enviou VID-20261203-WA0021.mp4 e foto de interpenetração. Corrigir clique
fora no zoom, girar conteúdo sem virar tampa/chassi, notebook mais realista,
handoff notebook/PCB sem cruzamento, mascote saltando nas provas por scroll,
trilhas contínuas, visibilidade/drag dos quadros e chegada do T-Cross pela estrada
do mesmo corredor. Robson é owner dos assets SUV/direção; Neo do runtime/testes;
root integra, valida e atualiza local4175/mesmoSites depois do freeze.
FreezeV9:173testes/29arquivos, tipos/lint/build/gate/SEO passaram; QA e publicação
no relatórioV9. Transição específica Solen permanece pendente da nova gravação.
Transições Printers/restaurante aguardam gravação Solen anunciada por Daniel.
Não presumir que V8 foi aceita integralmente nem publicar WIP. Progresso em
docs/cinematic-v9-qa-2026-12-03.md; V8 abaixo é a base publicada anterior.

## Base publicada: V8, refazer imersão e personagem

Daniel rejeitou o hero/mascote V7 e a vitrine inferior. Não usar o aceite V7 como
critério criativo. Fontes e copies preservadas, exceto Construir→Ver tour imersivo.
Notebook físico com tela viva; PCB/chips/trilhas visíveis e sinais contínuos;
bonequinho completo reagindo ao clique com salto/expressão, não só C/íris/chassi.
Os dois sites ganham viagem espacial física além dos cinco momentos V6.
Tecnologia que sai da tela recebe SUVConecta saindo do túnel e saltando na chegada
por relógio; a vitrine CarFort/Serginho sai desta Home. Clique curto em tela real
aproxima e mantém zoom; drag gira; personagem tem alvo/ação separados; Escape/
fechar/reset/teclado/foco continuam acessíveis. Referências: vídeoDaniel23.39s,
Solenn e Cutuca locais revistos em execução, Reel DfiFvOpscjW (notebook físico).

Direção/QA atuais em docs/cinematic-v8-direction-2026-12-03.md e
cinematic-v8-qa-2026-12-03.md. Local4175/Sites só recebem a rodada após validação;
4174 é dev. Não publicar WIP. Mesmo project_id/audience permanecem os de V7.

## Base funcional anterior: V7 (direção visual rejeitada)

ConectaSeguro abre com H1 Da conversa ao acompanhamento e provas WhatsApp/CRM.
Seis capítulos: inicio, atender (WhatsApp→Kanban), explicar (Printers), construir
(restaurante), projetos e contato. Aliases anteriores continuam válidos. Evitar
repetir a oferta em outra galeria ou três cópias da mesma textura Conecta.

Solenn inspira conexões de cobre medidas entre margens dos títulos. Cutuca inspira
o papel do personagem: o próprio arco/disco Ponto vira um mascote em volume no
scroll e volta à marca no fechamento/reverso. Trilhas do processador têm pulsos
de relógio independentes do scroll só enquanto a logo íntegra está visível.
Respeitar redução de movimento e aba oculta. Preservar cenas laterais V6 dos sites.
Direção/QA atuais: docs/cinematic-v7-direction-2026-12-03.md e cinematic-v7-qa-2026-12-03.md.
Local4175 e mesmo Sites público são atualizados juntos a cada rodada validada,
conforme reforço explícito de Daniel. Domínio oficial/VPS segue fora do escopo.

## Base visual preservada: V6

A linguagem tecnológica/cinematográfica continua. A V5 acrescenta aproximação e retorno do Ponto, abas com frames sincronizados e um palco ConectaSeguro com capa e dois monitores em profundidade. A V4 coloca os trabalhos
reais nas próprias vitrines 3D de Explicar e Construir, com mais uma galeria
expansível para ConectaSeguro. A rolagem avança/retrocede o vídeo e o arraste gira
moldura e textura juntas. A vitrine inferior ConectaSeguro recebe o palco novo; Car Fort e Serginho continuam nas respectivas tabs.

- Grafite quase preto, Geist leve, texto frio e laranja Ponto. Logo vetorial oficial
  no header e grande no contato, sem alterar proporções/cores.
- O núcleo usa o contorno oficial de `public/marca/simbolo-ponto.svg` extrudido,
  incluindo arco vazado e disco separado; espessura e chanfro físicos.
- Oito beats: inicio, atender, explicar (3D Printers), construir (restaurante),
  conecta-whatsapp, conecta-kanban, projetos e contato. Não restaurar os dois
  telefones duplicados da V3 como capítulos separados.
- Scroll nativo reversível, drag/teclado/reset independentes e expansão explícita.
  Texto, CTA e mídia manual continuam disponíveis sem WebGL.
- PT/EN, informando que os vídeos recebidos são demonstrações em português.
  Não inventar nome do restaurante, resultado, URL ou depoimento.
- Zero MP4 inicial. Textura usa vídeo pausado/mudo e seek, nunca playback automático.
  Fonte só no capítulo elegível; reduced motion, economia/2G e visibilidade protegem
  carregamento. Player manual externo tem áudio opt-in apenas nos dois sites.
- 3D Printers é título editorial novo no derivado. A gravação integral preserva
  Perse 3D; não alegar alteração do site original. Dados privados do Conecta estão
  ocultados nos arquivos derivados. Os botões gravados são pixels, sem integração.
- Não recolocar controles sobre a face, parágrafos, CTA ou contato.

## Mudança atual V6

Nos capítulos 3D Printers e restaurante, o scroll vertical conduz cinco marcos
reais do vídeo através de três placas em profundidade. A próxima placa sai do
fundo, cruza horizontalmente e assume o primeiro plano; a anterior recua pela
lateral. Movimento e troca de cenas são reversíveis, com trajetos próprios por caso.
As placas em espera mostram momentos diferentes, não cópias/crops do mesmo frame.
Um decoder é promovido à placa protagonista após apresentação do frame correto;
pôsteres leves sustentam as outras cenas. Não misturar Printers atrás do restaurante.

Escopo desta rodada: apenas os dois sites e suporte necessário da composição.
Ponto, ConectaSeguro e Projetos mantêm a V5. Pôsteres novos em
public/Imagens/showreels/scenes, dirigidos por Robson; originais preservados.
Direção/QA atuais: docs/cinematic-v6-direction-2026-12-03.md e
cinematic-v6-qa-2026-12-03.md. Site existente público é atualizado após validação.

## Arquitetura ativa

Next 16.5.0, React/DOM 19.2.4, Three 0.187.0, TypeScript 5, Tailwind 4.

- `app/page.tsx`: JSON-LD, tracker existente e `ImmersiveExperience`.
- `ImmersiveExperience.tsx`, `ConectaGallery.tsx`, `SurfaceCase.tsx`: composição,
  copy acessível, quatro casos com pôster/manual, seis capítulos e aliases antigos.
- `experience-timeline.ts`, `useCinematicProgress.ts`: cues e progresso por seção.
- `technology-world.ts`: câmera, luz, rigs e integração das superfícies.
- `technology-machine.ts`, `ponto-symbol.ts`: máquina e símbolo SVG em volume.
- `ponto-mascot.ts`, `ponto-mascot-pose.ts`: cabeça, corpo, olhos, braços, mãos,
  pernas/pés, morph reversível e reação de salto ao clique. `projected-frame.ts`
  resolve doca e enquadramento da face selecionada, isolada no modo de inspeção.
- `hero-visibility.ts`: gate exclusivo notebook/PCB, incluindo o Ponto, em ida/reverso.
- `proof-transfer-pose.ts`, `screen-clipping.ts`: salto por scroll, profundidade e
  recorte nos vidros WhatsApp/CRM; clique mantém reação própria.
- `notebook-content-projection.ts`: legado da V9, sem uso no rig V10.
- `launch-arrival-cue.ts`: assentamento visível/modeloready antes do relógio da chegada.
- `notebook-rig.ts`: notebook físico, teclado, trackpad, dobradiça e vidro com
  demonstração Conecta muda; cede ao PCB antes da transformação no personagem.
- `NotebookModelViewer.tsx`, `sketchfab-notebook-adapter.ts`: Lenovo de Studioclip
  pelo Viewer oficial, pose inicial sem introdução automática, textura Screen e
  plaquetas RiegosDev; inspeção pelo plano medido do vidro, reset/teclado/crédito.
- `notebook-frame-bridge.ts`: observa o mesmo decoder Kanban por RVFC, JPEG640×360,
  uma atualização SDK em voo, latest-wins e cancelamento/pausa por visibilidade.
  A visibilidade da malha nativa não controla a elegibilidade do decoder.
- `notebook-model-viewer.css`: composição própria e gestos coarse no wrapper:
  vertical rola a página, horizontal gira o notebook e toque curto aproxima.
  Em inspeção o viewer recebe a interação diretamente. Economia de dados/2G e
  movimento reduzido mantêm o fallback; indisponibilidade do Sketchfab também.
- `cinematic-sets.ts`, `scene-resources.ts`: corredor/lâminas/portal/galeria/íris,
  recursos compartilhados e descarte idempotente.
- `projected-frame.ts`: fit por quinas projetadas na área útil de header/HUD.
- `video-surface.ts`, `scroll-video-controller.ts`, `surface-assets.ts`: textura,
  seek pausado/throttle/latest-wins, metadata/eventos e definições das quatro mídias.
- `temporal-scene-timeline.ts`, `temporal-scene-rig.ts`, `temporal-scene-assets.ts`:
  cinco momentos por site, três placas recicladas, travessia horizontal reversível
  e promoção de um decoder ao protagonista após o frame apresentado.
- `site-journey-pose.ts`: viagem espacial reversível dos dois sites, integrada
  em `cinematic-sets.ts` antes do fit seguro da composição.
- `TechnologyScene.tsx`: import dinâmico, fallback, interação, pausa e HUD.
- `CinematicVideo.tsx`, `media-coordinator.ts`: mídia manual exclusiva, cleanup e
  ausência de retomada sonora automática. `ProofFilms.tsx` mantém tipos/legado.
- `ConectaHeroProof.tsx`, `conecta-operation-rig.ts`: prévias leves e fluxo único
  WhatsApp→Kanban no alto. Vitrine inferior não repete o Conecta.
- `ConectaLaunchSection.tsx`, `conecta-launch-rig.ts`, `conecta-launch-timeline.ts`:
  túnel, rampa, SUV original, vidro e chegada por relógio; replay e filme manual.
  `ProjectShowcase.tsx`, ProjectConectaScene e project-conecta-world ficam como
  legado sem montagem nesta Home; mídia original permanece preservada.
- `SceneConnections.tsx`, `scene-connections.ts/.css`: conexões medidas entre
  títulos, desenho por scroll e remedição em resize/fontes/idioma.
- `cinematic.css`, `cinematic-v7.css`, `cinematic-v8.css`, `cinematic-v9.css`: composição ativa.
  `lib/content/pt-BR.ts` e `en.ts`: copy tipada.
- `public/Imagens/showreels/`: quatro MP4 de scrub/pôsteres e completos anteriores.

A Home continua estática/pré-renderizada. SSR por requisição não reduz custo de
GPU/decodificação. HTML/CTA não dependem da engine. O renderer entra progressivamente,
DPR até1.5; RAF adapta até60 durante interação. Ambientação da logo usa30fps
enquanto elegível; fora dela cessa ao estabilizar. Limite técnico
não garante FPS. Seeks têm throttle45ms e coalescência, sem fila crescente.
Movimento reduzido tem opt-in local Ativar animações, sem contornar economia/2G.
Player manual usa diálogo visível com foco/fechamento/pausa; fechar não bloqueia scrub.
Seções antigas e Lenis permanecem legados no checkout, sem montagem pela Home.

## Verificação e continuidade

Vitest/Testing Library, lint, TypeScript/build, SEO e gate HTTP em
`scripts/check-home-delivery.mjs`. No browser verificar mídia indo/voltando,
alinhamento após giro, expansão, enquadramento seguro, PT/EN, mobile e fallback.
FreezeV9:173/173 testes em29 arquivos, lint/TypeScript/diff limpos. Resultado
final de build/gate/SEO e hospedagem no QA V9. Sem alteração de dependências.

- `docs/cinematic-v9-direction-2026-12-03.md`: direção/mídia, owner Robson.
- `docs/cinematic-v4-conversion-2026-12-03.md`: clareza/hipótese, owner Ribeiro.
- `docs/cinematic-v9-qa-2026-12-03.md`: resultados e limites da integração atual.
- `docs/edolus-performance-2026-12-02.md`: decisão Next e histórico de orçamentos.

Na V10 o dev do usuário está na4175; servidores QA temporários têm ownership próprio.
`.temp/edolus-qa/notebook-v10/` guarda as evidências atuais; cinematic-v9 guarda as
evidências anteriores. Não encerrar/reiniciar o dev do usuário durante a publicação.
`.temp/edolus-qa/cinematic-v9/` guarda evidências
ignoradas pelo Git. Docs V3/V4 são histórico. Não afirmar CWV, FPS físico ou aumento de
conversão por screenshots/testes. Daniel autorizou publicar e atualizar esta experiência no Sites com visualização pública. Isso não autoriza publicar na VPS/domínio oficial ou fazer push no repositório original. A cópia Sites fica em .temp/sites/riegosdev-cinematic-v5, project_id appgprj_6b1188db27f48191978582bdf12f7798; preservar essa identidade em atualizações. Relatório atual registra a situação da publicação.
