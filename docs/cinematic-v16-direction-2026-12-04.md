# V16 · Personalidade do Ponto na abertura

O Ponto criado pelo Thiago é o primeiro mascote oficial da Riegos Dev. A V16 usa o mesmo GLB oficial da V15, com seus materiais e 12 clipes. O Ponto aparece em C ao lado do notebook. Vira Turbo no trecho de abertura em que o notebook demonstra o ConectaSeguro, volta à forma C antes de sair da abertura e acompanha a leitura dos capítulos seguintes.

## Comportamento observado na fonte do Thiago

A fonte SceneCanvas-juk2FaRL.js registra a posição do ponteiro mesmo sem arraste. Ela amortiza o movimento com fator 7 e desloca Olhar_CTRL em até 0,06 unidade no eixo X e 0,045 no Y. A inclinação do C também acompanha o ponteiro. O raycast de hover altera o cursor em main-B2i2IGbI.js. Um clique ou toque no Ponto aciona salto, compressão e um dos clipes notify, interact, success ou connected. As capturas da prévia e os scripts originais ficam nas pastas de conferência da V15 e da V16. A análise dos scripts foi estática.

No GLB, os dois olhos têm os morphs Alegria e Foco. Idle mantém os dois pesos em zero. O clipe success chega a 0,98 em Alegria por volta de 1 s, e connected chega a 0,95. A abertura V16 estende a reação do hover ao aplicar Alegria nos próprios olhos do personagem. Os pesos variam suavemente enquanto o ponteiro está sobre o C e retornam à pose do clipe ao sair. A reação de clique ou teclado continua pelo canal separado.

## Contrato de interação

A factory recebe gazeX e gazeY entre −1 e 1, com positivo para a direita e para cima. O host fornece hoverAmount opcional entre 0 e 1, já suavizado. O host controla a posição do ator e a área de interação, com leitura passiva do ponteiro. A factory recompõe a pose autoral a cada amostra e aplica o olhar e a expressão depois do mixer. Isso evita acumular deslocamentos quando o relógio repete o mesmo valor. No Turbo, os acessórios de expressão se recolhem. Em movimento reduzido, o olhar e o hover ficam estáticos.

A coreografia começa em C. Entre 0,02 e 0,06 do progresso global, a transformação chega a Turbo. Turbo segue até 0,10, e o C retorna até 0,125 antes do fim da demonstração em notebook. O mesmo percurso funciona com a rolagem no sentido inverso. O Ponto segue em C depois da abertura. O notebook, os títulos, a demonstração e os controles mantêm áreas próprias de leitura.

## Copy escolhida para a integração

A prévia do Thiago abre com “Automatize seu atendimento” e apresenta “Do WhatsApp ao CRM” na demonstração. Aqui, a abertura apresenta primeiro o estúdio e seus serviços. O ConectaSeguro aparece no notebook como um produto da Riegos Dev.

| Campo | Português | Inglês |
| --- | --- | --- |
| Identificação da abertura | Riegos Dev | Riegos Dev |
| Título da abertura | Sites, automações e sistemas. | Websites, automation and software. |
| Oferta | Sob medida para o seu negócio. | Built for your business. |
| Demonstração no notebook | Veja o ConectaSeguro no notebook. Do WhatsApp ao CRM. | See ConectaSeguro in action on the laptop, from WhatsApp to CRM. |
| Título da galeria ConectaSeguro | Do WhatsApp ao CRM. | From WhatsApp to CRM. |
| Descrição da galeria | Veja como a equipe acompanha no CRM as conversas que começam no WhatsApp. | See how your team follows up in the CRM on conversations that start on WhatsApp. |

Os CTAs mantêm os destinos da V15. A verificação de clareza é conseguir identificar, no primeiro viewport, os serviços, o produto demonstrado e o destino de cada ação.

## Bolinhas da abertura original

