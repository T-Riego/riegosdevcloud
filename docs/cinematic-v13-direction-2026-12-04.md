# Notebook autoral V13

A abertura passa a ter um notebook modelado para a RiegosDev em Blender 5.2.5 LTS. A decisão veio do teste do visualizador anterior, que ainda exibiu o nome do modelo e os controles do fornecedor com os dois parâmetros de interface em zero. A V13 constrói a carcaça, a tela, as teclas e as cavidades por geometria própria. A foto de referência e as capturas V11 orientam espessura, brilho, chanfro e recorte do touchpad. As duas texturas são o pôster saneado do filme ConectaSeguro V12 e a assinatura RiegosDev aprovada. Nenhuma malha do modelo hospedado entrou no arquivo.

## Modelo e arquivos

- assets/notebook-riegos/build_notebook.py gera carcaça em cunha, tampa a 104°, borda grafite, teclado ABNT com Enter em L, numpad e legendas físicas, touchpad rebaixado, portas, grelhas, webcam, dobradiças e pés. Teclas, legendas, grelhas e peças inferiores ficam agrupadas por função. A plaqueta preserva a razão 1:5 da fonte oficial.
- assets/notebook-riegos/riegos-notebook.blend contém a cena editável, com as imagens empacotadas e o estúdio de conferência em coleção separada.
- public/Imagens/vitrine/riegos-notebook.glb contém somente o notebook, com 1.924.384 bytes, 54.461 triângulos, 34 primitivos e duas imagens embutidas. O arquivo é glTF 2.0, sem URIs externas, câmeras ou luzes de estúdio. SHA-256 6e1a25945d59041f99fb182ea024e87463efcffda68d09c40f601c02af1ce78c.
- Para regenerar, executar Blender em segundo plano com o script acima a partir do checkout. O script lê a plaqueta em public/marca/notebook-riegos-dev-placa.png e o pôster em public/Imagens/vitrine/conectaseguro-notebook-v12.webp. Ambos são arquivos já aprovados. A opção de linha de comando --no-render após -- exporta sem renderizar as amostras.

## Contrato da tela

A raiz é riegos-notebook, com Y para cima, +Z à frente e pivô no centro do plano de apoio da base. O visor é uma malha única notebook-live-screen, material Riegos Screen, plano de 3,632 × 2,043 unidades e proporção 16:9. O centro em glTF é (0, 1,220211, -1,292610) e a normal frontal é (0, 0,241922, 0,970296). A UV cobre as quatro quinas de 0 a 1 com v=0 no topo. O filme V12 de 45,08 s é aplicado como textura local nesse plano pelo runtime. Para a textura de vídeo no Three, conservar flipY=false conforme as UVs exportadas.

A troca é do equipamento 3D. O conteúdo do filme, a assinatura gráfica e os capítulos seguintes usam os ativos aprovados nesta montagem. O estúdio, a sombra de contato e o enquadramento do aplicativo devem ser aplicados no renderizador.

## Prova visual em Blender

As quatro vistas 1200 × 790 estão em .temp/edolus-qa/notebook-v13/robson, na série approved-*.png. As câmeras de inspeção enquadram os limites do objeto com pelo menos 8% de margem por eixo. As amostras foram geradas ao reabrir o mesmo .blend usado para exportação. O reenquadramento ocorreu só nas câmeras das capturas, sem reexportar ou transformar a geometria.

| Vista | Evidência observável |
| --- | --- |
| approved-tres-quartos.png | Proporção do equipamento inteiro, metal acetinado sob luz de área, moldura grafite, teclado e touchpad com recorte |
| approved-frente.png | Campo do visor inteiro, teclado com agrupamento numérico visível e abertura natural |
| approved-perfil-rasante.png | Chanfro contínuo, espessura da base e portas com cavidades abertas no metal |
| approved-traseira.png | Tampa fechada de metal visualmente contínua, área de dobradiça e portas do outro lado |

A auditoria binária confirmou a raiz, a tela única, os dois triângulos do plano, UVs, texturas embutidas e ausência de dependências remotas. A aprovação da geometria e do acabamento em Blender informa a integração. A leitura do brilho, a posição, o giro do conjunto, a relação do vidro com o vídeo local e a passagem para a placa-mãe devem ser confirmados nas capturas reais do Three em pose fechada e ampliada.

## Primeira conferência no navegador

Em local-desktop, local-drag, local-zoom e local-1100, o notebook local mantém os detalhes físicos e o vídeo fica preso ao vidro. O zoom deixa visíveis os rótulos e o movimento da demonstração de Planos. O teste interativo confirmou reprodução e pausa, giro do corpo, abertura por clique curto e retorno pela área de fundo. As capturas são amostras de pose.

O piso cinza retangular e sua sombra direcional interrompem o estúdio tanto no desktop quanto em local-mobile e local-mobile-zoom. A direção de acabamento pede fundo contínuo em RGB (3, 4, 6) e sombra de contato suave rente à base. Em 320 px, a base termina perto de y310 e cruza a identificação acima do título, que começa perto de y293. A composição fechada deve liberar pelo menos 12 px entre os dois elementos. No zoom desktop, a carcaça branca chega à faixa dos controles e reduz o contraste da instrução. O enquadramento de repouso deve manter o visor inteiro e a área de controles sobre grafite. O aceite dessas correções depende da recaptura no Three.

## Aceite visual da integração local

Em final-desktop, final-1100 e final-900, o equipamento aparece inteiro, o fundo permanece contínuo e o título mantém seu espaço. Final-zoom mostra ganho de aproximadamente 37% na largura projetada do visor, de 388 para 530 px na captura desktop. O cartão em trânsito no Pipeline aparece dentro da tela, com vidro e corpo inteiros e os controles sobre o grafite. Em final-mobile, a base fica cerca de 14 px acima da identificação do produto em 320 px. Em final-mobile-zoom, a tela frontal inteira cresce e os controles ficam fora da carcaça. O piso cinza saiu da fase do notebook. Final-pcb confirma a passagem para a placa-mãe e para o corredor do capítulo seguinte.

O teste de navegador da integração registrou giro solidário de corpo e vídeo, pausa estável ao sair da ampliação com Escape, expansão pelo corpo, fechamento pela área externa e saída do visualizador local depois da rolagem. No mesmo teste, a rota local abriu sem o SDK ou iframe Sketchfab. A aceitação visual cobre os viewports e as poses observadas neste conjunto.
