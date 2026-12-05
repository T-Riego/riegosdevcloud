# V4 — vitrines com vídeo e símbolo Ponto em volume

03/12/2026. Owner de integração/QA: chat principal. Direção: Robson.
Código: Neo e worker de scrub. Clareza comercial: Ribeiro. Entrega local.

## Pedido e baseline

Os vídeos reais passam para as superfícies das vitrines 3D que abrem/giram em
Explicar e Construir. O conteúdo avança e retrocede com a rolagem, enquanto o
arraste gira a mesma peça. A vitrine passa a se chamar 3D Printers. ConectaSeguro
ganha outra galeria expansível com WhatsApp e Kanban reais. A vitrine inferior,
incluindo o carro, fica fora desta alteração. O miolo quadrado com duas marcas
é substituído pelo contorno do símbolo Ponto oficial, extrudido com profundidade.

Backup: `C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-03-before-v4-video-surfaces`.
Branch/base: `codex/rebranding-ponto` / `6302627`; alterações anteriores preservadas.
Arquivo oficial: `public/marca/simbolo-ponto.svg`, path e círculo, viewBox9/9/82/82.

## Critérios verificáveis

| Área | Evidência necessária |
| --- | --- |
| Ponto | Silhueta do SVG oficial, vazado e disco corretos, lados com espessura visíveis ao girar; sem a carinha/quadrado anterior |
| Superfície | Vídeo efetivamente pintado na face 3D; moldura e imagem giram/abrem juntas |
| Scrub | Avançar a página muda o instante e o quadro; voltar reverte; sem áudio automático |
| Aspecto | 9:16 nos sites, 4:3 no WhatsApp e16:9 no Kanban, sem esticar/cortar controles essenciais |
| Conecta | Duas superfícies de uma galeria expansível, com atendimento→pipeline legível e rótulo de gravação |
| Entrada | Conteúdo/CTA e fallback no HTML, sem MP4 inicial/loader bloqueante |
| Robustez | Metadata/seeked, somente o último seek, ausência de filas crescentes, troca de caso/unmount sem ressurreição tardia |
| Movimento | Continuidade ao rolar/girar, respeito a reduced motion e pausa fora/hidden; não prometer FPS sem medição |
| Navegação | Oito beats atualizados, links em poses estáveis, hero abre os sites e não o CRM |
| Escopo | Carro/vitrine inferior, dependências e originais preservados; nenhum push/deploy |

## Execução

Implementação concluída e validada localmente; resultados e limites abaixo.
Evidência local em `.temp/edolus-qa/cinematic-v4/`. As capturas V3 são baseline,
não comprovam textura/scrub ou geometria da V4. Validação de browser será separada
de testes com APIs simuladas. A demonstração com marca original preservada é
distinta da placa editorial 3D Printers da textura/pôster derivados.

## Limites de interpretação

Os vídeos são demonstrações gravadas, sem conexão a dados de clientes em tempo
real. Botões dentro deles são pixels, com CTA da RiegosDev fora da mídia.
Anonimização é feita no arquivo derivado. Tamanho de arquivo/limite de render não
medem Core Web Vitals, rede ou FPS em aparelho real. Touch físico exige dispositivo.

## Readback de desenvolvimento e correções exigidas

- Desktop CSS1440×900: engine pronta; na abertura9 elementos de vídeo, todos sem src.
- Printers com movimento normal: avanço observado7,618941s e retorno5,205061s;
  a textura muda de quadro. Expansão e drag giram imagem/moldura juntas, mantendo
  instante5,205061s. Os outros três scrubs permaneciam sem fonte.
- Restaurante: seek observado4,542324s; WhatsApp2,699267→1,913039s;
  Kanban3,056836s. Texturas pausadas e mudas, somente o caso corrente com src.
- Revisão visual encontrou face do Ponto bege (apesar da cor de material declarada),
  enquadramento acima do header durante o scroll e expansão sem centralização.
  Solicitadas correções de cap/material, bounds projetadas e faixa segura header/HUD.
- Controles manuais foram movidos para a faixa de copy. O readback mobile detectou
  player acima do viewport após clique, com áudio audível e imagem fora da tela;
  isso precisa ser corrigido e revalidado antes do aceite final.
- Movimento reduzido: nenhum src automático mesmo dentro do caso. Manual opt-in
  carregou o completo correto (20,066667s, readyState4, controls=true, muted=false).
- PT389×844 e EN320×844: sem overflow horizontal; CTA EN top655,67/bottom708,13,
  dentro do viewport; header mantém WhatsApp acessível. Touch físico não testado.
- O IAB informa prefers-reduced-motion:reduce por padrão. Para testar scrub normal
  foi usado override temporário só na aba; restaurar antes de entregar ao usuário.
