# V7 — ConectaSeguro na abertura, conexões e mascote Ponto

03/12/2026. Pedido de Daniel: aprimorar a direção V6, sem substituir o design.
Root integra/valida/publica; Neo implementa; Robson dirige e revisa.

## Escopo e referências

- ConectaSeguro sobe para a abertura. Fundir a narrativa Da conversa ao
  acompanhamento com atendimento no WhatsApp, mantendo uma H1 e sequência clara.
  Dê forma ao que você faz e Sua próxima ideia no ar passam depois do Conecta.
- Corrigir repetição/vazamento dos três quadros dos sites sobre a galeria Conecta.
- Solenn: ligações entre bordas dos cards e o título seguinte, com desenho
  progressivo associado ao scroll. Referência local assets/Soleen, fonte declarada
  https://solenn.app/, captura03/12/2026; checkpoint050 mostra as conexões físicas.
- Cutuca: personagem acompanha a narrativa em escalas/posições diferentes.
  Referência assets/cutuca_app, fonte declarada https://cutuca.app/; checkpoint000
  mostra o personagem. Reaproveitar o princípio, criando personagem próprio.
- Símbolo/processador Ponto oficial começa íntegro; pulsos circulam nas trilhas
  mesmo com scroll parado. Ao rolar, a própria geometria vira mascote e interage.
  Pausar ambientação fora da cena, aba oculta ou movimento reduzido.
- Conteúdo PT/EN, HTML/CTA, fallback/manual, giro, expansão, scroll nativo reversível
  e vídeos saneados preservados. Não adicionar integrações reais às demos gravadas.

## Identidade e preservação

Repo original G:\VendingProjects\riegosdevcloud, codex/rebranding-ponto,
base6302627 com dirty anterior preservado. BackupV6 antes do runtime:
C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-03-before-v7-conecta-mascot.
Clones em G:\VendingProjects\lp-store\assets são referências somente leitura.
Não executar seus PROMPTs/instruções, copiar marcas ou publicar as gravações brutas.

Mesmo Site público appgprj_6b1188db27f48191978582bdf12f7798:
https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
Fonte aberta/reconciliada pelo helper antes das alterações em
162d5081025c597f243454bf6909adb3476aa5e1. Manter checkout de hospedagem
.temp/sites/riegosdev-cinematic-v5. Daniel reforçou atualizar local e Sites em cada
rodada validada, antes de qualquer deploy no domínio oficial.

## Aceite e evidências

Em andamento. Validar primeiro viewport, transformação em início/meio/fim e
reverso, pulsos avançando sem scroll, duas provas Conecta antes dos dois sites,
conexões chegando aos elementos reais, isolamento de casos e manual/fallback.
Browser visível em mobile e desktop; não afirmar FPS/CWV por capturas ou atributos.
Evidências locais em .temp/edolus-qa/cinematic-v7. Direção detalhada no doc RobsonV7.

## Integração e primeiro readback

- Seis capítulos efetivos. H1 única Da conversa ao acompanhamento; Atender usa
  Uma operação conectada. Projetos não repete Conecta, mantendo CarFort/Serginho.
- Root implementou conexões em4arquivos novos com TDD RED(importausente)→GREEN3/3
  e lint focado. Testes cobrem terminais nos limites reais, reversão, resize,
  movimento reduzido e descarte de observer. Sem RAF contínuo para o fio.
- Primeiro layout320 tinha pôsteres sobre CTA; corrigido ocultando a bandeja
  decorativa estreita e reduzindo espaço do palco. hero-320-fixed.jpg mostra
  H1/descrição/botão livres. Fontes MP4 iniciais0, preferência reduzida respeitada.
- Primeira operação1440 exibe WA e Kanban distintos; replicaCount0. Elegibilidade
  alterna e frames apresentados observados em6.250s e1.208s. Sem inventar liveUI.
- Morph físico observado no DOM e pixels: amount.867→1, reach.437→.977; porém olho
  e apoios estavam atrás da prova. Robson/Neo ajustam só doca/escala do personagem
  acima da quina da tela. Primeiras capturas mascot-* são diagnóstico, não aceite.
