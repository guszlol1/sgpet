# Relatório de testes — SGPet

**Data da execução:** 03/12/2026 · **Versão testada:** `main` em `f4a80ac` (Sprints 1, 2 e 3, manual e publicação) · **Executado por:** Grupo 4

Este relatório registra os testes do sistema antes da apresentação final (marco M4), cobrindo as 6 funcionalidades (3.1 a 3.6), o critério de qualidade "regras críticas testadas" e o ambiente publicado (EAP 4.1 e 4.2).

## Resumo

| Bloco | O que testa | Testes | Aprovados | Falhas |
| --- | --- | ---: | ---: | ---: |
| Back-end (Jest) | Regras, validações e rotas, peça por peça | 353 | 353 | 0 |
| Banco de dados (PGlite) | As migrações reais do Supabase: transações, travas, permissões | 27 | 27 | 0 |
| Front-end (node:test) | Cálculos do carrinho, validações e filtros das telas | 63 | 63 | 0 |
| **Ponta a ponta — API** | O sistema inteiro rodando, seguindo o roteiro de testes | **49** | **49** | 0 |
| **Ponta a ponta — interface** | O Chrome clicando e digitando como um usuário | **20** | **20** | 0 |
| **Ambiente publicado** | Vercel + Render + Supabase, sem gravar dados | **15** | **15** | 0 |
| **Total** | | **527** | **527** | **0** |

Além disso: lint do front-end sem avisos, build de produção sem erros, cobertura de código do back-end de **96,8%** das linhas, e a **prova reversa** (abaixo) confirmou que os testes de ponta a ponta detectam erros nas regras críticas.

**Nenhum defeito no sistema foi encontrado.** As observações e limitações estão no fim.

> **Complemento manual:** no mesmo dia, o roteiro completo foi executado à mão **no sistema publicado, com o Supabase real**: **21 de 21 cenários aprovados**, nenhuma falha, incluindo a venda cronometrada com um colega (**27 s em média em 5 vendas**). Registro em [execucao-roteiro-2026-12-03.md](execucao-roteiro-2026-12-03.md). As duas execuções — automatizada no modo demo e manual no ambiente real — chegaram ao mesmo resultado, inclusive no total da venda de referência (R$ 105,50).

---

## 1. Como os testes foram feitos

| Bloco | Ambiente | Como rodar |
| --- | --- | --- |
| Jest, banco e front-end | Local, sem rede | `cd backend && npm test && npm run test:db` · `cd frontend && npm test && npm run lint && npm run build` |
| Ponta a ponta — API | Modo de demonstração local (`npm run demo`): a API real com dados em memória | `node e2e/api.mjs` |
| Ponta a ponta — interface | Front-end local (`npm run dev`) + modo de demonstração, no Chrome sem janela | `node e2e/interface.mjs` |
| Ambiente publicado | https://sgpet.vercel.app e https://sgpet-api.onrender.com | `node e2e/publicado.mjs` |

**Por que os testes que gravam dados rodam no modo de demonstração:** eles criam produtos, clientes, entradas e vendas. Rodar no Supabase do grupo deixaria dados de teste no banco da apresentação e exigiria as senhas reais. O modo de demonstração usa o mesmo código da API (regras, validações, permissões); muda só onde os dados ficam. As regras do banco (transações, travas e permissões) foram testadas à parte, com as migrações reais, no bloco "Banco de dados". No ambiente publicado foram feitos só testes que não gravam nada.

Os scripts ficam em [`e2e/`](../e2e/README.md) e os resultados brutos de cada execução em `e2e/resultados/` (JSON e capturas de tela).

---

## 2. Cobertura do roteiro de testes

Correspondência entre os cenários do [roteiro do fluxo completo](roteiro-testes-fluxo-completo.md) e os testes automatizados:

