# RiegosDev V3 — validação local da experiência cinematográfica

Data: 02/12/2026, America/Sao_Paulo. Owner de integração/QA: chat principal.
Direção: Robson. Hipótese comercial: Ribeiro. Código: Neo e worker sob seu contrato.
Projeto: `G:\VendingProjects\riegosdevcloud`, branch `codex/rebranding-ponto`.

## Intenção e versões

Os founders Daniel e Tiago pediram uma experiência mais próxima da EDOLUS, com
cenas elaboradas e transições cinematográficas pela página inteira. Os dois MP4
fornecidos representam sites reais construídos pela equipe. Não basta acrescentar
um vídeo ao layout ou mudar apenas a rotação do mesmo objeto.

Backup anterior à V3: `C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-02-before-cinematic-v3`.
A aprovação da implementação local não representa aprovação final dos founders,
publicação ou resultado comercial. A entrega permanece local.

## Contratos de revisão

| Área | Critério observável | Evidência esperada |
| --- | --- | --- |
| Página inteira | Oito beats: início, atender, explicar, construir, Perse, restaurante, projetos e contato | Timeline pura e leitura de estado no browser |
| Elaboração | Câmera, silhueta e ambiente mudam; duas passagens com estado antes, oclusão e revelação | Capturas em fronteiras e poses diferentes |
| Leitura | Oferta e CTA no primeiro viewport; corredores entre texto e geometria | HTML HTTP e desktop/mobile |
| Marca | Logo oficial no header e assinatura grande no fechamento | SVG oficial e captura |
| Interação | Arraste real, teclado e reset; scroll vertical continua nativo | Ações no browser e testes |
| Prova | Dois casos identificados honestamente, com descrição funcional e CTA da RiegosDev | Perse 3D e tour de restaurante |
| Prévia | Teaser mudo só quando dominante; um player; pause fora/hidden/reduced/dados restritos | Estado público de mídia, testes e browser |
| Completo | Clique explícito carrega o MP4 com áudio original e controles, parando a prévia | src/modo/playback/metadata |
| Idioma | PT/EN do site; EN identifica que a demonstração original está em PT | Menu, textos e controles |
| Resiliência | Conteúdo/CTA não dependem do canvas, do MP4 ou de loader | HTML, fallback e movimento reduzido |
| Recursos | Engine dinâmica, DPR limitado, cleanup e pausa de GPU; mídia completa ausente na entrada | Testes, código e inventário do browser |
| Analytics | Sem clique fictício por autoplay, sem novo coletor/envio de propriedades | Eventos locais e testes |

## Execução

Rodada preliminar no dev 4174, antes da integração dos novos ambientes 3D:

- Oito beats e oferta explícita presentes no DOM; três elementos video sem src
  na abertura. Todos pausados. A inspeção não executou clique de WhatsApp.
- Perse em modo preview/playing com `perse-3d-preview.mp4`; restaurante continuou
  poster/idle sem src. O completo não foi solicitado automaticamente.
- Clique Assistir com som: Perse full/playing, áudio habilitado, readyState 4,
  duração 20,066667 s. Avançar ao restaurante pausou a Perse e tocou só o teaser
  do restaurante, mudo. Retornar à Perse manteve o completo pausado.
- Pausa manual do teaser do restaurante persistiu após ir e voltar ao outro caso:
  poster/paused, sem src. Nenhuma retomada sonora automática observada.
- Capturas `dev-first-layout.jpg` e `dev-first-perse.jpg` registram integração
  parcial. O cenário nelas ainda era da V2; não comprovam os novos ambientes.

Rodadas preliminares históricas; o fechamento de produção está registrado abaixo. Manter somente resultados observados
no build final, com evidência em `.temp/edolus-qa/cinematic-v3/`. As capturas da V2
continuam históricas e não comprovam o estado da V3.

Segunda rodada no dev V3 com novos ambientes:

- Oito beats corretos após rolagem dentro de cada capítulo, sem overflow observado
  em1440×900. Dois conjuntos antes/durante/depois salvos em dev-transition-*.
  Variável pública de oclusão chegou a0,996 e0,916 nas passagens; isso não mede FPS.
- Robson aprovou câmera/direção e Ribeiro aprovou oferta/prova/destinos, ambos
  condicionados ao readback do HUD fora do texto/CTA em Projetos/Contato.