Playground-Dew4-jbO.js usa três esferas #FF633D na entrada, com início em 0,12 s, 0,38 s e 0,64 s, queda e quique no limite da dobra. Um clique no Ponto pode lançar outra esfera. A simulação da fonte usa restituição, colisões e limite de nove esferas. A proposta para esta composição é uma única sequência de três bolinhas em áreas livres do notebook e da copy. Elas caem em escalonamento, dão dois quiques discretos e param numa linha do palco. O efeito pode usar o relógio e o passe Three da abertura, com as mesmas geometria e material compartilhados e sem participar do raycast. A proposta ficou registrada para revisão futura. Esta rodada mantém a abertura sem o efeito adicional.

## Prova do componente

O teste de comportamento falhou primeiro ao tentar mover o olhar, que ainda estava na pose neutra. Depois da mudança, a suíte do companion passou nos três testes. Ela carrega o mesmo GLB com o Three do projeto e confere as direções do olhar, Alegria nos dois olhos, repetição de tempo sem deriva, retorno neutro, Turbo e movimento reduzido. Também cobre carga sob demanda, ida e volta do Turbo, reação acionada, recorte, cenário de erro e cancelamento de carga. Os logs estão em .temp/edolus-qa/mascot-personality-v16. As poses de integração aguardam conferência visual no navegador.

## Primeira conferência integrada

Em desktop-entry-preview.png, a prévia inicial mostra o Ponto oficial em C junto ao notebook. Desktop-hover.png mostra os olhos em arcos claros durante o hover, mantendo o C, a placa de fundo e a demonstração. Desktop-turbo-complete.png comprova o Turbo laranja ainda na abertura, ao lado do notebook exibindo Planos. As três poses mantêm a oferta, a identificação do ConectaSeguro como demonstração de produto e o CTA em áreas próprias.

Mobile-390-entry.png e tablet-entry.png mostram o C no primeiro viewport, com notebook e CTA legíveis. Em mobile-390-turbo.png, com scroll 450 e progresso 0,09597, a copy encobre quase todo o minicarro. A recaptura corrigida de referência está na conferência final abaixo. As verificações de arraste, pausa, ampliação e fechamento do notebook passaram separadamente em navegador. Com movimento reduzido, o tempo permaneceu em 30,148 e o olhar em zero na amostra após a espera.

## Aceite visual da integração local

Em mobile-390-turbo-fixed.png, o Turbo aparece inteiro de y192 a y230 depois do fim da copy em y184. Em mobile-320-turbo-fixed.png, o minicarro fica de y264,7 a y302,7, depois da copy que termina em y256,7. Ambas as larguras mantêm 8 px de separação da copy na pose amostrada. Em mobile-390-reverse.png, a forma intermediária de progresso de transformação 0,599 aparece inteira fora do painel enquanto a rolagem retorna. Na posição inicial, o navegador registrou o C de volta à faixa original, entre y122 e y182.

Em telas estreitas, a posição do mascote troca de faixa quando o espaço junto ao notebook fica ocupado. A transição usa o espaço livre calculado no viewport e evita atravessar a área do texto. O aceite visual cobre o C inicial, a expressão ao hover, o Turbo durante a abertura e a reversão nas capturas descritas.

### Conferência da faixa inferior no export

O primeiro export deixou o Turbo cruzar a base do notebook em 390 px, embora já estivesse fora da área do texto. A faixa inferior passou a partir de 8 px depois do limite mais baixo entre a copy e o canvas do notebook. Em mobile-390-hardware-clear.png, o mascote ocupa y398–436 e o canvas termina em y389,98. Em mobile-320-en-hardware-clear.png, o mascote ocupa y301,6–339,6 e o canvas termina em y293,59, abaixo da copy. As duas recapturas mostram o Turbo inteiro, fora do vidro, da base, do texto e dos controles. A versão inglesa em 320 px passou na verificação de overflow e o C continua na posição inicial.