| Cenário do roteiro | Coberto por | Situação |
| --- | --- | :---: |
| 1.1 Login do gerente | API 1.2, Interface U1.2 | ✅ |
| 1.2 Login do atendente e menu restrito | API 1.3, Interface U7.2 | ✅ |
| 1.3 Bloqueio por URL | API 1.10, Interface U7.3 | ✅ |
| 1.4 Credenciais inválidas e sessão | API 1.5–1.9, Interface U1.1, U1.3, U7.1, Publicado P2.1–P2.5 | ✅ |
| 2.1 Incluir produto | API 2.1–2.2, Interface U2.2 | ✅ |
| 2.2 Validações do cadastro | API 2.3–2.4, Interface U2.1 | ✅ |
| 2.3 Editar e remover | API 2.5–2.7 | ✅ |
| 2.4 Busca por nome e código | Interface U2.2, testes do front-end | ✅ |
| 3.1 Registrar entradas | API 3.2, Interface U3.1 | ✅ |
| 3.2 Alerta de estoque mínimo (limite) | API 3.1–3.2, Interface U3.1 | ✅ |
| 3.3 Entradas inválidas | API 3.3–3.4, Interface U3.2 | ✅ |
| 4.1 Cliente com dois pets | API 4.1, Interface U4.1 | ✅ |
| 4.2 Editar cliente e pets | API 4.2 | ✅ |
| 4.3 Validações | API 4.3–4.4, Interface U4.2 | ✅ |
| 5.1 Venda com cálculo, pagamento e baixa | API 5.2, 5.8, 5.9, Interface U5.3 | ✅ |
| 5.2 Alerta de estoque mínimo após a venda | API 5.3–5.4, Interface U5.4 | ✅ |
| 5.3 Bloqueios da venda (saldo, pagamento, carrinho vazio, duas abas) | API 5.5–5.7, 5.10–5.12, Interface U5.1–U5.2 | ✅ |
| 5.4 Usabilidade: venda em até 1 minuto | Interface U5.3 (automatizada: 4,4 s) e **medição manual com um colega: 27 s em média em 5 vendas** | ✅ |
| 6.1 Conferência do período | API 6.1–6.2, Interface U6.1 | ✅ |
| 6.2 Limites do período e período vazio | API 6.3–6.5 | ✅ |
| 6.3 Validação do filtro e permissão | API 1.10, 6.5, Interface U6.2, U7.3 | ✅ |

**20 de 21 cenários cobertos automaticamente.** O 5.4 mede quanto tempo **uma pessoa** leva para vender: o teste automatizado mostra que a tela não atrapalha (4,4 s), e a medição manual com um colega deu **27 s em média em 5 vendas**, abaixo da meta de 1 minuto.

---

## 3. Resultados — ponta a ponta da API (49 testes)

Executado contra o modo de demonstração local (`http://127.0.0.1:3333`). Os testes criam a própria massa de dados (produtos com código de barras único por execução) e removem os produtos no fim.

**1. Login e controle de permissões (3.1)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 1.1 | API no ar (/health) | ✅ |
| 1.2 | Login do gerente devolve token e perfil gerente | ✅ |
| 1.3 | Login do atendente devolve perfil atendente | ✅ |
| 1.4 | /auth/me identifica o usuário do token | ✅ |
| 1.5 | Login com e-mail desconhecido é recusado (401) | ✅ |
| 1.6 | Login sem senha ou com e-mail inválido é recusado (400) | ✅ |
| 1.7 | Renovação de sessão devolve um novo token válido | ✅ |
| 1.8 | Todas as 10 rotas protegidas exigem login (401) | ✅ |
| 1.9 | Token inválido é recusado (401) | ✅ |
| 1.10 | Atendente é bloqueado (403) em estoque, relatório e alteração de produtos | ✅ |
| 1.11 | Atendente acessa produtos, clientes e o catálogo do PDV (200) | ✅ |

