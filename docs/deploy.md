# Publicação do SGPet (EAP 5.1)

## Ambiente publicado

Publicado em 01/12/2026:

| Parte | Endereço | Como foi publicado |
| --- | --- | --- |
| Front-end | https://sgpet.vercel.app | Vercel CLI, a partir da pasta `frontend` (`vercel deploy --prod` com `VITE_API_URL=https://sgpet-api.onrender.com`) |
| API | https://sgpet-api.onrender.com | Render Blueprint (`render.yaml`) a partir da URL pública do repositório |
| CORS da API | `https://sgpet.vercel.app,http://localhost:5173` | Variável `CORS_ORIGIN` no Render |

Conferido: `/health` responde ok, as rotas do front-end recarregam sem 404 e o login pela Vercel chega ao Supabase (senha errada → "E-mail ou senha incorretos"). O roteiro do fluxo completo ainda precisa ser executado no ambiente publicado.

**Os deploys não são automáticos:** o Render usa a URL pública do repositório e a Vercel foi publicada pela CLI, então um merge na `main` não muda o que está no ar. Para publicar uma correção:

- API: no Render, serviço `sgpet-api` → **Manual Deploy > Deploy latest commit**;
- front-end: na pasta `frontend`, `npx vercel deploy --prod --build-env VITE_API_URL=https://sgpet-api.onrender.com` (com login na Vercel).

## Passo a passo

Back-end no **Render**, front-end na **Vercel**, banco e login no **Supabase** (projeto `sgpet`, já com as quatro migrações aplicadas em 01/12/2026). Tempo estimado: 30 a 40 minutos.

A ordem importa: primeiro o back-end (para ter a URL da API), depois o front-end (para ter a URL do site) e por fim o ajuste do CORS no back-end.

## Antes de começar

Tenha em mãos, do painel do Supabase (**Project Settings > API Keys** e **Data API**):

| Valor | Onde usar |
| --- | --- |
| Project URL (`https://edmsthhofkddhnvkqnfh.supabase.co`) | `SUPABASE_URL` no Render |
| Chave publishable (`sb_publishable_...`) | `SUPABASE_ANON_KEY` no Render |
| Chave secreta (`sb_secret_...`) | `SUPABASE_SERVICE_ROLE_KEY` no Render. **Nunca** na Vercel, no GitHub ou no WhatsApp do grupo |

No Supabase, confira também **Authentication > Sign In / Providers > Email**: "Allow new users to sign up" deve estar **desativado** (os usuários são criados só por `npm run criar-usuarios`).

## 1. Back-end no Render

