# V18 — Ponto, Turbo e temas

Rodada de 04–05/12/2026. Implementação em `G:/VendingProjects/riegosdevcloud`,
branch `codex/rebranding-ponto`, base6302627; alterações anteriores preservadas.
Backup: `C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-04-before-theme-interactions-v18`.
Root coordena integração/Chrome/QA/Sites; Robson dirige o Ponto; Neo runtime/paleta.

## Comparação e causa

Referência oficial do Thiago testada no Chrome: entrada, ponteiro esquerda/direita,
hover, clique, retorno, CRM, pipeline e chegada aos sites sob medida. O hover amplia
um indicador circular “Ponto”; alegria é transitória no clique. No V17 o hover
forçava Alegria continuamente, reduzindo a área branca dos olhos em cerca de61%.
O heading atan2 da viagem também girava o nariz do Turbo para longe da câmera.
Não faltavam meshes de olhos. A correção mantém a pose frontal/lateral original
do Turbo (yaw−.70) e deixa as piscadas curtas nos clipes oficiais.

O GLB do Thiago é o mascote oficial, não uma referência para redesenho. Preservados
geometria, materiais,12clipes e asset. Notebook V14, filme V12 de45.08s e quatro
superfícies narrativas também preservados byte a byte. Sem dependências novas.

## Implementação

- C acompanha o ponteiro com profundidade; hover mostra indicador84px. Clique/tap
  alterna reação, salto/squash e retorno suave. Uma esfera por reação no desktop
  >=1200, fora dos bounds/raycast do ator; respeita motion/data/zoom.
- Turbo mantém sua frente no arco até o aro medido do notebook; rodas acompanham
  progresso reversível. C retorna atép=.125, antes de Atender; não reaparece Turbo
  nas cenas posteriores. A janela completa é p=.06–.10, não todo scroll da página.
- Tema claro padrão #f6f4ef, alternância clara/escura persistida antes do primeiro
  paint com valor validado. Marca em carvão no claro, geometria SVG/orange intactos.
  Botão44px, nomes PT/EN, foco visível, storageevent e fallback de gravação bloqueada.
- Cena aplica paleta somente na troca de tema, sem reconstruir renderer/mídia/RAF.
  PCB claro recuado em marfim e opacidade.40; trilhas/sinais continuam animados.
  Escuro restaura cores/opacidade/depthWrite. GLBs/VideoTexture ficam fora da paleta.
- Contraste ajustado em H1 inteiro, parágrafos Conecta, rótulos dos cases,
  encerramento, menu, controles e brand. HUD Construir movido ao canto superior
  desktop para não cruzar o botão de filme. Sem alterar câmera/fit dos projetos.

## Verificações

- RED/GREEN tema/SSR: primeiro3falhas no gate de botão/brand/inglês;11/11 finais.
  Neo83/83 focais; Robson5/5 GLB. Suíte completa292/292 em44arquivos.
- Build principal e export Sites Next/TypeScript/9páginas estáticas aprovados.
  Lint final limpo, SEO16/16 e gateHTTP200 com copy/tema/GLB12clipes/zeroMP4inicial.
- Nativo Chrome1680×881: C2olhos em hover; clique com salto e esfera; seguir mouse;
  Turbo450/morph1/travel.633 e525/travel.989/depth9.384/frente visível no aro.
  Scroll700/1300 já é C esperado. Seis capítulos claros conferidos.
- Tema claro/escuro troca sem resetar relógio do PCB/filme. Recarregar restaura
  preferência. Notebook expandido claro, pausa e clique fora para fechar aprovados.
- Mobile390×844 e320×740 PT/EN: copy/CTA/HUD completos, sem overflow horizontal.
  Turbo390/scroll440/travel.936/bounds108.5–179.9×398–436, inteiro e frontal.
  Viewport restaurado. Revisão final de Robson aprovou essas amostras.
- Evidências em `.temp/edolus-qa/v18-review/root`; nomes antes de `*-final` são
  amostras intermediárias, não representar todos como estado publicado.

Sem medição de CWV/FPS ou dispositivo físico. Alguns avisos de engine/extensões
preexistentes podem aparecer no dev; não usar screenshot para alegar performance.
Dev do usuário4175/PID11328 preservado. Chrome local e referência ficam abertos.
Publicar no mesmo Site público; não autoriza push GitHub/VPS/domínio oficial.

## Export e publicação concluídos

- Export abriu no Chrome: cena ready, C e dois renderers existentes; console sem
  erros. Toggle e reload mantiveram dark; alternância restaurou light também na
  cena. HUD Construir top103.98/bottom147.97 contra filme top928.93/bottom974.20:
  sem interseção; label rgb85/89/96. A captura do export após navegar a Construir
  expirou repetidamente no Chrome; o aceite desse ponto é DOM/retângulos, não uma
  screenshot. Captura de entrada estática foi salva antes dessa falha. Não há
  alegação de teste visual nativo tablet: viewport solicitado sofreu zoom do
  browser; dimensões reais foram1250×1125. Mobile e desktop dev foram medidos.
- Mesma audiência pública e URL preservadas:
  https://riegosdev-experience-20261203.blackblock4.chatgpt.site
- Versão13: appgprj_6b1188db27f48191978582bdf12f7798~appgver_ab46d12ade948191adb45664c566fa8b
- Source:9e96f23a858a6799688696ced64145b41e237b5c
- Deploy:appgdep_6b1380568cac8191997378891b38cdca, succeeded nativo.
- Archive:riegosdev-v18-sites.tar.gz, sha256:39b4c21225886d7634c3212d23c488ff83388edc3dffa586d942f28e2c083efb.
  Mantido intacto entre pack/save. Sem fallback remoto, novoSite ou GitHubpush.
- Abertura no sidepanel solicitada via ferramenta nativa; retorno queued não
  comprova visibilidade. Abas Chrome local4175 e referência oficial preservadas.
- Servidores de QA próprios4176/4177 encerrados; dev4175 do usuário preservado.
