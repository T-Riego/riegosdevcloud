# V21 · Arremesso do Ponto e tipografia Outfit

Daniel aprovou o Ponto da V20. A V21 muda o momento em que a bolinha sai, sua ligação com a marca de fundo e as trilhas, além de aplicar a fonte da referência local. O mascote, o percurso do Turbo, as vitrines, as cores e a composição da V20 continuam como base. A referência `G:/VendingProjects/lp-store/riegos_dev_ponto_preview_blackblock4_chatgpt_site` foi consultada em leitura.

## Fonte da referência em 5173

`src/styles/global.css`, `fonts/fonts.css` e o registro de `FontFaceSet` em `fonts/fonts-manifest.json` identificam Outfit Variable, estilo normal, pesos 100–900 e `font-display: swap`. O arquivo é `public/fonts/Outfit-Variable.woff2`, com 29.520 bytes e SHA-256 `3e985c325be867269b82657397c2ece85dc21bc03ca05ed21016d771c036a345`. A leitura do binário confirma o eixo `wght` de 100 a 900 e os caracteres acentuados usuais do PT-BR.

| Papel | Referência | Aplicação na experiência |
| --- | --- | --- |
| Títulos `.display` | Peso 600, tracking −0,045 em, altura de linha 0,92 | Usar a família e o peso no H1 e nos títulos de quadro. Partir do tracking da fonte e conservar os clamps do palco local. |
| Eyebrow | Outfit 500, 15 px, tracking −0,005 em | Preservar a largura e o agrupamento atuais. Conferir legibilidade nas larguras menores antes de aumentar o corpo. |
| Descrição Hero | Peso normal, `strong` 600 e altura de linha 1,5 | Aplicar Outfit ao texto com a ênfase já escolhida em Conecta Seguro. |
| Botões | Peso 500 e tracking −0,01 em | Manter a área clicável e cada rótulo inteiro em PT e EN. |

Usar o arquivo local, com Outfit como família de texto da Home. O H1 da referência usa `clamp(46px, 7.4vw, 124px)`, porque sua composição é outra. Na Home principal, o notebook, o Ponto, o título e o CTA têm posições já medidas. Manter a escala, as quebras explícitas e os espaçamentos da composição quando couberem com Outfit. Ajustar o mínimo no breakpoint que estourar. A assinatura vetorial da marca conserva seus desenhos originais. Conferir a régua partindo de 320 px em inglês e português, 390 px e desktop. A troca de família pode alterar a altura medida de um parágrafo ou botão, por isso a folga das docas também entra no aceite.

## Gatilho do arremesso

O `Playground-Dew4-jbO.js` da referência emite a esfera física ao receber o evento de clique do mascote. A V20 faz o equivalente com `effectStart` ao detectar `pose.click` e solta a esfera poucos frames depois, independentemente do clipe escolhido. É a diferença que Daniel pediu corrigir. A V21 conserva os clipes originais e usa um marcador no tempo real do gesto de arremesso.

No clipe `notify` do GLB oficial, a mão prepara o gesto entre 1,417 e 1,667 s e faz o primeiro movimento rápido entre 1,833 e 1,917 s. A esfera `Sinal_CTRL` permanece em `[2,51, 1,99, 0,03]` até 2,125 s. Aos 2,167 s, já avançou para `[2,691, 2,031, 0,03]`. Os canais de rastro têm seus picos entre 2,208 e 2,333 s. O marcador de liberação é 2,125 s do clipe `notify`, cruzado em uma reação real do mascote. Os clipes de chegada, olhar, piscar e outros gestos do clique seguem sem liberar o projétil novo. A emissão deve ocorrer uma vez por arremesso mesmo se houver um intervalo maior entre dois quadros.

## Passagem pela marca e pelas trilhas

1. Usar a posição da esfera original no frame de liberação para o começo do arco em profundidade. Antes disso, a ação é do gesto original. A partir do handoff, a esfera viajante ocupa o lugar da esfera autoral para manter uma forma contínua aos olhos do visitante.
2. Levar a esfera em aproximadamente 450–650 ms a um setor laranja visível da marca de fundo. Projetar o destino na geometria do processador, fora do recorte central do C e sem atravessar o notebook, cards ou textos. A escala diminui com a profundidade. A doca aprovada do mascote permanece onde está.
3. Transformar o toque num pulso que continua pelos segmentos da trilha real, desde o cap até uma das portas. O processo já desenha trilhas entre a marca e seis portas e anima sinais de fundo. O pulso do arremesso deve ser identificável e seguir uma dessas trilhas, com o caminho reverso do sinal ambiente se necessário. O movimento contínuo preexistente fica ativo.
4. Uma ou duas esferas menores podem se desprender a partir do cap como sobra do impacto. O ponto de partida é a marca, e a saída é um breve rolamento e queda ao fundo, com descarte da esfera ao terminar. Evitar chuva de entrada ou nova emissão no início do clique. Usar um conjunto pequeno e limitado de esferas, sem prejudicar as docas ou monopolizar a Hero.

O conjunto decorativo de bolas permanece separado da área de clique do ator. Se a aproximação não cabe sem encobrir interface, preservar o gesto sem a esfera em trânsito. Desativar o arremesso decorativo sob a preferência de movimento reduzido ou com aba oculta. A reação não depende de navegar para outro quadro, abrir modal ou recarregar a rota.

## Conferência

Comparar repouso, clique em outro gesto, preparação do `notify`, frame da mão soltando, entrada na área laranja, pulso na trilha e queda da sobra. Durante o arco, conferir em claro e escuro que é uma única esfera principal e que nenhum objeto passa pela copy ou pelo visor. Validar o comportamento ao repetir o clique e esconder a aba. Medir as áreas de texto e controles com Outfit realmente carregada e manter as posições do Ponto e as provas de notebook, WhatsApp, CRM, 3D Printers e restaurante funcionais. O aceite do movimento e da composição depende da captura da versão integrada.

### Primeiro corte de tipografia

`font-hero-desktop.png` e `font-hero-320.png` confirmam a nova hierarquia de Outfit, H1 em duas linhas, descrição completa e ênfase em Conecta Seguro. A captura de 320 px em português mantém o botão de WhatsApp inteiro e acima dos controles da vitrine. O corte desktop foi observado durante a atualização da cena e mostra a base do notebook alternativo atrás do link secundário. A conferência da composição conjunta fica para o quadro desktop com notebook e Ponto restabelecidos. A tipografia passa nas poses amostradas.
