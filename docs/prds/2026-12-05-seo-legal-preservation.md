# Preservação de SEO e documentos legais — 05/12/2026

## Escopo e fontes

- Base histórica: `63026274af6897f05ae3f6cd519b0bdf33e6cd97`, cópia independente em `G:\VendingProjects\riegosdev-legado`, porta 4180.
- Base da correção: `origin/main` em `c6e8212fed9fd31fd44dbcd8a27ba8edfedc4c79`.
- Fonte de produção continua sendo exclusivamente `approved-site/`, a página clara aprovada da LP Store. O Next.js da raiz é o Refactor em desenvolvimento e não entra no container.
- Trabalho local em `fix/restore-legal-seo`, worktree `G:\VendingProjects\.worktrees\riegosdevcloud-seo-legal`. Prévia na porta 4182.
- Conferência de produção feita por HTTP público. Sem acesso ao Search Console ou ao fluxo de aprovação da Meta; não há afirmação sobre indexação atual, posição no Google ou aprovação de aplicativo.

## Resultado da comparação

| Item | Original | Produção antes desta correção | Correção local |
| --- | --- | --- | --- |
| Autoria | `Tiago - Riegos Dev`; descrição mencionava somente Tiago | Tiago Riêgo e Daniel Riêgo já estavam corretos no HTML da home e dos documentos; JSON-LD somente na home | Dois autores mantidos nas quatro páginas e no JSON-LD de cada página; descrição da home agora cita ambos |
| Título da home | Automação com IA e Desenvolvimento Full Stack | Alterado para Automações para atendimento | Título histórico recuperado |
| Descrições | Descrição da home e descrições próprias por documento | Home tinha descrições diferentes entre meta, Open Graph e JSON-LD; documentos estavam sem meta description | Descrições coerentes em meta/Open Graph/Twitter/JSON-LD; descrições legais originais recuperadas |
| Documentos legais | `/privacidade`, `/termos`, `/exclusao-de-dados`, links no rodapé | Conteúdo já publicado nos mesmos endereços, mas sem acesso no rodapé da home | Rodapé da home com navegação legal e documentos com retorno para a home |
| Conteúdo legal | Meta, WhatsApp, LGPD, revogação e solicitação de exclusão | Texto copiado da versão original | 92 blocos comparados com a versão histórica: 43 de Privacidade, 36 de Termos e 13 de Exclusão, sem alteração textual |
| Verificação Meta | `facebook-domain-verification` no layout | Presente na home, ausente nos documentos | Mesmo identificador preservado nas quatro páginas |
| Canonical, robots e sitemap | URLs estáveis, sitemap com quatro páginas, crawlers Meta permitidos | Presentes | Preservados; canonical e schema apontam para o endereço de cada documento |
| Google Site Verification | Configuração opcional por variável de ambiente | Suporte não transferido para o Vite; tag não encontrada na resposta pública | Suporte opcional restaurado no Vite/Docker/CI; nenhum valor inventado. O repositório não possui o secret `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` configurado |
| Analytics e UTMs | Clarity por ambiente, eventos com remoção de parâmetros sensíveis | Clarity e filtro de UTMs na home | Comportamento existente mantido; mesmo módulo leve disponível também nos documentos |

## Implementação e limites

Os documentos saíram de `public/` e passaram a ser entradas HTML do build Vite. Assim, continuam disponíveis como HTML completo, com conteúdo, metadados e links antes da execução de JavaScript, e recebem o módulo compartilhado de analytics sem carregar a aplicação 3D. As rotas públicas continuam sem extensão pelo `try_files` já existente no Nginx.

O CSS legal usa a identidade clara, fonte e logo da página aprovada. O PostCSS do Vite foi explicitamente isolado para não herdar a configuração Tailwind do Refactor no diretório pai. Nenhuma dependência nova foi adicionada.

A home mantém a arquitetura React no cliente da página aprovada. Seu conteúdo principal depende da renderização JavaScript; os metadados e JSON-LD são estáticos. Não foi introduzido SSR nem foi feita uma auditoria de desempenho/Core Web Vitals.

As páginas recuperam os textos existentes. Esta tarefa não reescreve políticas nem atesta conformidade jurídica. Alterações nos resultados de pesquisa dependem de novo rastreamento e da escolha de snippets pelo Google: [documentação oficial](https://developers.google.com/search/docs/appearance/snippet).

## Validação

- RED: seis falhas nos testes novos demonstraram as descrições ausentes, a inconsistência de Open Graph, o título alterado e os links legais ausentes no rodapé.
- GREEN: `npm test`, 21/21 testes, incluindo o filtro que retém UTMs e remove parâmetros sensíveis.
- `npm run build`: sucesso, quatro entradas HTML.
- Comparação de conteúdo com o servidor do legado: 92 blocos iguais, normalizando somente espaços de formatação HTML.
- Verificação Google opcional: tag ausente sem configuração e presente com fixture local, sem credenciais reais.
- `check-delivery.mjs` ampliado: valida tema, origem aprovada, exclusão do Refactor, URLs, descrições, autoria e verificação Meta nas quatro páginas.
- Docker build e smoke HTTP com Nginx em loopback 4183: sucesso, incluindo páginas sem extensão. Container temporário removido após a validação.
- Navegador nativo: home carregada, link do rodapé abriu Privacidade; leitura conferida no desktop e em viewport estreito de 434 px, sem overflow horizontal. Override removido ao terminar.
- Banco/Supabase: não aplicável.

## Escopo autorizado de publicação

Em 05/12/2026, foi autorizada a publicação deste pacote via PR contra `main`, revisão de código anterior ao merge, deploy e limpeza segura de branches/worktrees integradas. A renderização atual da home, o preloader, o mascote e as animações permanecem intactos. Pré-renderização/SSR da home e o estudo de SEO entre projetos ficam para outra etapa.

Este documento registra as evidências de validação local pré-publicação. A PR e o GitHub Actions registram a revisão e a publicação remota. A cópia histórica e o checkout com trabalho em andamento do Refactor devem ser preservados durante a limpeza.