**2. Cadastro e busca de produtos (3.2)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 2.1 | Gerente cadastra produto (preço com vírgula "29,90") | ✅ |
| 2.2 | Produto novo aparece na lista e na consulta por id | ✅ |
| 2.3 | Recusa 12 cadastros inválidos (400, erro no campo certo) sem gravar nada | ✅ |
| 2.4 | Código de barras repetido é recusado (409) | ✅ |
| 2.5 | Gerente edita a categoria e a lista reflete a mudança | ✅ |
| 2.6 | Produto inexistente ou id inválido devolve 404 | ✅ |
| 2.7 | Produto removido some da lista, do estoque e do PDV, e libera o código | ✅ |

**3. Entrada de estoque e alerta de estoque mínimo (3.3)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 3.1 | Produto novo começa com saldo 0 e em alerta (mínimo 5) | ✅ |
| 3.2 | Entrada de 5 deixa saldo 5 ainda em alerta (igual ao mínimo); +1 sai do alerta | ✅ |
| 3.3 | Entradas inválidas (0, -1, 1,5, "3", sem produto, observação longa) não mudam o saldo | ✅ |
| 3.4 | Entrada para produto inexistente devolve 404 | ✅ |
| 3.5 | Editar o produto não altera o saldo, mesmo enviando "saldo" no corpo | ✅ |

**4. Cadastro de clientes e pets (3.4)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 4.1 | Atendente cadastra cliente com dois pets (e-mail normalizado, telefone com máscara) | ✅ |
| 4.2 | Editar telefone, editar um pet e adicionar um terceiro | ✅ |
| 4.3 | Recusa 6 cadastros inválidos sem salvar nada pela metade | ✅ |
| 4.4 | Não é possível editar o pet pela rota de outro cliente (404) | ✅ |
| 4.5 | Busca de cliente inexistente devolve 404 | ✅ |

**5. Registro de venda no PDV (3.5)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 5.1 | Prepara massa: P1 R$ 29,90 (mín. 5, saldo 10), P2 R$ 15,50 (mín. 1, saldo 2), P3 R$ 0,10 (saldo 50) | ✅ |
| 5.2 | Venda de 3×P1 + 1×P2 + 3×P3 no Pix: total R$ 105,50 e baixa exata do estoque | ✅ |
| 5.3 | Alerta de estoque mínimo após a venda: P2 chega a saldo 1 = mínimo 1 | ✅ |
| 5.4 | A resposta da venda lista os produtos que atingiram o mínimo | ✅ |
| 5.5 | Quantidade acima do saldo: 409 e NENHUM item é baixado | ✅ |
| 5.6 | Recusa 9 vendas inválidas sem baixar estoque | ✅ |
| 5.7 | Produto removido não pode ser vendido (404) | ✅ |
| 5.8 | O total vem do servidor: preço e total enviados pelo navegador são ignorados | ✅ |
| 5.9 | Forma de pagamento aceita "Cartão", "PIX" e "Dinheiro" e grava normalizada | ✅ |
| 5.10 | Itens repetidos do mesmo produto são somados na conferência de saldo | ✅ |
| 5.11 | Duas vendas simultâneas da última unidade: só uma passa e o saldo fica 0 | ✅ |
| 5.12 | Produto com saldo 0 não pode ser vendido | ✅ |
| 5.13 | Precisão: 10 vendas de R$ 0,10 somam exatamente R$ 1,00 no relatório | ✅ |

**6. Relatório de vendas (3.6)**

| # | Teste | Resultado |
| --- | --- | :---: |
| 6.1 | Relatório de hoje soma exatamente as vendas feitas nesta execução | ✅ |
| 6.2 | As linhas trazem atendente, cliente, pagamento e itens | ✅ |
| 6.3 | Ontem a ontem não inclui as vendas de hoje | ✅ |
| 6.4 | Período sem vendas devolve tudo zerado | ✅ |
| 6.5 | Período de 366 dias é aceito; 367 dias, datas invertidas ou inválidas dão 400 | ✅ |

