# V17 · Volume do Ponto e chegada do Turbo ao notebook

A gravação logo1.mp4 mostra a página oficial do Thiago e contém a narração de Daniel sobre a versão local. O arquivo tem cerca de 30,2 s, 1676 × 1002, vídeo a 30 fps e áudio AAC estéreo. A cartela de conferência e os quadros estão em .temp/edolus-qa/v17-review/root. A fala foi processada localmente com faster-whisper small e base em português, com recortes adicionais nos pontos ambíguos. Os resultados ficam em .temp/edolus-qa/v17-review/robson. A transcrição automática orienta a leitura das palavras e as imagens mostram a posição e o movimento da referência.

## Fala e evidência

| Trecho aproximado | Instrução | Quadro de referência e limite |
| --- | --- | --- |
| 00:00,78–00:06,14 | Melhorar a profundidade do mascote. Daniel diz que a versão já ganhou bastante. | Nos primeiros 8 s o C gira e revela o verso carvão espesso, a frente laranja, os pés, o ponto e a sombra. Isso orienta a pose e a leitura do volume do modelo oficial. |
| 00:06,14–00:09,54 | Daniel chama a atenção para um detalhe que parece mais real na referência. | O substantivo divergiu nos reconhecimentos. O trecho ainda mostra o C em três quartos e o cursor. As bolinhas estão no vídeo como parte da referência. |
| 00:09,54–00:25,80 | O carrinho local precisa avançar para a tela, na direção do notebook. | A referência mostra o minicarro chegando por cima e passando sobre a borda superior do monitor que demonstra o Pipeline. A introdução do carro na abertura local continua associada ao notebook. |
| 00:25,80–00:28,38 | Ao continuar rolando, o personagem volta a assumir uma forma para acompanhar a descida. | A frase final diverge entre os reconhecimentos e a gravação termina mostrando o Turbo. A direção de integração usa o retorno ao C oficial que já faz parte da V16. |

## Direção de implementação

- Ponto em C. Usar o mesmo GLB, cores, olhos e clipes. A pose de repouso em três quartos deve deixar uma faixa de carvão visível na lateral junto à face laranja. A esfera, a mão e os dois pés precisam permanecer legíveis. Durante o olhar passivo, evitar que a rotação apague esse volume em todas as poses.
- Turbo na abertura. A forma Turbo percorre um arco curto da posição de repouso até perto da borda superior da tampa. A direção do movimento acompanha o ponto de chegada do notebook, com deslocamento em X e Y e sensação de aproximação em profundidade. Ajustar orientação e rodas ao percurso. O deslocamento e a mudança de escala devem mostrar claramente uma viagem até a tela. O alvo é rente ao aro e mantém visível o conteúdo útil da demonstração.
- Rolagem e retorno. Manter a sequência C → Turbo → C dentro da abertura e o C nos capítulos seguintes. O caminho e a transformação precisam responder ao progresso na ida e na volta, com retorno sem salto na saída do notebook. Em movimento reduzido, usar a pose de repouso da forma correspondente.
- Telas estreitas. Escolher a faixa visível mais próxima da tela a partir da posição real do notebook e da copy. O destino respeita a folga do mobile validada na V16. Durante a mudança de faixa, manter o veículo inteiro e fora do texto, da tela e dos controles.

O aceite compara a mesma largura e pose, com frames de repouso, partida, chegada junto ao notebook e retorno ao C. A amostra mobile deve mostrar a viagem da forma Turbo sem sobreposição ao conteúdo útil, inclusive na rolagem reversa. O comportamento de hover e clique do mascote, o notebook V14, o filme V12 e o processador persistente mantêm o contrato das etapas anteriores.

## Copy confirmada por Daniel

A imagem enviada por Daniel fixa a identificação “Automações Riegos Dev”, o título “Automatize seu atendimento.” e o corpo “Com o Conecta Seguro, sua equipe atende pelo WhatsApp e acompanha cada conversa no CRM, do primeiro contato ao próximo passo.”. A frase “Sob medida para o seu negócio.” continua como apoio após o corpo, próxima aos botões. O locale inglês segue a mesma hierarquia. Os destinos dos botões seguem a versão anterior.

## Corte da pose e contrato de trajetória

Em repouso, a raiz interna do C gira 0,62 rad em yaw. Com o ângulo atual da âncora, a vista resultante fica perto de 26°. O passeio lateral do corpo acompanha o ponteiro em até 0,28 rad em cada sentido. Os olhos conservam seus deslocamentos e a expressão Alegria. O GLB não muda.

O palco fornece travel entre 0 e 1 e heading em radianos locais ao Turbo. O nariz original do carro aponta em +X e o yaw positivo o orienta para −Z. A factory usa a distância de viagem para as rodas e interpola o yaw pelo arco mais curto. Ao voltar a C, a orientação retorna à mesma pose de repouso. Em movimento reduzido, cada forma usa uma orientação fixa. O teste RED registrou yaw frontal igual a zero no corte anterior. Os quatro testes GREEN confirmam a nova pose, direção de giro, ida e volta, controles com entradas não finitas, expressão e modo reduzido. O aceite do movimento no palco fica sujeito aos pixels do navegador.

## Primeira conferência no palco

Desktop-entry.png mostra o Ponto em três quartos com a faixa carvão, os olhos e os pés legíveis e a abertura com o título e o parágrafo de Daniel. “Sob medida para o seu negócio.” aparece após o parágrafo, junto aos botões. Em desktop-travel-start.png e desktop-travel-near-rim.png, o Turbo passa de x969 a x1290 e chega rente à borda superior. A largura projetada cai de aproximadamente 201 a 156 px e a distância de cena aumenta de 8,03 a 9,35. Em desktop-rotated-target.png, o ponto de chegada acompanha o aro após a rotação do notebook. O visor continua livre nas imagens amostradas.

Em mobile-390-entry.png, a base do notebook fica acima da copy, com parágrafo, apoio e CTA legíveis. Em mobile-390-travel-near.png, o Turbo aparece inteiro na faixa livre abaixo da base e longe dos controles. No viewport de 320 px em inglês, o primeiro corte tinha o CTA sob os controles. Em mobile-320-en-spacing-fixed.png, o botão de WhatsApp aparece inteiro acima da instrução de rolagem e dos controles do notebook. As capturas confirmam a composição das poses amostradas em desktop, 390 px e 320 px em inglês.
