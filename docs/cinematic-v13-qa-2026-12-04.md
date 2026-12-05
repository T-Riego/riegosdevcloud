# V13 — notebook local autoral, sem painel da Clip

## Steering e limite

Daniel pediu remover a marca flutuante CLIP/Lenovo by Studioclip que aparece na
esquerda do viewer. Corrigimos a premissa com transparência: a malha usada na V11
e V12 era o original hospedado no Sketchfab; marca/tela/interação eram adaptações
da RiegosDev. Nenhuma malha Blender original tinha sido modificada.

V12 está completa localmente: vídeo real saneado45.08s/pausa nos dois estados,
gutter/fit desde768px, estúdio uniforme, crédito fora do HUD, handoffPCB. Passaram
221/221testes em35arquivos,buildNext,SEO16/16,gateHTTP200/zeroMP4inicial. Não foi
publicada pois o steering de marca chegou antes do deploy. Sites segue versão7.

Snapshot dessa base validada antes de novos edits:
C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-04-before-owned-notebook-v13.
Repo/branch permanecem G:/VendingProjects/riegosdevcloud,codex/rebranding-ponto,
base6302627. Preserve o dirty anterior e todos os demais projetos/cenas.

## Diagnóstico da identificação

O src real já continha ui_infos0. A API pública do modelo informa conta basic do
autor. Root testou instância nova com ui_infos0/ui_controls0 no probe oficial,
sem máscaras/crop/injeção. DOM confirmou query0/0/ready; screenshot
.temp/edolus-qa/notebook-v12/probe-ui-minimal.png mostra que o painel e controles
continuam visíveis. Não há correção de passagem de parâmetro a fazer.

Fontes primárias consultadas:
https://sketchfab.com/developers/viewer/examples?sample=User+Annotation
https://sketchfab.com/blogs/enterprise/optimize-integration-3d-models
https://api.sketchfab.com/v3/models/84b86be7dbf142b89483a9657ea4fe8d
A documentação associa customização completa a Premium/Enterprise. Não inferir
que a conta do usuário tem esse plano nem tentar contornar a UI por recorte.

## Produção autorizada em andamento

