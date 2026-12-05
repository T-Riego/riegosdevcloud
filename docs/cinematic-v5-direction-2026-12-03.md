# Direção cinematográfica V5 da RiegosDev

03/12/2026 · Direção proposta para a prévia local. A V5 faz o Ponto viajar em profundidade, dá função às abas das vitrines e coloca as telas do ConectaSeguro dentro do painel de Projetos. A oferta, a marca e o contato seguem disponíveis desde a primeira dobra.

As capturas V4 `production-hero.jpg`, `dev-printers-forward-first.jpg` e `dev-conecta-whatsapp-entry.jpg`, em `.temp/edolus-qa/cinematic-v4/`, mostram o ponto de partida. O Ponto já ocupa muito espaço na entrada, as abas de Explicar carregam grafismos genéricos e uma faixa escura passa por cima do lado direito da mensagem do WhatsApp. No painel inferior, a imagem do ConectaSeguro só dá lugar ao vídeo depois de clicar em Assistir.

## Movimento do Ponto

Use como `1×` a altura projetada da escultura V4 na pose de repouso. A curva descreve a altura na tela, medida sobre o contorno físico do símbolo. O movimento pode vir da distância entre o conjunto e a câmera. Uma leve correção lateral mantém a escultura longe do título. O contexto permanece cinematográfico pela perspectiva e pelo paralaxe dos trilhos.

| Progresso no trecho do hero | Altura alvo em relação ao repouso | Composição |
| --- | ---: | --- |
| Entrada, `0` | `0,55×` | Ponto pequeno e reconhecível no corredor. Oferta e WhatsApp já visíveis. |
| Primeiro quarto, `0,25` | `0,85×` | A aproximação revela o chanfro e o cobre das laterais. |
| Centro, `0,48` | `1,20×` | Ápice, perto da câmera. Arco e disco ainda separados. |
| Saída, `0,70` | `1,10×` | O núcleo já se afasta sem saltar para outra escala. |
| Fim, `0,92–1` | `1×` | Repouso assentado antes da entrada em Atender. |

Use aceleração e desaceleração suaves sem repetir movimentos ao parar a rolagem. Mantenha ~24 px de espaço do título em português e inglês na pose de maior aproximação, além de folga da borda e do cabeçalho. O mobile repete pequeno, perto e repouso com amplitude reduzida, aproximadamente `0,70× → 1,10× → 1×`, no palco acima do texto. O fallback fica na pose de repouso. A face oficial do arco e do disco continua laranja `#FF713D`, com laterais em cobre e vazios íntegros, conforme o [SVG oficial](../public/marca/simbolo-ponto.svg).

## Abas solidárias à face

Em Explicar, a vitrine 3D Printers é o plano de leitura. As duas abas posteriores ganham recortes da própria textura de vídeo. Use a região da imagem nas laterais, deixando cabeçalho, CTA gravado e legenda para a face central. As abas podem ocupar 75–85% da altura da face, inclinadas em 18–25° e com intensidade visual menor. A face mantém 9:16, com o corte integral de leitura. O tour segue a mesma construção quando houver abas no quadro, com a luz âmbar que já caracteriza o caso.

Na conversa ConectaSeguro, use o plano 4:3 sem recortar balões, palavras ou escolhas. Recuar as abas para trás e manter o centro da cena livre. Os fragmentos laterais podem mostrar partes do mesmo balão ou das opções, com menor contraste e textura de borda escura. Estruture a moldura do centro em grafite, combinações de dois níveis de material, uma borda laranja fina e 5–7% de respiro ao redor da face. Os limites da máscara ambiental ficam atrás do plano de mídia. O texto principal da conversa e as opções precisam seguir legíveis perto das duas bordas. A versão expandida ocupa o espaço seguro sem encostar no cabeçalho ou no controle inferior.

Face e abas compartilham o mesmo quadro de vídeo. A rolagem num sentido avança todos os planos e a rolagem inversa os retorna. Ao girar, as faces mantêm posição e perspectiva com relação à moldura. Uma pausa na rolagem permite conferir que nenhuma imagem segue avançando sozinha. Reutilize as texturas e decodificadores dos materiais V4. Os quatro arquivos saneados estão em [`public/Imagens/showreels/`](../public/Imagens/showreels/).