- CTA hero móvel passou após ajuste: PT700px e EN776px de bottom em389×844;
  EN708px em320×844. Header de WhatsApp compacto presente; sem overflow.
- A navegação nativa revelou uma interação entre scroll-padding88px e margem64px:
  Atender/Construir paravam na oclusão de fronteira. Encaminhado ao Neo para
  compensação scoped das âncoras; a coreografia do scroll manual é preservada.
- A máscara inicialmente cobria os controles. Novo host de controles fora do
  palco e da copy foi implementado; readback final em viewport móvel foi concluído, conforme fechamento abaixo.

## Limites

Tamanho de arquivo e estimativa gzip não são bytes de visita nem Core Web Vitals.
Teto de renderização no código não garante FPS no aparelho do cliente. Capturas
estáticas comprovam composição; ações e estados comprovam controles. O IAB não
oferece dispatch de touch, portanto gesto físico só pode ser confirmado em aparelho
adequado. Hipótese de apelo e compreensão não é aumento de conversão demonstrado.
## Fechamento de produção local

- Neo executou 50 testes em9arquivos, lint e TypeScript: todos passaram. O owner
  executou build/TypeScript do Next e SEO16/16; auditoria de produção0. A última
  mudança foi só CSS para ocultar progresso móvel; rebuild e readback repetidos.
- Next16.5.0 gerou9entradas estáticas. GateHTTP200 confirmou oferta/CTA,8beats,
  posters/controles dos2cases, logo real no contato e3videos semsrc na entrada.
- Desktop1440×900: arraste real alterou orientação/ambiente; reset e teclado/Home
  responderam. Oito links nativos chegaram ao beat correto com cut=0. As duas
  travessias por scroll manual continuam com antes/oclusão/revelação documentados.
- Produção: ambos completos tocaram só por clique, readyState4/duração20,066667s,
  áudio habilitado e outro player pausado. Mudar ao projeto pausou os dois; demo
  ConectaSeguro reproduziu com os dois cases pausados. Trocar tab limpou a demo.
- Projetos/Contato: controles hidden/inert; progress ausente no contato. Capturas
  production-projects-clean.jpg e production-contact-clean.jpg comprovam leitura.
- Mobile389×844 e320×844 sem overflow. CTA EN bottom708 em320×844; PT/EN permaneceram
  acima da dobra. Progresso móvel display:none/rect0, Arraste/Reset visíveis; header
  de contato presente. Menu/Escape/foco e rótulos Demo in Portuguese conferidos.
- Emulação reduced-motion: ativo proof-perse3d, cut0, todos os vídeos pausados e
  semsrc. Setas/Home no grupo3D responderam. Emulação e viewport foram restaurados.
- Nenhum erro/warnJS observado nos fluxos de produção testados. Isso não é prova
  de ausência de todo erro possível nem de compatibilidade em aparelhos não vistos.
- Robson encerrou aceite visual local; Ribeiro encerrou parecer comercial local.
  Aprovação dos founders e resultados de venda permanecem separados. Observação
  visual não bloqueadora:07/08 pode cruzar parte de uma imagem do portfólio durante
  a rolagem; não cobre texto/CTA e foi registrado como polimento adicional possível.

## Carregamento observado e entrega

Gate final: HTML33.933B; gzip estimado HTML7.979B, CSS19.122B e scripts do markup
206.907B. Chunk opcional Three/cena595.360B, gzip estimado149.649B. Inventário após
reabertura:20recursos observados,11scripts/2CSS/1fonte/4imagens/2outros, zero vídeo
ou origem remota naquele estado. Inventário não equivale a bytes transferidos.

Relatórios: production-delivery-summary.json, production-initial-assets.json,
production-video-states.json, production-reduced-motion.json e
production-mobile-readback.json. Hashes de mídia e9arquivos de baseline preservado
em media-manifest.json e preserved-baseline.json. As dependências e lockfile
continuam idênticos ao backup V3.

Dev4174 e build otimizado4175 ficaram ativos. Aba final está no sidepanel em
http://127.0.0.1:4175/, beat início/cena ready; duplicatas de QA foram fechadas.
Sem commit, push, PR ou deploy. Não houve medição de tráfego real/CWV/FPS físico.
