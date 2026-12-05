# V6 — cenas horizontais: 3D Printers e restaurante

03/12/2026. Root integra/QA/publicação; Robson dirige e deriva pôsteres; Neo implementa.
BaseV5:99 testes, branch codex/rebranding-ponto, HEAD6302627, dirty anterior preservado.
Backup original: C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-03-before-v6-horizontal-scenes\original-local.
A pasta superior também guarda a cópia Sites V5; o original-local é a referência
correta para runtime/configs locais.

## Intenção e aceite

Daniel pediu que o scroll vertical dentro dos dois capítulos conduza cenas temporais
horizontais. Placas de trás avançam em profundidade, cruzam/sobrepõem a principal e
assumem protagonismo; a anterior sai para uma lateral. Reverter scroll desfaz o
movimento. Cinco marcos reais de cada vídeo, sem clonar o mesmo instante nas faces.

- Quadros de impressora pertencem só à impressora; restaurante só ao restaurante,
  inclusive nas fronteiras, giro e expansão. As fotos do usuário evidenciam o
  vazamento Printers atrás do restaurante e a pilha temporalmente repetida.
- Travessia visível no eixoX com mudança deZ/protagonismo; não basta trocar imagem
  em abas fixas. Preservar9:16, limites de header/HUD e leitura em320/390/desktop.
- Vídeo vivo no quadro de foco, pôsteres de momentos diferentes nas placas em
  espera/retirada, conforme o contrato implementado. Zero MP4 inicial e sem áudio
  automático. Redução/economia, manual, giro/reset e cleanup preservados.
- Ponto, ConectaSeguro superior/inferior, outras tabs e conteúdo fora dos dois
  capítulos não entram nesta refatoração.

## Fonte e publicação

Dez pôsteres novos em public/Imagens/showreels/scenes,215.348B, derivados dos scrub
MP4s saneados V4, sem alterar originais. Direção/tempos em cinematic-v6-direction.
Mesmo Site público:appgprj_6b1188db27f48191978582bdf12f7798,
https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
Fonte Sites aberta pelo helper e reconciliada noSHA c940d3111fb5f6f34bb4dd44a35c52c89c9c0fe4.
Não criar novoSite nem alterar público/domínio oficial. Root empacota a cópia
.temp/sites/riegosdev-cinematic-v5 após o freeze e atualiza a versão publicada.

## Execução e limites

Evidências .temp/edolus-qa/cinematic-v6. Browser visível para evitar
congelamento de composição observado no IAB oculto da V5; atributos/tempos sozinhos
não provam pixels. Testar entrada, metade de travessia, placa seguinte, reverso,
giro e expansão nos dois vídeos. Não medir FPS/CWV ou vendas por esses registros.

## Readback local concluído

- Mobile389 e320CSS: Printers percorreu os cinco momentos. Crossover02→03 mostra
  dragão e acabamento diferentes; reverso recupera02. Restaurante alterna entrada,
  salão e cardápio, sobrepondo a próxima tela; retorno recupera o salão.
- Um decoder por caso, vídeos pausados/mudos; apenas as placas do próprio caso.
  Atributos de progresso/tempos foram cruzados com pixels, não usados isoladamente.
- Expansão, giro/retorno e manual foram verificados. Em320, Assistir com som abre
  e fecha o diálogo. Preferência de movimento reduzido respeitada; opt-in via UI.
- O primeiro QA revelou pilar sobre Printers e copy cobrindo o palco. Corrigidos
  somente nesses dois capítulos: pilar próximo oculto; palco mobile opaco entre
  7–63svh, face principal maior e acesso manual abaixo da faixa. Capturas finais:
  printers-320-final-mid.jpg, restaurant-320-final-mid.jpg,
  restaurant-320-final-crossing.jpg, restaurant-desktop-normal-final.jpg.
- Desktop1440x900: título/controles e placas do restaurante em profundidades
  distintas. Robson aprovou as quatro capturas finais no documento de direção.
- Build Next local exit0, home4175 HTTP200, gate de entrega V6 passou: cinco cenas,
  três slots/um decoder por site, zero fontes MP4 iniciais. SEO16/16.
- Gzip estimado do build: HTML8837B, JS inicial210260B, CSS20853B. Não são CWV,
  taxa de quadros, transferência medida nem teste em aparelho físico.
- Vitest agora ignora .temp/**, impedindo descobrir outra cópia React/testes Sites.
  .temp/sites/ ignorado no Git. Não foram adicionadas dependências nesta rodada.

Suíte completa após QA:113/113 testes em17 arquivos. Lint, TypeScript, sintaxe do
gate e diff-check exit0. Código congelado. Nenhuma dependência adicionada.
Export/push pelo helper oficial Sites:162d5081025c597f243454bf6909adb3476aa5e1,
checkout limpo. Arquivo riegosdev-v6-sites.tar.gz,27.723.381B, derivado desseSHA.
Depois de publicar, não haverá polling automático do hospedado.

Smoke do artefato exportado4177 concluído: canonical público correto, V6 no DOM,
zero fontes MP4 iniciais; Printers desktop e restaurante389 móvel exibem travessia,
frames apresentados e isolamento. Console sem erros. Capturas sites-export-*.
Servidor com HTTP Range para seek, usando serve14.2.5 temporário do cache npm.
Versão Sites2 salva: appgprj_6b1188db27f48191978582bdf12f7798~appgver_6169e7b8e0248191a82e72213e628460.
Audience public confirmada antes do deploy. Portal/domain original fora de escopo.

Publicação nativa concluída com status succeeded:
appgdep_6b11a1aaebc8819180bdb07bcf310055.
URL: https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
4175 atualizado; QA4174/4177 encerrado. Link devolvido e aberto no sidepanel.
Sem polling ou afirmação de smoke hospedado após a publicação.
