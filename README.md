# SGPet – Sistema de Gestão Pet UFSCar

Sistema web de gestão para o pet shop Pet UFSCar, desenvolvido pelo Grupo 4 em resposta à RFP da Pet UFSCar (projeto PET-2026-01).

## Funcionalidades

| EAP | Funcionalidade | Sprint |
|---|---|---|
| 3.1 | Login e perfis (gerente e atendente) | 1 |
| 3.2 | Cadastro de produtos | 1 |
| 3.3 | Controle de estoque | 2 |
| 3.4 | Cadastro de clientes e pets | 2 |
| 3.5 | Registro de vendas (PDV) | 3 |
| 3.6 | Relatório de vendas | 3 |

## Tecnologias

- Front-end: React + Vite e Material UI (publicado na Vercel)
- Back-end: Node.js + Express (publicado no Render)
- Banco de dados e login: Supabase (PostgreSQL + Supabase Auth)
- Testes: Jest

## Estrutura do projeto

```
sgpet/
├── backend/                 # API Node.js + Express (Render)
│   ├── src/
│   │   ├── config/          # variáveis de ambiente e cliente do Supabase
│   │   ├── middlewares/     # autenticação, autorização por perfil e erros
│   │   ├── shared/          # erros e validações comuns
│   │   └── modules/         # um módulo por funcionalidade (rotas, service, repository, validações)
│   │       ├── auth/        # 3.1 Login e perfis
│   │       ├── produtos/    # 3.2 Cadastro de produtos
│   │       ├── estoque/     # 3.3 Controle de estoque
│   │       ├── clientes/    # 3.4 Cadastro de clientes e pets
│   │       ├── vendas/      # 3.5 Registro de vendas (PDV)
│   │       └── relatorios/  # 3.6 Relatório de vendas
│   ├── scripts/             # utilitários (ex.: criar usuários de teste)
│   └── tests/
│       └── unit/            # testes unitários (Jest)
├── frontend/                # React + Vite + Material UI (Vercel)
│   ├── public/
│   └── src/
│       ├── api/             # chamadas ao back-end
│       ├── components/      # componentes reutilizáveis
│       ├── contexts/        # contextos globais (ex.: sessão do usuário)
│       ├── routes/          # rotas e proteção por perfil
│       ├── theme/           # tema do Material UI
│       └── pages/           # uma pasta por tela
│           ├── Login/
│           ├── Produtos/
│           ├── Estoque/
│           ├── Clientes/
│           ├── Vendas/
│           └── Relatorios/
├── supabase/
│   ├── config.toml          # configuração da Supabase CLI (ambiente local)
│   ├── migrations/          # scripts SQL de criação das tabelas
│   └── seed/                # dados fictícios para desenvolvimento e apresentação
└── docs/                    # histórias de usuário, manual de uso e demais documentos
```

## Equipe

- Caio Monteiro Arraes – Gerente de Projeto e Front-end
- Gustavo Rossini Ports – Analista de Requisitos, Testes e Desenvolvedor
- Gustavo dos Santos da Boa Morte – Tech Lead e Back-end

## Testes da Sprint 1

Consulte [como executar os testes e o que foi validado](docs/sprint1-validacao.md). Os testes automatizados de login, produtos e busca rodam sem credenciais reais.

## Sprint 2

Estoque e cadastro de clientes/pets implementados. Consulte [funcionalidades, endpoints, migração e roteiro de validação](docs/sprint2.md). A migração já foi aplicada no Supabase do grupo (ver [Ambiente Supabase](#ambiente-supabase)).

## Sprint 3

Registro de vendas (PDV) com baixa automática de estoque e relatório de vendas por período. Consulte [regras, endpoints, migração e verificação](docs/sprint3.md) e o [roteiro de testes do fluxo completo](docs/roteiro-testes-fluxo-completo.md) para a Semana Final.

## Semana Final

**Sistema publicado (01/12/2026):** [sgpet.vercel.app](https://sgpet.vercel.app) (front-end na Vercel) e `https://sgpet-api.onrender.com` (API no Render, ligada ao Supabase do grupo). Detalhes em [docs/deploy.md](docs/deploy.md#ambiente-publicado).

- [Publicação no Render e na Vercel](docs/deploy.md) (`render.yaml` na raiz).
- [Manual de uso](docs/manual-de-uso.md) para gerente e atendente.
- Slides da apresentação final: [PDF](docs/apresentacao/SGPet-Apresentacao-Final.pdf) e [PowerPoint](docs/apresentacao/SGPet-Apresentacao-Final.pptx) (11 slides, com notas do apresentador no PPTX).
- [Execução do roteiro de testes no ambiente publicado (03/12/2026)](docs/execucao-roteiro-2026-12-03.md): **21 de 21 cenários aprovados**, nenhuma falha; venda feita por um colega em **27 s** em média (meta: 1 minuto).
- [Relatório de testes](docs/relatorio-de-testes.md): 527 testes automatizados aprovados, incluindo ponta a ponta pela API, pela interface e no ambiente publicado ([scripts em `e2e/`](e2e/README.md)).
- Plano B da apresentação: `npm run demo` no back-end sobe a API com dados em memória, sem Supabase (logins `gerente@sgpet.test` / `atendente@sgpet.test`, qualquer senha).

## Ambiente Supabase

Projeto do grupo: `sgpet` (ref `edmsthhofkddhnvkqnfh`, região us-west-2).

Em 01/12/2026:

- As quatro migrações de `supabase/migrations` estão aplicadas (Sprints 1, 2 e 3), conferido com `npx supabase migration list --remote`.
- Os usuários de teste `gerente@sgpet.test` e `atendente@sgpet.test` foram criados com `npm run criar-usuarios`. As senhas não ficam no repositório: peça a quem administra o Supabase.
- A API local conectada ao projeto passou na conferência de login (gerente, atendente e senha errada), produtos, estoque, clientes, catálogo do PDV, relatório e bloqueios por perfil (401/403). O front-end local também foi testado com login real.
- Ainda não foram registradas vendas reais pelo fluxo completo.

Chaves: o back-end aceita as chaves novas do Supabase (`sb_publishable_...` em `SUPABASE_ANON_KEY` e `sb_secret_...` em `SUPABASE_SERVICE_ROLE_KEY`), em **Project Settings > API Keys**. As chaves legadas serão desativadas pelo Supabase em 2027. Elas vão só no `backend/.env` de cada um e nas variáveis de ambiente do Render, nunca no GitHub.