**7. Robustez da API**

| # | Teste | Resultado |
| --- | --- | :---: |
| 7.1 | JSON malformado devolve 400 com mensagem clara | ✅ |
| 7.2 | Rota inexistente devolve 404 | ✅ |
| 7.3 | Usuário vindo no corpo é ignorado: a venda fica com quem está logado | ✅ |

### Prova reversa (os testes pegam erros?)

Para garantir que os testes não "passam de qualquer jeito", duas regras críticas foram quebradas de propósito no código e os testes rodados de novo:

| Erro introduzido no código | Testes que falharam | Resultado |
| --- | --- | :---: |
| Somar 1 centavo a mais em cada item no total da venda | 5.2, 5.3, 5.8, 6.1, 6.2 (5 testes) | ✅ detectado |
| Não conferir o saldo antes de vender (deixar vender sem estoque) | 5.5, 5.6, 5.10, 5.11, 5.12, 6.1 (6 testes) | ✅ detectado |
| Código original, sem alteração | nenhum (49/49) | ✅ |

O código foi restaurado depois de cada prova (confirmado pelo `git status`).

---

## 4. Resultados — pela interface (20 testes)

Executado no Chrome sem janela, em tela de 1440×900 (e 375×812 no teste de celular), com o front-end local ligado ao modo de demonstração. O script digita, clica e lê o texto da tela como um usuário.

**U1. Login, sessão e menu**

| # | Teste | Resultado |
| --- | --- | :---: |
| U1.1 | Login vazio mostra "Informe o e-mail." e "Informe a senha." | ✅ |
| U1.2 | Gerente entra pelo formulário e vê as 5 telas no menu | ✅ |
| U1.3 | Recarregar a página em /vendas mantém a sessão | ✅ |

**U2. Produtos**

| # | Teste | Resultado |
| --- | --- | :---: |
| U2.1 | Preço "1,999" mostra "Use um valor como 29,90." e não salva | ✅ |
| U2.2 | Cadastro válido mostra "Produto cadastrado." e o produto aparece na busca | ✅ |

**U3. Estoque**

| # | Teste | Resultado |
| --- | --- | :---: |
| U3.1 | Produto novo aparece como "Estoque baixo"; entrada de 6 mostra o novo saldo | ✅ |
| U3.2 | Quantidade "1,5" é recusada com mensagem | ✅ |

**U4. Clientes e pets**

| # | Teste | Resultado |
| --- | --- | :---: |
| U4.1 | Cadastra cliente com dois pets e encontra pela busca do nome do pet | ✅ |
| U4.2 | Telefone com 8 dígitos mostra a mensagem do campo | ✅ |

**U5. Vendas (PDV)**

| # | Teste | Resultado |
| --- | --- | :---: |
| U5.1 | F2 com carrinho vazio pede um produto; sem pagamento, pede a forma de pagamento | ✅ |
| U5.2 | Não deixa passar do saldo: botão + trava e digitar 3 mostra "Estoque insuficiente" | ✅ |
| U5.3 | Venda completa (leitor + busca por nome + Pix + F2): total certo e tempo abaixo de 1 min | ✅ |
| U5.4 | Depois da venda: aviso de estoque mínimo, carrinho limpo e saldo baixado | ✅ |

**U6. Relatório de vendas**

| # | Teste | Resultado |
| --- | --- | :---: |
| U6.1 | Os cards da tela batem com o relatório da API (quantidade e valor) | ✅ |
| U6.2 | Data inicial depois da final mostra a mensagem e não consulta | ✅ |

**U7. Perfil atendente e saída**

| # | Teste | Resultado |
| --- | --- | :---: |
| U7.1 | Sair volta para o login e as telas internas exigem login de novo | ✅ |
| U7.2 | Atendente vê só Produtos, Clientes e Vendas, sem botão "Novo produto" | ✅ |
| U7.3 | Atendente digitando /estoque e /relatorios vê "Seu perfil não tem acesso a esta tela" | ✅ |
| U7.4 | Atendente consegue registrar venda pelo PDV | ✅ |

