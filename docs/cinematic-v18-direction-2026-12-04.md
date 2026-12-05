# V18 · Personalidade do Ponto e tema claro

Daniel pediu o comportamento que Thiago deu ao primeiro mascote oficial da Riegos Dev. A referência é a [página original do Thiago](https://riegos-dev-ponto-preview.blackblock4.chatgpt.site/). A revisão se apoia nas capturas da sessão V18 e nos scripts do ZIP autorizado. O GLB oficial conserva o hash `645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f` e os doze clipes originais.

## Evidência da referência

Os frames `reference-look-left.png` e `reference-look-right.png` mostram a resposta ao mouse e a espessura carvão em três quartos. O frame direito coincide com uma piscada. A fonte usa deslocamento por ponteiro de até 18% da altura do C no eixo X e 10% no Y. O olhar é do `Olhar_CTRL` e o `idle` anima o piscar pela escala de `Olho_L/R`. As duas janelas mais fechadas aparecem perto de 0,92–0,96 s e 3,33–3,38 s num ciclo de aproximadamente 4,79 s.

`reference-hover.png` confirma o cursor laranja com a etiqueta “Ponto”. `reference-click-react.png` mostra o salto com a expressão em arco e uma esfera extra junto à abertura do C. `reference-click-return.png` mostra o retorno ao repouso. Os clipes `success`, `notify`, `interact` e `connected` pertencem ao mesmo GLB. A página aplica o cursor pelo hit no personagem. Os clipes e a animação de salto produzem a reação do clique.

`local-v17-hover.png` mostra dois arcos brancos bem pequenos no mascote da V17, que aplicava Alegria perto de 0,90 durante todo o hover. A amostra geométrica confirmou que essa expressão reduz a área aparente dos olhos. Ela não reproduziu desaparecimento total. A V18 deixa o mixer reproduzir as formas e piscadas autorais e reserva as expressões mais fechadas aos clipes da reação.

`local-v17-turbo-rear.png` mostra a traseira durante a aproximação. Nessa versão o yaw dependia da profundidade da rota. O Turbo oficial tem o nariz em +X e usa yaw −0,70 no percurso, como se vê em `reference-turbo-crm.png` e `reference-turbo-pipeline.png`. A V18 conserva essa orientação visual durante a rota ao notebook. Deslocamento, escala, profundidade e rodas continuam dados pela viagem. `reference-return-projects.png` serve de referência para a volta à forma C nas provas seguintes.

## Movimento implementado na factory

- A pose interna do C usa yaw `0,12 + 0,55 × mouseX` e pitch `0,14 − 0,22 × mouseY`. O olhar recebe deslocamentos de até ±0,06 em X e ±0,045 em Y. O deslocamento do corpo é proporcional à sua altura. O host controla o amortecimento e reduz a participação do mouse para 66% após a Hero.
- O clique e a ação equivalente pelo teclado usam a mesma reação. A factory amostra os trechos expressivos dos clipes originais em sequência determinística. O primeiro gesto usa `success` para mostrar um sorriso. Seguem `notify`, `interact` e `connected`. A trajetória de salto chega a 18% da altura do C e a aterrissagem comprime levemente o corpo. O fim restaura a pose de `idle` por mistura com o clipe original.
- A Hero lança uma esfera por reação nas larguras em que o palco reserva espaço. O efeito usa uma malha reutilizada, no grupo irmão `effectsGroup`, com o mesmo clock e recorte da cena. As medidas e o alvo de clique continuam no grupo do mascote. Em tela estreita ou durante inspeção do notebook, a composição prioriza o salto e os olhos do mascote. A pose reduzida dispensa salto, esfera e seguimento do mouse.
- Turbo e C compartilham a transição reversível. O Turbo completo conserva yaw de −0,70 nos dois sentidos. As rodas continuam respondendo à distância da viagem.

## Acabamento do tema claro

A referência usa marfim `#f6f4ef` no fundo, papel `#efece5` em superfícies de apoio, carvão `#17191e` no texto e laranja `#ff633d` nos acentos e nas esferas. O contraste de carvão sobre marfim é de aproximadamente 16:1. O laranja da referência sobre marfim fica abaixo do contraste necessário para texto corrente. A leitura vem de fundo contínuo, sombra difusa e uma linha baixa de piso com pouco contraste. Usar a marca oficial de palavra escura para a variante clara. A mídia gravada e os acabamentos do notebook e do Ponto mantêm o tom original.

O roteiro de conferência passa por entrada e hover, clique e repouso, início e fim do percurso do Turbo com notebook em duas poses, pipeline e volta do C nos sites sob medida. Conferir em cada tema a entrada, a troca com o notebook expandido, o retorno ao topo e o mobile com copy e controles inteiros. A auditoria de origem está em `.temp/edolus-qa/v18-review/robson/source-audit.md`.

## Validação da factory

Os testes usaram o GLB real. A execução RED registrou os três comportamentos em falta na V17. A execução GREEN conferiu olhos e piscadas, direção e reverso com rodas, salto e expressão, esfera separada, redução de movimento, carregamento tardio, recorte e descarte. As poses da integração e o tema dependem da conferência no navegador pelo owner principal.
