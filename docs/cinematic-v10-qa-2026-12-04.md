# V10 — notebook Lenovo e giro do conjunto

## Escopo e preservação

Alteração limitada ao notebook da hero. A orientação atual substitui a V9:
arrastar gira chassi, tampa e conteúdo juntos; o vídeo continua preso ao vidro.
Zoom persistente, clique fora, Escape, teclado e reset devem continuar utilizáveis.
Demais capítulos e conteúdo PT-BR/EN preservados.

Repo `G:/VendingProjects/riegosdevcloud`, branch `codex/rebranding-ponto`, base
`63026274af6897f05ae3f6cd519b0bdf33e6cd97`, com alterações anteriores preservadas.
Backup antes da implementação:
`C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-04-before-notebook-lenovo`.
O dev4175/PID11328 foi iniciado pelo usuário; não pertence à automação desta rodada.

Mesmo Sites público `appgprj_6b1188db27f48191978582bdf12f7798`, versão5 na abertura.
Helper abriu/reconciliou antes das edições no commit
`2acbd591d9bde991e3c642c53d8c0487dabf95b4`.
Repositório original, domínio oficial, VPS e demais aplicações fora do escopo.

## Evidência recebida e diagnóstico

`G:/VendingProjects/lp-store/assets/.temp/notebook.mp4`: 63.47s,894×576,H26430fps,
17.178.432B. Mostra a rotação de conteúdo da V9 rejeitada nesta rodada; não é o
filme a inserir no notebook. A demonstração saneada do Kanban continua como fonte.

O clone `assets/sketchfab_com` contém HTML/JSON/texturas e fallback360 em15vistas,
sem GLB/GLTF/FBX/OSGJS. O manifesto WebGL declara `fallback_only` e
`webgl_scene_not_exposed`. Servir a captura local em4182 não recria a geometria.
Blender5.2.5 instalado no perfil do usuário; reconstrução experimental pausada
após funcionar a integração oficial. Não houve extração da geometria do Sketchfab.

## Prova isolada da integração oficial

Modelo público Lenovo, autor Studioclip:
https://sketchfab.com/3d-models/lenovo-84b86be7dbf142b89483a9657ea4fe8d
Viewer API oficial1.12.1; `getMaterialList` identifica Screen. Frames JPEG da mídia
saneada via `addTexture/updateTexture` são aplicados no material do vidro.
`transparent:1` e `setBackground({transparent:true})` funcionaram na referência.
Não se ocultam crédito nem identidade do viewer.

API de vídeo por dataURI falhou; foi descartada em favor de frames por canvas.
Protótipo em `.temp/edolus-qa/notebook-v10/prototype.html`, servidor próprio4183.
640×360 com limite25atualizações/s e apenas1upload em voo; callbacks observados
com média9.3–11.6ms no teste isolado. Isso não é medição deFPS da página final.

Imagem `official-viewer-video-proof.png` mostra hardware original e Kanban no vidro.
No navegador, após arrastar, chassi/tampa/teclado giraram juntos com o vídeo;
contador de frames avançou113→292. Não houve evento click novo após o drag.
Listener camerastart/camerastop/click devolve foco ao parent: Escape recebido pelo
parent após giro real. `pick:slow` no centro atingiu instanceID38/material Screen.
Ponto world observado[7.9138,31.8767,7.4691].

Calibração após assentamento é necessária: o getter em viewerready devolve a
câmera transitória do zoom-to-fit. Depois de assentado, observado position
[-517.4232,-335.4850,218.0826], target[-44.6221,-4.8610,28.8602]. O valor inicial
transitório y3382 foi descartado; usar esse valor deixaria o notebook distante.

Prova isolada não substitui QA integrado, responsivo ou da publicação.

## Implementação integrada

Neo criou NotebookModelViewer, adapter Sketchfab, ponte de frames e CSS próprio.
Fios mínimos em ImmersiveExperience/TechnologyScene/technology-world/cinematic-sets
observam o mesmo HTMLVideoElement do Kanban. HeroActive é independente da malha
visível: ocultar o fallback não pausa a fonte compartilhada com o CRM posterior.
Uploads têm1reserva e latest-wins, cancelamento por geração e pausa fora da hero/aba.
RAF Three contínuo e invalidações do decoder cessam no hero externo já pronto.

Fallback native V10 gira hardware+vidro juntos, sem homografia de conteúdo. SDK e
iframe entram depois do primeiro paint e só com visibilidade/movimento/dados elegíveis.
Ready exige os ACKs do pôster Screen e da assinatura RiegosDev nas plaquetas.

Robson preservou o original horizontal e compôs a assinatura vertical com as
mesmas curvas e cores aprovadas. Atlas4:1 funciona no UV original de logoGLB7.
Normal/Glossiness/Metalness/Roughness antigos foram retirados desse material para
não conservar a marca anterior em relevo. Demais materiais físicos preservados.

## Readback desktop e correções encontradas

Build otimizado4176 e dev `http://localhost:4175/` foram conferidos no Chrome.
Na origem127.0.0.1 do dev, Next16.5 bloqueava /_next/hmr e fonte cross-origin:
UI ficava em SSR, menu não respondia e engineStage não aparecia. O log do próprio
Next confirmou o bloqueio. Localhost funciona; não foi necessário alterar config
nem encerrar o processo do usuário. Usar localhost para conferir o dev4175.

Primeiro corte202/202 testes/34arquivos e build passaram. Após ajustes205/205 e
segundo build passaram; contagem final após touch/câmera será registrada abaixo.
Tipos e lint focado informados por Neo limpos em cada freeze. Isso não substitui UI.

