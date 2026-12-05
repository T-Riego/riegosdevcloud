# Notebook V12 · Demonstração do ConectaSeguro

O visor da abertura recebe uma montagem de navegação real com 45,08 s. A sequência apresenta os indicadores, a busca no CRM, o arraste entre etapas no Pipeline e a edição da ordem das coberturas. O retorno ao painel recompõe o quadro inicial para a repetição. O Inbox exibe indisponibilidade na gravação e ficou fora do corte.

## Cortes

Tempos em segundos, com ponto de saída exclusivo. A origem é conectaseguro-navegacao-v2.mp4, na pasta de captura ConectaSeguro de 4 de dezembro de 2026.

| Tela | Origem | Filme | Ação |
| --- | --- | --- | --- |
| Início | 22,72–27,92 | 0,00–5,20 | Expansão e rolagem dos indicadores |
| CRM | 82,12–90,04 | 5,20–13,12 | A busca reduz a grade a um resultado |
| Pipeline | 126,56–136,88 | 13,12–23,44 | O cartão atravessa etapas e volta |
| Planos | 296,72–300,20 | 23,44–26,92 | Abertura da configuração de coberturas |
| Prata | 300,20–309,32 | 26,92–36,04 | Arraste e mudança da ordem das coberturas |
| Ouro | 320,44–328,52 | 36,04–44,12 | Reordenação e retorno à posição anterior |
| Início | 341,28–342,24 | 44,12–45,08 | Retorno ao painel e composição com o primeiro quadro saneado |

A grade de títulos, os estados de interface e o movimento vêm da gravação. A montagem reencadra o Pipeline e a lista de coberturas e aplica escala proporcional de tela cheia. As faixas grafite de 16:9 concentram a imagem na área útil do vidro e a faixa inferior traz uma legenda curta por trecho. O arquivo está em CFR25. A captura tem cadência variável e intervalos entre quadros perceptíveis. A montagem preserva a cadência observada, sem interpolar ações.

## Dados nas imagens

A edição exclui a barra lateral da conta com o corte a partir de x213. A máscara é aplicada em cada quadro antes da codificação. As coordenadas abaixo usam os pixels da fonte de 1600×676, no formato x inicial–final e y inicial–final.

- Painel. O título de prioridades serve de âncora durante a rolagem. Quatro faixas opacas cobrem nomes, identificadores e descrições em x241–572, com deslocamentos verticais de 78, 136, 194 e 252 pixels em relação ao título. A grelha de indicadores e as áreas de navegação permanecem legíveis. A área x214–1131 / y277–674 recebe redução e quantização caso a âncora não seja encontrada.
- CRM. A máscara opaca cobre a busca em x1110–1347 / y2–48. As tarjas acompanham avatares, nomes, contatos e valores individuais dos cartões nos slots x219, x559, x900 e x1240, a partir de y193 ou y489. Preserva-se a borda, os ícones, os rótulos de campo, as etiquetas de status e a ação Ver detalhes. A redução e quantização de x213–1599 / y192–675 protege a base, inclusive qualquer área sem slot reconhecido.
- Pipeline. A busca é coberta em x835–1328 / y2–48. Os contornos claros dos cartões são medidos em cada quadro e recebem superfícies opacas com tarjas neutras. O cartão avulso segue o tamanho e a posição observados durante o arraste. A redução e quantização de x213–1599 / y159–665 protege a base, inclusive áreas recortadas ou não detectadas. Os nomes das etapas e a mudança de posição continuam visíveis.
- Planos. A coluna de configuração financeira recebe redução e quantização em x1100–1599 / y58–675. A aproximação preserva os rótulos das coberturas.

Os registros individuais ficam sem leitura nos quadros auditados. Contagens agregadas, nomes dos planos e opções de cobertura permanecem na interface. O bruto, as capturas de inspeção e a montagem reproduzível ficam locais.

## Entrega e verificação

- public/Imagens/vitrine/conectaseguro-notebook-v12.mp4. H.264, YUV420p, 960×540, 45,08 s, 1.372.968 bytes, sem faixa de áudio. SHA-256 8081e71d3c4c6288e4a1316fb0b9fac892f55ca0881f38e3b26bad51ef9c1093.
- public/Imagens/vitrine/conectaseguro-notebook-v12.webp. Primeiro quadro saneado em 960×540, 14.510 bytes. SHA-256 f80c44592969a0779aba244b239fcd44952b75fc59549b0b3ef1c0b1fd207cd6.
- .temp/edolus-qa/notebook-v12/robson. Receita de edição, manifesto de cortes e amostras do MP4 decodificado. A conferência independente do arquivo abriu os 1.127 quadros. A revisão visual cobriu 241 quadros amostrados a cada 0,20 s e nas duas margens de cada corte, incluindo entradas, meios e saídas.
- A auditoria de geometria aplicou a máscara ancorada nos 154 quadros do painel. O CRM reconheceu a grade de seis cartões em 91 quadros e o único cartão filtrado em 107. O Pipeline encontrou pelo menos um contorno de cartão nos 258 quadros, com o cartão destacado detectado em 93 deles. Os quadros do arraste mantêm a tarja na passagem por Novo Lead e Qualificado, com retorno a Qualificado antes do corte.
- O primeiro e o último quadro decodificados tiveram diferença média de 0,413 em uma escala RGB de 0 a 255. A comparação mede a continuidade do encaixe dos quadros na repetição.

## Integração

O notebook recebe fonte própria e conserva a gravação dos outros capítulos. O botão de pausa pode ficar na mesma área de controles do notebook, fora do vidro, nas poses fechada e expandida. O alvo do botão tem interação independente do gesto de girar ou do clique curto para expandir. O enquadramento desktop abre espaço entre a carcaça e o título. A pose mobile se mantém centralizada acima da copy. O QA em navegador deve verificar a leitura do filme e do crédito, os dois estados do controle, o giro e os cortes na configuração real do visor.

## Conferência integrada

As capturas locais mostram dashboard e CRM no vidro, controles de reprodução fora da tela e o modelo inclinado sem deslocamento independente da imagem. Em 320 px, o notebook, o crédito e o CTA estão visíveis no modo fechado. A vitrine expandida preserva a tela inteira e os controles.

No primeiro corte desktop, a borda opaca do Viewer coincide com o término abrupto do corredor atrás da copy em x822, a 1680 px. Em 1100 px, a base e o vidro ultrapassam as laterais do slot. O acabamento fica condicionado à recaptura do estúdio uniforme em RGB(3, 4, 6) durante a fase ativa do Viewer, com o corredor retomado na passagem à placa-mãe. A carcaça inteira deve caber na pose fechada em 1100 px, com 12–16 px de respiro nas laterais do slot. A avaliação refere-se aos PNGs local-desktop-controls, local-desktop-drag, local-desktop-1100, local-mobile-320 e local-mobile-zoom em .temp/edolus-qa/notebook-v12.

A segunda conferência, em final-desktop-1680, final-desktop-1100 e final-tablet-900, mostra base e vidro inteiros, título isolado do modelo e fundo contínuo. O crédito permanece legível em 1100 e 900 px. A primeira captura de 1680 px mostrou o crédito na altura dos botões. A recaptura final reposiciona o crédito no topo do visor e comprova sua leitura em 1680 px, inclusive com altura de 650 px. Na recaptura final-pcb-handoff, realizada no viewport já rolado, a placa-mãe com o Ponto e o corredor estão de volta. O primeiro recorte dessa passagem estava ancorado no topo do documento e não registrava o viewport rolado. O acabamento visual foi aceito nas larguras conferidas.