**U8. Celular (tela de 375 px)**

| # | Teste | Resultado |
| --- | --- | :---: |
| U8.1 | No celular o menu abre pelo ☰ e o PDV fica utilizável | ✅ |

**Tempo da venda completa (U5.3):** 4,4 s do primeiro código de barras até a mensagem "Venda concluída", com 3 produtos (leitor, busca por nome e ajuste de quantidade), pagamento em Pix e F2.

Capturas de tela salvas como evidência em `e2e/resultados/telas/`:

| Captura | Mostra |
| --- | --- |
| `U1.2-menu-gerente.png` | Menu completo do gerente |
| `U2.1-validacao-preco.png` | Mensagem de preço inválido no cadastro |
| `U3.1-entrada-registrada.png` | Entrada de estoque registrada |
| `U5.3-carrinho.png` | Carrinho com 3 produtos e total |
| `U5.4-venda-concluida.png` | Venda concluída com aviso de estoque mínimo |
| `U6.1-relatorio.png` | Relatório batendo com as vendas |
| `U7.2-menu-atendente.png` | Menu restrito do atendente |
| `U8.1-celular-menu.png`, `U8.1-celular-pdv.png` | Menu e PDV no celular |

---

## 5. Resultados — ambiente publicado (15 testes)

Executado contra https://sgpet-api.onrender.com e https://sgpet.vercel.app. Nenhum dado foi gravado e nenhuma senha real foi usada.

**P1. Disponibilidade**

| # | Teste | Resultado |
| --- | --- | :---: |
| P1.1 | API responde /health (acorda o servidor se estiver dormindo) | ✅ |
| P1.2 | Tempo de resposta com o servidor acordado: média de 10 chamadas abaixo de 1 s | ✅ |
| P1.3 | Site abre todas as 7 rotas, inclusive recarregando direto (sem 404) | ✅ |
| P1.4 | O front-end publicado aponta para a API do Render | ✅ |

**P2. Login e permissões no ambiente real**

| # | Teste | Resultado |
| --- | --- | :---: |
| P2.1 | Senha errada é recusada pelo Supabase Auth (401) | ✅ |
| P2.2 | Dados de login inválidos são recusados antes de consultar o Supabase (400) | ✅ |
| P2.3 | Refresh token inválido é recusado (401) | ✅ |
| P2.4 | As 12 rotas protegidas recusam acesso sem login (401) e não gravam nada | ✅ |
| P2.5 | Token forjado (formato JWT falso) é recusado (401) | ✅ |

**P3. CORS e robustez**

| # | Teste | Resultado |
| --- | --- | :---: |
| P3.1 | O site da Vercel é liberado no CORS | ✅ |
| P3.2 | Um site qualquer NÃO é liberado no CORS | ✅ |
| P3.3 | JSON malformado devolve 400 com mensagem clara | ✅ |
| P3.4 | Rota inexistente devolve 404 em JSON | ✅ |
| P3.5 | Respostas de erro não expõem detalhes internos (stack trace, SQL) | ✅ |
| P3.6 | Banco do Supabase não aceita leitura direta pela API pública sem chave | ✅ |

**Desempenho medido:** primeira resposta da API em 0,3 s (servidor já acordado) e média de 257 ms por chamada. Com o servidor "dormindo" (plano gratuito do Render, após 15 minutos parado), a primeira resposta pode levar cerca de 1 minuto.

---

## 6. Observações e limitações

### Observações (não impedem o uso)

