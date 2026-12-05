# V5 — profundidade, abas com vídeo e publicação Sites

03/12/2026. Root integra/QA/publicação; Robson dirige; Neo implementa. Base V4
validada em82 testes, branch codex/rebranding-ponto, HEAD6302627 e dirty preservado.
Backup: C:\Users\danyb\Downloads\RiegosDev-local-snapshots\2026-12-03-before-v5-depth-panels-sites.

## Pedido e critérios

- Ponto começa menor, aproxima/cresce e volta ao repouso no trecho inicial,
  inclusive scroll reverso. Silhueta/cor oficiais, copy/CTA e reduced preservados.
- Duas abas laterais recebem frames do vídeo e acompanham o giro/expansão. Uma
  textura/decoder por caso; nenhum MP4 novo na abertura. Face central sem esticar.
- WhatsApp melhor aproveitado,4:3 íntegro, bezel/camadas com profundidade e balões
  sem máscaras/flare que reduzam a leitura.
- Tecnologia que sai da tela: Conecta com capa recuada + WhatsApp/Kanban nas duas
  telas, scroll/drag e mídia automática muda por elegibilidade, sem gate Assistir.
  Fallback/manual acessível, reduced/saveData/2G e limpeza de recursos.
- Tabs de projetos, CarFort/Serginho e rota de WhatsApp existentes preservadas.
- Export Next estático equivalente numa cópia sanitizada, com identidade Sites,
  fonte editável e acesso público para visualizar. Sem publicar no domínio/VPS atual.

## Publicação e identidade

Site: appgprj_6b1188db27f48191978582bdf12f7798.
Origem esperada (ainda não é comprovação de publicação):
https://riegosdev-experience-20261203.blackblock4.chatgpt.site
Checkout Sites: .temp/sites/riegosdev-cinematic-v5; manifest .openai/hosting.json,
static.directory=out. Fonte/credencial de Git tratadas pelo helper oficial.
Credenciais só em memória e stdin, sem .env/Git do projeto original na cópia.
Autoridade atual: Daniel pediu explicitamente editar, validar e publicar público.

## Execução

Em andamento. Separar validações locais, export estático, fonte salva e publicação.
Evidências serão gravadas em .temp/edolus-qa/cinematic-v5. Não inferir FPS, CWV ou
vendas a partir dos testes/capturas. Touch físico permanece fora do ambiente IAB.

## Readback inicial e correções

- Hero inicial sem MP4, versão cinematic-v5. A primeira curva de scale local não
  compensava a câmera existente e terminava gigante. Corrigida para altura projetada:
  pequeno→ápice→retorno antes da oclusão; longarina continua separada. Capturas
  hero-final-{0,peak,return,end,reverse}.jpg mostram a reversibilidade e o recuo.
- Abas laterais compartilham textura/material, data-replica-count=2 e um decoder
  por caso. Giro solidário observado e expansão segura. UVs revisadas para região
  visual. As costas no giro extremo são superfícies físicas, não outra interface.
- WhatsApp4:3 ampliado tem balões/opções inteiros e abas em profundidade, sem a
  máscara escura anterior. Um único src de caso ativo, pausado/mudo.
- Projetos: dois vídeos saneados entram por visibilidade sem gate; WhatsApp4,315→
  3,234s e Kanban4,293→3,216s ao voltar. Capa e telas distinguíveis no giro. Fontes
  superiores liberadas. Painéis genéricos da cena global foram recolhidos.
- Mobile320: sem overflow, CTA visível, abas dentro da inspeção e scrubPrinters4,970s.
- Bug de apresentação foi reproduzido: currentTime5,977/readyState4 com imagem
  ainda no frame0, atualizada só após arraste5px. O evento seeked não comprovava
  apresentação do frame no GPU. Neo corrige invalidação por frame apresentado com
  cancelamento/geração; esse caminho exige novo readback parado antes de publicar.
- Cópia Sites tem dependências instaladas; audit produção0. Findings de tooling
  do npm install não foram tratados com audit fix e não são runtime publicado.
- Tooling original passou a excluir .temp de TypeScript/ESLint para manter a cópia
  Sites independente. Nenhuma dependência do projeto original foi alterada.

