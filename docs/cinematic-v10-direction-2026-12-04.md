# Notebook Lenovo original no hero

04/12/2026. A direção V10 cobre o notebook da abertura. O arraste gira o equipamento inteiro e o vídeo permanece no vidro. A abertura usa o modelo `Lenovo` de Studioclip, UID `84b86be7dbf142b89483a9657ea4fe8d`, pelo visualizador oficial. [Modelo original](https://sketchfab.com/3d-models/lenovo-84b86be7dbf142b89483a9657ea4fe8d) · [Perfil de Studioclip](https://sketchfab.com/Studioclip).

## Prova local

`.temp/edolus-qa/notebook-v10/official-viewer-video-proof.png` mostra o modelo original com um quadro do Kanban do ConectaSeguro no material `Screen`. A tampa delgada, a cunha da base, as teclas e o acabamento prateado se distinguem no fundo escuro. O teste interativo do responsável pela integração confirmou a rotação conjunta e o fundo transparente. A captura registra uma pose desse teste em página isolada.

A prova usou `addTexture` para registrar o quadro e `updateTexture` para atualizar a mesma textura a partir dos frames do vídeo existente. O visualizador mantém a geometria e as UVs do modelo. O Blender permanece disponível no ambiente. Nesta rodada o equipamento vem do embed do Sketchfab. As 15 vistas locais serviram à leitura do perfil, da pose e do material. [Embed original](https://sketchfab.com/models/84b86be7dbf142b89483a9657ea4fe8d/embed) · [Documentação do Viewer](https://sketchfab.com/developers/viewer) · [Funções de textura e fundo](https://sketchfab.com/developers/viewer/functions).

## Enquadramento e crédito

- **Abertura.** Usar três quartos rasos, cerca de 12–18° de lado e elevação moderada. Preservar o alumínio frio do original e manter câmera, borda, teclado e trackpad reconhecíveis. A escala do notebook respeita a coluna de título e CTA, com confinamento ao palco também em 320 px.
- **Vidro.** O Kanban aparece claro demais no PNG de prova. Calibrar o brilho e a contribuição dos canais apenas no material `Screen`, comparando com o pôster já aprovado. A moldura continua em volta do vídeo durante o giro. A demonstração fica muda.
- **Zoom.** Aproximar a câmera do vidro até que os títulos das colunas e as etiquetas de etapa da gravação fiquem distinguíveis. Preservar os quatro cantos do visor e parte da dobradiça como referência física. Fechar ou Escape devolve a pose anterior.
- **Crédito.** Posicionar a legenda de uma linha `Modelo 3D por Studioclip no Sketchfab` junto ao rodapé do palco, com link ao modelo, contraste e foco no teclado. O crédito do próprio visualizador pode cumprir a mesma função se estiver legível em desktop e mobile. A legenda convive com o CTA e os controles da cena.

## Assinatura na placa do notebook

A placa estreita da palma recebe a assinatura completa da Riegos Dev, com o Ponto laranja no final. O [SVG vertical](../public/marca/logo-riegos-dev-ponto-vertical.svg) reutiliza os contornos do [original horizontal](../public/marca/logo-riegos-dev-ponto.svg), girados 90° no sentido horário. Leia de cima para baixo, começando pelo R e terminando no Ponto. O vetor mantém transparência e as cores aprovadas, creme `#FFF5DF` e laranja `#FF713D`. Esta aplicação é para a placa do notebook.

Na [textura vertical da placa](../assets/notebook-lenovo/brand/logo-riegos-dev-ponto-placa.png), a assinatura ocupa 208 × 1.237 px de um campo de 256 × 1.280 px, com 24 px de proteção nas laterais e cerca de 21 px em cada extremidade. O grafite opaco `#101116` mantém a leitura sobre o alumínio claro. No gabarito local, o contraste calculado é de 17,4:1 para o creme e 6,9:1 para o laranja. Sobre a amostra de alumínio `#A5ABB5`, os mesmos tons medem 2,13:1 e 1,18:1. O preview `.temp/edolus-qa/notebook-v10/riegos-dev-vertical-badge-preview.png` compara as duas aplicações e mostra a placa em 12, 18 e 24 px de largura. A leitura fica mais clara a partir de 18 px nessa prova.

O [atlas horizontal de 1.024 × 256 px](../assets/notebook-lenovo/brand/logo-riegos-dev-ponto-atlas-4x1.png) é o primeiro arquivo para conferir no UV do material de placa no visualizador. A assinatura centralizada tem 880 × 148 px, com 72 px de margem horizontal e 54 px na vertical. A orientação final em cada placa depende do UV do modelo. Conferir no notebook aberto, no perfil e atrás que o nome e o Ponto aparecem inteiros, com a ordem correta. O crédito do modelo segue apontando para Studioclip.

O site serve cópias idênticas das texturas pelo [atlas público](../public/marca/notebook-riegos-dev-atlas.png) e pela [placa pública](../public/marca/notebook-riegos-dev-placa.png).

Na captura integrada `.temp/edolus-qa/notebook-v10/integrated-hero-brand.png`, o atlas 4:1 acompanha o eixo da plaquinha na palma. O recorte `integrated-hero-brand-detail.png` confirma a ordem de leitura, a assinatura inteira em creme e o Ponto laranja no fim, sobre grafite. O crédito a Studioclip e Sketchfab aparece junto aos controles do palco. A marca recebe aceite visual nessa pose. A vista traseira e o zoom seguem na conferência interativa.

## Conferência integrada

1. Capturar a abertura e o zoom em desktop e 320 px. Conferir a hierarquia do texto, do notebook e do crédito. Comparar três rótulos das colunas ou etapas com a prova original.
2. Girar até ver o perfil e a traseira, e retornar à frente. Corpo e tela devem acompanhar o gesto. Confirmar que o vídeo continua confinado pelo vidro após o giro, o zoom e a volta.
3. Validar o crédito e a saída do zoom pelo teclado. Conferir o comportamento com movimento reduzido e o estado em que a mídia externa demora a ficar pronta.

O parecer atual cobre a imagem do teste isolado e a direção de enquadramento. A conferência integrada ficará com o responsável pela implementação e o QA interativo.
