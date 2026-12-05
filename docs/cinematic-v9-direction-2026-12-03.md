# Vidro, notebook e T-Cross da RiegosDev na V9

03/12/2026. A revisão parte do vídeo `VID-20261203-WA0021.mp4` e da foto enviados por Daniel. O objetivo visual é dar matéria e profundidade ao notebook, fazer o Ponto entrar nas telas e mostrar o T-Cross vindo do fundo da mesma estrada.

## Evidência da revisão

| Tempo no vídeo de Daniel | Observação |
| --- | --- |
| 0,15, 1, 4 e 6 s | A placa aparece atrás do notebook e um segmento laranja atravessa a interface. A foto anexada mostra a interpenetração no centro do Kanban. |
| 9–11 s | O Ponto já tem corpo e expressão. Fica estacionado acima da borda enquanto as duas provas avançam. |
| 13, 17 e 18 s | O SUV ocupa a pose próxima nas visitas gravadas. O vídeo de feedback registra a posição perto da câmera. |
| 14–16 s | As telas quentes do tour voltam ao palco entre reentradas. Aos 19–21 s, a câmera já está na assinatura e no contato. |

A referência [do notebook](https://www.instagram.com/reel/DfiFvOpscjW/) mostra a tela integrada ao vidro, a base fina apoiada, o teclado recuado e a dobradiça. Em 6,62 e 7,38 s, a animação muda dentro da tela e a perspectiva do equipamento permanece. No Cutuca, a inspeção do clone por rolagem mostra a mudança do personagem grande para uma forma menor junto ao manifesto em torno de `y=937`. A partir de `y≈1680`, o personagem ocupa o recorte do notebook e o painel de conversa assume o foco. Essa relação com o equipamento orienta o Ponto.

## Notebook, placa e personagem

- **Notebook.** Alumínio acetinado, base de aproximadamente 17 mm numa largura de 350 mm, moldura discreta de 6 mm, cantos suavemente arredondados. A base encosta no deck escuro e tem sombra de contato curta. Teclas individuais ficam em cavidade rasa, com trackpad recuado, cantos suaves e dobradiça física. Composição em três quartos rasos, cerca de 12° na lateral. O drag move a prova presa ao vidro. A carcaça permanece firme.
- **Virada.** Um movimento junto à aresta do notebook dá lugar ao macro da placa. A câmera e a oclusão trocam os conjuntos na profundidade. A superfície do notebook fica completamente livre do soquete, da placa e do Ponto. A placa então mostra o Ponto inteiro, com trilhas, chips e pulsos contínuos, antes da formação do personagem.
- **Primeiro salto.** Com a cena de Atender avançando, a cabeça mira a borda livre de WhatsApp. O personagem agacha, salta com pés e mãos visíveis e cruza o plano do vidro. Ao atravessar, sua escala diminui e a imagem do personagem fica presa ao limite do visor. A prova ganha a frente. O pouso fica fora dos balões de leitura.
- **Segundo salto.** O Ponto ganha impulso no quadro WhatsApp, volta a se mostrar no trecho entre telas e entra no CRM pelo vidro. No reverso, o mesmo arco volta para a prova anterior e para o soquete. O clique no Ponto mantém a reação curta da V8. É uma ação separada da inspeção do vidro. No mobile, reserve o trecho superior do palco para a silhueta e use entradas pelas bordas internas.

## T-Cross ConectaSeguro

A geometria toma como referência o Volkswagen T-Cross brasileiro recente. O manual MY26 documenta 4,218 m de comprimento, 1,760 m sem espelhos, aproximadamente 1,60 m de altura com longarinas e 2,651 m entre eixos. O segundo modelo avança a cabine, encurta o capô aparente, curva os vidros dianteiros e dá continuidade ao recorte das portas. O perfil foi comparado com a figura ortográfica 187 e a dianteira com a foto da capa do manual MY25. O resultado é uma interpretação estilizada com faróis finos ligados à grade e o escudo Conecta pequeno no centro. [Manual Volkswagen MY25](https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/my25/25B.5L1.TCR.66_Manual_de_instrucoes.pdf#page=275), [manual MY26](https://www.vw.com.br/idhub/content/dam/onehub_pkw/importers/br/literatura-de-bordo/manual-t-cross/my26/26B_5B1_TCR_66_Manual_de_instrucoes.pdf#page=273) e [Volkswagen Brasil T-Cross](https://www.vw.com.br/pt/carros/t-cross.html).

O [GLB](../public/Imagens/vitrine/conecta-suv.glb) é modelagem procedural própria em azul-aço, com 32.164 triângulos, materiais sem texturas e 866.100 bytes. A raiz continua `ConectaSUV`, eixo vertical Y, frente +Z. Os pivôs ficam em Z ±1,3255 m, com raio projetado de 0,326 m. A [cena editável](../assets/conecta-suv/conecta-suv.blend) preserva carroceria, vidro, peças do para-choque, quatro rodas, luz, câmera e animação. Os renders de frente, três quartos e perfil do segundo corte estão em `.temp/edolus-qa/cinematic-v9/conecta-suv-refined/`.

Ao entrar em Projetos, o carro aparece pequeno no ponto de fuga da estrada. A mesma pista que já atravessa o corredor serve de referência contínua enquanto ele avança. O salto e a aproximação ocorrem no mesmo percurso. O vidro se parte quando a frente chega ao plano de contato. A câmera segura o primeiro plano durante o pouso e deixa visível o carro para o próximo gesto. O relógio da chegada segue mesmo quando a rolagem para. Uma saída rápida, a volta pelo scroll e o controle Rever salto devem dar acesso ao começo da tomada.

O [vídeo de 2,50 s](../public/Imagens/showreels/conecta-suv-tunnel.mp4) é o render da cena Blender, em 1280 × 720, H.264, 60 quadros a 24 fps e sem áudio. O arquivo tem 439.275 bytes e os 60 quadros decodificaram. Na releitura do MP4, o carro está no fundo no quadro 01, aparece com as rodas suspensas no quadro 38 (1,542 s), atravessa o vidro no quadro 42 (1,708 s) e permanece em primeiro plano no quadro 57 (2,333 s). O contato com o vidro e o retorno ao repouso na cena da página seguem o teste próprio de rolagem do navegador.

## Conferência visual

- Em desktop e 320 px, conferir o visor dentro do notebook, a base apoiada, o Ponto livre durante o macro e o CTA legível.
- Em ida e volta da operação, capturar saída da placa, corpo inteiro no ápice, cruzamento do vidro e personagem contido na prova. Conferir WhatsApp e CRM separadamente.
- Em Projetos, entrar por scroll nativo, pelo link e em retorno rápido. Comparar no mesmo enquadramento o carro distante, a aproximação, o contato com vidro e o repouso. A pista mantém seu ponto de fuga. Capturar o carro de novo em 320 px.
- Em movimento reduzido, as provas e os controles continuam visíveis. A inspeção de 3D Printers e restaurante nesta rodada se limita à presença no capítulo correspondente. A direção de transição espera a gravação Solen solicitada por Daniel.

### Capturas da integração local

No par `notebook-final-before-drag.jpg` e `notebook-final-after-drag.jpg`, a estrutura mantém os quatro cantos e a prova gira no plano do visor. Teclado e trackpad ficam reconhecíveis no deck acetinado. O visor exposto no arraste tem acabamento grafite. A sombra de contato aparece de forma discreta na composição escura.

Em `notebook-pcb-forward/011.jpg` e `013.jpg`, o notebook recua. Em `015.jpg` e `018.jpg`, a placa assume o palco com o símbolo inteiro, trilhas e pontos acesos. Em `026.jpg` e `033.jpg`, o personagem avança até WhatsApp. `mascot-scroll-transfer/002.jpg` mostra a silhueta recortada pelo visor do WhatsApp. `020.jpg` mostra o personagem maior no vão. Em `028.jpg` e `029.jpg`, ele cruza a moldura e fica recortado pelo visor do CRM. Aceite visual do notebook, da troca pela placa e da transferência entre as provas nessas amostras.

Em `car-shared-road-arrival/000.jpg` e `009.jpg`, a saída da vitrine e o carro distante compartilham a estrada e o ponto de fuga. A sequência local de 38 quadros em 3,018 s também mostra a aproximação e a pose perto da câmera. Nesse corte, o vidro em `009.jpg` e `019.jpg` ainda tem opacidade que encobre a aproximação. Em `029.jpg` e `037.jpg`, a dianteira entra na área reservada à descrição e aos controles. O aceite da composição da chegada depende da conferência da nova transparência e do repouso deslocado. As capturas estão em `.temp/edolus-qa/cinematic-v9/`.
