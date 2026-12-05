# Direção cinematográfica V4 da RiegosDev

03/12/2026 · Direção para a prévia local. O avanço da V3 está em ligar a prova à própria cena. A câmera chega ao quadro, a moldura se abre e o site gravado aparece em sua face. A rolagem controla o tempo do vídeo nos dois sentidos. A demonstração gira junto com a moldura e mantém a proporção original quando ampliada.

## Símbolo Ponto em volume

A geometria vem de [`public/marca/simbolo-ponto.svg`](../public/marca/simbolo-ponto.svg), com `viewBox="9 9 82 82"`, face laranja `#FF713D`, contorno em arco e círculo separado. Preserve a abertura do arco e a distância entre seus elementos. O chanfro curto acompanha a forma sem fechar a abertura. A espessura precisa ser visível no giro e manter a escala do núcleo anterior. Use faces frontais quentes, laterais mais escuras e um recorte de luz neutra para revelar volume. Preserve a visualização frontal da marca. O antigo motivo de processador no centro dá lugar ao Ponto. O Ponto em 3D não substitui o logotipo oficial em HTML no cabeçalho e no fechamento.

Use o CTA laranja como referência visual na captura do hero. A face do arco e a do disco devem manter a mesma família laranja sob a iluminação do palco. Reserve o cobre para as laterais e variações mais escuras para o chanfro. A primeira revisão mostrou a face bege mesmo após corrigir as normais. O aceite depende da cor observada nas capturas, além da geometria do símbolo.

## Jornada e controle da cena

| Cena | Função e enquadramento |
| --- | --- |
| Abertura e Atender | Preserve acesso imediato à oferta e ao WhatsApp. O Ponto recebe a luz rasante antes de o corredor revelar o atendimento. A câmera pode aproximar e afastar para mostrar espessura e campo sem cruzar a faixa de leitura no repouso. |
| Explicar, quadro 2 | A lâmina abre como vitrine vertical 9:16. A face da moldura mostra **3D Printers** desde a entrada do capítulo. A rolagem atravessa abertura da máquina, catálogo, comparação de acabamento e caminho para orçamento. O contorno retangular liga a peça física à gravação, com espaço livre em torno da mídia. |
| Construir, quadro 3 | Outra moldura vertical se abre. A mudança de luz fria para madeira/âmbar acompanha o **Tour imersivo de restaurante**. A corrida de rolagem vai da exploração do espaço ao cardápio e pedido de reserva. O nome do estabelecimento não está identificável no material. |
| ConectaSeguro | Depois de Construir, abra uma galeria própria com duas superfícies. WhatsApp 4:3 em primeiro plano no começo, Kanban 16:9 em destaque na conclusão. Em desktop, podem coexistir com diferença de escala e separação suficiente. Em mobile, use um quadro principal de cada vez ou subcapítulos consecutivos para evitar reduzir os rótulos do Kanban. O texto “Da conversa ao acompanhamento” liga as duas evidências. |
| Projetos e contato | Retome o percurso e a marca da RiegosDev. A vitrine de carro e os projetos inferiores permanecem na etapa anterior. O contato conserva o link oficial da RiegosDev, com assinatura grande e sem controles flutuantes à frente. |

Separe a pose da câmera e a pose local da moldura. A textura deve compartilhar o mesmo plano, as coordenadas UV e a transformação da superfície. O arraste altera o conjunto, não o tempo de reprodução. A região de ampliação aumenta a moldura inteira, incluindo a mídia. O conteúdo essencial permanece no HTML. Ao tocar, preserve rolagem vertical e zoom. Para movimento reduzido, indisponibilidade de WebGL e modo de economia, mantenha o pôster e a mídia manual identificada como demonstração gravada. Os botões originais visíveis dentro da gravação são partes da imagem. Som pertence ao player acionado pelo visitante, separado da textura muda.

Durante Construir, mantenha a vitrine ativa inteira no espaço entre o cabeçalho e os controles, com margem adicional de pelo menos 16 px. Confira a área projetada da moldura a 0%, 50% e 100% do capítulo, incluindo arraste e ampliação. Ajuste posição e escala do conjunto se a janela for curta. O topo gravado com Cardápio e Reservar mesa precisa continuar visível. A vitrine anterior pode recuar e escurecer enquanto o tour está em destaque.

