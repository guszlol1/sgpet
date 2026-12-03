# Execução do roteiro de testes — ambiente publicado (03/12/2026)

Registro da execução do [roteiro de testes do fluxo completo](roteiro-testes-fluxo-completo.md) (EAP 4.2) no sistema publicado, para o critério de saída da Semana Final (M4 – 04/12/2026).

## Identificação da execução

| Campo | Preenchimento |
| --- | --- |
| Data | 03/12/2026, entre 18h30 e 19h (horário de Brasília) |
| Ambiente | [x] Publicado: front-end https://sgpet.vercel.app, API https://sgpet-api.onrender.com, Supabase `sgpet` |
| Versão / commit | Versões publicadas manualmente em 01/12/2026 (ver [deploy.md](deploy.md#ambiente-publicado)); `main` em `f4a80ac` no momento do registro |
| Executado por | Gustavo |
| Colegas no papel de atendente (cenário 5.4) | 5 colegas de fora do desenvolvimento do PDV (medição em 03/12/2026) |

## Verificações antes do roteiro

| Verificação | Resultado |
| --- | --- |
| `GET /health` da API no Render | `{"status":"ok"}`. A primeira resposta levou cerca de 18 s (serviço dormindo no plano free) |
| Site na Vercel, incluindo recarregar `/vendas` | HTTP 200, sem 404 |
| CORS da API para `https://sgpet.vercel.app` | Liberado (`access-control-allow-origin` correto no preflight de `/auth/login`) |
| Migrações no Supabase | As quatro aplicadas (conferido em 01/12 com `npx supabase migration list --remote`) |

## Massa de dados usada

Para não alterar o estoque dos produtos reais do seed, foram criados produtos próprios de teste:

| Produto | Código de barras | Preço | Estoque mínimo | Saldo após o 3.1 | Saldo final |
| --- | --- | --- | --- | --- | --- |
| P1 – Teste P1 Ração | 7899990000011 | R$ 29,90 | 5 | 10 | 7 |
| P2 – Teste P2 Areia | 7899990000028 | R$ 15,50 | 1 | 2 | 0 |
| P3 – Teste P3 Petisco | 7899990000035 | R$ 0,10 | 0 | 50 | 47 |
| Teste Remover (cenário 2.3) | 7899990000042 | R$ 1,00 | 0 | — | removido |

Cliente de teste: **Ana Teste**, telefone 16988887777, com os pets Luna (Gato, Siamês), Rex (Cão) e Piu (Ave).

---

## 1. Login e controle de permissões (3.1)

### 1.1 Login do gerente — **Passou**
O topo mostra "Gerente Teste" com o chip "Gerente". O menu mostra Produtos, Estoque, Clientes e pets, Vendas (PDV) e Relatórios.

### 1.2 Login do atendente e menu restrito — **Passou**
O topo mostra "Atendente Teste" com o chip "Atendente". O menu mostra só Produtos, Clientes e pets e Vendas (PDV). A tela de Produtos não tem botões de incluir, editar ou remover.

### 1.3 Bloqueio por URL — **Passou**
Como atendente, `/estoque` e `/relatorios` exibem "Seu perfil não tem acesso a esta tela", sem nenhum dado de estoque ou de vendas.

### 1.4 Credenciais inválidas e sessão — **Passou**
- Senha errada: "E-mail ou senha incorretos." e o login não acontece.
- Sem sessão, abrir `/estoque` volta para `/login`.
- Logado, recarregar a página mantém a sessão.
- Depois de Sair, volta ao login e `/produtos` exige novo login.

---

## 2. Cadastro e busca de produtos (3.2)

### 2.1 Incluir produto (gerente) — **Passou**
"Teste P1 Ração", categoria Ração, preço `29,90`, código de 13 dígitos e mínimo 5: aparece "Produto cadastrado." e o produto entra na lista com R$ 29,90.

### 2.2 Validações do cadastro — **Passou**
Cada tentativa foi recusada com mensagem no campo e nada foi salvo:
- (a) sem nome: "Informe o nome do produto.";
- (b) preço `0`: "O preço deve ser maior que zero.";
- (c) código de 5 dígitos: "De 8 a 14 dígitos, apenas números.";
- (d) código já usado: "Já existe um produto com este código de barras." (resposta da API, exibida no topo do formulário e no campo).

### 2.3 Editar e remover — **Passou**
A categoria de "Teste Remover" foi editada para Brinquedos ("Produto atualizado."). Depois da remoção confirmada, aparece "Produto removido." e o produto some da lista de Produtos e da tela de Estoque.

### 2.4 Busca por nome e por código (atendente) — **Passou**
- `RACAO` (maiúsculas, sem acento) encontra Ração Gatos Castrados, Ração Premium Cães Adultos e Teste P1 Ração.
- `99990000` (parte do código de barras) encontra os três produtos de teste.

---

## 3. Entrada de estoque e alerta de estoque mínimo (3.3)

### 3.1 Registrar entradas — **Passou**
Entradas de 10 (P1, em partes de 5, 1 e 4), 2 (P2) e 50 (P3), cada uma com a mensagem "Entrada registrada. Novo saldo: …". Os saldos 10, 2 e 50 continuam iguais depois de recarregar a página.

### 3.2 Alerta de estoque mínimo (limite) — **Passou**
P1 (mínimo 5): com saldo 5 aparece "Estoque baixo"; com saldo 6 passa a "Regular". O filtro "Somente estoque baixo" mostra só os produtos em alerta, e P1 sai da lista com saldo 6.

### 3.3 Entradas inválidas — **Passou**
As quantidades `0`, `-1` e `1,5` são recusadas com "Informe uma quantidade inteira entre 1 e 2147483647." e o saldo não muda (continuou 0 até a primeira entrada válida).

---

## 4. Cadastro de clientes e pets (3.4)

### 4.1 Cliente com dois pets (atendente) — **Passou**
Ana Teste, telefone 16999990000, e-mail de teste, com Luna (Gato) e Rex (Cão). O cliente aparece com "2 pet(s)", também depois de recarregar.

### 4.2 Editar cliente e pets — **Passou**
- Telefone alterado para 16988887777 ("Cadastro salvo com sucesso.").
- Raça da Luna alterada para Siamês.
- Terceiro pet adicionado: Piu (Ave). O cliente passa a ter "3 pet(s)".

### 4.3 Validações — **Passou**
Cada caso foi recusado com mensagem e nada foi salvo:
- cliente sem nome: "Informe o nome do cliente com até 120 caracteres.";
- telefone com 8 dígitos: "Informe DDD e telefone com 10 ou 11 dígitos.";
- pet sem espécie: "Informe a espécie com até 60 caracteres.";
- cliente sem nenhum pet (nome e espécie do pet vazios): "Informe o nome do pet com até 80 caracteres." e "Informe a espécie com até 60 caracteres.".

---

## 5. Registro de venda no PDV (3.5)

### 5.1 Venda com cálculo, pagamento e baixa de estoque — **Passou**
Logado como atendente. Saldos antes da venda: P1 = 10, P2 = 2, P3 = 50.
1. Código de P2 + Enter adiciona o produto ao carrinho.
2. A busca `teste p1 racao` encontra P1; com o `+` a quantidade vai a 3.
3. P3 adicionado pela busca, com a quantidade digitada como 3.
4. Subtotais: P1 = R$ 89,70, P2 = R$ 15,50, P3 = R$ 0,30. **Total R$ 105,50**, com 7 itens.
5. Cliente Ana Teste e pagamento Pix. Finalizado com F2.

Resultado: "Venda concluída: R$ 105,50 em Pix." O carrinho, o cliente e a forma de pagamento ficam limpos e o cursor volta para a busca de produto. Novos saldos no PDV: P1 = 7, P2 = 1, P3 = 47.

### 5.2 Alerta de estoque mínimo após a venda — **Passou**
Logo depois de finalizar, aparece "Estoque mínimo atingido após a venda: Teste P2 Areia (saldo 1, mínimo 1)." Como gerente, a tela de Estoque mostra P2 como "Estoque baixo". Depois do 5.3, P2 estava com saldo 0.

### 5.3 Bloqueios da venda — **Passou**
1. Com P2 no carrinho (saldo 1), o botão `+` fica desativado. Ao digitar 2, aparece "Estoque insuficiente para Teste P2 Areia: 1 disponível(is)." e a quantidade volta para 1.
2. Com item no carrinho e sem forma de pagamento, F2 mostra "Escolha a forma de pagamento.".
3. Com o carrinho vazio, F2 mostra "Adicione pelo menos um produto à venda.".
4. Duas abas do PDV com P2 (qtd 1) no carrinho:
   - a primeira concluiu "Venda concluída: R$ 15,50 em Dinheiro.", com o aviso de saldo 0;
   - a segunda foi recusada com "Estoque insuficiente para concluir a venda. Nenhum item foi baixado. Estoque insuficiente para Teste P2 Areia: saldo disponível 0.";
   - o saldo de P2 ficou em 0, sem ficar negativo.

### 5.4 Usabilidade: venda concluída em até 1 minuto — **Passou**
**5 colegas** que não desenvolveram o PDV, logados como atendente, registraram cada um a mesma venda a partir de uma lista em papel, sem ajuda: 1× Ração Premium Cães Adultos 15 kg, 2× Petisco Bifinho Carne 500 g e 1× Shampoo Neutro Pet 500 ml, no Pix (total R$ 359,60). O cronômetro começava na entrega da lista e parava na mensagem "Venda concluída".
- **Tempo medido:** **27 s em média** entre os 5 colegas
- **Status:** [x] Passou (≤ 1 min) / [ ] Passou na tolerância (≤ 2 min) / [ ] Falhou

As 5 vendas são reais: baixaram o estoque e aparecem no relatório de 03/12/2026.

---

## 6. Relatório de vendas (3.6)

### 6.1 Conferência do período — **Passou**
Gerente → Relatórios → 03/12/2026 a 03/12/2026:
- Quantidade de vendas: **2** (a venda recusada no 5.3 não conta); 8 itens vendidos.
- Valor total do período: **R$ 121,00** = R$ 105,50 + R$ 15,50.
- Tabela:

| Data/hora | Pagamento | Itens | Cliente | Atendente | Valor |
| --- | --- | --- | --- | --- | --- |
| 03/12/2026, 18:47 | Pix | 3× Teste P1 Ração, 1× Teste P2 Areia, 3× Teste P3 Petisco | Ana Teste | Atendente Teste | R$ 105,50 |
| 03/12/2026, 18:48 | Dinheiro | 1× Teste P2 Areia | — | Atendente Teste | R$ 15,50 |

### 6.2 Limites do período e período vazio — **Passou**
| Período | Resultado |
| --- | --- |
| (a) 02/12 a 02/12 (ontem) | 0 vendas, R$ 0,00, "Nenhuma venda no período." |
| (b) 03/12 a 03/12 (hoje) | 2 vendas, R$ 121,00 |
| (c) 01/12 a 03/12 (mês até hoje) | 2 vendas, R$ 121,00 |
| (d) 01/11 a 30/11 (mês sem vendas) | 0 vendas, R$ 0,00, "Nenhuma venda no período." |

### 6.3 Validação do filtro e permissão — **Passou**
- Gerente com data inicial 03/12 e final 01/12: "A data final deve ser igual ou posterior à inicial." Nada é consultado e o resultado anterior continua na tela.
- Atendente em `/relatorios`: "Seu perfil não tem acesso a esta tela" (ver 1.3).

---

## Resumo da execução

| Funcionalidade | Cenários | Passou | Falhou | Pendente |
| --- | --- | --- | --- | --- |
| 1. Login e permissões | 4 | 4 | 0 | 0 |
| 2. Produtos | 4 | 4 | 0 | 0 |
| 3. Estoque | 3 | 3 | 0 | 0 |
| 4. Clientes e pets | 3 | 3 | 0 | 0 |
| 5. PDV | 4 | 4 | 0 | 0 |
| 6. Relatório | 3 | 3 | 0 | 0 |
| **Total** | **21** | **21** | **0** | **0** |

## Falhas e observações

Nenhuma falha crítica ou média. Observações de baixa gravidade (usabilidade), sem issue aberta:

| # | Cenário | Descrição | Gravidade | Issue |
| --- | --- | --- | --- | --- |
| 1 | 4.2 | Em Clientes e pets, o cliente aberto na lista volta a ficar recolhido depois de cada cadastro salvo; para editar o próximo pet é preciso abri-lo de novo. | Baixa | — |
| 2 | 5.3 (4) | Na aba em que a venda foi recusada, o carrinho continua mostrando "1 em estoque" para P2, embora o saldo real já seja 0, até a tela ser recarregada. | Baixa | — |

Outros pontos para a apresentação (não são falhas do sistema):
- Os 11 produtos reais do seed estão com saldo 0 e aparecem como "Estoque baixo". Lançar entradas neles antes da apresentação.
- A API no plano free do Render dorme após 15 minutos sem uso. Abrir o `/health` uns 5 minutos antes.

## Dados de teste que ficaram no banco

- Produtos Teste P1 Ração, Teste P2 Areia e Teste P3 Petisco (podem ser removidos pela tela de Produtos; a remoção é lógica e não apaga o histórico).
- Produto Teste Remover, já removido no cenário 2.3.
- Cliente Ana Teste com 3 pets.
- Duas vendas em 03/12/2026, que somam R$ 121,00. As vendas não podem ser apagadas pela API; para o relatório da apresentação abrir sem elas, consulte um período a partir de 04/12/2026.

## Critério de saída (PGP, seção 4.2)

- Nenhuma falha crítica em aberto: **atendido**.
- As 6 funcionalidades aceitas: **atendido** nos cenários executados.
- Venda do cenário 5.4 concluída em até 2 minutos: **atendido** (27 s em média com 5 colegas; meta de 1 minuto também atendida).
