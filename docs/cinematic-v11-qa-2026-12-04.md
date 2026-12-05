# V11 — acabamento das arestas do notebook

## Pedido e limite

Daniel aprovou o vídeo preso ao notebook e pediu refinar tracejados no touchpad,
aro e bordas externas durante o giro. Foto de notebook real é referência de
acabamento/espessura, sem copiar identidade ou conteúdo Brown Sugar. Escopo só
notebook, sem analytics. Root coordena, Robson dirige/revisa e Neo implementa.

Repo G:/VendingProjects/riegosdevcloud, branch codex/rebranding-ponto,
HEAD63026274af6897f05ae3f6cd519b0bdf33e6cd97, dirty anterior preservado.
Backup antes da edição: C:/Users/danyb/Downloads/RiegosDev-local-snapshots/
2026-12-04-before-notebook-edge-refinement. Fonte Sites aberta antes das edições
com helper1.1.7 no SHA b2209868853103adb5ac9f558aae90a2d19086b3, versão6/public.
Mesmo projeto appgprj_6b1188db27f48191978582bdf12f7798. GitHub original/VPS fora.

## Originais e referência

G:/VendingProjects/lp-store/assets/.temp/notebook-pos1.mp4:56.666633s,628×618,
H26430fps+AAC,12.918.722B. Preservado. Root extraiu visão0–55s em5s; Robson
fez amostragem independente e quadros adjacentes. Foto original preservada em
C:/Users/danyb/AppData/Local/Temp/codex-clipboard-536c2788-76f3-430f-8346-997b538a4bdf.png.

O modelo principal segue sendo o Lenovo de Studioclip pelo Viewer oficial. Não
existe geometria original GLB/Blender local; não alegar modificação dessa malha.
Blender está disponível como ferramenta, sem necessidade de reconstruir o hardware
aprovado para corrigir amostragem do renderer. A fonte da tela continua saneada.

## Diagnóstico e prova A/B

O vídeo mostra defeitos também no deck/traseira, fora da área Screen. Aumentar o
JPEG640×360 do vídeo ou o DPR do Three nativo não resolve o renderer do iframe.
No Chrome atual, baseline localhost teve DPR.9 e canvas principal do viewer
1408×730 para1565×812CSS. O DPR.8 anterior era da rodada V10, não valor fixo atual.

Neo encontrou a orientação primária do fornecedor: transparência impede AA e pode
produzir contornos serrilhados. Fonte:
https://sketchfab.com/blogs/community/discover-our-new-embed-settings/
É orientação de2021; o getPostProcessing atual mostrou taaEnabletrue/taaTransparenttrue
nos dois modos. Por isso flags isoladas não foram aceitas como prova da correção.

Probe local criado pelo Neo em .temp/edolus-qa/notebook-v11/viewer-probe.html;
servidor root4183 read-only GET/HEAD e Range para mídia local. Cada modo recria
o iframe: alpha1 versus alpha0+sólido[6/255,9/255,13/255]. Modelo/câmera0/autospin0,
materiais e pôster iguais. Um iframe por vez; viewport1280×1050,DPR1,iframe960×720.

Primeiro par3/4 foi descartado: A ainda carregava e B mostrava frontal. Dataset
ready/ACK não garante que o frameGPU já foi apresentado. Capturas posteriores
foram conferidas visualmente e feitas pelo CUA em clip960×720 do iframe, com
câmera idêntica position[-517.4232,-335.4850,218.0826],target[-44.6221,-4.8610,28.8602].

Par válido alpha-three-quarter.png/solid-three-quarter.png: B remove o tracejado
da canaleta do touchpad e suaviza teclas/aro externo. Root e Robson conferiram
independentemente. Recortes ab-trackpad-detail.png e ab-bezel-detail.png ampliam
pixels apenas para análise, não são assets de produção. B recebeu aceite técnico;
Robson ainda exige integração sem retângulo escuro e passagem correta ao corredor.
Fundo de B medido RGB3,4,6. Z-fighting/normalmap não foram comprovados como causa.

## Implementação e validação integradas

Neo aplicou corte mínimo no adapter: transparent0 e setBackgroundfalse com cor
[6/255,9/255,13/255]. CSS faz o shell/stage acompanhar a cor efetiva #030406 só
enquanto o notebook oficial está ativo. A passagem para o processador continua
sem fade de opacidade do notebook, preservando a correção de interpenetração V10.
Vídeo, espessuras, malha, DPR, materiais físicos, poses e controles preservados.

