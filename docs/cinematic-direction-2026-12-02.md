# Direção cinematográfica da RiegosDev

02/12/2026 · Direção criativa de Robson, proposta para validação local. A sequência liga a oferta, a demonstração e o contato em uma mesma viagem de câmera. A EDOLUS é referência de escala, travessia de planos e mudança de ambiente. A arquitetura, a luz, os vídeos e a identidade são da experiência RiegosDev.

## Roteiro de câmera, luz e passagem

O núcleo e suas carcaças permanecem reconhecíveis, cercados por estruturas com profundidade. Cada trecho revela um lugar diferente. Os percentuais abaixo descrevem o arco criativo. Os limites técnicos seguem as âncoras reais de cada seção.

| Trecho | Câmera e ação | Luz, cenário e ponto de chegada |
| --- | --- | --- |
| 0–14% · Abertura | O primeiro quadro mostra a oferta e o CTA. Quando a cena estiver disponível, a câmera parte de um detalhe da carcaça e abre em três quartos. | Sala de grafite com primeiro plano de longarina, galerias laterais em perspectiva, fundo escuro e luz fria rasante. O núcleo mantém o laranja Ponto. O logotipo oficial permanece em HTML. |
| 14–29% · Atender | A câmera atravessa o vão de uma longarina. A silhueta escurece o palco por um instante e abre para o núcleo recebendo conexões. | Plano geral do corredor com três trilhos físicos convergindo. Pequenos sinais de luz percorrem os cabos em fases distintas. Esta cena explica atendimento com IA no WhatsApp. |
| 29–45% · Explicar | As carcaças se abrem em lâminas. A câmera cruza a aresta em ângulo e aproxima cerca de 1,7–2× para revelar o visor. | Galeria fria de lâminas, planos frente/fundo e reflexos controlados. O visor coloca a ideia de roteiro, imagem e movimento em primeiro plano. |
| 45–59% · Construir | Uma lâmina grande cruza perto da lente e a perspectiva recua para a janela montada em três quartos. O enquadramento termina vertical. | A luz fria abre profundidade atrás da janela. A abertura central indica o próximo quadro sem prejudicar o texto sobre sites, páginas de vendas e sistemas. |
| 59–72% · Perse 3D | A câmera entra no portal. As bordas passam próximas à lente e a abertura enquadra a mídia real. A borda do palco encontra a do pôster vertical em um corte por correspondência. | Mantém-se o aço frio do cenário e entra a revelação da peça na máquina. O pôster real substitui a abertura. Deixe este quadro estável para que a visita consiga ler e acionar a mídia. |
| 72–83% · Tour de restaurante | Uma aleta ou faixa escura passa rente e revela o segundo retrato. Deixe a troca legível como passagem de ambiente mesmo se o WebGL falhar. | Madeira e âmbar substituem a paleta fria junto da mídia. A peça mostra a passagem pelo bar e pelo salão. |
| 83–92% · Projetos | A câmera recua para um plano aberto. As molduras organizam o intervalo até a vitrine de ConectaSeguro, Car Fort e Serginho Barbosa. | Galeria espaçada e escura. O 3D ocupa uma lateral ou moldura, deixando a escolha de projetos e seus destinos em primeiro plano. |
| 92–100% · Contato | A câmera desacelera e duas aletas se recolhem como íris. O ponto laranja do cenário entrega a atenção ao logotipo HTML. | Luz quente curta, contraste alto e assinatura oficial grande com o CTA de WhatsApp. Use `public/marca/logo-riegos-dev-ponto.svg` como imagem, com proporção e cores intactas. |

Nas fronteiras de cena, a longarina/placa deve percorrer ~65–85% da largura do palco em 8–12% do intervalo de transição. Reserve espaço para a silhueta do arraste e um corredor de leitura no repouso. Posicione títulos, links e CTA acima do canvas em uma área escura estável. O movimento acompanha a rolagem nativa e pode ser revertido. O arraste gira a pose corrente sem mexer na rolagem vertical do toque ou no capítulo ativo. A composição em dispositivos móveis usa uma região estável para mídia e texto, com profundidade reduzida. Para movimento reduzido ou ausência de WebGL, a leitura, a navegação e a mídia manual permanecem acessíveis.

## Casos e recortes

**Experiências que já saíram do papel.** Do produto personalizado à reserva de uma mesa. Dois sites reais criados pela RiegosDev. Em inglês, sinalizar que as demonstrações originais estão em português. As descrições da página valorizam funções visíveis, sem atribuir resultados de conversão aos casos.

