# V21 — bolinhas conectadas ao PCB e tipografia Outfit

Projeto principal: G:/VendingProjects/riegosdevcloud, branch codex/rebranding-ponto,
base 6302627. Backup anterior: C:/Users/danyb/Downloads/RiegosDev-local-snapshots/
2026-12-05-before-balls-fonts-v21. Alterações anteriores, inclusive InstagramLink e
lib/social de outra frente, preservadas. Referência 5173 SOMENTE LEITURA.

## Causas e contrato

O efeito anterior emitia uma esfera 60 ms após qualquer clique, independente do
gesto. Percorria uma parábola de .84 s com Z constante e sumia. O clipe autoral
de arremesso é notify, com soltura do Sinal em 2.125 s. Os demais gestos não podem
emitir o projétil viajante. A alteração deve usar o relógio do mixer e uma única
emissão por gesto, projetar a soltura real após a doca e recuar até o cap do PCB.
O impacto alimenta segmentos existentes; uma sobra pode cair e rolar no fundo.
Pool limitado, sem novo RAF, renderer, decoder ou efeito incluído no hit/bounds.
Respeitar hidden/reduced-motion/save-data e limpeza. Não se trata de simulação
Rapier nem de prova de colisões físicas gerais.

## Tipografia

Fonte original lida de public/fonts/Outfit-Variable.woff2 da referência, sem
alterá-la: 29.520 bytes, SHA256
3e985c325be867269b82657397c2ece85dc21bc03ca05ed21016d771c036a345.
Eixo wght 100–900 confirmado pelo binário. Outfit local com font-display:swap e
preload; imports antigos de Geist/Archivo removidos sem mudar dependências.
Título 600 / tracking -.045em, eyebrow 500 e CTA 500 conforme direção do Robson.
Clamps, margens, conteúdo e marca SVG preservados; licença OFL acompanha a fonte.

QA nativo inicial: família computada Outfit, peso600, fonte carregada; desktop
1440×900 e mobile320×740 sem overflow horizontal, CTA antes do HUD. Robson aprovou
tipografia nas duas amostras; composição com runtime final será revisada depois
do congelamento. Testes de SEO/experiência:5/5 em2arquivos, sem novos snapshots
ou testes artificiais de CSS. Direção detalhada em cinematic-v21-direction.

## Entrega

Mesmo Site público aberto antes da implementação: versão15,
d528dae14b1bdf0849bed54415b31cd554f7373d. Publicação final, testes de bolas e
evidências integradas serão registrados após validação. Não alegar FPS/CWV,
aparelho físico ou igualdade absoluta de raster.
