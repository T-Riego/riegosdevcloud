# V17 — volume, trajetória e copy confirmada

Fonte: logo1.mp4 fornecido por Daniel,30.20s/1676×1002/30fps com AAC48k stereo.
Imagem é referência da página do Thiago; a narração de Daniel orienta a mudança.
Robson usou ASR local small/base e recortes, sem upload externo. Não é escuta
humana; termos incertos ficaram explicitamente separados na nota de direção.

Escopo: Coficial com profundidade mais legível, Turbo avançando em direção ao
display do notebook e retornando C antes de Atender; copy exata do screenshot,
com a frase Sob medida preservada após a explicação e junto aos botões.

## Contratos preservados

- GLBoficial SHA645908de…, notebook SHA1dae3c… e filme SHA8081e71d… intactos.
- Notebook aceita somente getterreadonly dos4cantos projetados do vidro; sem
  alteração de pose/fit/câmera/luzes/material/gestos ou reprodução do filme.
- Um relógio/renderer existente por palco; sem dependências, renderers ou RAFs novos.
- Entrada, hover/Alegria, redução de movimento, hidden/saveData e fundos preservados.
- Mesmo local4175/PID11328 e mesmo Site público; sem operações GitHub/VPS.

## RED/GREEN e revisão inicial

- Copy:3falhas esperadas RED, depois8/8GREEN emv3/v7, incluindo o idioma e a
  ordem de leitura explicação→apoio. Descrição PT exatamente igual ao print.
- Robson factory4/4; Neo reporta77/77 focais+TypeScript+lint; fullsuite final pendente.
- Desktop1866×978: C3/4 revela carvão. Scroll380/p.0635:Turbo201.7px de largura,
  travel.022/depth8.031/x969.6. Scroll570/p.09527:Turbo156.3px, travel.961,
  depth9.346/x1290.6, bottom256.5 antes do aro local266. Trajetória visível.
- Arraste do notebook altera o aro projetado e o Turbo acompanha; filme continua,
  seleção vazia e inspeção permanece recolhida. Scroll820/p.137 voltaC/travel0/depth8.
- Mobile390:copy completa/apoio/CTA separados do equipamento. Em405/p.0864 Turbo
  fica inteiro abaixo do notebook, top398/bottom436 contra notebookDOMbottom390.
- Mobile320EN revelou CTA atrás do HUD. Root ajustou respiro/entrelinha nesse
  viewport curto e deixou a dica visual do HUD em formato SR-only só na hero
  recolhida; a instrução acessível e os botões permanecem. Readback final:
  CTA bottom618.72/HUDtop634.44, folga15.72px; docwidth320, sem overflow.
  PNGmobile-320-en-spacing-fixed substituído pela captura final com a folga.
- Largura intermediária real1000×1111:CTA bottom838.61/HUDtop1047.12, legível;
  PNGtablet-entry. Português e viewport restaurados após a conferência.
- Primeiro readback mobile usava instância HMR anterior ao delta22:59:44. Após
  recarga real e reaplicação da emulação,390/scroll450/p.095972 chegaX152.4,
  bounds115.3–180.4/Y398–436, travel.972/depth9.360; entradaX46.8. O movimento
  mobile também avança. Prova final:mobile-390-travel-near-fresh.png.
  A navegação recarregou o viewport; o primeiro arquivo de mesmo nome foi
  substituído pela imagem cuja leitura confirma390×844, não pela tela larga.
- Chrome dev mostrou aviso de hidratação com atributos data-ebeglcfo extras nos
  vídeos, compatível com injeção de extensão. Não mascarar erro com suppressHydration.
  Há avisos prévios de poster/LCP e PCFSoftShadowMap no engine. Nenhuma exceção
  fatal de runtime observada. Conferir export final separadamente.

## Verificações de entrega

- Suíte final280/280 em42arquivos. O primeiro run teve1falha no matcher de texto
  contínuo após destacar ConectaSeguro com strong; teste passou a conferir a frase
  completa no parágrafo acessível. Nenhuma alteração do produto foi necessária.
- Build principal e export Sites:Next/TypeScript/9páginas estáticas aprovados.
- SEO16/16 e gateHTTP200 com copy exata, apoio na ordem correta, GLB12clipes e
  zeroMP4inicial. O gate também passou a normalizar as tags para conferir texto
  sem confundir strong com alteração da copy; reexecutado com sucesso.
- Primeiro pacote5f1d522… foi supersedido antes de save/deploy somente para incluir
  a correção do script de verificação. Inputs do build/public ficaram idênticos;
  o segundo empacotamento reaproveita o build aprovado. Não altera JS/CSS/GLBs/mídia.

- Export final conferido no browser:entradaC e notebook próprios, copy exata com
  brandemstrong e apoio;390/scroll450 TurboX152.4/Y398–436/travel.972/depth9.360,
  inteiro abaixo do equipamento. Console do export sem erros. A rolagem inicial
  foi além do destino, e a imagem static-mobile-travel-near foi substituída pela
  captura validada em450/formTurbo/travel>.9. Não confundir as amostras transitórias.
- Viewport restaurado e aba própria de QA fechada.4176 de produção foi encerrado.

Evidências em `.temp/edolus-qa/v17-review/`; notas com tempos em
`docs/cinematic-v17-direction-2026-12-04.md`.

## Publicação concluída

- Mesmo Site público:https://riegosdev-experience-20261203.blackblock4.chatgpt.site
- Project:appgprj_6b1188db27f48191978582bdf12f7798, audiência pública preservada.
- Versão12:appgprj_6b1188db27f48191978582bdf12f7798~appgver_5f4b81669d288191a12551c987a1ef3b
- Source:c15bfff75195a6ba4439116b316040ad07fc7fb2
- Deploy:appgdep_6b1375314e588191b8871ac194f0b603, succeeded nativo.
- Artefato:riegosdev-v17-final-sites.tar.gz, mantido sem alteração após save.
- Primeiro pacote5f1d522… não foi salvo/publicado; final inclui gate normalizado.
- Nenhum push GitHub/VPS. Helper sincronizou somente a fonte do mesmo Sites.
- Captura logo1 e transcrições ASR não foram para public nem para o Sites.
- Nenhuma dependência ou ferramenta nova instalada. Dev4175PID11328preservado;
  servidores próprios4176/4177 e aba temporária de QA encerrados.
- Solicitação de abertura no sidepanel retornou queued; não prova visibilidade.

Limites:ASR automático com termos incertos documentados; nenhuma afirmação de
escuta humana ou novo efeito foi inferida desses termos. Poses nativas e export
foram conferidos sem throttling; não há mediçãoLCP/INP/CLS ou aparelho físico.
Não há pendência de implementação/publicação desta rodada.
