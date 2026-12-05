# V15 · Processador de fundo e primeiro mascote oficial da Riegos Dev

O processador sinaliza continuidade entre a abertura e os capítulos de produto. A placa pertence ao ambiente do corredor. Os pulsos percorrem as trilhas no tempo e continuam visíveis com a rolagem parada. O movimento por rolagem pertence ao mascote e à transição de planos. O vídeo do notebook e as vitrines do portfólio mantêm seu enquadramento e prioridade.

## Mascote oficial e autoria

Daniel confirmou que o Ponto criado pelo Thiago é o primeiro mascote oficial da Riegos Dev. A prévia do próprio mascote apresenta duas formas. Na abertura, o C laranja tem corpo espesso, verso carvão, olhos ovais claros, ponto em esfera e pés arredondados. Em ConectaSeguro, ele encolhe e assume a forma de um minicarro suspenso sobre a demonstração do CRM. Nos projetos, reaparece como C menor. A evidência está nas capturas reference-top.png, reference-transfer.png, reference-conecta-entry.png e reference-projects.png, na pasta .temp/edolus-qa/processor-mascot-v15.

O arquivo ZIP autorizado contém os recursos por hash. A auditoria comparou os bytes extraídos às entradas do ZIP.

| Recurso original | Entrada no ZIP | Uso na V15 |
| --- | --- | --- |
| duotone.glb | clone/public/645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f | GLB oficial do mascote criado pelo Thiago, preservado byte a byte em public/Imagens/vitrine/ponto-thiago.glb |
| ponto-turbo.js | clone/public/8148b8671470726f976f02810447b534afc4eff17a542b8cce984eed5e9e1b85 | Perfil do minicarro e transformação das partes portados para TypeScript |
| SceneCanvas-juk2FaRL.js | clone/public/a8d0f7a46c84279baca0c2d87775b578115876f8eb83b19b80eba38b36c20dcc | Leitura da coreografia de scroll, escala e reações. O bundle fica fora do site |

O GLB oficial de 2.615.076 bytes conserva a identidade, a malha, os materiais e os 12 clipes do arquivo original do Thiago. Ele tem 35 nós, sem imagens ou URIs externas. O material PBR usa clearcoat e specular nativos do glTF. Os clipes guardados são idle, interact, notify, connecting, connected, processing, success, error, enter, exit, look-left e look-right. Na composição atual, o companion amostra idle para repouso e interact para a reação acionada. O transporte de peças entre C e Turbo usa a progressão de scroll do host.

## Integração da peça

CreateThiagoPontoCompanion, em components/experience/thiago-ponto-companion.ts, retorna um grupo imediato. O primeiro quadro ativo carrega o GLB de forma assíncrona. O grupo fica invisível até o ativo estar pronto, e permanece vazio se houver falha. O controller recebe tempo, visibilidade, progressão do Turbo, reação, direção do olhar e modo de movimento reduzido. A posição, a escala, o scroll e o relógio ficam no palco existente. O controller aceita os planos de recorte do mesmo renderer. Dispose cancela a carga ativa e libera malhas, materiais e animador.

Em repouso, o C mantém o volume e os clipes originais. Durante o Turbo, os pés, a mão e o ponto ocupam a região das rodas, os olhos passam ao para-brisa e o corpo cede lugar à carroceria. A curva é reversível no mesmo progresso. As caixas visíveis medidas no Three são aproximadamente 1,227 × 1,043 × 0,359 para o C em repouso e 1,433 × 0,740 × 1,068 para o Turbo completo, na origem normalizada do objeto. O renderizador acolhe a diferença de proporções sem reposicionar os alvos de texto ou as provas.

## Verificação

O teste em Node usa o GLTFLoader e o Three 0.187 do projeto e o binário oficial do mascote criado pelo Thiago. Confirmou a única carga no primeiro quadro ativo, a passagem C → Turbo → C, o efeito da reação, a amostragem estática no modo reduzido, os planos de recorte e o descarte durante uma carga. Comandos e resultados estão em .temp/edolus-qa/processor-mascot-v15/robson.

O aceite da integração depende da leitura em navegador. Na sequência fechada, o notebook e os títulos devem permanecer visíveis. No capítulo ConectaSeguro, a posição do Turbo deixa as provas legíveis. A ida e a volta por rolagem mostram a mesma transformação no mesmo progresso. Com a rolagem parada, a placa continua integrada ao corredor e os pulsos continuam em movimento nos trechos visíveis. Em movimento reduzido, a peça mantém uma pose estática. A evidência do factory mede geometria e estado, e a composição final se verifica no palco real.
