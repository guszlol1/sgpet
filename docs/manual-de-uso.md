# Manual de uso — SGPet

Guia para quem usa o sistema na loja Pet UFSCar. O SGPet controla **produtos, estoque, clientes e pets, vendas no caixa (PDV) e relatório de vendas**.

## Perfis de acesso

Cada pessoa entra com o próprio e-mail e senha. O que aparece no menu depende do perfil:

| Tela | Gerente | Atendente |
| --- | --- | --- |
| Produtos (consultar) | ✔ | ✔ |
| Produtos (incluir, editar, remover) | ✔ | — |
| Estoque | ✔ | — |
| Clientes e pets | ✔ | ✔ |
| Vendas (PDV) | ✔ | ✔ |
| Relatórios | ✔ | — |

Se um atendente abrir o endereço de uma tela que não é do seu perfil, o sistema mostra "Seu perfil não tem acesso a esta tela".

---

## 1. Entrar e sair

1. Abra o endereço do sistema no navegador.
2. Informe **E-mail** e **Senha** e clique em **Entrar**.
3. Seu nome e o perfil (Gerente ou Atendente) aparecem no canto superior direito.
4. Para sair, clique no ícone de saída ao lado do seu nome.

A sessão continua aberta mesmo se você recarregar a página. Novos usuários e troca de senha são feitos pelo responsável pelo sistema (não há cadastro pela tela de login).

---

## 2. Produtos

**Consultar (todos):** a tela lista os produtos ativos. Use o campo de busca para encontrar por **nome** (sem precisar de acento ou maiúsculas) ou por **código de barras**.

**Incluir (gerente):**
1. Clique em **Novo produto**.
2. Preencha:
   - **Nome** (até 120 caracteres);
   - **Categoria** (ex.: Ração, Higiene, Acessórios);
   - **Preço** (maior que zero; aceita vírgula, ex.: `29,90`);
   - **Código de barras** (8 a 14 dígitos; não pode repetir o de outro produto);
   - **Estoque mínimo** (quantidade a partir da qual o sistema avisa para repor).
3. Clique em **Salvar**.

**Editar (gerente):** clique no ícone de lápis na linha do produto, altere e salve. O saldo em estoque não muda ao editar.

**Remover (gerente):** clique no ícone de lixeira e confirme. O produto some das listas e do caixa, mas as vendas antigas continuam no relatório.

> Um produto novo começa com **saldo zero**. Para vendê-lo, registre uma entrada no Estoque.

---

## 3. Estoque (gerente)

A tabela mostra, para cada produto, o **saldo atual**, o **estoque mínimo** e a **situação**:
- **Regular** (verde): saldo acima do mínimo;
- **Estoque baixo** (laranja): saldo igual ou abaixo do mínimo — hora de repor.

Quando há produtos em alerta, um aviso no topo informa quantos são. Ative **Somente estoque baixo** para ver só esses.

**Registrar a chegada de mercadoria:**
1. Clique em **Registrar entrada** (no topo ou na linha do produto).
2. Escolha o **Produto**, informe a **Quantidade recebida** (número inteiro) e, se quiser, uma **Observação** (ex.: número da nota do fornecedor).
3. Salve. O sistema mostra o novo saldo.

As vendas dão baixa no estoque automaticamente — não é preciso registrar saída.

---

## 4. Clientes e pets

**Cadastrar:**
1. Clique em **Novo cliente**.
2. Informe o **Nome do cliente** e, se tiver, **Telefone** (com DDD) e **E-mail**.
3. Em **Pets do cliente**, preencha **Nome do pet**, **Espécie** e, se souber, **Raça**. Para mais de um animal, clique em **Adicionar outro pet**.
4. Clique em **Salvar cliente**.

Todo cliente é cadastrado com pelo menos um pet.

**Consultar:** busque por nome do cliente, telefone, e-mail ou nome do pet. Clique no cliente para ver os animais.

**Editar:** use **Editar cliente** (nome e contatos) ou o ícone de edição na linha do pet. Para incluir um novo animal depois, use **Adicionar pet**.

---

## 5. Vendas (PDV)

Tela do caixa, feita para registrar a venda em menos de um minuto.

1. **Adicione os produtos.** O cursor já começa no campo de busca:
   - com o **leitor de código de barras**, basta ler o produto (ele entra direto na venda);
   - ou digite parte do **nome** (ou do código) e tecle **Enter** para adicionar o primeiro da lista, ou clique no produto.

   Ler ou escolher o mesmo produto de novo soma 1 à quantidade. A lista mostra o preço e quanto há em estoque; produtos sem estoque aparecem desabilitados.
2. **Ajuste as quantidades** com os botões **−** e **+** ou digitando no campo. O sistema não deixa passar do saldo disponível. Use a lixeira para tirar um item.
3. **Cliente (opcional):** escolha um cliente cadastrado, se quiser vincular a venda.
4. **Forma de pagamento:** clique em **Dinheiro**, **Pix** ou **Cartão**. (O sistema só registra a forma de pagamento; a cobrança na maquininha ou no Pix é feita fora dele.)
5. Confira o **Total** e clique em **Finalizar venda** ou tecle **F2**.

Depois de finalizar:
- aparece "Venda concluída" com o valor e a forma de pagamento;
- o estoque é baixado automaticamente;
- se algum produto chegar ao estoque mínimo, um **aviso amarelo** lista quais repor;
- a tela fica limpa para a próxima venda.

Para desistir da venda em andamento, clique em **Cancelar venda** (nada é registrado).

**Se aparecer "Estoque insuficiente":** outra venda pode ter usado o estoque ao mesmo tempo. Nenhum item foi baixado; confira as quantidades (o saldo é atualizado na tela) e finalize de novo.

---

## 6. Relatório de vendas (gerente)

1. Escolha a **Data inicial** e a **Data final** (o período já vem do dia 1º do mês até hoje).
2. Clique em **Consultar**.

O relatório mostra:
- **Quantidade de vendas** e o total de itens vendidos no período;
- **Valor total do período**;
- a lista das vendas: **data/hora**, **forma de pagamento**, **itens**, **cliente** (quando informado), **atendente** e **valor**.

As duas datas entram no período (de 0h da data inicial até 23h59 da data final, no horário de Brasília). O período pode ter até 366 dias.

---

## Dúvidas comuns

| Situação | O que fazer |
| --- | --- |
| "E-mail ou senha incorretos" | Confira os dados; se esqueceu a senha, peça ao responsável pelo sistema |
| Fui levado de volta ao login | A sessão expirou; entre de novo |
| Produto não aparece no caixa | Ele pode estar sem estoque (registre uma entrada) ou ter sido removido |
| "Não foi possível conectar ao servidor" | Verifique a internet e tente de novo em 1 minuto (o servidor pode estar iniciando) |
| Não vejo Estoque ou Relatórios | Essas telas são só do perfil gerente |
