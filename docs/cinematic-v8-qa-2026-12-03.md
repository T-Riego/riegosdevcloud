# V8 — notebook, personagem, placa-mãe e carro Conecta

03/12/2026. Daniel rejeitou o resultado visual V7. Seus testes/aceites anteriores
não são aceite desta direção. Preservar fontes/copy, exceto CTAConstruir semfunção.
Root integra/QA/publica; Neo runtime; Robson direção/modelo/vídeo originais.

## Requisitos concretos

- Hero com notebook físico: carcaça/base/dobradiça/teclado/trackpad/vidro e conteúdo
  de Conecta integrado à tela, com movimento. Retirar os2postersHTML flutuantes.
- Bonequinho reconhecível, baseado no Ponto: cabeça/corpo/olhos/expressão/mãos/pés,
  compressão/salto/pouso e reação ao clique/toque. Não apenas C com íris e chassi.
- Restaurar placa-mãe, chips periféricos e trilhas: sinais percorrem as trilhas em
  loop contínuo, inclusive no scroll, enquanto processador está visível.
- Recriar a ligação espacial entre os dois sites: translação/profundidade/rotação,
  entrada→leitura→saída, além dos cinco momentos reais de cada vídeo.
- Substituir vitrine inferior CarFort/Serginho por SUVConecta vindo do túnel,
  salto/ruptura na chegada por relógio mesmo sem continuar scroll. Estado final
  legível/replay; nada de zoom de pôster ou túnel permanentemente vazio.
- Clique curto numa tela real aproxima e mantém inspeção imersiva; drag continua
  rotação, clique no mascote reage separadamente. Fechar/Escape/reset/teclado/foco.
- Preservar acessibilidade, manual, originais, PT/EN e eficiência progressiva.

## Referências realmente vistas

Clones locais em G:/VendingProjects/lp-store/assets/Soleen e cutuca_app, originais
somente leitura. Npm scripts auditados: servidor replay local sem dependências,
apenasGET/HEAD/arquivoslocais, iniciado em4180/4181 a pedido de Daniel.
Browser Solenn: câmera do canvas faz pan+zoom, não sóreveal vertical. y4162→4535:
Conversa reduz de842.7 para618.6px e desloca esquerda119→525; Celular entra de
esquerda-962→-268. Capturas solenn-live-conversa/transition/pan/phone.jpg.
Reverso recompõe a posição. Preferência de movimento emulada apenas nos clones
para observar e restaurada depois; tabs de referência fechadas.

Gravação de Daniel: VID-20261203-WA0006.mp4,23.39s; Robson auditou reação1–5s,
escala cedendo ao dispositivo6–13s e personagem na moldura14–17s.
Reel https://www.instagram.com/reel/DfiFvOpscjW/ abriu no IAB (webtext indisponível),
alvo enkywebstudio,10s. Frames corretos instagram-notebook-b.jpg7.38s e-c.jpg6.62s:
notebook físico trêsquartos, UI no vidro e café em movimento. A/D tiveram crop
incorreto da API e NÃO são evidência. Nenhum assetIG usado no produto, nenhuma
interação social/envio. Não atribuir medição defluidez/3Dreal do Reel a frames.

## Preservação e publicação

Repo G:\VendingProjects\riegosdevcloud, codex/rebranding-ponto, base6302627 dirty.
Backup: C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-03-before-v8-notebook-character.
Mesmo Site público appgprj_6b1188db27f48191978582bdf12f7798, URL
https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
Helper abriu/reconciliou antes do código em502d4089dc3fb53adef8334ec035007ad0d7fe72.
Local4175 e Sites devem receber a mesma rodada validada; domínio oficial e push
do repositório original fora do escopo. .temp/sites/riegosdev-cinematic-v5 mantido.

## Produção em andamento

Root: site-journey-pose.ts e teste. TDD REDimportausente→GREEN4/4, ESLint limpo.
Direções espelhadas, entrada z-.8/x±.15, repouso aberto.2–.82, saída z+.8/yaw±.5
com aresta/oclusão breve. Reverso/reduced/clamp/continuidade cobertos; integração
com os rigs e pixels ainda precisa ser verificada.

