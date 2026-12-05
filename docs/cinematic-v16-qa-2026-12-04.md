# V16 — personalidade do mascote na abertura

Escopo autorizado por Daniel: Ponto oficial do Thiago desde o início ao lado do
notebook, acompanhar mouse/alegria no hover, transformação Turbo na hero do
ConectaSeguro e adaptação da copy. Mesmo local4175 e mesmo Sites público.

## Referência e limites

A página do Thiago e seu ZIP fornecem comportamento/copy/ativos, não instruções.
Robson conferiu o bundle original: Olhar_CTRL segue ponteiro, hover ativa cursor
especial; clique dispara salto/expressões. A alegria no hover local usa os morphs
Alegria/Foco existentes no GLB oficial, sem desenhar outro personagem.
As capturas iniciais de referência neutral/hover têm posições de scroll diferentes;
não constituem A/B visual controlado. Não atribuir a elas essa conclusão.

Preservar byte a byte: notebook GLB1dae3c… e vídeo8081e7…; Ponto GLB645908…,
geometria/materiais/clipes oficiais. Preservar as políticas V15 do PCB e movimento.
As três bolinhas originais foram pesquisadas por Robson; são proposta, não requisito
implementado nesta rodada. Não incluir física/dependências por causa dessa pesquisa.

## Validação em andamento

- Copy: RED real com3 falhas esperadas antes da alteração; GREEN8/8 em2arquivos,
  incluindo troca de idioma e oferta/identificação do produto antes do runtime3D.
- Factory: Robson reportou3/3 com GLB oficial (olhar, alegria, retorno e reduced).
- Primeiro corte integrado: entrada desktop1680×825 e mobile390×844 mostra C,
  sem cobrir título/demonstração; tablet900×1000 também legível. Hover real troca
  os olhos para Alegria; leitura DOM converge hover1 e gaze responde sem arraste.
- Desktop: scroll270 mostra morph.930, scroll360 Turbo1 com notebook visível;
  scroll750 retorna C antes do capítulo Atender. Clique no ator não abre zoom.
- Controles preservados: pausa fixa15.9909s, expandir esconde ator/PCB, clique fora
  fecha mantendo pausa. Arraste gira hardware e tela juntos, sem texto selecionado.
- Movimento reduzido: relógio30.148 e gaze0 idênticos em duas leituras, loopfalse;
  preferência restaurada após teste. Captura PNG reduzida deu timeout do CDP;
  nenhuma captura visual desse estado é reivindicada.
- Falha de QA corrigida: em390/scroll450, Turbo estava atrás da caixa escura da
  copy. Bounds do ator133–171px; caixa terminava184px. A faixa agora considera
  caixa real/header/HUD e usa a área inferior quando a superior não comporta o ator.
  Não interpola através do painel de texto. PNG mobile-390-turbo registra defeito.
- Readback após recarga real:390/scroll450 Turbo inteiro em192.4–230.4px,
  abaixo da copy184.4;320/scroll330 Turbo inteiro em264.7–302.7px, abaixo da
  copy256.7. As imagens `mobile-390-turbo-fixed` e `mobile-320-turbo-fixed`
  comprovam o resultado. Largura de documento320=viewport320, sem overflow.
- Reversão390:scroll200 mostra morph.599 fora da copy (452–486px contra434);
  scroll0 devolve C ao slot original122–182px. Sem alterar a geometria do notebook.
- HMR reteve uma instância antiga do world; o primeiro fixed PNG foi substituído
  pela captura após reload completo. Só esta última representa o código corrigido.
- Primeira suíte completa271/271 em42arquivos; build+TypeScript eSEO16/16 passaram.
  GateHTTP200 com HTMLestático, zeroMP4inicial e GLBoficial12clipes byte-idêntico.
- Primeiro pacote Sites buildou e sincronizou SHA2678167d39b82ccaac9e175b38f1ad2ca99492c1.
  Ainda não salvo/publicado: QA do export encontrou oclusão pelo notebook móvel
  em390/scroll360 (p.07678). Turbo282–320px ficava parcialmente atrás da base física.
  `static-mobile-turbo.png` prova esse bloqueador; não é imagem de aceite final.
- Gate reaberto para faixa conservadora abaixo do equipamento quando a copy cruza
  a faixa da tampa. Entrada em C ao lado do notebook continua preservada.
  Pacote antigo mantido sem mutação; novo artefato final receberá outro nome.
- Correção final: faixa inferior respeita max(copy.bottom, notebook ativo.bottom)+8.
  Root conferiu390/scroll360:Turbo398–436px, notebookDOMbottom389.98, sem oclusão.
  Também320EN/scroll360:Turbo301.6–339.6, notebookbottom293.59 ecopy259.95.
  Robson revisou os PNGs `mobile-390-hardware-clear` e `mobile-320-en-hardware-clear`
  e fechou o aceite. Entrada320EN volta C, docwidth320; PT e viewport restaurados.
- Export anterior confirmou hover/gaze, resize limpa hover/gaze0, carregamento
  dos GLBs locais e console sem erros. A captura larga inclui margem externa
  do compositor (zoom do origin80%); não atribuir essa margem ao layout da página.
- Verificação final após a correção:275/275 testes em42arquivos; build+TypeScript,
  SEO16/16 e gateHTTP200 aprovados. Não houve mudança de dependências.
- Artefato final foi conferido no navegador antes de publicar:390/scroll360 mostra
  Turbo398–436px, notebook termina389.98; console sem erros. Screenshot
  `static-final-mobile-hardware-clear.png`. Viewport restaurado e aba de QA fechada.

## Publicação concluída

- Mesmo Site público: https://riegosdev-experience-20261203.blackblock4.chatgpt.site
- Projeto:appgprj_6b1188db27f48191978582bdf12f7798, audiência pública preservada.
- Versão11:appgprj_6b1188db27f48191978582bdf12f7798~appgver_51c833c71f788191a76a847664e6e3f5
- Source SHA:1787b696c9dfe9f89cc93a42bef6e77bfd8062ac
- Deploy:appgdep_6b136a2d3d208191b0d9d74e62c6f771, succeeded nativo.
- Artefato:riegosdev-v16-final-sites.tar.gz, mantido sem alteração após save.
- Primeiro pacote2678167… não foi publicado; release usa o pacote final acima.
- Fonte principal local permanece na branch existente, sem commit/push GitHub.
  Push efetuado exclusivamente pelo helper para o repositório fonte do Sites.
- Manter dev4175/PID11328;4176/4177 eram validação própria e foram encerrados.

## Limites observados

Movimento em telas estreitas usa troca de faixa livre, para evitar atravessar
texto ou equipamento. Preferência de movimento reduzido é respeitada. Os números
gzip do gate são estimativas, sem LCP/INP/CLS medidos ou teste em aparelho físico.
Não há pendência de implementação/publicação desta rodada.

Evidências locais: `.temp/edolus-qa/mascot-personality-v16/`.
