# ConectaSeguro na abertura e movimento do Ponto

03/12/2026 · Direção V7 para a home da RiegosDev. O corredor escuro, o volume do Ponto e as passagens em profundidade da [V6](./cinematic-v6-direction-2026-12-03.md) dão continuidade ao site. A primeira ação passa a mostrar o ConectaSeguro.

## Referências locais

| Captura | Observação | Aplicação na RiegosDev |
| --- | --- | --- |
| Solenn, `Soleen/screenshots/checkpoint-000.png` e `checkpoint-050.png`, 0 e 4.442 px | O fio nasce num ponto da borda do quadro. Entre a demonstração de conversa e o card de celular, a curva cruza o espaço e chega a outro ponto de borda. | Um traço fino de cobre liga os títulos consecutivos, com terminais presos às suas margens. |
| Cutuca, `cutuca_app/screenshots/checkpoint-000.png`, `checkpoint-050.png` e `checkpoint-080.png`, 0, 6.488 e 10.381 px | O mascote aparece grande no hero, menor junto à demonstração e grande de novo na chamada final. No trecho de widgets ele ocupa a borda do dispositivo. | O personagem do Ponto nasce do núcleo da RiegosDev, recua para dar leitura à demonstração e volta à forma de marca no fechamento. |

Os checkpoints vêm das cópias locais em `G:/VendingProjects/lp-store/assets/`. A análise cobre poses e composição das capturas.

## Abertura e ordem da página

| Elemento | Português | Inglês |
| --- | --- | --- |
| Identificação do produto | ConectaSeguro | ConectaSeguro |
| H1 | Da conversa ao acompanhamento. | From conversation to follow-up. |
| Descrição | Atenda pelo WhatsApp e acompanhe cada conversa no CRM. | Reply on WhatsApp and follow each conversation in the CRM. |
| CTA | Conversar sobre o ConectaSeguro | Talk about ConectaSeguro |
| Prova | Atendimento no WhatsApp · CRM no Kanban | WhatsApp service · Kanban CRM |

Na abertura, a assinatura RiegosDev continua no cabeçalho e o Ponto oficial domina o palco. O texto e o CTA entram no HTML inicial. Reserve dois lugares de prova no mesmo cenário. Use os pôsteres existentes de [WhatsApp](../public/Imagens/showreels/conectaseguro-whatsapp-scrub.webp) e [Kanban](../public/Imagens/showreels/conectaseguro-kanban-scrub.webp), que somam 41.204 bytes. O quadro 4:3 é o foco inicial. O plano 16:9 fica recuado, com uma borda visível quando houver espaço. No mobile, preserve espaço para CTA e H1 e mostre um quadro predominante por vez. As fontes de vídeo entram quando a demonstração é explorada.

O primeiro deslocamento conduz do hero à demonstração de atendimento e, em seguida, ao CRM no Kanban. Estruture esses dois passos em Atender, com continuidade de navegação e rótulos em cada demonstração. O atendimento com IA pode ser explicado no passo WhatsApp com o conteúdo já existente. Depois entram `Dê forma ao que você faz.` com 3D Printers e `Sua próxima ideia. No ar.` com o tour imersivo de restaurante. Projetos preserva Car Fort e Serginho Barbosa. Contato fecha a sequência.

Na V6, cada superfície do ConectaSeguro recebe duas laterais chamadas `video-wing` que replicam partes da textura principal em [cinematic-sets.ts](../components/experience/cinematic-sets.ts). Nesta rodada, cada assunto tem só uma tela, com a hierarquia passando de WhatsApp para Kanban. A superfície recuada exibe o quadro do outro fluxo. Uma opção da conversa dá continuidade editorial à visualização do CRM. As duas gravações mostram a interface, seguem mudas e mantêm seus controles manuais.

## Ligações entre títulos e quadros

O traço liga as margens do H1 e dos títulos de Atender, Explicar e Construir, junto às suas provas. Uma linha fina de cobre em repouso e uma ponta acesa laranja tornam o percurso legível. Faça a ponta avançar com a rolagem e recuar pelo mesmo trajeto. Dê espaço suficiente para ver onde a linha sai e onde termina durante cada passagem.

Em desktop, desenhe o conector pelas laterais dos quadros, fora do título, dos controles e das imagens. No celular, deixe-o curto na margem com terminais junto aos títulos. Ele deve permanecer preso aos elementos quando idioma, tamanho de tela ou expansão mudarem as posições. No estado sem movimento, uma linha estática sutil pode indicar a continuação.

## Animação do Ponto