| # | Observação | Prioridade | Sugestão |
| --- | --- | :---: | --- |
| O1 | No celular, a tabela do carrinho do PDV rola para o lado dentro do quadro (a página em si não rola) | Baixa | O caixa é usado no computador; ajustar só se houver tempo |
| O2 | O primeiro acesso do dia pode levar até ~1 minuto (servidor gratuito do Render dormindo) | Baixa | Abrir `/health` 5 minutos antes da apresentação (já no guia de deploy) |
| O3 | A chave secreta do Supabase e a senha do gerente de teste circularam fora do sistema durante a configuração | Média | Trocar as duas depois da apresentação e atualizar no Render (já registrado no PR #7) |
| O4 | ~~Os produtos reais do seed estavam com saldo 0 no ambiente publicado~~ | ✅ Resolvido | Estoque lançado. Conferido em 03/12 no app publicado (ver seção 7) |
| O5 | Em Clientes e pets, o cliente aberto volta a ficar recolhido depois de cada cadastro salvo | Baixa | Observado na execução manual; ajuste de usabilidade, se houver tempo |
| O6 | Na aba em que uma venda foi recusada por falta de saldo, o carrinho continua mostrando o saldo antigo até recarregar | Baixa | Observado na execução manual; a venda é recusada corretamente e nada é baixado |

### Limitações dos testes

| # | O que não foi testado | Por quê | Como cobrir |
| --- | --- | --- | --- |
| L1 | ~~Fluxo completo gravando no Supabase publicado~~ | Os testes automatizados não usam as senhas reais nem gravam no banco da apresentação | ✅ **Coberto pela execução manual de 03/12** (20/21 cenários no ambiente real) |
| L2 | ~~Venda em até 1 minuto feita por uma pessoa~~ | Depende de alguém de fora do grupo | ✅ **Medido em 03/12: 27 s em média em 5 vendas** |
| L3 | ~~Vendas simultâneas no Supabase real~~ | O banco de teste (PGlite) tem uma conexão só; a demo é em memória | ✅ **Coberto pela execução manual** (cenário 5.3 com duas abas: uma venda concluída, a outra recusada, saldo 0) |
| L4 | Navegadores além do Chrome (Edge, Firefox, Safari) | Os testes de interface usam o Chrome | Abrir o sistema publicado no Edge e no Firefox e fazer uma venda |

---

## 7. Conferência final no ambiente publicado (03/12/2026, noite)

Depois do lançamento do estoque, o sistema publicado foi conferido logado como gerente, **sem gravar nada**:

| Verificação | Resultado |
| --- | --- |
| Estoque dos 10 produtos reais | Todos com saldo e situação **Regular** (nenhum em alerta). Ex.: Ração Premium 15 (mín. 5), Areia Higiênica 36 (mín. 12), Sachê 90 (mín. 30) |
| Produtos de teste do roteiro (Teste P1, P2, P3) | Removidos: não aparecem mais no Estoque nem no PDV |
| PDV com produtos reais | Ração Premium pelo código de barras e Areia pela busca de nome entraram com o saldo certo; total **R$ 269,80** correto. Venda **cancelada**; saldos conferidos depois (15 e 36), sem alteração |
| Relatório de vendas | Abre normalmente. O período padrão (01/12 a hoje) mostra **3 vendas de teste** (R$ 280,80): as duas do roteiro e uma de 2× Antipulgas feita pelo gerente |

**Para a apresentação:** ao mostrar o relatório, usar a data inicial **04/12/2026** para que apareçam só as vendas da demonstração.

## 8. Conclusão

Os **527 testes automatizados passaram**, as regras críticas do PGP (total da venda, baixa de estoque e alerta de estoque mínimo) estão cobertas, e a prova reversa confirmou que os testes detectam erros nessas regras. O ambiente publicado está no ar, seguro contra acesso sem login e com CORS restrito ao site do grupo.

A execução manual no ambiente real confirmou o mesmo resultado, e a venda feita por um colega levou **27 s em média**. **Todos os critérios de qualidade do PGP (seção 4.2) estão atendidos:** regras críticas testadas, nenhum erro crítico, as 6 funcionalidades prontas e venda abaixo de 1 minuto.
