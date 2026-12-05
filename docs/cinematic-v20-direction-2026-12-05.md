# V20 · Travessia do Turbo e posição do Ponto em cada quadro

Daniel pediu a marca de fundo laranja e legível nos dois temas, um indicador de hover reduzido à esfera sólida e uma viagem do Turbo longa o bastante para percorrer o notebook. Após o trecho do Conecta, o Ponto retorna como C, desce e fica menor. Ele acompanha cada quadro no espaço livre entre as vitrines e a interface. Em Explicar, o espaço preferido fica abaixo do conjunto 3D Printers.

## Ponto de partida

Na referência local de Thiago, o `SceneCanvas-juk2FaRL.js` mede as âncoras visíveis e mantém a forma Turbo ao longo da passagem de CRM e Pipeline. O C reaparece na saída para os projetos. O palco principal da V19 monta o mesmo GLB e usa o estúdio e a câmera do ator verificados, porém limita Turbo completo a `0,06–0,10` e já recompõe C em `0,125`. A camada interativa do notebook fica disponível até `0,13`. Além do retorno precoce, no repouso pós-Hero os keyframes do C ficam concentrados nas mesmas posições superiores das seções. O pedido V20 altera a duração de cada forma, o percurso e as posições.

## Percurso no scroll

| Progresso global | Forma e movimento |
| --- | --- |
| `0,00–0,02` | C oficial na posição de abertura já aprovada. |
| `0,02–0,06` | As partes oficiais se encaixam no Turbo e preparam a aproximação pelo trecho livre do aro. |
| `0,06–0,12` | Turbo atravessa o aro superior do notebook. A chegada deixa de ser um ponto fixo. O destino percorre a aresta projetada, do primeiro quinto a aproximadamente três quartos do visor. As quatro rodas avançam de acordo com a distância percorrida. A frente do carro continua visível em yaw −0,70. |
| `0,12–0,18` | O Turbo conserva a forma ao passar do notebook para a doca junto às telas do Conecta. A interpolação usa a última projeção válida da aresta durante a saída do notebook, sem dar meia-volta quando a câmera perde o vidro. |
| `0,18–0,395` | O Turbo atravessa WhatsApp e entra na prova de CRM. A transferência em `0,31` representa a troca de protagonismo das telas. Reservar uma passagem externa entre as duas docas livres, deixando espaço entre o carro e as telas. |
| `0,395–0,455` | Desacelera e desce na passagem para Explicar. Recompõe o C e reduz sua altura para cerca de 60% da Hero em desktop e 75–85% em mobile. Os olhos retornam com a forma completa. |
| `0,455–1,00` | C pequeno em posições próprias de Explicar, Construir e Projetos. Em Contato a assinatura e o CTA têm prioridade. A saída do palco conserva a passagem atual para a assinatura. |

As faixas são marcadores da direção e seguem o progresso medido das seções. A animação mantém a pose quando o visitante para. Ao subir, o percurso e as rodas revertem pelo mesmo progresso. Os clipes da V19 continuam responsáveis por olhar, piscar e reação. A distância, o declive e a escala ficam com o palco.

## Regiões que mantêm o ator inteiro

| Quadro | Primeira posição | Se o espaço é curto |
| --- | --- | --- |
| Notebook, desktop | Logo acima da aresta do visor, mantendo o carro inteiro entre vidro e header. | Usar a margem externa do notebook e manter o avanço em X se a tampa girada ficar próxima do header. |
| Notebook, mobile | A faixa abaixo do limite combinado de notebook e texto, com avanço horizontal visível. | Reduzir dentro do limite de leitura e manter o carro acima dos controles. |
| WhatsApp e CRM | Alternar a margem vazia das telas reais conforme a prova em foco. | Procurar a faixa abaixo da união das placas. Preservar a leitura de ambas as provas quando aparecem juntas. |
| Explicar | Centralizar sob a união dos quadros 3D Printers, com pelo menos 12 px de separação. | Usar a lateral externa dos quadros, afastada do texto e dos controles. |
| Construir | Margem externa do tour, do lado oposto à copy. | Usar o espaço abaixo da união das telas sem cruzar “Assistir com som”. |
| Projetos e Contato | Periferia livre da cena do SUV e da coluna de texto. Depois, margem externa à assinatura e à chamada. | Preservar o salto do SUV e a assinatura quando ocupam a faixa. Se não houver encaixe seguro, deixar a próxima posição aparecer quando houver espaço. |