| Peça | Origem e leitura verificada | Pôster e recorte para prévia |
| --- | --- | --- |
| Perse 3D | `WhatsApp Video 2026-12-02 at 07.14.20 (2).mp4`. A marca aparece desde a abertura. Aproximadamente 0–5s, revelação da peça na máquina. 6–9s, catálogo por categorias. 10–13s, comparativo interativo de acabamento. 14–17s, processo e orçamento pelo WhatsApp. | Pôster aos 2,10s. Prévia em dois planos, 0,45–3,65s e 10,65–13,45s. |
| Tour imersivo de restaurante | `WhatsApp Video 2026-12-02 at 07.14.20 (3).mp4`. A gravação mostra ambientes, cardápio e pedido de reserva pelo WhatsApp. Aproximadamente 0–6s, salão, bar e escada. 7–13s, cardápio, vista noturna e bebidas. 14–17s, ação de reserva e formulário. O nome do restaurante não é identificável nos quadros analisados. | Pôster aos 5,25s, depois da subida da escada. A prévia acompanha o percurso de 0,45–6,45s. |

As duas demonstrações completas mantêm as legendas embutidas, a montagem, as cartelas de encerramento e os pacotes AAC da origem. As cartelas fazem parte dos materiais recebidos e permanecem confinadas ao player. A assinatura da página usa o SVG oficial. As prévias não chegam às cartelas finais.

Renderize um pôster SSR por caso, na proporção 9:16. Só a prévia dominante pode receber `src` e tocar automaticamente quando o artigo estiver ao menos 60% visível, a aba estiver visível e o visitante não usar movimento reduzido ou economia de dados. Permita pausar a prévia e preserve essa escolha ao rolar. Pause a reprodução ao sair e ao trocar de aba. Em falha de autoplay, mantenha o pôster e a ação manual. **Assistir demonstração com som** / **Watch demo with sound** abre a mídia de 20 segundos com controles. O áudio começa por essa ação. O CTA **Quero um site para meu negócio** / **I want a website for my business** leva ao WhatsApp oficial da RiegosDev.

## Arquivos e conferência da mídia

Arquivos locais em [`public/Imagens/showreels/`](../public/Imagens/showreels/). A prévia desktop mostra o quadro 9:16 inteiro. O mobile mantém a proporção sem cortar os controles do site gravado ou as legendas embutidas.

| Arquivo | Formato | Bytes |
| --- | --- | ---: |
| `perse-3d.webp` | Pôster, 540 × 960 | 30.896 |
| `perse-3d-preview.mp4` | H.264, 360 × 640, 24 fps, 6,042s, sem áudio | 186.575 |
| `perse-3d.mp4` | H.264 + AAC, 720 × 1280, 30 fps, 20,067s | 2.639.253 |
| `tour-restaurante.webp` | Pôster, 540 × 960 | 31.038 |
| `tour-restaurante-preview.mp4` | H.264, 360 × 640, 24 fps, 6,000s, sem áudio | 532.042 |
| `tour-restaurante.mp4` | H.264 + AAC, 720 × 1280, 30 fps, 20,067s | 3.320.576 |

Os MP4 usam `faststart`. FFprobe confirmou dimensões, duração, codecs e a ausência de áudio nos teasers. A versão Perse reduz 32,3% do tamanho original, a do tour reduz 14,9%. O hash SHA-256 dos pacotes AAC é idêntico entre cada fonte e sua demonstração completa. SSIM de quadros inteiros em relação ao original de 0,9932 (Perse) e 0,9905 (tour). A comparação visual de original e derivado a 11,2s e 15,1s, respectivamente, manteve os textos de interação legíveis no quadro de prova. Os pôsteres e os seis segundos dos dois teasers foram inspecionados. Original, áudio e edição foram preservados na pasta Downloads.

## Aceite da experiência

- Desktop apresenta oferta e WhatsApp imediatamente, com SVG oficial no cabeçalho e grande no fechamento. A moldura inicial está disponível mesmo que a cena demore a iniciar.
- Comparar, em pelo menos duas fronteiras de cenas, antes, durante e depois da passagem. Os quadros devem mostrar grandes diferenças identificáveis de distância, silhueta e ambiente em comparação com a versão anterior. As oclusões deixam o texto legível. Conferir os quadros centrais de Atender, Explicar, Construir, Perse, Tour, Projetos e Fechamento.
- O arraste mostra profundidade e outro ângulo da pose sem alterar sua âncora. A navegação vertical em celular continua natural. O menu, os links, os vídeos e os controles respondem por teclado.
- Em uma abertura fresca, validar zero MP4 na primeira dobra. O primeiro teaser entra apenas no caso elegível. O outro aguarda. Validar pausa fora da região ativa e durante a reprodução completa. Conferir toque, economia de dados e movimento reduzido.
- Conferir os dois cases no player final, com duração, enquadramento, áudio e acesso ao WhatsApp correspondente à página. O material desta direção foi verificado como arquivo local. A integração funcional e a fluidez de scroll precisam ser confirmadas na prévia de produção.