Mapeie a posição do capítulo de `0` ao último quadro válido. Com 24 quadros por segundo, pode arredondar ao quadro para reduzir seeks redundantes. A mídia começa congelada em t=0 e chega ao último quadro com a pose de chegada. Se a rolagem voltar, o tempo de mídia diminui. A primeira dobra usa zero MP4. Prepare apenas a próxima textura conforme proximidade da seção e conserve pôster se a mídia ainda não decodificou. Nenhum carregamento impede avançar ou voltar na página.

## Originais, recortes e privacidade

| Material | Recorte utilizado para textura e pôster |
| --- | --- |
| 3D Printers | `WhatsApp Video 2026-12-02 at 07.14.20 (2).mp4`, de 0,12 a 16,72 s. Pôster aos 1,98 s do derivado. A placa editorial **3D Printers** ocupa somente o lugar da antiga identificação no topo esquerdo. A marca da gravação original é **Perse 3D** e permanece na demonstração integral `perse-3d.mp4` e no arquivo fonte. A placa não é uma mudança no site gravado. |
| Tour imersivo de restaurante | `WhatsApp Video 2026-12-02 at 07.14.20 (3).mp4`, de 0,12 a 16,72 s. Pôster aos 5,13 s do derivado, no salão. O recorte atravessa salão, bar, cardápio e pedido de reserva. |
| ConectaSeguro WhatsApp | `2026-11-25 07-09-59.mp4`. Trechos 38,20–40,90 s, 63,15–65,65 s e 259,15–261,80 s. Pôster aos 3,40 s do derivado. Mostra conversa iniciada, opções de atendimento e o trecho de cotação com próximo contato. O crop tira barra do navegador, lista e cabeçalho do contato. Os dados de identificação e valores fora do escopo estão ocultos no próprio vídeo. |
| ConectaSeguro Kanban | `2026-11-25 07-10-00.mp4`, de 245,05 a 252,90 s. Pôster aos 4,62 s do derivado. Barra do navegador, menu e valores agregados foram removidos. Sete máscaras opacas ocultam nomes, telefones, placas e valores no próprio vídeo. A estrutura dos cartões e as etiquetas de vistoria permanecem legíveis. Um contorno laranja destaca por dois segundos o cartão que aparece em Qualificado após a mudança real, detectada a 4,250 s do derivado. |

Os tempos são cortes editoriais de uma gravação real. Os dois ângulos do ConectaSeguro mostram etapas do mesmo contexto de demonstração. A montagem não representa relógios sincronizados, nem prova tempo de atendimento, resultado comercial, porcentagem de conversão ou uma relação causal entre os quadros finais. As gravações originais de WhatsApp e Kanban permanecem na pasta Vídeos. A gravação `2026-12-02 18-59-03.mp4` foi vista como registro da V3 e não entra na vitrine. Os dois vídeos integrados de sites terminam antes das cartelas antigas de encerramento.

## Arquivos de integração

Todos os arquivos estão em [`public/Imagens/showreels/`](../public/Imagens/showreels/) e usam o mesmo nome-base para vídeo `.mp4` e pôster `.webp`.

| Nome-base | Proporção / resolução | Tempo | MP4 | Pôster |
| --- | --- | ---: | ---: | ---: |
| `3d-printers-scrub` | 9:16 · 432×768 | 16,625 s | 1.654.582 B | 23.830 B |
| `tour-restaurante-scrub` | 9:16 · 432×768 | 16,625 s | 1.993.643 B | 24.218 B |
| `conectaseguro-whatsapp-scrub` | 4:3 · 960×720 | 7,875 s | 1.328.229 B | 32.550 B |
| `conectaseguro-kanban-scrub` | 16:9 · 960×540 | 7,834 s | 264.701 B | 8.654 B |

