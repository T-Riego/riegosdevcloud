# V14 · realismo do notebook autoral · 04/12/2026

## Pedido e limite

Refinar a aparência física do notebook: teclas, apoio das mãos, superfície, fundo, parafusos e ventilação. Preservar dimensões/proporções, tela, câmera, luzes, gestos, UI e filme V12 aprovados. Sem branding externo. Robson dirige e produz o ativo; Neo audita geometria/material/pipeline; root compara navegador, valida e publica no mesmo Sites público.

## Referência

Vídeo local VideoPlus__enkywebstudio_28.833_1619kbps(1080x1920).mkv, 1080×1920, 8,45s: referência de materiais e tonalidade, sem copiar proporções, marcas ou conteúdo. Frames de análise em .temp/edolus-qa/notebook-v14/reference-contact.jpg.

## Preservação

Backup integral anterior: C:/Users/danyb/Downloads/RiegosDev-local-snapshots/2026-12-04-before-notebook-realism-v14. Root G:/VendingProjects/riegosdevcloud, branch codex/rebranding-ponto, base6302627. Dev4175 do usuário preservado. Sites aberto na fonte0720ac40dcc003fd4d3837a0d938a1ab050d563d (versão8 pública).

## Diagnóstico

Neo confirmou importação linear/sRGB correta. O hardware V13 usa materiais uniformes sem mapas normal/roughness/AO; o renderer só substitui o material Screen pelo vídeo compartilhado. O ajuste deve ocorrer no ativo, mantendo a implementação runtime intacta.

## Verificações

Em andamento. Baseline browser V13 capturado em baseline/desktop-v13.png e baseline/desktop-expanded-v13.png. Comparações PBR usam mesmas poses/luzes. Auditor geométrico usa GLTFLoader/Three reais sem WebGL e não substitui QA visual.

## Gate técnico do candidato

Auditor Neo preserva matrizes dos33nós, envelope global3.799999952×2.279981726×2.853101982, base/berço/teclas/touchpad/bezel/tampa, tela3.631999969×2.042999941, centro/normal/UV e quatro cantos. Somente a profundidade das legendas acompanha a cava (até0,0043) e ventilação/pés ganham volume interno, dentro do mesmo envelope. O gate do primeiro candidato passou; validação final do metal polido pendente.

Candidato final polido: GLB c925877eb70b46a4299b46008796258341a5364fe9d589614f2bbf1021f898de,3.158.536B,56.314tri (+3,4%),36primitivas. Seis imagens embutidas, sem URI externa ou nova extensão obrigatória. Aumento de arquivo~1,23MB sobre V13; não altera decodificação do vídeo. Novos mapas normal/roughness lineares PBR, cor sRGB; comparação real WebGL ainda necessária.

## QA WebGL e regressão identificada

Local4175: GLB próprio pronto, vídeo em reprodução, sem iframe Sketchfab. Pausar mantém currentTime; expansão preserva pausa; arraste roda hardware/tela juntos sem selecionar texto; clique fora recolhe e conserva pausa. Câmera/luzes/runtime continuam byte-idênticos.

A base inferior do candidato c925877 mostra os recortes de ventilação brancos/brilhantes em WebGL, apesar de escuros no Cycles. Evidências desktop-underside-v14.png e desktop-underside-detail-v14.png. Publicação bloqueada por qualidade visual até Robson/Neo diagnosticarem e corrigirem o ativo; nenhum ajuste de luzes autorizado/necessário neste ponto. O candidato c925 está preservado para comparação.

Suite241/241,37arquivos; SEO16/16 passaram. Console dev acusa mismatch de data-ebeglcfo inserido nos vídeos por extensão externa e avisos já existentes de LCP/PCFSoftShadowMap; não há erro novo de carregamento do GLB/mapas. Não se inferiu ausência de falhas de rede apenas por console.

## Causa e correção da ventilação