TDD focado:1RED antes da implementação,22/22GREEN em3arquivos, tipos/lint/diffcheck
passaram. Root rodou suíte completa:210/210 em34arquivos; build Next passou,
SEO16/16. Gate HTTP de produção4176 passou:HTML200 com conteúdo/CTA e seis beats,
zero fontes MP4 iniciais,JSgzip estimado215642B eCSS22117B. Valores são estimativas
locais, não medição deLCP/INP/CLS. Relatório em notebook-v11/production-delivery.json.

CUA no localhost4175:src do viewer confirma transparent0, ready, framesACK avançam
e vídeo permanece preso. Capturas integrated-solid-hero/viewer/zoom.png; Escape
fecha expansão e Redefinir posição funciona. Durante arraste seis amostrasPNG em
giro/pose-01..06 mostram frontal/laterais/traseira,ACK4203→4259 e tempo2.934→5.986.
Há pares de frames semelhantes; não são medição deFPS nem prova de todos os ângulos.

Na passagem por scroll, notebookActivefalse e shellRGB6,9,13/stage transparente
restauram o corredor (integrated-transition.png), sem logo atravessando a tela.
Em320×800:scrollWidth320, crédito dentro do viewport; override foi restaurado.
Robson aprovou notebook/giro/zoom/cenário integrado, sem retângulo de fundo aparente.
Microtraçado fino ainda pode aparecer no touchpad em rasante; não afirmar zero
alias universal. Identificou crédito mobile sob overlay. Neo removeu somente o
véu da heroCopy em mobile/inicio/collapsed/Viewerativo, sem elevar palco ou mover
CTA. ParseCSS/diffcheck e7/7 testes do componente passaram. Recaptura
integrated-mobile-320-final.png aceita por Robson: no mesmo ROI dos glifos, máximo
RGB24,27,32→204,209,213, com crédito legível. Desktop e outros capítulos preservados.

Escopo comparado ao backup:adapter,notebook-model-viewer.css,teste do adapter,
CLAUDE.md e documentação desta rodada. Sem alteração de dependências ou demais
vitrines. Dev4175 do usuário preservado; servidor de gate4176 encerrado após leitura.

## Artefato final e publicação

Helper Sites1.1.7 compilou, fez commit/push só no repositório Sites e empacotou
SHA1a43adf350fe355f3a98ec1ef23193860d003665. Archive:
.temp/edolus-qa/notebook-v11/riegosdev-notebook-v11-sites.tar.gz,
SHA256C6BE76F03CD5212D56EA8E61B8B88B016D085041677402AD31346129ADF45BC2.

Artefato estático final servido temporariamente em4177,HTTP200. CUA confirmou
transparent0/ready/vídeoACK avançando,320semoverflow,expansão/recolhimento e crédito
legível. Primeiro PNG expanded foi capturado durante a interpolação da câmera,
de perfil estreito; não usar como pose final. artifact-mobile-expanded-settled.png
confirma frente completa após transição. Escape fecha. Em desktop, clique no fundo
do viewer expandido fecha e mantém vídeo pronto (frameACK747). Nenhum patch de
câmera foi necessário. Overrides de viewport e abas temporárias encerrados.

Audience pública/mesmoURL confirmados antes da publicação; versão remota anterior6.
Resultado da versão salva e implantação será registrado abaixo.

Publicação concluída em04/12/2026 às15:39BRT: versão7,
appgprj_6b1188db27f48191978582bdf12f7798~appgver_57719597a75881918d1d34db81f3a305.
Deployment appgdep_6b1308e05554819197341b7b69732a70, native status succeeded.
URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site,
audience pública preservada. SHA do source publicado1a43adf350fe355f3a98ec1ef23193860d003665.
Resultado nativo confirma implantação, sem sondagem posterior da URL publicada.
Helper/ticket Robson40457aa212d7eb21e064ada706845249 revisado --sem-licao.
Sem ferramentas instaladas, sem escrita de memória durável, sem GitHub original/VPS.
Servidores de QA4176/4177/4183 encerrados; dev4175 do usuário preservado.
