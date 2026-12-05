# V19 — paridade do Ponto a partir da reconstrução local

Principal: `G:/VendingProjects/riegosdevcloud`, branch `codex/rebranding-ponto`, base6302627.
Referência SOMENTE LEITURA: `G:/VendingProjects/lp-store/riegos_dev_ponto_preview_blackblock4_chatgpt_site`,
servida por outro chat na5173. Não executar build/test/install/scripts nem alterar arquivos lá.
Snapshot de leitura em `.temp/edolus-qa/v19-review/reference`; hashes no root/reference-snapshot.json.
Backup anterior: `C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-05-before-mascot-source-v19`.

## Causa e escopo

O GLB duotone da reconstrução e ponto-thiago do principal têm o mesmo SHA256
645908de5616567083ebce5e94d683ae010760167c3f5c5d44b89fc56edd5b4f.
Não é necessário criar ou substituir o mascote. Divergem câmera, ambiente de
reflexos, pivot de enquadramento e reprodução dos clipes. V18 fazia recortes de
success/notify/interact/connected em reação de.9s; origem toca gestos completos
de3.2–4.79s com crossfade/retorno. A normalização das tracks existe na origem,
mas todos12clipes deste GLB já começam emzero: não atribuir a ela a causa sozinha.

Preservar notebook, GLBs, mídia, PCB/loop, temaV18, copyV17 e seis capítulos.
Ponto aparece no início e Turbo pertence ao notebook, com retornoC antesAtender.
Não copiar React/Three minificados, página inteira, CSS/negócio ou infraestrutura
da reconstrução. Adaptar comportamento na engine atual e preservar lifecycle.

## Integração

- Root: `ponto-studio.ts` isola câmera30graus/Z14/.1–100, hemi e diretas originais,
  quatro lightformers olhando ao zero e Cube128/HalfFloat. Captura uma vez; mesmo
  renderer, toneMappingNeutral1 só companion, câmera aplicada ao render/bounds/hit.
  Não muda câmera/viewport/luzes do notebook nem recolore seu GLB.
- Host envia ponteiro bruto/presença e palco; amortecimento fica no ator original,
  sem dupla filtragem. Sinal/Rastro auxiliares não ampliam bounds/raycast do corpo.
- Neo: factory/clipes/pivot/gestos/Turbo/bola. Robson: auditoria/direção e revisão
  das amostras. Direção e valores exatos em `cinematic-v19-direction-2026-12-05.md`.

## Provas de integração

- CompositorRED: falha real ao renderizar companion com câmera do PCB em vez de
  câmera própria. GREEN:2/2 em compositor/studio, incluindo optics/cards e descarte.
- Referência local aberta no sidepanel, observados olhar, clique e Turbo noCRM.
  Neutral/ref-turbo-crm são válidos; `ref-look-left/right` têm clipping transitório
  inválido; `ref-click` tem costura de captura e não prova pose/pixelcor.
- Ref usa Three170 e nosso projeto187; não alegar igualdade raster universal de
  cenas inteiras. Compare o ator em pose/fase/tamanho compatíveis, materiais,
  contornos, olhos, reflexo, giro e retorno. Área da doca do nosso notebook fica.

- Host/compositor/studio:45/45 focais em4arquivos. O primeiro run teve1falha por
  assert antigo sem a nova flag pointerPresent; teste agora valida ponteiro bruto
  na primeira amostra e limpeza/presença na saída/resize/zoom. Nenhum gate reduzido.
- Freshreload nativo1440×900 confirma `companionStudio=original-probe` e ready.
  Mouse esquerda/direita revela carvão/chanfro e2olhos; frame neutral isolou uma
  piscada breve, não desaparecimento. Clique com salto/esfera em arquivos early/later.
- C→Turbo→C reversível, desktopscroll500/morph1/travel.869/bounds890.8–1044.9×162.7–250.6.
  Vidro livre. Mobile390×844/scroll440/travel.936/Turbo110.3–178×398–436, inteiro
  abaixo do notebook e copy. Sem overflow na entrada; tema claro/escuro conferidos.
- Robson aprovou poses integradas. RGB candidato left[241,109,61] próximo à
  amostra oficial left[242,107,59]; variações de yaw/tempo tornam inválido exigir
  medianaRGB única. Não alteramos albedo ou exposição para forçar correspondência.
- Testes do GLB asseguram gesto inteiro→idle; a bola é mesh/finish original com
  trajetória limitada no nosso palco. Sem Rapier/colisões múltiplas idênticas ao
  Playground da referência, sem3bolas introdutórias para proteger notebook/copy.
- Viewport restaurado, mainlocal deixada aberta; nenhum servidor/processo da
  referência foi iniciado, parado ou modificado por esta rodada.

## Entrega concluída

- Suíte final:298/298 em46arquivos. Neo10/10 focais em2arquivos com GLB real,
  TypeScript/lint limpos; root lint, buildNext/TypeScript9páginas e exportSites
  também passaram. SEO16/16 e gateHTTP200, zeroMP4inicial e GLB12clipes intactos.
- Artefato final conferido em390×844, original-probe ativo/ready e console sem
  erros. Scroll440/Turbo/travel.936/bounds110.2–178.8×398–436. BadgeNext ausente,
  controles livres. O primeiro viewport solicitado foi afetado pelo zoom salvo
  dessa origem (520×1125); ajuste temporário resultou em390×844 confirmado, e
  export-mobile390.png foi substituído pela captura correta. Viewport restaurado.
- Mesmo Site público, versão14:
  https://riegosdev-experience-20261203.blackblock4.chatgpt.site
- Project:appgprj_6b1188db27f48191978582bdf12f7798
- Version:appgprj_6b1188db27f48191978582bdf12f7798~appgver_d146fc028f508191b4a02abb0a2ffdbe
- Source:b4ea31e37227581d8462fac747dbeae2d7a53bb5
- Deploy:appgdep_6b138dbec0508191a7702333ab309620, succeeded nativo.
- Archive:riegosdev-v19-sites.tar.gz, sha256:f318cae0f1be56e54c262bc02f3e89b5e1ce728393ea3ee42739312b8ab8d198.
  Mantido intacto após empacotamento até save. Fonte contém os helpers/testes finais.
- Falha de caminho relativo ao invocar prepare foi corrigida com caminho absoluto
  antes de enviar JSON ao helper. Não houve empacotamento parcial ou nova versão
  para essa tentativa. Só um pacote e publicação nesta rodada.
- QA4176/4177 próprios encerrados; dev4175 preservado. Origem5173 do outro chat
  continua somente leitura; não alteramos servidor ou arquivos. Sem dependências
  novas, GitHubpush, VPS ou gravação de memória persistente.
- Abertura no sidepanel solicitada via ferramenta, retornou queued; não é prova
  de que a aba ficou visível. Principal local foi mantido aberto para conferência.

Sem pendência de implementação/publicação nesta rodada. Igualdade literal de
raster entre páginas e físicaRapier não foi prometida nem verificada; fidelidade
do modelo, poses e acabamentos foi conferida por fonte, testes e amostras nativas.