- Auditoria produção:0 vulnerabilidades. SEO:16/16. Package/lock têm os mesmos
  SHA-256 do backup before-v4; nenhuma dependência nova nesta rodada.

As capturas com sufixos first/position/manual documentam defeitos intermediários;
não são aceites finais. Registrar abaixo as capturas do estado corrigido.

## Aceite final integrado

Estado corrigido, código congelado em03/12/2026. Robson concluiu o aceite criativo
local; aprovação dos founders continua separada. Ribeiro atualizou a nota de
clareza com fatos implementados e limites das gravações.

### Geometria, composição e mídia

- Ponto: paridade do SVG oficial, arco/disco separados, vazado e profundidade real.
  Normais/winding corrigidos; cap com laranja reconhecível e laterais PBR. A causa
  residual da face marrom era o gradiente preto da copy sobre a cena; largura da
  copy, scrim e pose foram ajustados. PT/EN não cruzam a marca.
- Quatro superfícies usam ajuste por quinas projetadas em faixa segura header/HUD.
  Restaurante normal, ampliado e girado; Printers, WhatsApp e Kanban ampliados
  ficaram inteiros. Expansão oculta a copy e superfície secundária; Escape recolhe.
- Último scrub Printers em dev:8,737877→5,660909s com scroll reverso; somente a
  fonte corrente, pausada/muda. JSON em scrub-readback.json. Rotação mantém frame
  e textura juntos sem mudar o tempo por si só.
- Manual: diálogo modal com vídeo único e controles nativos, foco/fechar/Escape;
  em320×844: left19/top37,98/width262/height768,02. Opt-in tocou o completo correto;
  fechar pausa e devolve foco. Manual→fechar→scroll retomou textura10,043179s,
  mantendo player completo pausado. Conecta manual tocou7,875s mudo, sem alegar som.
- Movimento reduzido do SO permanece default. Ativar animações é opt-in local;
  após ação, texturaPrinters4,886618s ativa. Reduzir movimento fica disponível.
  SaveData/2G não são contornados pelo opt-in (teste automatizado).
- Mobile320 e389 sem overflow; oferta, CTA e inspeção ampliada disponíveis.
  Hero Ponto inteiro. Em EN desktop o título permanece separado da peça.
- Overrides temporários de browser foram restaurados; entrega emPT, movimento
  ativado explicitamente na aba de conferência, sem alterar preferência do SO.

### Validação técnica e build

- 82/82 testes em14 arquivos, incluindo contratos de seek, stale events/cleanup,
  SVG/normais, fit projetado, UI/foco, preferência e caminho manual→scrub.
- ESLint, TypeScript sem incremental, sintaxe do gate e diff-check:exit0.
- SEO16/16; audit de dependências de produção:0 vulnerabilidades.
- Build Next16.5.0 passou com9 entradas estáticas e Home pré-renderizada.
- Gate HTTP4175:200, cinematic-v4,8 beats em ordem,4 pôsteres/superfícies,
  logo final oficial,5 elementosvideo sem src no HTML e hero sem canvas/video/iframe.
- HTML40.683B; gzip estimado HTML8.543B, JS referenciado208.830B e CSS20.118B.
  São estimativas locais, excluindo fontes/imagens/analytics; não são tráfego/CWV.
- Package/lock iguais ao backup before-v4. Build mais recente que as fontes runtime.
  ProjectShowcase/carro e originais preservados; sem commit/push/PR/deploy.

### Readback da versão otimizada4175

Na aba real, cinematic-v4 e zero fontes de vídeo ao abrir. Opt-in de movimento
ativouPrinters5,107353s e scroll reverso voltou a3,560572s. Expansão mostrou o quadro
inteiro. ConectaWhatsApp carregou exclusivamente seu scrub e chegou a2,268949s,
com os outros3srcnull. Nenhum erro no console da aba final. Ponto, CTA e quatro
casos presentes; prévia retornou ao hero e foi deixada aberta no sidepanel.

Capturas finais locais: production-hero.jpg, production-printers-expanded.jpg,
production-conecta-expanded.jpg; dev-hero-ponto-approved.jpg, dev-hero-en-final.jpg,
dev-tour-{bounds,expanded,drag}-final.jpg, dev-printers-expanded-final.jpg,
dev-whatsapp-expanded-final.jpg, dev-kanban-expanded-reset-final.jpg,
dev-mobile-ponto-final.jpg e dev-mobile-expanded-final.jpg.

Limites remanescentes: touch físico e benchmark controlado de CPU/rede/CWV/FPS
não foram executados; não há medição de vendas. Header transparente pode deixar
parte da copy que sai da tela visível sob ele durante a rolagem; não corta os
quadros e é observação leve para próxima revisão. Carro ficou para nova solicitação.
