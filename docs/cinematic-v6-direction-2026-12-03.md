# Passagem de cenas nas vitrines da RiegosDev

03/12/2026 · Direção V6 para as duas vitrines verticais de 3D Printers e Tour imersivo de restaurante.

Nas fotos mobile de Daniel, `1001347992.jpg` mostra várias telas com a mesma imagem do salão. Em `1001347994.jpg`, o cabeçalho do 3D Printers aparece acima e à esquerda do restaurante. Nesta rodada, cada vitrine ganha uma sequência de telas com momentos próprios do vídeo. Cada etapa seguinte atravessa o quadro e assume o primeiro plano.

## Coreografia

O progresso local da rolagem vertical conduz o tempo do vídeo e a posição das telas nos dois sentidos. Use o comportamento nativo da página. A vitrine expandida preserva rolagem e giro, com as telas no mesmo conjunto 3D. Os marcos abaixo distribuem as trocas em quatro passagens por vitrine.

| Fase da passagem | Tela que entra | Tela que estava na frente |
| --- | --- | --- |
| Espera | Visível em segundo plano, deslocada para o lado de entrada. A borda revela parte da nova cena. | Ocupa o centro. |
| Aproximação | Avança em profundidade e começa o percurso horizontal. | Cede espaço na direção oposta. |
| Cruzamento | Ultrapassa a frente da anterior perto do centro da passagem, com sobreposição visível e parte das duas imagens em quadro. | Desliza para o flanco oposto e perde a posição frontal. |
| Assentamento | Assume o centro em tamanho de leitura. A textura de vídeo entra após o quadro esperado estar pronto. | Recolhe em profundidade como complemento, com o quadro do marco que acabou de mostrar. |

Em 3D Printers, as próximas telas entram pela direita, esquerda, direita e esquerda. No restaurante, entram pela esquerda, direita, esquerda e direita. A tela anterior sai pelo lado oposto ao da entrada da próxima. Na volta, o deslocamento, a profundidade e o conteúdo percorrem a mesma passagem ao contrário. Com a rolagem parada, as posições ficam estáveis. Garanta um trecho em que as duas imagens possam ser reconhecidas antes de a nova assumir sozinha o centro.

Cada caso pode ter até três telas reaproveitadas. Identifique cada quadro por caso e marco. Reapresente uma face reciclada apenas depois de posicioná-la em segundo plano, sob oclusão. Começo e fim da sequência podem mostrar duas telas. Na entrada do restaurante, todas as faces de vídeo visíveis pertencem àquele caso, inclusive durante entrada direta, ampliação e giro.

Mantenha a face principal em 9:16. No celular, a leitura frontal vem primeiro. Cerca de 16–24 px visíveis de uma tela em espera bastam para sugerir profundidade. Durante a passagem, a tela que chega precisa crescer até disputar o centro, e o outro momento deve ser reconhecível ao lado. Deixe título, cabeçalho e controles fora desse percurso. Preserve os controles manuais e o estado estático já previsto para movimento reduzido e indisponibilidade de WebGL. O modo automático segue mudo.

## Marcos de mídia

Os dois vídeos de rolagem medem 16,625 s a 24 fps. Os tempos indicados são pontos verificáveis no vídeo e identificam o assunto de cada tela. Os quadros fixos vieram dos recortes de rolagem V4, em resolução 432 × 768. A textura do vídeo continua com um único decodificador ativo na vitrine e troca de dono quando a nova tela assume o foco. Até o frame estar disponível, mantenha o quadro fixo daquele marco. Busque os arquivos conforme a aproximação à vitrine.

| Caso | Quadro WebP | Tempo | Índice de frame | O que se vê |
| --- | --- | ---: | ---: | --- |
| 3D Printers | `printers-01.webp` | 2,000 s | 48 | Máquina em destaque |
| 3D Printers | `printers-02.webp` | 7,167 s | 172 | Dragão no catálogo |
| 3D Printers | `printers-03.webp` | 10,833 s | 260 | Comparação de acabamento |
| 3D Printers | `printers-04.webp` | 14,458 s | 347 | Processo e peça creme |
| 3D Printers | `printers-05.webp` | 16,167 s | 388 | Orçamento e contato |
| Tour imersivo de restaurante | `restaurant-01.webp` | 0,458 s | 11 | Entrada em madeira |
| Tour imersivo de restaurante | `restaurant-02.webp` | 5,167 s | 124 | Salão e mesas |
| Tour imersivo de restaurante | `restaurant-03.webp` | 7,417 s | 178 | Prato no cardápio |
| Tour imersivo de restaurante | `restaurant-04.webp` | 11,708 s | 281 | Bebidas |
| Tour imersivo de restaurante | `restaurant-05.webp` | 15,500 s | 372 | Reserva |

Os [quadros fixos](../public/Imagens/showreels/scenes) somam 215.348 bytes. Todos decodificaram com dimensões corretas e pixels distintos. A conferência da extração comparou os WebP com os dez frames indicados nos vídeos com FFmpeg e Pillow. As fontes são [3D Printers](../public/Imagens/showreels/3d-printers-scrub.mp4) e [Tour imersivo de restaurante](../public/Imagens/showreels/tour-restaurante-scrub.mp4).

## Conferência visual

- Em desktop, 390 px e 320 px, capturar uma passagem de cada caso em espera, sobreposição e novo primeiro plano. O cruzamento deve mostrar qual tela avançou e onde a anterior se recolheu. Em seguida, voltar a uma das mesmas posições de scroll e comparar o quadro, a lateral e a direção. Incluir o modo expandido e uma pose girada.
- Conferir os cinco momentos de cada vídeo e a fronteira entre Explicar e Construir. Com mudança de pose, frame pronto tardio ou rolagem rápida, nenhuma face visível deve piscar, ficar preta ou trocar de caso.
- Verificar acesso aos controles e ao modo reduzido, rolagem móvel, mídia muda na vitrine e comportamento inicial sem transferência dos dez quadros na primeira dobra. Ponto, ConectaSeguro e demais projetos estão fora desta rodada.
- Fazer o readback de vídeo em aba visível. Na [V5](./cinematic-v5-direction-2026-12-03.md), o compositor congelou em aba oculta apesar de o DOM indicar prontidão. O frame visível e sua posição no tempo são as evidências de aceite.

### Parecer final da prévia local

Aceite criativo. Em `printers-320-final-mid.jpg`, a face de acabamento fica inteira acima dos controles, com a tela anterior recuada à direita e a longarina fora da área do vídeo. Em `restaurant-320-final-mid.jpg` e `restaurant-320-final-crossing.jpg`, a frente passa do salão para o cardápio e a tela complementar muda de lado. Em `restaurant-desktop-normal-final.jpg`, salão e entrada continuam reconhecíveis em profundidades diferentes, com espaço para título e controles. As quatro capturas estão em `.temp/edolus-qa/cinematic-v6/`.

As capturas registram a composição e os momentos da passagem. O QA local da implementação confirmou a reversão, a separação entre os dois casos e a abertura e o fechamento do diálogo pelo controle Assistir com som. O parecer cobre a prévia local.
