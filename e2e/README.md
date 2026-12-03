# Testes de ponta a ponta (e2e)

Scripts que testam o SGPet inteiro rodando, não peça por peça. Não precisam de nenhuma dependência: só Node.js 22 ou mais novo (e o Google Chrome para os testes de interface). O resultado da última execução oficial está em [docs/relatorio-de-testes.md](../docs/relatorio-de-testes.md).

| Script | O que testa | Grava dados? | Testes |
| --- | --- | --- | ---: |
| `api.mjs` | A API inteira seguindo o roteiro de testes: login e permissões, produtos, estoque, clientes, PDV e relatório, mais casos de borda | Sim (só no modo demo, por padrão) | 49 |
| `interface.mjs` | As telas, com o Chrome sem janela clicando e digitando como um usuário | Sim (só no modo demo) | 20 |
| `publicado.mjs` | O sistema publicado (Vercel + Render + Supabase): disponibilidade, segurança e CORS | **Não** | 15 |

## Como rodar

Na raiz do repositório, com as dependências instaladas (`npm ci` em `backend` e `frontend`):

1. Em um terminal, suba a API em modo de demonstração (dados em memória, qualquer senha):
   ```sh
   cd backend && npm run demo
   ```
2. Em outro terminal, suba o front-end (só para `interface.mjs`):
   ```sh
   cd frontend && npm run dev
   ```
3. Rode os testes:
   ```sh
   node e2e/api.mjs
   node e2e/interface.mjs
   node e2e/publicado.mjs
   ```

Cada script mostra ✔/✘ por teste, termina com `N/N testes aprovados` e grava o resultado em `e2e/resultados/<script>.json` (os testes de interface também salvam capturas em `e2e/resultados/telas/`). O código de saída é 1 se algum teste falhar.

> Reinicie o `npm run demo` antes de uma execução "oficial", para começar com os dados do zero.

## Variáveis opcionais

| Variável | Padrão | Uso |
| --- | --- | --- |
| `SGPET_API` | `http://127.0.0.1:3333` (`publicado.mjs`: `https://sgpet-api.onrender.com`) | Endereço da API |
| `SGPET_SITE` | `http://localhost:5173` (`publicado.mjs`: `https://sgpet.vercel.app`) | Endereço do front-end |
| `CHROME` | `C:/Program Files/Google/Chrome/Application/chrome.exe` | Caminho do Chrome (`interface.mjs`) |
| `SGPET_RESULTADO` | `e2e/resultados/<script>.json` | Onde salvar o resultado |

## Rodar `api.mjs` contra o sistema publicado

Os testes de API **criam produtos, clientes, entradas e vendas** (com "E2E" no nome; os produtos são removidos no fim, mas clientes e vendas ficam no histórico). Por isso só rodam fora do modo demo com confirmação explícita e as credenciais dos usuários de teste:

```sh
SGPET_API=https://sgpet-api.onrender.com SGPET_PERMITIR_ESCRITA=1 \
SGPET_GERENTE_EMAIL=gerente@sgpet.test SGPET_GERENTE_SENHA='...' \
SGPET_ATENDENTE_EMAIL=atendente@sgpet.test SGPET_ATENDENTE_SENHA='...' \
node e2e/api.mjs
```

Não rode isso no banco que será usado na apresentação sem combinar com o grupo. O `interface.mjs` recusa qualquer API que não seja local.

## Notas técnicas

- `interface.mjs` controla o Chrome pelo DevTools Protocol, sem bibliotecas. O perfil temporário do Chrome tem o **gerenciador de senhas desligado**: sem isso, o aviso "Salvar senha?" que aparece depois do login fica por cima da página e engole os cliques e as teclas seguintes.
- No modo demo os tokens de sessão são o próprio nome do perfil (`gerente`, `atendente`), o que os scripts aproveitam para preparar a massa de dados pela API.