Cada posição usa os limites visíveis da geometria ativa depois de mesh fit, giro e passagem das placas. Converter para pixels de viewport pela mesma área do compositor antes de combinar com o DOM. Entram na medida o visor, as telas dianteiras e traseiras visíveis, header, copy, botões e HUD. Na troca de faixa, manter pelo menos 8 px por lado do ator inteiro, incluindo a esfera natural, os pés e a amplitude do olhar. Conferir os limites nos dois extremos da transformação. Elementos do corredor e da placa de fundo ficam fora dessa medida. Em modo reduzido, usar a posição segura de repouso.

## Marca de fundo e hover

O cap da V19 era papel claro em um tema e laranja multiplicado por `0,065` no outro. Na V20 a face da marca de fundo deve conservar a família laranja do Ponto em ambos, com leitura comparável na mesma posição de scroll. O restante da placa segue o contraste de cada tema. A marca de fundo pode ser legível atrás do notebook mantendo o C animado, o visor e a copy como formas de primeiro plano. O hover usa uma esfera sólida que cresce junto ao ponteiro. A área de clique continua ancorada nas formas reais do mascote. O indicador não adiciona texto sobre os olhos nem muda a ação de clique aprovada.

## Evidência para aceite

Capturar a Hero em repouso, três pontos distantes da passagem do Turbo sobre o notebook, o início de WhatsApp, a prova do CRM, o retorno a C e uma posição em cada quadro seguinte. Repetir a chegada com notebook girado, scroll inverso, dois temas e largura mobile de 320 e 390 px. No desktop, uma foto deve mostrar C abaixo de 3D Printers quando há faixa suficiente. Conferir que as distâncias entre formas, copy e controles continuam positivas mesmo nas transições largas das vitrines. Comparar a marca de fundo na mesma pose em claro e escuro. Verificar hover pela forma renderizada e manter a máscara de hit do C livre para clique e teclado.

Em `brand-light.png` e `brand-dark.png`, a mesma face laranja permanece legível atrás do notebook na abertura. A placa continua discreta no marfim e ganha profundidade no tema escuro. `hover-solid-dot.png` mostra a esfera laranja sólida sobre o ponteiro, com os olhos e a face reconhecíveis ao redor.

### Posições na integração

`atender-second-cut.png` mostra o Turbo inteiro acima do CRM. `crm-turbo-final.png`, capturada perto de 2.633 px de scroll, confirma que ele continua inteiro e de frente acima de WhatsApp e Kanban na segunda prova de Atender. `explicar-pocket.png` e `construir-clear-light.png` confirmam o C menor, abaixo das telas. Em `projetos-pocket.png` ele ocupa a margem livre ao lado do SUV. Em `mobile-contact-final.png` e `mobile-320-en-contact.png`, o C aparece na faixa direita sem cruzar a assinatura, o H2 ou os controles. `mobile-light-controls-final.png` e `mobile-320-en-printers.png` mostram a separação entre a doca abaixo das telas e os controles legíveis no fundo marfim.

No contato escuro em desktop, a captura final `dark-contact-final.png` mostra o véu suavizado em uma faixa ampla no canto inferior direito. O C está legível sem um disco claro em volta, com a assinatura, a chamada, a lista de processo e o CTA livres. A versão clara conserva a abertura compacta já conferida. O aceite visual cobre as poses e larguras amostradas nas capturas locais.
