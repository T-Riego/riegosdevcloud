# Notebook V14 · Acabamento do equipamento

A rodada melhora o material e a leitura de profundidade do notebook autoral. O vídeo enkywebstudio de 8,45 s e as evidências da V11 serviram de referência visual para o contraste entre teclas grafite, alumínio de meio-tom e touchpad. A malha continua integralmente da RiegosDev. A composição da abertura, o vídeo ConectaSeguro de 45,08 s e o renderizador do site permanecem nos contratos aprovados na V13.

## O que mudou na peça

- Alumínio. Tonalidade prateada mais neutra, com mapas de rugosidade e normal de microgrão. A primeira prova ampliada mostrou relevo forte no apoio das mãos. O corte final reduz a intensidade da normal para 0,24 e aumenta a densidade do grão. A rugosidade permanece baixa o suficiente para preservar o reflexo largo do metal.
- Teclas. Grafite neutro com microgrão discreto, parede chanfrada e topo côncavo. A silhueta de cada peça e o layout ABNT com numpad permanecem nas mesmas posições. As legendas foram assentadas no topo da tecla, deslocando-se apenas em profundidade.
- Apoio das mãos. A textura do metal e o material de vidro acetinado do touchpad respondem à luz separadamente. O contorno e o rebaixo foram preservados.
- Parte inferior. As 54 marcas de ventilação deram lugar a recortes no metal com malha recuada. Os quatro parafusos têm cabeça em aço, alojamento e encaixe Torx modelados. O contorno exterior e os pés permanecem na posição aprovada.

## Comparação

Os pares de 1200 × 790 px estão em .temp/edolus-qa/notebook-v14/robson. A comparação usa a mesma câmera, luz, exposição e postura em cada pose. A vista inferior usa iluminação dedicada de conferência nas duas versões. Os renders com prefixo v14-final correspondem ao GLB polido. As pranchas ab-visao-geral.jpg e ab-detalhes.jpg comparam as poses lado a lado. O comparativo de frente e três quartos mostra a estabilidade da silhueta e da mídia na tela. Os closes mostram a concavidade das teclas, o grão mais fino no palmrest e as cavidades e encaixes na parte inferior.

A auditoria do GLB encontrou variação 0 no envelope global, nas caixas da base, da tela, da moldura, do teclado, do touchpad e da assinatura. As coordenadas, normais e UVs da tela são idênticas às da V13. A diferença máxima de aproximadamente 0,0043 nas legendas ocorre na altura, para acompanhar o topo côncavo. O plano de vídeo continua sendo notebook-live-screen, 16:9, centro e normal preservados e v=0 no topo.

## Arquivos e reconstrução

- assets/notebook-riegos/build_notebook.py. Modelo, materiais, exportador e estúdio de conferência.
- assets/notebook-riegos/make_surface_textures.py e surface-maps/. Receita determinística e quatro PNGs PBR de 512² para alumínio e polímero. Rugosidade no canal G, metalicidade no B e normal tangente linear.
- assets/notebook-riegos/riegos-notebook.blend. Fonte com as seis imagens empacotadas, incluindo o pôster V12 e a assinatura RiegosDev.
- public/Imagens/vitrine/riegos-notebook.glb. 3.159.296 bytes, 56.314 triângulos, 37 primitivos, seis imagens embutidas, zero URIs externos. SHA-256 1dae3c323009f0c3252049bc2ecc7d9b4c13688b5c2c64609b3cbb7d5238d151.

A partir da raiz do checkout, use Python com NumPy e Pillow para gerar os mapas e Blender 5.2.5 LTS para reconstruir os dois arquivos de modelo.

    python assets/notebook-riegos/make_surface_textures.py
    blender -b --factory-startup --python-exit-code 4 --python assets/notebook-riegos/build_notebook.py -- --no-render

O builder usa os dois arquivos de marca e mídia já aprovados em public/marca/notebook-riegos-dev-placa.png e public/Imagens/vitrine/conectaseguro-notebook-v12.webp. Para gerar a comparação em uma pasta isolada, passe --output-dir depois do separador de argumentos. Os PNGs de auditoria ficam em .temp e o GLB é o único artefato de modelo servido pelo site.

## Correção da ventilação no WebGL

Na primeira captura do navegador, as 54 aberturas inferiores apareceram brancas. O teto metálico criado pelo recorte e a placa de fundo em grafite ocupavam a mesma altura de 0,079. O teste com raios confirmou a disputa de profundidade nas duas malhas. As normais estavam voltadas para baixo.

O fundo passou para 0,072 e as faces internas criadas pelo recorte receberam grafite. As ripas permanecem em 0,065. A folga entre o fundo e o teto é de 0,007 unidade do modelo. O GLB corrigido manteve o envelope, as matrizes e a tela da versão anterior. O teste de interseção no Three registrou 270 de 270 raios através das aberturas com primeiro encontro em grafite e zero pares coplanares. O render v14-ventfix-underside.png mostra as aberturas escuras sob a mesma iluminação de inspeção. A captura WebGL desktop-underside-fixed-v14.png confirma as aberturas escuras e a profundidade visível na pose inferior, sem a faixa branca observada em desktop-underside-v14.png. Aceite visual fechado para o mesmo SHA do GLB.
