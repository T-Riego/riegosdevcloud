# Site publicado

A fonte de produção é somente `approved-site/`, copiada da página aprovada em `http://127.0.0.1:5173/`, com tema claro padrão. O manifesto registra os hashes da fonte. Os únicos acréscimos são o Instagram solicitado, metadados/autores, preservação de analytics e páginas legais estáticas.

O Next.js da raiz é o projeto Refactor Riegos Dev ainda em desenvolvimento. Não entra no container de produção. A publicação anterior que o incluiu foi incorreta.

Validação: `cd approved-site`, `npm ci`, `npm test`, `npm run build`. A imagem serve apenas `dist/` com Nginx sem privilégios, porta3000. O gate `approved-site/scripts/check-delivery.mjs` rejeita `_next`, `tc-cinematic`, `TechnologyScene` e `ImmersiveExperience`, e exige as seções/projetos da página aprovada.