## ConectaSeguro em Projetos

Em “Tecnologia que sai da tela”, a aba ConectaSeguro apresenta o painel de mídia direto. Use [`conectaseguro.png`](../public/Imagens/vitrine/conectaseguro.png) em uma placa física de fundo, recuada no eixo de profundidade. Enquadre o carro e o escudo no espaço entre as telas e nas bordas do painel. As relações de profundidade ficam aparentes quando a câmera se aproxima e quando o visitante gira a cena.

Monte atrás da borda do palco dois monitores com moldura própria. WhatsApp mantém 4:3. Kanban mantém 16:9. Abra os monitores em ângulos leves opostos, sem sobrepor a legenda do primeiro aos rótulos de coluna do segundo. A câmera começa em plano geral com as duas telas, aproxima a conversa até as opções e desloca o foco para o Kanban na atualização observada. Aos `4,250 s` do recorte Kanban, o estado gravado muda de coluna e o contorno laranja do próprio vídeo ajuda a localizar o cartão. Estes recortes são duas evidências de um contexto demonstrativo. A passagem de foco é editorial e não comunica latência ou causalidade medida.

Em mobile, ambas as telas fazem parte da cena, com uma em destaque de cada vez. No painel inferior, a rolagem dá acesso direto aos recortes mudos. A ação antiga Assistir sai do card ConectaSeguro. Use os mesmos pôsteres V4 enquanto as texturas carregam, com movimento reduzido ou quando não houver WebGL. Car Fort, Serginho Barbosa e os destinos existentes continuam na vitrine inferior.

## Aceite visual e funcional

- Capturar hero no início, primeiro quarto, ápice, retorno e repouso. Medir a altura da face projetada na mesma janela e conferir a curva. Checar leitura de H1, CTA e logo em português, inglês e mobile.
- Capturar Explicar e conversa antes e depois de rolar, mantendo a pose da câmera comparável. As duas abas devem mostrar evidência do mesmo quadro, sem repetir texto como distração. Girar e pausar confirma perspectiva e tempo solidários. Conferir a moldura expandida inteira e os balões visíveis.
- Abrir a aba ConectaSeguro em Projetos sem clique de reprodução. Conferir plano geral, opção da conversa, atualização no Kanban, giro e rolagem de volta. Capturar placa de fundo e duas telas visíveis, com camadas distinguíveis. Confirmar a ausência do botão antigo nessa aba e o acesso aos demais cases.
- Em conexão nova, conferir ausência de MP4 na primeira dobra. Buscar só as fontes do trecho relevante quando o visitante se aproxima. Sem áudio automático. Conferir movimento reduzido, pôster, gestos de rolagem no celular, teclado e privacidade na ampliação.

### Parecer final da prévia local

Aceite criativo local confirmado. As capturas `hero-final-{0,peak,return,end,reverse}.jpg`, em `.temp/edolus-qa/cinematic-v5/`, mostram o Ponto pequeno, a aproximação e o retorno antes de a longarina iniciar a passagem. A medição independente da altura projetada foi de 91 px na entrada, 203 px no ápice e 174 px no retorno. No reverso, o ápice voltou a 204 px. A longarina faz o corte e o Ponto permanece reconhecível em profundidade.

Em `projects-final-spacing.jpg`, a foto original ocupa o plano de fundo e dá espaço às duas telas. O escudo aparece entre elas, a moldura se distingue da imagem e os controles de ampliação ficam fora da mídia. Em `dev-whatsapp-expanded.jpg`, a face central preserva as opções e o texto dos balões. As abas continuam atrás da superfície principal, com o mesmo material do plano de vídeo.

Em `frame-visible-stationary.jpg` e `frame-visible-reverse-stationary.jpg`, a captura do 3D Printers mostra o dragão aos 9,542 s e retorna à máquina aos 4,667 s sem arraste adicional. O teste inicial em aba oculta registrava DOM pronto com a composição visual congelada. Em aba visível, o callback de quadros do vídeo e o render atualizaram a textura com a cena parada. A conferência de vídeo do export deve manter a aba visível e comparar a imagem renderizada junto do tempo da mídia. Esta evidência cobre o comportamento local observado. A validação do pacote de publicação é separada.
