# V19 · Ponto e Turbo no palco da Riegos Dev

Daniel forneceu a referência local `G:/VendingProjects/lp-store/riegos_dev_ponto_preview_blackblock4_chatgpt_site`, servida no navegador pela porta 5173. O objetivo desta rodada é reproduzir a aparência e o comportamento do Ponto oficial de Thiago e de sua forma Turbo dentro do palco da Riegos Dev. A posição do notebook, as proporções da vitrine, o tema e as mídias da página principal continuam seguindo a composição aprovada.

O GLB local de referência `public/models/riegos/duotone.glb` e `public/Imagens/vitrine/ponto-thiago.glb` do principal têm o mesmo SHA-256 `645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f`. O `SceneCanvas-juk2FaRL.js` local também coincide com a cópia extraída na V15, SHA-256 `a8d0f7a46c84279baca0c2d87775b578115876f8eb83b19b80eba38b36c20dcc`. Os arquivos de referência foram lidos sem alterações ou execução de scripts.

## Volume e cor

A V18 compartilha a iluminação de ambiente `RoomEnvironment` da cena principal em intensidade 0,3. A referência tem ambiente próprio, com fundo de captura cinza `#9da1a8` e quatro emissores que desenham os reflexos do verniz e os chanfros grafite. O passe da referência usa `NeutralToneMapping`, exposição 1 e câmera perspectiva de 30° em `[0,0,14]`, near 0,1 e far 100. As luzes diretas da V18 já conferem com a fonte.

| Emissor | Cor e intensidade | Posição | Geometria |
| --- | --- | --- | --- |
| Superior | Branco × 2,6 | `[0,6,2]` | Plano 12 × 6 |
| Esquerda | `#f4f6fa` × 1,8 | `[-6,1,3]` | Plano 6 × 6 |
| Direita | Branco × 1,2 | `[6,.5,-2]` | Plano 5 × 5 |
| Inferior | Branco × 0,6 | `[0,-4,4]` | Disco de raio 0,5 com escala 4 |

O `Lightformer` da fonte orienta os emissores ao ponto zero no efeito de layout. São meshes de material básico de dupla face, sem tone mapping, com intensidade aplicada em cor linear. O ambiente captura uma vez em cube target 128, half float, com câmera de cubemap em `[0,0,0]`, near 0,1 e far 1000. O renderer usa a textura como ambiente da cena em intensidade 1. Os materiais `Grafite` recebem sheen `#c9ccd2`. A fonte atribui intensidades de ambiente aos materiais `Grafite` e `Olhos`, porém tanto o renderer r170 da referência quanto o r187 do principal usam a intensidade da cena quando o material não tem `envMap` próprio.

Usar o cubemap no passe do ator, com câmera de enquadramento, projeção e hit coerentes entre si. Deixar a luz/câmera do notebook, trilhas, PCB e mídias fora da correção. A meta visual é recuperar a variação da face laranja ao virar, o brilho suave da esfera e o recorte carvão.

A amostra `v19-review/root/ref-neutral.png` contém mediana sRGB `[244,117,78]` num recorte do ator. Na V18 em `v18-review/root/light-desktop-final.png` e no primeiro corte de estúdio V19 `studio-preview-desktop.png` com factory V18, a mediana foi `[229,95,40]`. O filtro reteve pixels laranjas com R>155, 55<G<180, 18<B<130, R−G>72 e G−B>23. A pose de `ref-neutral` mostra o carvão à direita, enquanto a prévia do principal mostra a faixa à esquerda. As duas capturas oficiais V18 com o mouse à esquerda e à direita medem respectivamente `[242,107,59]` e `[214,91,42]`, confirmando variação de cor na própria referência. Comparar de novo com o estúdio confirmado no canvas e poses equivalentes antes de alterar material, exposição ou luz.

## Expressões e interação

