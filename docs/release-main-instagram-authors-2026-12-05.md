# Publicação da versão local — Instagram, autores e main

O pedido de 05/12 autoriza PR contra main, revisão, merge e deploy no domínio oficial. Substitui o limite de publicação apenas no Sites das rodadas anteriores. A referência em lp-store continua fora deste release.

## Escopo e revisão

Esta PR integra a experiência Ponto que já estava desenvolvida no checkout local, incluindo mídia, temas, tipografia Outfit local e testes, além do Instagram no header da home e páginas internas. Não é uma PR apenas do ícone contra a home antiga de master. Uma worktree de release congela as fontes para preservar alterações concorrentes no checkout original.

- Instagram @riegosdev após a logo, com espaçamento responsivo, alvo de 44px, nome acessível, foco e nova aba com noopener/noreferrer. O rodapé usa o mesmo destino.
- Tiago Riêgo e Daniel Riêgo nos metadados author e no JSON-LD WebPage.
- Canonical, indexação, sitemap, Open Graph, Twitter, verificação Meta/Google e integração Clarity preservados. Data da home atualizada para a edição real de 05/12.
- Analytics mantém UTMs no page_path e continua removendo parâmetros sensíveis. O novo clique usa o evento outbound_link_clicked existente. Não transmite a campanha ao perfil externo.
- Revisados fallback sem WebGL, preferência de movimento reduzido, navegação e roteamento público/legal. Não há alterações de banco, Supabase/RLS ou pagamentos.
- Auditoria das dependências de produção sem vulnerabilidades reportadas; varredura dos arquivos candidatos não encontrou padrões de credenciais.

## main e deploy

O repositório só tinha master em 6302627. main foi criada exatamente dessa base e tornou-se padrão; o histórico anterior foi preservado. O workflow passa a validar PRs e pushes de main, com lint, testes, build, tipos, SEO, imagem Docker e gate HTTP antes do deploy.

Dockerfile versionado com Next standalone e Node 24, usuário sem privilégios e healthcheck. Build da VPS usa um arquivo Git do SHA mergeado em diretório novo: não sobrescreve o Dockerfile nem arquivos locais do checkout antigo. Clarity permanece fornecido pelo secret existente. A imagem é identificada pelo SHA; atualização start-first com rollback mantém o escopo apenas em site-oficial_web. O job confirma a revisão efetivamente aplicada.

## Validação

RED/GREEN para Instagram e dois autores. A primeira validação local passou 320 testes em 50 arquivos, lint, TypeScript, build de 9 páginas e SEO 16/16. O gate HTTP local conferiu autores, Instagram, fonte e entrega da experiência. A cópia congelada e a PR têm nova rodada completa de CI antes do merge. A aprovação artística anterior dos assets e da jornada está nos relatórios V20; este release não recria esses assets.

O sucesso do deploy e a conferência no domínio devem ser registrados no fechamento da PR/sessão, separadamente dos checks locais.

## Achados corrigidos antes do merge

A fotografia da frente V21 contém o novo contrato de soltura notify (2,125s), já documentado na direção vigente. Dois testes antigos ainda esperavam sinal em 1,2s e uma esfera em qualquer clique; foram alinhados à preparação real (a partir de 1,417s) e à ausência de duplicação. A nova suíte companion-release mantém a verificação independente de emissão única, cancelamento e gates. Fixtures tipadas agora incluem suspend e reconhecem o mesh compartilhado.

A conferência nativa encontrou o texto visual Menu empurrando os controles para fora em 390px após adicionar Instagram. O texto foi ocultado até 480px, mantendo o botão, seu nome acessível e a área clicável; o alvo de Instagram continua 44px.

Preflight remoto passou: serviço site-oficial_web com uma réplica, base antiga em master, Dockerfile local não rastreado e recursos disponíveis para build. O deploy por archive em nova pasta preserva esse arquivo e o checkout existente. Nenhum outro serviço da VPS participa da atualização.