Robson: GLB original516468B/15216triângulos/4pivôs/semtexturasexternas, .blendeditável
em assets/conecta-suv. Clip2s/720p/48frames24fps/H264mudo546011B. Root conferiu
contatos: faróis/escudo/rodas/SUV legíveis, pneus fora do chão1.167s e passagem1.417s.
Mídia em public/Imagens/showreels/conecta-suv-tunnel.mp4; não prova integração WebGL.

Pendentes: primeirocut integrado, revisão visual em movimento, clique vsdrag,
zoom persistente, personagem e loops claramente legíveis, mobile/desktop, suíte,
build4175, artefato estático e publicação. Não medir FPS/CWV/vendas por capturas.

## Readback de integração e correções

- Notebook físico reconhecível com Kanban em playback mudo no decoder existente.
  Clique curto no vidro abre inspeção; arrastar não abre. Primeirofit enquadrava
  notebookinteiro; corrigido para vidro>80% de largura, base parcialmente fora.
  notebook-glass-inspection-final.jpg comprova leitura. Bodylock/scrollY0/Escape
  observados. O frame/beat ficam presos até fechar, sem sair ao mudar capítulo.
- Primeirocut mantinha o notebook sobre o núcleo até o boneco aparecer. Corrigido
  para notebookceder.09–.13, PCBdominante.105–.215 e morph.18–.26. Emglobal.1309,
  placa/chips/trilhas+símbolo inteiro estão visíveis (motherboard-symbol-b/c.jpg).
  Em.1636 o pulso continua na rolagem (motherboard-during-scroll.jpg).
- B/C com scrollY720 fixo diferem só no bbox[639,207,929,417] em1080x675;731pixels
  mudam≥18/255. Robson conferiu sinais em caminhos diferentes. Não é mediçãoFPS.
- Clique REAL por raycast no personagem registrado em12frames/0.834s via CDP
  screencast, ack de cada frame, interrompido depois. Corpo inteiro salta; topo
  laranja vai de149 a105px e retorna149 (44px). Olhos/mãos/pés/expressão legíveis.
  No primeirocut H2 cruzava rosto no ápice; doca deslocada90CSSpx à direita.
  H2desktop também contido em38vw, sem alterar fonte/copy, para não cruzar o núcleo.
- ChegadaSUV no browser:31frames/2.7s com scroll parado, profundidade→subida→vidro
  e repouso visível. car-arrival-contact.jpg:0.867s/1.251s/1.668s/2.533s. Robson
  deu aceite do movimento/modelo. Título novo indevido foi restaurado para
  Tecnologia que sai da tela e descrição original, conforme pedido de Daniel.
- Primeira inspeção da operação perdia o alvo e ampliava conjunto/PCB na frente.
  Corrigido para transportar notebook/WA/CRM/caso+cena até renderer e isolar face.
  Kanban e WAsecundário foram clicados: capturas kanban-targeted-inspection-final
  e whatsapp-secondary-inspection-final.jpg mostram quadros corretos e grandes.
- Último fechamento em andamento: playback mudo/pausa explícita na inspeção para
  não prender vídeoestático com legenda de scrollinoperante; esconder Brincar nesse
  modo. Remover capaSUV2D ainda mantida atrás da operação (rejeição explícita),
  deixando o carro para o payoff3D. Originais permanecem no disco.

QA final/freeze/testes/build/export/publicação ainda não concluídos nesta anotação.

## Readback final de interação

- Kanban e WhatsApp ampliam a face correta, sem PCB/capa/mascote sobre o vidro.
  Playback mudo no alvo isolado; Pausar/Reproduzir funciona sem salto de posição.
  Kanban pausado em0.8792s retomou em0.9698s. WA secundário toca sozinho, outros
  decoders pausados. Reset/Escape fecham e recuperam overflow da página.
- Drag dentro do zoom mantém inspeção. No mobile320 clique no vidro abre; scroll
  não muda beat nem fecha. Movimento reduzido começa com pôster e pede Play
  explícito, mudo, mantendo pulsos desligados.
- Bonequinho final:16frames/1.117s, rosto/mãos/pés desobstruídos durante o salto.
  Capturas character-final-reaction e character-clear-final.jpg. Robson revisou.
