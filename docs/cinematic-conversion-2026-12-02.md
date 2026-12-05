# RiegosDev: direção comercial da experiência cinematográfica

Data da revisão: 02/12/2026, America/Sao_Paulo. Owner: Ribeiro, analytics.
Escopo local: `G:\VendingProjects\riegosdevcloud`, branch `codex/rebranding-ponto`.
Founders: Daniel e Tiago. Direção criativa: Robson. Código: Neo.

## Objetivo e hipótese

Fazer um potencial cliente reconhecer a oferta, ver capacidade real e iniciar uma
conversa sobre seu negócio. A hipótese é que uma narrativa contínua de serviço,
prova e contato dê função comercial ao motion e aumente a compreensão do que a
RiegosDev entrega. Ainda não há teste com compradores ou resultado de conversão
desta versão. O trabalho local valida clareza e funcionamento, não lift de venda.

Oito segundos são uma janela proposta de teste de compreensão, não uma regra
biológica ou garantia de atenção. A animação deve deixar oferta e CTA disponíveis
desde o HTML inicial, inclusive para quem não interage com o palco.

## Inventário da evidência

| Fonte | Data / cobertura | O que sustenta | Limite |
| --- | --- | --- | --- |
| Pedido dos founders neste chat | 02/12/2026 | Dois vídeos representam sites reais construídos pela equipe; direção mais próxima da EDOLUS pela página inteira | Não fornece tráfego, vendas ou métricas dos clientes |
| `lib/content/pt-BR.ts`, `en.ts`, `CLAUDE.md` | Leitura local em 02/12/2026 | Oferta de sites, vídeos, automação/WhatsApp e software; marca e destinos existentes | Alguns textos legados não são montados na Home; não constituem prova de resultado |
| Dois MP4 fornecidos | Inspeção de Robson, contact sheets de ~0–19 s, 1 quadro/s | Identidade Perse 3D; recursos visuais de produto; tour de restaurante com cardápio e reserva | Nome do restaurante não aparece nas amostras; autoria é informada pelo founder, não auditada externamente |
| `lib/analytics.ts` e trackers | Leitura de código em 02/12/2026 | Eventos existentes e contrato local | Não foi consultado painel de produção, CRM, atribuição ou histórico de leads |
| Base Ribeiro, escopo `riegosdev/riegosdevcloud` | Consulta read-only em 02/12/2026 | Não retornou checkpoint ou lições no escopo consultado | Ausência de registro não equivale a ausência de trabalho anterior |

Sem dados atuais de aquisição ou vendas, não há denominador para calcular taxa de
conversão, custo por lead ou retorno. Campos ausentes permanecem desconhecidos.
Não montar os depoimentos/ROIs legados do dicionário sem fonte verificável.

## Referências atuais e aplicação

Consulta em 02/12/2026. Estas fontes descrevem capacidades e práticas; não medem
a popularidade de uma tendência nem o efeito de conversão na RiegosDev.