Root informou a Daniel a substituição real por modelo local próprio, para manter
vídeo/controles e eliminar a dependência da identificação externa. Robson é owner
de assets/notebook-riegos/**,novo GLB e direção; Neo do viewer local/integração e
testes; root de QA/publicação. Podem delegar frentes delimitadas conforme as
skills e autorização anterior, preservando ownership. Analytics fora.

Contrato inicial: GLB Y-up/+Zfrente,base~3.8×2.45,origem centro base,tela separada
notebook-live-screen/UV0..1/16:9; dimensões finais devem ser pactuadas entre Neo e
Robson. Geometria deve ser construída de novo, sem baixar/reutilizar a malha do
Studioclip. Perfis finos/chanfros/teclas com legendas/trackpad/portas/dobradiças,
materiais prata acetinada e moldura grafite; sem marcas de terceiros.

Renders frontal,3/4,rasante e traseira exigidos antes de substituir o acabamento
aprovado. A estimativa de esforço do diretor é planejamento, não prazo medido.
Viewer novo compartilha o mesmo HTMLVideoElement notebook-hero, sem decoder extra;
sem iframe/SDK como fallback. Rig nativo nosso permanece como recuperação local.
Respeitar SSR/lazy/reduced-motion/save-data/aba oculta e cleanup de recursos.

## Checks e publicação

Primeiro asset autoral foi produzido proceduralmente no Blender5.2.5. Builder
assets/notebook-riegos/build_notebook.py e .blend editável preservados; só carcaça
selecionada foi exportada, sem luzes/câmeras de estúdio. Imagens embutidas são o
pôsterV12 saneado e a assinatura oficial local; sem geometria de terceiros.

Root auditou GLB2/JSON/BIN: tela única notebook-live-screen com TEXCOORD_0/UV0..1,
sem URI externa,1.924.384B,54.461tri,34primitivos. SHA256 final:
6e1a25945d59041f99fb182ea024e87463efcffda68d09c40f601c02af1ce78c.
Arquivo public/Imagens/vitrine/riegos-notebook.glb. Readback reproduzível em
.temp/edolus-qa/notebook-v13/inspect-glb.mjs e glb-readback.json.

Root viu render3/4 e rasante: perfil/chanfro/touchpad/teclado/portas plausíveis e
marcas locais corretas. Primeiros renders cortavam margens; Robson corrigiu só
câmeras de prova para incluir silhueta inteira e8% de respiro, sem alterar o GLB
congelado. Aceite inicial para integração candidata, sem presumir equivalência
do renderer web até o QA com vídeo em movimento.

## Primeiro smoke web

Neo/worker entregaram LocalNotebookViewer/renderer GLTFLoader+OrbitControls com
VideoTexture nativa do mesmo notebook-hero; sem iframe/SDK/JPEGbridge na rota.
Gates pós-paint/visibilidade/movimento/dados e fallback somente rig nosso. Focados
53GREEN,tipos/lint sem erros; WebGL/Orbit são simulados nos unitários.

Root CUA no localhost4175 confirmou source local/ready, modelo riegos-notebook,
renderFrames8→1380 e VideoTime acompanhando o vídeo, sem inversão/espelho. SDKscripts
Sketchfab0; nenhum iframe Sketchfab. O iframe chrome-extension recording é do
CUA, não do produto. Quatro sources originais continuam semsrc na hero.

Pausa estabilizou33.6531s; drag gira corpo/vidro sem seleção e sem zoom indevido;
clique curto real no hardware abre zoom, clique no fundo fecha. Inspeção mobile
também abre e mantém pausa. O zoom local do Chrome estava90%; leitura DOM1680×825
foi obtida com override compensado, sem mudar preferência do usuário. No mobile,
cliques automatizados precisaram coordenadas CSS/0.9, confirmadas por :hover antes
do clique. Falhas de alvo sem essa compensação eram da escala da automação, não
do botão do app. Usar screenshots fullPage:false para viewport rolado; clip y0
do documento pode mover o scroll e não representa a cena visível.

Capturas local-desktop/drag/zoom/1100/mobile/mobile-zoom.png demonstram o primeiro
corte. Revisão root/Robson pediu somente: receptor de sombra transparente no lugar
da grande laje cinza; slot mobile recolhido~30px acima para liberar eyebrow; pose
de repouso da inspeção recuada/centralizada para HUD em grafite edisplay inteiro.
Não exigir carcaça inteira em qualquer giro livre. GLB e filme congelados; Neo
assumiu esses ajustes focais e deve parar para recaptura antes fullsuite/build.

## Freeze e checks finais

Aceite root/Robson fechado: fundo contínuo sem laje, base mobile14px acima da
identificação, hardware inteiro em1100/900. Inspeção usa limites das malhas físicas
e centro projetado; visor desktop388→530px(+37%),comandos livres. Pontos vazios da
AABB global eram a causa da ampliação pequena na primeira correção. Recolher
restaura câmera/target anteriores. GLB e filme não mudaram nesses ajustes.

Suíte completa241/241 em37arquivos,buildNext,tipos/lint focados eSEO16/16 passaram.
Gate de produção4176 HTTP200/static,conteúdo eCTA server-side,zeroMP4inicial;
JSgzip estimado212771B/CSS22334B,sem medirLCP/INP/CLS. Relatório local em
notebook-v13/production-delivery.json. Servidor4176 encerrado após leitura.

Helper1.1.7 fez build export estático,commit/push somente no repo Sites e package
do SHA0720ac40dcc003fd4d3837a0d938a1ab050d563d. Fonte editável.Blend/builder também
acompanha o repo Sites fora de public; a hospedagem entrega apenas out/.
Archive notebook-v13/riegosdev-notebook-v13-sites.tar.gz,versão8 salva:
appgprj_6b1188db27f48191978582bdf12f7798~appgver_31be17d2f35c8191912e1071a4547569.
Arquivo salvo nativo117files/35.061.760B. Público confirmado antes do deploy.

QA do artefato em4177 após reload limpo: local/ready,riegos-notebook,VideoTexture,
quatro sources originaisnull e novo source único tocando; SDKscripts0/iframeSketchfab0.
Pausa12.5062s permaneceu estável,expansão/Escape funcionam. Screenshot artifact-final.png.
Tentativa de coletarNetworkCDP devolveu buffertruncated com0eventos: isso NÃO é prova
de ausência de chamadas. Prova afirmada limita-se a código da rota,DOM limpo eGLB
local renderizado. Aba/servidor4177 encerrados; dev4175 do usuário preservado.

TicketRobson694bd0e578ed366ca5d728304e888d83 revisado --sem-licao. Nenhuma instalação
de ferramenta,entrada de memória/learn ou GitHub original/VPS/domínio oficial.
Implantação da versão8 e resultado nativo serão registrados abaixo.

## Publicação confirmada

Versão8 implantada em04/12/2026 17:39BRT, status nativo succeeded.
Deployment appgdep_6b132504c1188191b0124d5536a2fff6;
sourceSHA0720ac40dcc003fd4d3837a0d938a1ab050d563d;
versão appgprj_6b1188db27f48191978582bdf12f7798~appgver_31be17d2f35c8191912e1071a4547569.
URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site.
Audience pública preservada. A primeira chamada retornou texto sem estrutura;
get_site_version revelou deployment_id e get_deployment_status confirmou sucesso,
sem repetir implantação. Confirmação nativa suficiente, sem visita pós-deploy.
Handoff open_in_codex solicitado para mesma URL. Dev4175 preservado; QA fechado.