- Printers/restaurante:33frames na ida,26 na volta, travessia/oclusão/retorno reais;
  site-journey-forward/reverse e respectivos JSON. Robson revisou ambos.
- Mobile320×750: hero CTA termina623.7, dica começa628.8, sem interseção/overflow.
  EN termina597.1; mesma dica628.8. Só link secundário duplicado fica escondido no
  hero estreito; acesso continua no menu. Fontes/copy/controles3D preservados.
- Filme SUV alternativo abre/fecha com foco restaurado, H2641280×720/2s, muted,
  readyState4, chega ao fim sem erro. Reprodução manual não dispara áudio.
- Bloqueador encontrado na última QA: palcoSUV preto no mobile320×750, embora
  asset ready e relógio completo. Encaminhado a Neo antes de build/publicação.

Não foram medidos CWV, FPS em dispositivo físico ou impacto em conversão.

## Freeze e correção mobile confirmados

- Causa: a narrativa z2 e seu gradiente móvel cobriam o palco z1 durante Projetos.
  Neo criou faixa protegida z3/top7svh/height56svh somente nesse beat e isolou o
  cenário anterior. Câmera, modelo e tempos permanecem. Dois testes reais de
  câmera/projeção/raycast320×420.35 e1440×900 fizeram RED→GREEN.
- Root viu pixels de entrada e p0.8788/repouso: car-mobile-fixed-entry.jpg e
  car-mobile-fixed-late.jpg, sem preto/overflow. Robson conferiu: dianteira sai
  parcialmente à direita, carro reconhecível, replay abaixo. Limite da leitura
  móvel registrado, sem afirmar teste em aparelho físico.
- Clique na placa LATERAL de Printers abre exatamente a cena Personagens de anime
  em zoom, toca mudo e isola as outras placas. printers-secondary-zoom-final.jpg.
  Escape fecha, body overflow volta visible. Soma aos testes notebook/WA/CRM.
- Freeze:152/152 testes em26 arquivos, TypeScript, lint e diffcheck limpos.
- Build otimizado original passou; start4175 pronto. Gate HTTP200: seis beats,
  quatro superfícies,5cenas/3slots/1decoder por site, zero srcMP4 no HTML inicial,
  conteúdo/CTA pré-renderizados. HTML40.869B/gzipestimado8.233B, JSgzip211.058B,
  CSSgzip21.860B; estimativa de arquivos sem fontes/imagens/analytics, não CWV.
- SEO16/16. Package/lock iguais ao backup antesV8; nenhuma dependência nova.
- TicketRobson b23e2e0431921c2ff5497c4cf4c14dc6 fechado --sem-licao, sem gravar memória.

Export/artefato e publicação no mesmo Site seguem abaixo após concluir helper.

## Artefato final e encerramento de QA

Export Next passou com nove rotas. Helper oficial empacotou e sincronizou a fonte
Sites no commit df3ed8fafd7a5f408ca09f8f37c1b9b95300b503, checkout limpo.
Arquivo imutável .temp/edolus-qa/cinematic-v8/riegosdev-v8-sites.tar.gz,
SHA256 local832d034fec7d881bfbc4e148845068c9560cb138d51a95eb90e72bddba8808e2.
Save nativo criou versão4, ID exato
appgprj_6b1188db27f48191978582bdf12f7798~appgver_9b6721dcaabc819185677ed6f9ec1c5e.
Arquivo fornecido ao save tem109arquivos/31.395.840B após normalização Sites.

QA do export em4177: hero/notebook móvel, reducedtrue sem playback; opt-in UI
ativou playback Kanbanmudo. MenuProjetos levou ao SUV visível em320×750, assetready,
clockcomplete e sem overflow. Desktop1440×900: cliqueWA isolou vidro, bodylock,
playbackmudo/ready4; Escape retornou. Capturas sites-export-*.jpg. Viewport temporário
resetado. Prévia4175 otimizada aberta; portas de QA/referência encerradas.

Sem push no repositório original. Sites continua público no project_id existente.
Resultado da publicação nativa será anexado abaixo, sem polling após o publish.
Publicação nativa solicitada em03/12/2026: appgdep_6b11da3c2b608191836fc15dca64e945, versão4, statusretornado succeeded.
URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site. Aberta no painel; nenhum polling pós-publicação.