- Calcular o pivô com os volumes `Corpo` e `Pe_` depois de aplicar `idle` a partir do primeiro instante normalizado. No GLB oficial, essa medida dá largura 2,91887 e centro X de 0,00152, enquanto a seleção V18 em `Cutu_ROOT` dá largura 3,38029 e centro X de 0,23223. A altura é 3,15655 nos dois recortes. Esconder `Eco` e filhos e limitar `Sinal` e `Rastro` ao gesto pertinente. Reaproveitar os controles `Olhar_CTRL` e a escala original de `Olho_L/R` para a piscada. Os dois olhos já estão separados no GLB local.
- Na Hero, acompanhar mouse com yaw `0,12 + 0,55 × mouseX` e pitch `0,14 − 0,22 × mouseY`. Os deslocamentos do corpo e a flutuação acompanham a escala do ator. As âncoras posteriores usam 66% do acompanhamento e gestos `look-left` ou `look-right`. Manter o Z do ator consistente com a doca e o scroll reversível.
- Em hover, o cursor visto na referência passa de ponto laranja de 12 px para círculo de 84 px com “Ponto”. A entrada da forma leva 0,45 s e a etiqueta 0,25 s. As expressões mais fechadas ficam nas reações dos clips oficiais. A referência cruza o clipe disparado pelo toque em 0,15 s e volta para o `idle` em 0,45 s. Ela envolve o salto e a compressão de aterrissagem. Usar pausa ou estado estático com movimento reduzido.
- Na Hero da referência, as esferas de entrada nascem aos 0,12, 0,38 e 0,64 s depois do reveal. O clique solta outra esfera perto do C. São esferas de 40 × 28 segmentos, acabamento físico `#ff633d`, roughness 0,32, clearcoat 0,7, roughness do clearcoat 0,25 e emissivo `#ff3d10` em intensidade 0,06. A versão original faz colisões e impulso com gravidade −32 no plano de cena e limita a lista a nove esferas. `ref-neutral.png` mostra três esferas assentadas. `ref-click.png` mostra as esferas no ar e o cursor, apesar de uma costura de captura atravessar o C. No palco da Riegos, a área livre abaixo e ao lado do notebook determina o espaço para lançar as esferas, com o efeito fora do cálculo de limite e hit do mascote. Preservar as interações do notebook e a leitura da copy nas larguras estreitas.

## Forma Turbo

O `ponto-turbo.js` local contém a extrusão e o encaixe de partes que o `SceneCanvas` usa. A transição usa a casca laranja `#e65923`, banda escura, janelas, para-brisa, pneus, luzes e cubos do mesmo desenho. As esferas dos olhos migram para a região superior/frontal e pés, mão e Ponto fluem para os cubos das rodas. Conferir os dois sentidos do scroll para verificar que os proxies não somem antes do encaixe.

O nariz em +X termina em yaw −0,70 na fonte. O giro não se altera pela profundidade da viagem. A fonte move o carro a partir do relógio ao entrar no Pipeline, com `0.96 × (smooth(0, 0.52, t) − smooth(0.75, 1.48, t))`, em que `t` é o tempo em segundos desde a entrada. A rotação das rodas soma o percurso do morph à distância da viagem. Preservar a chegada à doca do notebook, a identidade do Turbo no Conecta e a volta do C nos capítulos seguintes. Nenhum dos carros ou vídeos restantes entra nesse recorte.

## Conferência da integração

Medir o ator recortado em repouso, mouse à esquerda e à direita, hover, salto com esfera, morph parcial, Turbo inteiro, passagem no Pipeline e retorno a C. Capturar a referência e o principal com orientação, fase e resolução comparáveis quando disponíveis. Conservar o enquadramento próprio da página principal. As duas revisões do renderer, relógios da animação, projeção e tamanho físico das áreas de tela podem impedir correspondência literal de todos os pixels. Na versão candidata, conferir as poses contra a face salmão, chanfro grafite, olhos legíveis, expressão, cubos e faróis do oficial. Repetir nos temas claro e escuro e conferir a doca em mobile.

### Conferência visual do candidato

O owner confirmou `original-probe` no canvas após nova carga. `main-look-left.png` e `main-look-right.png` mostram dois olhos abertos e a espessura grafite mudando com o giro. As medianas de cor do ator nos dois recortes foram `[241,109,61]` e `[238,102,52]`. O primeiro recorte ficou próximo da amostra oficial à esquerda `[242,107,59]`. As amostras da direita têm giros distintos e mostram a variação prevista. A leitura da face e do relevo passa sem alterar as cores do GLB.

`main-click-early.png` e `main-click-later.png` mostram o salto e a esfera separada do C. `main-turbo-arrival.png` mostra a frente do Turbo e os cubos a caminho do aro, com o visor livre. Em `main-mobile390.png` o C aparece acima da copy. Em `main-mobile390-turbo.png`, o carro aparece inteiro na faixa livre abaixo do notebook e da copy. `main-dark.png` confirma leitura do mesmo ator e da vitrine no tema escuro. O aceite se restringe a essas poses. O indicador de desenvolvimento sobrepõe parte do primeiro botão do HUD em 390 px na prévia e fica para conferência no export.