- A [EDOLUS](https://edolus.com/) é a referência visual indicada pelo founder.
  A extração textual pública nesta consulta não trouxe conteúdo legível. A direção
  de cenas e câmera usa a revisão visual do projeto por Robson e pelo owner;
  não se atribuem métricas comerciais ou de performance à referência.
- A documentação oficial [ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/)
  descreve timelines ligadas ao progresso, scrub, pinning e atualização responsiva.
  Aplicação: continuidade entre capítulos e câmera por beats com scroll nativo.
  É referência de coreografia; não exige adicionar GSAP à stack existente.
- [Lazy loading video, web.dev](https://web.dev/articles/lazy-loading-video),
  atualizado em 02/07/2026, documenta poster, preload e suporte progressivo a
  lazy loading de mídia. Aplicação: pôster no HTML e fonte de vídeo sob demanda,
  com melhoria por visibilidade quando houver intenção clara de reprodução.
  Autoplay silencioso é uma opção de tratamento, não critério obrigatório.
- [Web Vitals, web.dev](https://web.dev/articles/vitals) distingue dados de
  laboratório/campo e recomenda observar LCP, INP e CLS por dispositivo.
  Aplicação: texto/CTA independente da engine, sem reservar a experiência inteira
  para um loader. Tamanho de ZIP, build ou teto de FPS do código não são CWV.

O padrão escolhido é uma narrativa de produto com câmera contínua, explicação
concreta e prova audiovisual próxima ao serviço. A estética é hipótese de apelo;
a presença dos vídeos demonstra execução visual, não faturamento dos clientes.

## Hierarquia e copy para implementação

Robson mantém a assinatura e dirige os enquadramentos. Neo implementa os textos
nos dois dicionários tipados. A oferta deve ficar legível antes dos CTAs no primeiro
viewport e continuar disponível com engine ausente ou movimento reduzido.

| Elemento | PT-BR | EN |
| --- | --- | --- |
| Assinatura H1 | Tudo opera / em conjunto. | Everything works / together. |
| Linha categórica | Sites, automações e sistemas sob medida. | Websites, automation, and custom software. |
| Descrição hero | Criamos sites, vídeos e automações para sua empresa explicar o que faz e atender melhor. | We build websites, videos, and automations to help businesses explain what they do and serve customers better. |
| CTA principal | Conversar no WhatsApp | Chat on WhatsApp |
| CTA secundário hero | Ver sites em movimento | See websites in motion |
| Âncora do secundário | `#sites-em-movimento` | `#sites-em-movimento` |
| Título da prova | Experiências que já saíram do papel. | Ideas brought to life. |
| Apoio da prova | Do produto personalizado à reserva de uma mesa. Dois sites reais criados pela RiegosDev. | From custom products to table reservations. Two real websites built by RiegosDev. |
| Caso 1 | Perse 3D | Perse 3D |
| Caso 2 | Tour imersivo de restaurante | Immersive restaurant tour |
| Play | Ver demonstração | Watch the walkthrough |
| Pause | Pausar demonstração | Pause walkthrough |
| Reprodução completa opt-in | Assistir com som | Watch with sound |
| Idioma da demonstração | Demonstração original em português | Demo in Portuguese |
| CTA após prova | Quero um site para meu negócio | Let’s build my business website |

O CTA após a prova abre o WhatsApp oficial da RiegosDev já usado no projeto.
Os botões de WhatsApp visíveis dentro dos vídeos pertencem aos sites demonstrados;
o player não deve apresentá-los como um controle clicável do site da RiegosDev.
Não inventar URL pública, nome do restaurante, depoimento, prazo ou preço.

Manter `#projetos` e alias `#portfolio` para a vitrine existente. Os três serviços
precisam continuar identificáveis por texto, ainda que o palco use câmera e peças
mais elaboradas. A prova liga a capacidade criativa a dois usos concretos; o final
explica que o próximo passo é conversar sobre o desafio, sem simular orçamento.

## Uso dos vídeos e o que cada um prova

Informação enviada por Robson após contact sheets de aproximadamente 1 quadro/s.
Cada original tem 20,067 s, áudio AAC e legendas PT embutidas.

| Caso / origem | Tempos observados | Função da demonstração | Texto factual sugerido |
| --- | --- | --- | --- |
| Perse 3D — `(2).mp4` | 0–5 s revelação no equipamento; 6–9 s categorias; 10–13 s antes/depois do acabamento; 14–17 s processo/orçamento | Mostrar apresentação de produto, mudança de enquadramento e interação de comparação | Um catálogo de peças personalizadas ganha profundidade, detalhes e um caminho para pedir orçamento. |
| Restaurante — `(3).mp4` | 0–6 s ambientes/bar/transições; 7–13 s cardápio, vista e drinks; 14–17 s reserva e formulário | Mostrar como uma experiência imersiva conduz uma atividade local até uma ação compreensível | Ambientes, cardápio e reserva no mesmo percurso. A confirmação é encaminhada pelo WhatsApp. |

As cartelas originais de encerramento aparecem por volta de 17 s. Preservar a
montagem e o áudio completos na reprodução manual. Pôsteres e recortes podem
apresentar a experiência no contexto do layout, com indicação de demonstração.
Apoio EN contextualiza o caso; as legendas queimadas continuam em PT.

Aceite funcional de mídia: os dois casos aparecem como conteúdo próprio; controles
perceptíveis e acessíveis; pôster utilizável; no máximo um vídeo reproduzindo;
pausa ao sair da área visível/trocar de caso; nenhuma reprodução sonora automática.
Movimento reduzido mantém pôster/play manual. Não bloquear a página esperando MP4.

Decisão de implementação dos três diretores, dentro do pedido dos founders e
ainda sujeita à revisão de Daniel/Tiago: Robson prepara um teaser
silencioso de aproximadamente seis segundos por caso, separado do MP4 completo e
sem as cartelas de encerramento. Ele entra apenas quando o beat é dominante,
permitindo ver o motion antes de clicar. Pausar fora da tela, com aba oculta ou
movimento reduzido; se autoplay falhar, manter pôster e controle manual. O vídeo
completo com áudio original é opt-in pelo controle Assistir com som. Autoteaser
não gera clique ou play manual fictício. É uma escolha de apresentação aderente
ao pedido dos founders, ainda sem teste de efeito na conversão.

Em EN, indicar Demo in Portuguese e preservar a legenda PT embutida/áudio original.
Não apresentar o material como uma versão audiovisual traduzida. O texto externo
em inglês explica o caso e o próximo passo. Manter a prova curta e CTA após os
dois beats; evitar duas narrativas extensas antes de oferecer contato.

## Contrato mínimo de medição

Reutilizar `trackEvent`, `TrackedWhatsAppLink`, `PageEngagementTracker` e o evento
local `riegosdev:analytics`. Não adicionar coletor, endpoint, SDK ou transmissão.

| Ação observável | Evento existente | Propriedades mínimas |
| --- | --- | --- |
| Página montada | `page_viewed` | `page_title`, `viewport_bucket`, `referrer_domain` existentes |
| Beat de prova visto | `section_viewed` | `section_id=proof-perse3d` ou `proof-restaurant`; `time_to_view_ms` |
| Play explícito de Perse | `cta_clicked` | `cta_id=proof_perse3d_play`, `cta_location=cinematic_proof`, `destination_type=video` |
| Play explícito de restaurante | `cta_clicked` | `cta_id=proof_restaurant_play`, `cta_location=cinematic_proof`, `destination_type=video` |
| WhatsApp de Perse | `whatsapp_clicked` | `cta_id=proof_perse3d_whatsapp`, `cta_location=cinematic_proof`, `destination_type=whatsapp` |
| WhatsApp do restaurante | `whatsapp_clicked` | `cta_id=proof_restaurant_whatsapp`, `cta_location=cinematic_proof`, `destination_type=whatsapp` |

IDs devem ser estáveis entre idiomas. Um autoplay não é play explícito e não
deve fabricar clique. Não emitir evento por frame, pixel de scroll ou loop.
Replays manuais podem gerar eventos de ação; não chamá-los de visitantes únicos.

Dois limites já encontrados no código:

1. `trackEvent` entrega propriedades no CustomEvent local, mas chama Clarity com
   apenas o nome do evento. Não afirmar que os detalhes por caso/CTA chegam ao
   dashboard sem verificar esse caminho numa etapa autorizada de mensuração.
2. O tracker usa `IntersectionObserver` com threshold 0.45. Um espaçador com seis
   alturas de tela não cabe 45% no viewport. Colocar `data-section-id` no beat ou
   artigo visível e finito, preservando contagem uma vez por montagem da página.

O recebimento do evento comprova a instrumentação local. Clique no WhatsApp
comprova intenção de abrir o canal; conversa, lead aceito, proposta e venda precisam
de evidência posterior do atendimento/CRM. Não instalar esse vínculo nesta etapa.

## Experimento proposto e limites

Primeira validação exploratória, quando founders tiverem acesso ao público:
expor a primeira tela por oito segundos e depois perguntar sem indução: o que a
empresa faz, em que situação isso ajudaria o participante e o que acontece ao
clicar no CTA. Registrar respostas livres e `n` para cada pergunta. Usar cinco
participantes como rodada pequena de descoberta; não como prova estatística.

Na navegação, pedir que encontrem um exemplo de site e iniciem o contato.
Observar se entendem que os MP4 são demonstrações de trabalhos e o WhatsApp
externo é o da RiegosDev. Registrar conclusão/erro por tarefa e dispositivo.

Após publicação autorizada e com fonte de verdade disponível, a métrica primária
pode ser conversas qualificadas por visitante elegível numa janela predefinida.
Critério de qualificação precisa ser acordado (necessidade real, contato válido e
aderência à oferta). Sem identidade anônima e vínculo confirmado, eventos de
`page_viewed` não fornecem automaticamente visitantes únicos nem atribuição.

Comparação futura: mesma origem de tráfego, dispositivo e elegibilidade, variantes
alocadas antes da exposição, janela de conversão madura e regra de encerramento
prévia. Sem alocação aleatória, relatar associação. Sem amostra, continuar como
estudo exploratório. Não fixar percentual de ganho sem baseline.

Guardrails: oferta/CTA acessíveis antes da engine; mídia não afasta o contato;
redução de movimento e teclado preservados; carregamento e estabilidade medidos
em condições declaradas. Nenhum tempo de laboratório ou teste local substitui
a experiência em aparelhos e redes dos clientes.

## Handoff e critérios de aceite

- Neo recebeu os IDs/textos/âncoras e aceitou usar os eventos existentes; observará
  beats visíveis em vez de espaçadores altos. Ele é o único owner de código.
- Robson confirmou ordem Perse → restaurante, conteúdo visual e limites dos nomes.
  Ele é owner de storyboard, arquivos derivados e qualidade da prova audiovisual.
- Root integra e valida no browser, sem publicar. Esta nota não declara que todos
  os contratos já foram implementados; a verificação deve ocorrer na versão final.
- Aceite comercial local: oferta identificável, serviços concretos, dois casos
  íntegros e honestos, controles funcionais e CTA com destino consistente.
- Aceite analítico local: eventos sem conteúdo pessoal, IDs estáveis, sem clique
  fictício por autoplay e sem alegar que evento ou teste prova uma venda.

Não houve alteração de código, `.env`, integração, publicação ou memória persistente
por esta frente. Foram feitas leituras, pesquisa primária pública, coordenação entre
diretores e escrita exclusiva deste documento.

## Revisão comercial da integração V3

Revisão read-only em 02/12/2026 das capturas fornecidas pelo owner, em
`.temp/edolus-qa/cinematic-v3/`:

- `dev-polished-hero.jpg`: assinatura, oferta concreta e CTA WhatsApp legíveis;
  secundário indica sites em movimento. A logo real está no header.
- `dev-polished-perse.jpg`: nome confirmado, descrição de catálogo/artesanato,
  demonstração em contexto e CTA para um site do prospect. Sem promessa de ROI.
- `dev-polished-restaurante.jpg`: título descritivo honesto, jornada ambiente/
  cardápio/reserva e CTA da RiegosDev. Não inventa nome público do restaurante.
- `dev-polished-contato.jpg`: marca forte e destino de contato compreensível;
  a navegação de progresso sobrepõe parte do CTA final nesta versão capturada.
  O owner já solicitou correção; esta captura não comprova que ela foi concluída.
- `dev-mobile-fixed.jpg`: oferta e CTA principal aparecem no primeiro viewport
  PT de 389×844 informado pelo owner, com tratamento compacto do header.

Leitura complementar do código confirma `#sites-em-movimento`, textos PT/EN,
aviso Demo in Portuguese, IDs estáveis por caso e ambos os CTAs de prova ligados
ao `projectWhatsAppHref` oficial. `data-section-id` está no corpo finito de cada
caso, em vez do espaçador da cena. O play manual dispara `cta_clicked`; o teaser
automático não usa esse caminho. Isso confirma o contrato no código, não a
recepção de eventos em produção.

O owner relatou testes reais do teaser silencioso, full de 20 s com áudio por
clique, exclusividade e pausa persistida, além das verificações EN/320px. Ribeiro
não repetiu browser ou playback; sua revisão aqui cobre stills e leitura de código.

Parecer preliminar: estrutura aprovada para apresentação local aos founders,
condicionada à correção e readback da sobreposição no CTA final já identificada.
Não foi encontrado outro bloqueador comercial nas amostras. Isso não constitui
aprovação dos founders, teste de compreensão com compradores ou ganho de conversão.

### Encerramento do readback de produção

Ribeiro inspecionou `production-contact-clean.jpg` e
`production-projects-clean.jpg`, na mesma pasta de evidências. A captura de contato
mostra o CTA WhatsApp inteiro e livre da navegação/HUD; textos e etapas finais
permanecem legíveis. A vitrine mantém projeto, descrição e seleção identificáveis.
O bloqueador visual registrado acima está encerrado nesta versão de produção.

O arquivo `production-mobile-readback.json` registra viewport 320×844, ausência
de overflow horizontal, progresso com `display: none`/retângulo zerado, controles
de cena dentro da tela e limite inferior do CTA em aproximadamente 708px. Ribeiro
leu esse artefato; a captura dos valores e execução do browser foram do owner.

O owner também informou build estático com nove entradas, gate HTTP para oito
beats/pôsteres/logo sem fontes de vídeo iniciais, cinquenta testes, lint,
TypeScript, SEO 16/16 e auditoria de produção sem findings. Esses gates técnicos
não foram repetidos por Ribeiro e não medem entendimento ou vendas.

Parecer comercial local final: sem bloqueador aberto nas evidências revisadas.
Pronto para apresentação e avaliação de Daniel/Tiago. A aprovação dos founders,
o desempenho em tráfego real e qualquer efeito de conversão continuam pendentes
de suas próprias evidências.
