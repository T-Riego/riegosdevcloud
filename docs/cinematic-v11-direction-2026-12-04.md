# Contornos e acabamento do notebook V11

04/12/2026. Revisão do notebook original de Studioclip no hero. A gravação `notebook-pos1.mp4` tem 56,67 s, 628 × 618 px, 30 fps e vídeo H.264. A análise trata a gravação como evidência visual do navegador. Os quadros PNG em `.temp/edolus-qa/notebook-v11/robson/` foram extraídos do arquivo fornecido.

## Evidência da gravação

| Tempo | Pose e região | Leitura |
| --- | --- | --- |
| 0,25 s e 12 s | Rasante e parte inferior | A espessura delgada, os pés e a grelha continuam legíveis. Os contornos finos variam com a perspectiva. |
| 8 s e 41 s | Frente e touchpad | O branco do Kanban chega perto do aro metálico. Pequenos segmentos claros aparecem de forma descontínua no recorte do touchpad, sobretudo à direita em 8 s e à esquerda em 41 s. |
| 16–20 s e 49 s | Traseira e perfil | O aro lateral mais largo aparece contínuo em boa parte da pose. A borda exterior continua observável fora do material que recebe o vídeo. |
| 24 s | Zoom da gravação no visor | As colunas ficam distinguíveis e a gravação aparece suave quando ampliada. Esta amostra informa a nitidez do conteúdo dentro da tela. |
| 33–37 s e 53–56,2 s | Três quartos e pose de retorno | A aresta superior fina muda de contraste com a câmera. O recorte do touchpad fica mais contínuo no três quartos que no quadro frontal. |

Entre 33,000 e 33,100 s, em leve movimento, 320 de 3.744 pixels do recorte da aresta superior mudam pelo menos 16 níveis de 255 em um canal. O mesmo limiar é atingido por 52 de 14.985 pixels no recorte do touchpad e 49 de 49.455 no vidro. O padrão orienta a investigação da aresta, com possível contribuição da compressão da captura. Identificar z-fighting, normal map ou o efeito do antialiasing exige comparação controlada.

## Direção de acabamento

A imagem anexada destaca um aro grafite contínuo, a transição da dobradiça à base e uma canaleta baixa em torno do touchpad. A V11 preserva a silhueta, o teclado e as proporções da malha original do embed. A análise visual privilegia a leitura do metal, da moldura e do touchpad. Blender está disponível como ferramenta local. Nesta rodada a geometria continua hospedada no visualizador de origem. O Kanban permanece como demonstração da RiegosDev.

1. **Isolar a amostragem.** Comparar fundo transparente e sólido mantendo mesmos arquivos, luz, câmera, tamanho de iframe, DPR e zoom do navegador. O histórico da V10 registrou zoom de 80% e `devicePixelRatio` 0,8. A referência integrada da V11 registrou DPR 0,9. O A/B desta rodada usou viewport de 1.280 × 1.050 px, iframe de 960 × 720 px e DPR 1. A documentação do fornecedor descreve perda de antialiasing com fundo transparente. Isso torna a configuração um candidato verificável para o serrilhado do aro e do deck. [Configurações oficiais do embed Sketchfab](https://sketchfab.com/blogs/community/discover-our-new-embed-settings/).
2. **Manter a integração com o palco.** Se o fundo sólido melhorar as bordas, examinar sua transição com o corredor, a copy, os controles e o crédito. O grafite do palco pode acompanhar o fundo do visualizador e fazer uma passagem suave para o corredor pelas bordas. A composição mantém o alumínio, o teclado e a identificação do autor. Fazer o comparativo integrado antes de decidir.
3. **Reforçar a leitura do aro se ainda for necessário.** Uma faixa grafite estreita na textura de `Screen` pode devolver continuidade visual ao vidro. Num quadro de 640 px de largura, partir de 7–9 px nos lados e no topo e 10–13 px na base, ajustados à proporção observada. Manter o Kanban inteiro dentro da área útil. Fazer essa prova depois de isolar o AA. Para o touchpad, comparar primeiro a resposta no mesmo ângulo e preservar a canaleta física de contraste discreto.

## Aceite visual

- Comparar frente, três quartos, perfil e rasante em poses equivalentes. A aresta e a moldura precisam continuar definidas enquanto o notebook gira. A linha do touchpad deve ler como um recorte de baixo contraste, com teclado e espessura reconhecíveis.
- Conferir enquadramento normal e zoom, com o conteúdo preso ao vidro e as etapas do Kanban legíveis. Avaliar a compressão da prova dentro da tela separadamente da borda do equipamento.
- Ao escolher a aparência do fundo, comprovar que a abertura, os textos, o CTA e o crédito permanecem legíveis em desktop e mobile. Verificar retorno do giro e transição para a placa do próximo capítulo.

### Resultado do teste de fundo

`alpha-three-quarter.png` e `solid-three-quarter.png`, em `.temp/edolus-qa/notebook-v11/`, mostram o mesmo notebook a 960 × 720 px na pose de três quartos. Com fundo transparente, a canaleta do touchpad aparece tracejada, algumas teclas perdem a separação dos seus contornos e a borda inferior do visor fica pontilhada. O fundo sólido deixa a canaleta contínua e os limites das teclas e do visor mais definidos. O cartão destacado no Kanban varia entre as capturas. A diferença de interesse está na área física fora do vídeo.

O fundo sólido é a base visual escolhida para a integração. Nas áreas vazias do PNG, o visualizador renderiza RGB `(3, 4, 6)`, hexadecimal `#030406`. Essa é a cor de partida para aproximar o grafite do palco ao fundo efetivamente renderizado.

### Conferência integrada

Em `integrated-solid-hero.png` e `integrated-solid-viewer.png`, o grafite do visualizador se integra ao preto da abertura. O notebook mantém a leitura da base fina, do teclado e da plaquinha. O título e o CTA ficam disponíveis. `integrated-transition.png` mostra o corredor e a placa assumindo o palco depois da saída do notebook. `integrated-solid-zoom.png` preserva o visor, a moldura e as dobradiças na posição frontal.

As seis capturas em `giro/` mostram a mídia acompanhando o vidro nas poses com frente visível e a assinatura na traseira. No QA interativo, o tempo de vídeo avançou de 2,934 a 5,986 s durante o giro. Escape fechou a aproximação e o botão de redefinição restaurou a posição. As imagens amostram poses. Em rasante, `pose-06.png` ainda mostra um microtracejado na canaleta do touchpad, com as arestas principais contínuas na composição.

As capturas móveis confirmam que o notebook, o título e o CTA cabem em 320 px. Em `integrated-mobile-320.png`, a sombra baixa a legibilidade do crédito. Em `integrated-mobile-320-final.png`, o ajuste de camada deixa o crédito legível no mesmo ponto. Na mesma faixa dos glifos, o máximo por canal passou de RGB `(24, 27, 32)` para `(204, 209, 213)`. O equipamento, a composição, o giro e o crédito móvel recebem aceite visual nas amostras indicadas. A última captura de 320 px registra a abertura recolhida.