Acesso Sites público confirmado, revisão2. Nenhuma versão publicada até este ponto.

## Aceite final local e export

Robson aprovou a V5 local, com os limites de ambiente abaixo. Neo congelou o código:
99/99 testes em15 arquivos, lint, tsc sem incremental, gate syntax e diff-check exit0.
Build otimizado original passou com9 entradas estáticas;4175 reiniciado e gateHTTP200.
SEO16/16 e auditoria de dependências de produção0; package/lock originais intactos.

A face laranja foi medida em capturas1080×675 de viewportCSS1440×900:91px inicial,
203px no ápice,174px no retorno e204px ao reverter ao ápice. É medida de imagem,
não benchmark de GPU. Arquivo hero-image-measurements.json contém caixas/pixels.
A longarina cobre a cena depois do recuo, sem tornar o Ponto gigante.

A correção RVFC expõe frameState/presentedTime, mas o readback isolado desses
atributos não prova pixels. No IAB oculto a composição permaneceu antiga apesar
 de document.hidden=false. Com a aba visível, pixels distintos foram confirmados
no dragão9,542s e na máquina4,667s após rolagem/parada, sem arraste extra. Esse é o
aceite visual correto; as capturas pretas de debug não são estados finais aceitos.
Não foi introduzido CanvasTexture nem um render loop contínuo como contorno.

### Export Sites

Checkout sanitizado com output:export, images.unoptimized e trailingSlash; a rota
sitemap ganhou dynamic:force-static somente nessa cópia, conforme guia instalado
Next16.5.0. Canonical/OG/sitemap/robots usam a origem Sites. Sem .env, Git original,
gravações brutas ou MP4 legado conectaseguro-demo.mp4. O código-fonte editável e
os recortes saneados foram preservados. TypeScript/ESLint originais excluem .temp.

O helper oficial fez build, commit/push no repositório do Sites e pacote:
- Commit:c940d3111fb5f6f34bb4dd44a35c52c89c9c0fe4.
- Arquivo:.temp/edolus-qa/cinematic-v5/riegosdev-v5-sites.tar.gz,27.504.528B gzip.
- Versão salva1:appgprj_6b1188db27f48191978582bdf12f7798~appgver_93109200ef308191ac16fc8a63b208a5.
- Backend recebeu96 arquivos; content hash sha256:30887c341b24ebf62f17ce89db2f54d1c8ecdedf5556444d3780ddd97b8b5b8c.
- Público confirmado novamente por get_site antes da publicação.

Gate do export HTTP200:8 beats,4 superfícies com2abas cada,2 telas de Projetos,
6 elementosvideo no HTML e0src inicial. HTML40.640B, gzip estimado8.375B;
JS referenciado210.268B e CSS18.376B gzip estimados. Não são transferência/CWV.

Teste visível do export com servidor estático Range:Printers apresentado9,583s→
6,708s ao retornar; Projetos WA5,500s/Kanban5,458s, ambos pausados/mudos. Trocar tab
paraCarFort liberou fontes; Serginho preservado. Página privacidade serviu a rota
/privacidade/. Mobile320×844 semoverflow, CTA top598,08/bottom650,54. Console semerro.
O servidor Python inicial sem Range não serviu para validar seek e foi substituído
por serve14.2.5 via cache npm do usuário, sem alterar dependências do projeto.

Fonte do pacote salva e imutável. A publicação usa essa versão exata; registrar
abaixo o retorno nativo de deploy. Não há publicação no domínio/VPS oficial nem
push no repositório original. Touch físico, FPS/CWV e resultado de vendas não medidos.


Publicação nativa Sites: appgdep_6b11924d95d48191a94559979e3164ed
Versão: appgprj_6b1188db27f48191978582bdf12f7798~appgver_93109200ef308191ac16fc8a63b208a5
Retorno: succeeded /
URL: https://riegosdev-experience-20261203.blackblock4.chatgpt.site
Visualização pública confirmada antes do deploy. Não houve polling de status; o cartão Sites acompanha a publicação. Preview4175 permanece ativo; QA4174/4176/4177 encerrados. Ticket Robson revisado sem lição persistente.