Use o [SVG aprovado](../public/marca/simbolo-ponto.svg) nas poses de marca. A engine já expõe duas malhas, `ponto-curve` e `ponto-dot`, em [ponto-symbol.ts](../components/experience/ponto-symbol.ts). A forma animada usa as mesmas peças. O arco laranja extrudado é o corpo, o disco vira uma lente única e dois apoios curtos de grafite articulam da parte de trás. A íris âmbar aparece só depois que o disco sai do encaixe. A expressão vem da inclinação do arco e da orientação da lente. A silhueta oficial e seus vazios continuam legíveis nas poses de marca.

| Trecho | Pose e gesto |
| --- | --- |
| Entrada e primeira parte do hero | Ponto íntegro, laranja e em volume. Mantenha a aproximação e o retorno da V5. Os pulsos percorrem as trilhas enquanto a câmera está parada. |
| Saída do hero | Na parte final do trecho, o disco se afasta pela sua diagonal original e avança ligeiramente em profundidade. Os apoios aparecem de trás. Inclinação curta, cerca de 8°, prepara o gesto de olhar para o WhatsApp. |
| WhatsApp → CRM | O Ponto se afasta do centro e se assenta no canto da moldura. A lente aponta primeiro para WhatsApp e depois para Kanban. Um apoio toca a borda externa no momento da troca. |
| Explicar → Construir | Na transição para Explicar, o mascote se recolhe entre 39% e 46% do progresso geral. A travessia dos cinco marcos da V6 assume o foco em 3D Printers e no restaurante. |
| Fechamento | Apoios recolhem atrás do arco e o disco volta a encaixar. A assinatura aprovada recebe o foco. Os mesmos gestos e posições revertem na rolagem de volta. |

Os pulsos da primeira cena usam um relógio próprio e a topologia das trilhas do processador. Comece com uma volta de aproximadamente 2,6 s, pontos em fases diferentes e luz contida. O intervalo funciona mesmo com rolagem zero, desde que a cena esteja visível. A transição do mascote e o avanço do conector respondem à posição de rolagem. Pause os pulsos em aba oculta, cena fora de vista e modo de movimento reduzido. No modo reduzido, use o Ponto íntegro e a prova estática ou manual.

## Critérios de aceite

- Em 320, 390 e desktop, a primeira dobra identifica ConectaSeguro, WhatsApp e CRM. O CTA permanece visível e acionável. Conferir português e inglês e entrada por link de cada capítulo.
- Na prova, comparar início, troca de foco e repouso. Cada fluxo aparece em uma só superfície própria. Conferir que o percurso chega às margens dos títulos quando o viewport muda, que o scroll e o drag continuam naturais e que título, CTA e legenda ficam livres.
- Capturar o hero duas vezes, com a aba visível e sem rolagem, separadas por cerca de um segundo. A posição dos pulsos muda com a forma oficial íntegra. Nos mesmos pontos de rolagem em ida e volta, conferir disco, apoios e posição da lente. Registrar uma pose em que o personagem interage com uma moldura.
- Conferir 3D Printers e restaurante no fluxo, no retorno e no giro após as mudanças de ordem. Preservar o protagonismo visual das cenas V6. Testar movimento reduzido e confirmar o carregamento inicial e mídia manual. Abertura e encerramento usam a marca aprovada.

### Parecer criativo da prévia local

Em `hero-320-fixed.jpg`, o produto, a oferta RiegosDev e o CTA aparecem acima dos controles. As duas provas passam para Atender no mobile. `mascot-dock-z-desktop.jpg` e `mascot-dock-kanban-final.jpg` mostram lente e corpo acima da quina da prova ativa, com WhatsApp e Kanban em telas distintas. Em `mascot-dock-320-final.jpg`, a lente segue visível acima do WhatsApp. Os apoios são discretos nessa escala. A expressão fica mais clara na sequência de poses do que em um quadro isolado.

Em `mascot-morph-half-clear.jpg`, com intensidade de transformação 0,509 registrada no QA, disco e arco aparecem na pose intermediária. A checagem local do reverso voltou ao símbolo íntegro na abertura. As capturas `hero-pulse-a.jpg` e `hero-pulse-b.jpg` registram o mesmo scroll vertical, zero. Na comparação das imagens de 1.080 × 675 px, 237 pixels mudaram pelo menos 18 níveis de 255 em algum canal. Essas mudanças ficaram na região das trilhas e do Ponto, sem diferença desse porte nos títulos e nas provas. A dupla verifica atividade visual sem rolagem. A frequência do loop pede medição temporal.

Aceite criativo das poses, da hierarquia e da separação das provas nas capturas de `.temp/edolus-qa/cinematic-v7/`. O parecer cobre a prévia local e a composição dessas amostras.