1. Entre em [render.com](https://render.com) com a conta do GitHub que enxerga o repositório `guszlol1/sgpet`.
2. **New > Blueprint** → escolha o repositório. O Render lê o [`render.yaml`](../render.yaml) da raiz e propõe o serviço `sgpet-api` (Node, plano free, pasta `backend`).
3. Preencha as variáveis pedidas:
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: valores da tabela acima.
   - `CORS_ORIGIN`: por enquanto `http://localhost:5173` (troca no passo 3).
4. **Apply**. Espere o deploy terminar (2 a 4 minutos) e anote a URL, algo como `https://sgpet-api.onrender.com`.
5. Teste: abra `https://sgpet-api.onrender.com/health` no navegador. Deve responder `{"status":"ok"}`.

> Sem Blueprint: **New > Web Service**, Root Directory `backend`, Build `npm ci --omit=dev`, Start `npm start`, Health Check Path `/health`, e as mesmas variáveis em **Environment**.

## 2. Front-end na Vercel

1. Entre em [vercel.com](https://vercel.com) com a conta do GitHub → **Add New > Project** → importe `guszlol1/sgpet`.
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite (detectado sozinho; build `npm run build`, saída `dist`)
   - **Environment Variables:** `VITE_API_URL` = URL do Render do passo 1, **sem barra no final**.
3. **Deploy**. Anote a URL de produção, algo como `https://sgpet.vercel.app`.

O [`frontend/vercel.json`](../frontend/vercel.json) já redireciona todas as rotas para o `index.html`, então recarregar `/vendas` ou `/relatorios` não dá 404.

> `VITE_API_URL` é lida **no build**. Se mudar a URL da API depois, faça **Redeploy** na Vercel.

## 3. Liberar o front-end no CORS

1. No Render, serviço `sgpet-api` → **Environment** → `CORS_ORIGIN` = URL de produção da Vercel, sem barra no final. Para manter o desenvolvimento local funcionando junto, separe por vírgula: `https://sgpet.vercel.app,http://localhost:5173`.
2. **Save Changes** (o Render reinicia o serviço sozinho).

As URLs de *preview* da Vercel (uma por commit) não estão liberadas no CORS; use sempre a URL de produção.

## 4. Conferência rápida (5 minutos)

| # | Passo | Esperado |
| --- | --- | --- |
| 1 | Abrir a URL da Vercel | Tela de login |
| 2 | Entrar como gerente | Menu com as 5 telas |
| 3 | Produtos, Estoque, Clientes | Listas carregam sem erro |
| 4 | PDV: vender 1 unidade de um produto com saldo | "Venda concluída"; saldo cai 1 no Estoque |
| 5 | Relatórios: período de hoje | A venda do passo 4 aparece e o total bate |
| 6 | Sair e entrar como atendente | Sem Estoque e Relatórios no menu |
| 7 | Recarregar a página (F5) em `/vendas` | Continua logado, sem 404 |

Se tudo passar, siga para o [roteiro do fluxo completo](roteiro-testes-fluxo-completo.md) no ambiente publicado.

## Problemas comuns

| Sintoma | Causa provável | Solução |
| --- | --- | --- |
| "Não foi possível conectar ao servidor" no login | `VITE_API_URL` errada ou API dormindo | Conferir a variável na Vercel e abrir `/health` do Render |
| Erro de CORS no console do navegador | `CORS_ORIGIN` sem a URL exata da Vercel (ou com `/` no final) | Ajustar no Render (passo 3) |
| Deploy do Render falha com "Variáveis de ambiente ausentes" | Faltou alguma `SUPABASE_*` | Preencher em **Environment** |
| Gerente entra, mas não vê Estoque nem Relatórios | Usuário criado pelo painel do Supabase, sem `app_metadata.papel`: o gatilho do banco cria o perfil como atendente | No Supabase, **Table Editor > perfis**: mudar o `papel` desse usuário para `gerente`. Para os próximos, usar `npm run criar-usuarios` |
| Login responde 403 "Usuário sem perfil" | A linha do usuário foi apagada da tabela `perfis` | No **Table Editor > perfis**, inserir a linha com o `id` do usuário (em Authentication > Users), `nome` e `papel`. O `npm run criar-usuarios` pula usuários que já existem |
| 404 ao recarregar uma tela | Root Directory da Vercel não é `frontend` | Ajustar e fazer Redeploy |

## No dia da apresentação

- **Não publique nada no dia da apresentação.** No ambiente atual os deploys são manuais (ver [Ambiente publicado](#ambiente-publicado)): um merge na `main` não muda o que está no ar, mas um **Manual Deploy** no Render reinicia a API e um `vercel deploy --prod` troca o front-end. Congele a versão antes (ex.: tag `v1.0`). O `autoDeploy: true` do `render.yaml` só vale se o serviço for recriado com o repositório conectado ao Render; nesse caso, cada merge na `main` passaria a publicar e reiniciar a API sozinho.
- O plano free do Render **dorme após 15 minutos sem uso** e leva cerca de 1 minuto para acordar. Abra `https://<sua-api>.onrender.com/health` **uns 5 minutos antes** de apresentar e deixe uma aba do sistema aberta.
- **Plano B** (Render, Vercel ou Supabase fora do ar): rode tudo no notebook com os dados em memória, sem depender de internet para a API:

  ~~~sh
  cd backend && npm ci && npm run demo
  ~~~
  ~~~sh
  cd frontend && npm ci && npm run dev
  ~~~

  Abra o endereço que o Vite mostrar (normalmente `http://localhost:5173`; se a porta estiver ocupada, ele usa a 5174, e a demo aceita qualquer porta local) e entre com `gerente@sgpet.test` ou `atendente@sgpet.test` e **qualquer senha**. A demonstração já vem com os 10 produtos do seed, 2 clientes com pets e 5 vendas nos últimos dias do mês atual. A API da demo só aceita conexões do próprio notebook, porque o login aceita qualquer senha.