Neo confirmou por GLTFLoader/Three/Raycaster54/54 slots com duas faces emY=0,079000004, ambas orientadas corretamente para baixo: teto do boolean metálico e fundo grafite coincidentes. Primeiro hit alternava44metal/10grafite; era empate de profundidade, não falha de winding ou da luz. Robson separou fundo a0,072 (folga0,007 do teto), mantendo ripas a0,065, e deu material escuro às faces internas. Novos54raios/gate e QA visual inferior pendentes.

## Responsividade preservada

Conferidos desktop, tablet900 e mobile390×844, inspeção e Escape. Sem overflow horizontal. Capturas mobile V13 e V14 têm a mesma silhueta/posição, com diferença de materiais. O enquadramento mobile390 mantém uma sobreposição preexistente da base com a sobrancelha da copy; reproduzida em V13 estática para distinguir do trabalho de material. Não houve alteração de layout/câmera nesta rodada, conforme o limite do pedido.

## Freeze e validação final

GLB1dae3c323009f0c3252049bc2ecc7d9b4c13688b5c2c64609b3cbb7d5238d151,3.159.296B,56.314tri,37primitivas,33nós,6imagens embutidas. .blend d98968f9d45fe6778235595d08d050181c2f0b760a2e00f904c7a07e2dd39933. GLTFLoader/Three preserva envelope, matrizes, partes principais, tela e UVs, vídeo/pôster e todos os módulos runtime. Novo detalhe não altera proporção do usuário.

Gate final ampliou para270raios: antes270pares coincidentes,221primeiroshit metal; depois0empates e270/270hits grafite. QA WebGL desktop-underside-fixed-v14.png aprovou slots escuros e estáveis no mesmo ângulo. Robson e root aceitaram o mesmo blob; candidato anterior permanece preservado para diagnóstico.

Suite241/241 em37arquivos, build Next e SEO16/16 aprovados, gate HTTP200 aprovado em produção local4176. HTML mantém6capítulos,5vídeos semsrc inicial e as4superfícies de provas preservadas. Nenhuma dependência instalada, TS/CSS/câmera/luzes/filme alterados. Artefato apenas3D e suas fontes editáveis.

Scope-diff compara contra o snapshot V13, não contra a base Git antiga: somente ativo/fonte/mapas e CLAUDE mudaram; as demais mudanças históricas da branch foram preservadas. Notas de direção/QA são adicionais desta rodada. Fonte Sites leva builder, gerador, PNGs e .blend fora de public; hospedagem serve somente GLB.

## Publicação concluída

Mesma audiência pública, mesmo projeto appgprj_6b1188db27f48191978582bdf12f7798. Helper Sites1.1.7 compilou/pushou exatamente a fonte5f22678dc141b5e415dcea05d320d050c8bf3f2d e empacotou117arquivos/36.300.800B. Hash do artefato sha256:d5e681c743bd1421cc676fb747427c77bd21c2b64c24e4c82219fa8fbdf9f934. GLB do out e da fonte iguais ao freeze1dae3c…. QA browser do export final aprovou abertura, expansão, reprodução e Escape; captura artifact-expanded-v14.png usa o mesmo viewport1512×743 da comparação anterior.

Sites versão9: appgprj_6b1188db27f48191978582bdf12f7798~appgver_71f04017586881919bdf747ed98ce4c0. Deploy appgdep_6b133cbe69f481918c3a0830bc129a5d retornou succeeded em04/12/2026 às19:21 de São Paulo. URL https://riegosdev-experience-20261203.blackblock4.chatgpt.site. Resultado nativo verifica publicação; não houve polling redundante. open_in_codex retornou queued para o sidepanel, sem prova de abertura visível.

Nenhum push GitHub original ou deploy VPS foi realizado. Somente o repositório vinculado do mesmo Sites foi atualizado pelo helper. Prévia4176 encerrada;4177 temporária encerrada;4175 do usuário preservada. Tabs de QA fechadas e overrides de viewport removidos.