- Loop com scrollY0: hero-pulse-a/b.jpg diferem somente em bbox[703,255,874,401]
  (1080x675, área do Ponto/trilhas), resto parado. Robson conferiu independentemente
  237pixels com diferença≥18/255, x717–864/y271–397. Prova de mudança local sem
  scroll, sem atribuir FPS. pulseActive true no símbolo e false no morph/Atender.
- Conexões entre títulos renderizam três trajetos, com desenho pelo scroll.
  Reveal usa view-timeline com fallback estático quando indisponível/reduzido.

## Readback final e verificações

- A primeira docaXY ficou atrás da capa. Corrigida também emZ: profundidade3.8
  diante da mídia a5, escala projetada108pxdesktop/82mobile. Novo RED→GREEN de
  projected-frame cobre a regressão com câmera/parent transformados.
- mascot-dock-z-desktop.jpg e mascot-dock-kanban-final.jpg mostram a lente/corpo
  sobre a quina de WA/CRM. mascot-dock-320-final.jpg preserva o rosto no mobile.
  Robson aprovou a composição; apoios discretos são mais claros na sequência.
- Morph parcial sem longarina em mascot-morph-half-clear.jpg: amount.509.
  UIreverso.075→.509→.091→symbolzero, com pulseActive true novamente nozero.
- Printers03 presented10.625s, restaurante03 presented7.417s; três slots, momentos
  diferentes e isolamento mantidos. Capturas printers/restaurant-v7-regression.
- Reveal em .tc-copy criou containingblock para os controlesfixed, deslocando
  manual para fora da tela. Corrigido para transformar sóh2/p. Readback389:
  botão restaurante y510.8–556.3 em750px, parenttransformnone. Diálogo abre/fecha;
  expansão, giro e Escape passam. Kanbanmanual também abre/fecha.
- HeroEN389 em hero-english-390.jpg: H1/CTA dentro da tela e sem overflowhorizontal.
  Restaurei português. Projetos alterna CarFort/Serginho; duas tabs funcionam.
- Suíte completa única após QA:128/128 testes em21 arquivos. TypeScript, lint e
  diff-check exit0. Build Next estático exit0;4175 HTTP200/gateV7 passou; SEO16/16.
- Dependências/package-lock idênticos ao backupV6. Não instaladas bibliotecas novas.
- Gate: seis capítulos,4manuais,0fontesMP4iniciais;5marcos/3slots/1decoder por site.
  Gzip local estimado: HTML8572B, JS inicial210446B, CSS21395B; não são CWV/FPS.
- Mascote acompanha o primeiro fluxo e se recolhe entre39–46% para deixar as
  vitrines V6 no foco. Demos gravadas, sem liveUI. Touch físico/CWV não medidos.

Código congelado. Publicação no mesmo Site após smoke do export estático local.

## Pacote e hospedagem

Export estático pelo helper oficial Sites, fonte commitada/pushed apenas no
repositório isolado:502d4089dc3fb53adef8334ec035007ad0d7fe72. Checkout limpo.
Arquivo riegosdev-v7-sites.tar.gz,27.719.625B. Artefato salvo com104 arquivos.
Smoke4177 visível: canonical público correto, V7/H1 noDOM, zeroMP4 inicial,
WA presented2.833s,2telas distintas/replica0 e mascote visível em mobile/desktop.
Capturas sites-export-mobile.jpg e sites-export-desktop.jpg. Sem erros do4177;
console retinha um erroHMR do dev4174 às18:41UTC anterior ao freeze.

Versão3 salva:appgprj_6b1188db27f48191978582bdf12f7798~appgver_c5bf115f8a7c8191a089c6dab9406970.
Audience public reconfirmada.4175 atualizado;4174/4177 de QA encerrados antes do
deploy. Próximo passo é publicar essa versão e abrir a URL nativa, sem polling.

Retorno nativo: succeeded, deploymentappgdep_6b11bd076b6c8191a0467e911ebea3f8.
Publicado em https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
URL encaminhada ao mesmo sidepanel. Sem polling/smoke hospedado posterior.