H.264, 24 fps, `yuv420p`, sem áudio. GOP de seis quadros, no máximo 0,250 s entre quadros-chave, sem B-frames e com `moov` antes de `mdat`. Consulte a duração real em tempo de execução. Comparei os dois sites a 10,8 s em 432 e 540 px de largura. A versão menor preserva as legendas e interações a essa escala, com aproximadamente 34% a menos no total frente à opção mais pesada. Os quatro arquivos passaram na decodificação integral. Inspeção visual dos pôsteres, de quadros em torno dos três cortes do WhatsApp e de antes/depois no Kanban confirmou as áreas saneadas. Os clipes completos anteriores de sites com áudio original seguem nos arquivos `perse-3d.mp4` e `tour-restaurante.mp4` para uso exclusivamente acionado.

Na revisão do Kanban, a versão anterior com desfoque geral foi substituída por máscaras localizadas e marcas neutras nos campos ocultos. Conferi seis quadros, incluindo 4,208 s e 4,292 s em torno da mudança, e verifiquei a cobertura das sete áreas mascaradas em cada um dos 188 quadros exportados. O realce é editorial e acompanha o novo estado registrado. Ele não cria um arraste que a gravação não mostra.

## Aceite no navegador

- Em 0%, 50% e 100% dos capítulos de mídia, conferir tempo e quadro distintos. Depois voltar a 50% e verificar que o tempo regrediu. Use progressos e quadros medidos, não só o texto exibido.
- Comparar antes/depois de um arraste e de uma ampliação. A nova perspectiva precisa deformar a face inteira, incluindo a gravação, sem atravessar CTA e sem deslocar o tempo da mídia.
- Capturar o núcleo de frente e em três quartos. Confirmar abertura, separação do disco, espessura e semelhança do contorno com o SVG oficial. Conferir que o logotipo oficial em HTML mantém seu contraste.
- Confirmar carregamento por capítulo, pausa da textura muda, fallback de pôster, rolagem vertical em mobile, CTA oficial e desativação de movimentos opcionais com `prefers-reduced-motion`.
- Revisar privacidade também na reprodução ampliada. Os exemplos mostram interação real com dados ocultados. Não atribuir conversão ou velocidade à gravação.

### Parecer visual da prévia local

Na recaptura desktop de 1.080 × 675, a moldura do Tour aparece inteira na pose normal, expandida e girada. Durante a ampliação, o cardápio gravado e o pedido de reserva estão visíveis. A imagem acompanha a perspectiva da moldura sem corte nos cantos. A 3D Printers ampliada preserva o rótulo e a legenda sem misturar o título do capítulo. O Kanban ampliado mantém bordas, contadores e etiquetas de vistoria legíveis com os campos mascarados. A inspeção foi feita nas capturas `dev-tour-bounds-final.jpg`, `dev-tour-expanded-final.jpg`, `dev-tour-drag-final.jpg`, `dev-printers-expanded-final.jpg` e `dev-kanban-expanded-reset-final.jpg`, em `.temp/edolus-qa/cinematic-v4/`.

O enquadramento e a leitura das vitrines passam nesta dimensão. Na recaptura final, a face do arco e do disco voltaram ao laranja, com cobre nas laterais e espessura visível. O título em inglês preserva espaço até o objeto, e, no mobile, a composição empilha a cena acima da oferta. O player cabia na janela testada a 320 px e a vitrine expandida manteve os controles e a legenda no campo visível. Evidências em `dev-hero-ponto-approved.jpg`, `dev-hero-en-final.jpg`, `dev-mobile-ponto-final.jpg`, `dev-manual-dialog-320-final.jpg` e `dev-mobile-expanded-final.jpg`, em `.temp/edolus-qa/cinematic-v4/`.

O QA de navegador registrou que o player manual abre no viewport, libera som após ação, para ao fechar com Escape e devolve o foco. A ativação explícita da cena com movimento reduzido pelo sistema permitiu avanço de quadro. Depois de fechar o player, a rolagem voltou a controlar o vídeo da vitrine; o manual do ConectaSeguro usa o recorte mudo de 7,875 s. Parecer criativo local aprovado para a composição e a legibilidade nas dimensões conferidas. As capturas de tela não estabelecem métricas de desempenho comercial ou aprovação dos founders.