Correções guiadas pelo navegador:

- Introdução automática do Sketchfab competia com a pose da aplicação, fazendo o
  notebook recuar e ficar de perfil após carregar. camera0/autospin0 removem essa
  introdução. Sem Reset/drag, a observação9s→31s manteve o modelo na pose3/4 grande.
- Zoom por fator.5 cortava o topo. Foi substituído por plano medido com3picks/FOV45
  e margem adicional25% para os pontos internos. `zoom-final-fit.png` mostra todo
  o vidro e a referência física do notebook no modo ampliado.
- Guard por camerastart/camerastop descartava cliques legítimos. A interação usa o
  click nativo com hit de qualquer parte do modelo; fundo vazio fecha a inspeção.
- O index-click da ferramenta sobre a imagem de viewport cruzava coordenadas do
  iframe no browser com zoom80%. Clique nativo CDP em coordenadas DOM do vidro
  confirmou expandedfalse→true. Não confundir limite de automação com falha de hit.

Singleclick no vidro abre zoom persistente. Arraste real mantém expandedtrue e
gira hardware/teclado/vidro juntos com a mídia confinada. Escape após o arraste
fecha e devolve o foco ao wrapper. Clique vazio fecha e restaura overflow.
Setas giram o notebook e Reset retorna à pose inicial. `notebook-rear-brand.png`
confirma assinatura RiegosDev também no verso da tampa, sem marca Lenovo física.
Robson aceitou a assinatura frontal em `integrated-hero-brand-detail.png`.

Scroll nativo sobre o iframe com scrollwheel0 avança a página (Y0→441). Ao passar
à operação conectada Y1322, o iframe fica inativo e os ACKs ficam28→28; ao voltar
à abertura ele retoma. Vídeo avançou durante os giros, com ACKs e mediaTime expostos
no DOM a1Hz, sem renders React por quadro. ACK significa textura aceita pelo SDK,
não é garantia de pintura GPU/FPS. Nenhum segundo decoder foi criado.

## Mobile

Viewport real emulado320×800: document.scrollWidth320, sem overflow; hero/copy/CTA
encaixam e o zoom preserva os cantos. Captura `mobile-320-zoom.png` registra o corte
anterior ao ajuste do crédito. O crédito precisa ficar acima do HUD no expanded.
Toque vertical sobre o iframe no modo normal era consumido pelo viewer (Y0),
portanto o último patch mantém pan da página e roteia giro horizontal pelo wrapper.
Readback final com touch/coarse real emulado: iframe normal com pointer-eventsnone,
swipe vertical170,230→170,50 moveuY0→165 e não abriu zoom. Arraste horizontal
210,170→90,170 girou o notebook, com Y0/expandedfalse ao terminar. Toque curto
170,170 abriu expandedtrue e habilitou o iframe; toque vazio20,200 fechou e restaurou
overflow. Crédito no zoom passou paraY645–672, acima do HUD, sem sobreposição.
Emulação touch/viewport foi retirada e a dimensão normal do navegador restaurada.

## Freeze e pacote final

210/210 testes em34arquivos, build otimizado/TypeScript e SEO16/16 passaram após
o último patch. Lint dos módulos alterados limpo pelo Neo. Gate HTTP4176:200,
home pré-renderizada, zero srcMP4 no HTML e sem canvas/video/iframe na hero inicial.
Estimativas gzip locais: JS215.626B/CSS22.084B; não são métricas CWV ou transferência.
O modelo externo só entra progressivamente. Nenhuma dependência foi acrescentada.

Comparação de escopo contra o backup confirma arquivos limitados ao notebook,
fios mínimos, seus testes, novos assets de marca e documentação. Logo horizontal,
PT-BR/EN, fontes, demais capítulos, package.json e next.config.ts preservados.
O processo dev4175 do usuário continua intacto; acesso correto é localhost.

Source helper oficial compilou e empacotou o checkout Sites limpo no commit
`b2209868853103adb5ac9f558aae90a2d19086b3`, archive
`.temp/edolus-qa/notebook-v10/riegosdev-notebook-v10-sites.tar.gz`,28.621.558B.
Snapshot local e originais permanecem preservados. O push é exclusivo do source
repo Sites, sem commit/push no GitHub original ou deploy de VPS/domínio oficial.
Prova do export estático e publicação seguem o fluxo nativo do mesmo Site público.

O próprio export foi servido em4177, com HTTP200. No Chrome, modelo/câmera0 e
assinatura ficaram ready; ACK5→1053 e mídia avançaram. Click nativo no vidro gerou
SDKpick instanceID38/materialScreen/activetrue e abriu inspeção; Escape fechou.
`static-export-zoom.png` registra o enquadramento desse artefato. Aba temporária
encerrada. Versão6 salva pelo Sites com o mesmo SHA e archive, ID
`appgprj_6b1188db27f48191978582bdf12f7798~appgver_eeb681091c388191ace649bb1e17c395`.
Publicação é o último comando nativo desta rodada, preservando audiência pública.

Limite: modelo3D continua servido pelo Sketchfab; indisponibilidade/restrições de
movimento ou dados usam fallback local. A geometria original não foi baixada.

Publicação nativa da versão 6: succeeded. Deployment appgdep_6b12dc4d8d988191ba8a4210d94cf57d. URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site. Sem consulta posterior ao status; preview online solicitado ao sidepanel. Dev4175/PID11328 preservado; servidores QA encerrados.
