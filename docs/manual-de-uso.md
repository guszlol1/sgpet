# Manual de uso — SGPet

**Sistema de Gestão Pet UFSCar** · versão 1.0 · dezembro de 2026

Guia para quem usa o sistema no dia a dia da loja Pet UFSCar: gerente e atendentes. O SGPet reúne em um só lugar o **cadastro de produtos**, o **controle de estoque**, o **cadastro de clientes e pets**, o **caixa (PDV)** e o **relatório de vendas**.

> As telas deste manual foram capturadas com dados de exemplo (produtos do catálogo de demonstração e clientes fictícios).

## Sumário

1. [Antes de começar](#1-antes-de-começar)
2. [Entrar e sair](#2-entrar-e-sair)
3. [A tela principal e o menu](#3-a-tela-principal-e-o-menu)
4. [Produtos](#4-produtos)
5. [Estoque](#5-estoque-gerente)
6. [Clientes e pets](#6-clientes-e-pets)
7. [Vendas (PDV)](#7-vendas-pdv)
8. [Relatório de vendas](#8-relatório-de-vendas-gerente)
9. [Rotina sugerida da loja](#9-rotina-sugerida-da-loja)
10. [Mensagens do sistema e o que fazer](#10-mensagens-do-sistema-e-o-que-fazer)
11. [Perguntas frequentes](#11-perguntas-frequentes)
12. [Atalhos de teclado](#12-atalhos-de-teclado)

---

## 1. Antes de começar

**Endereço:** https://sgpet.vercel.app

**O que é preciso:** um computador com navegador atualizado (Chrome, Edge ou Firefox) e internet. Para o caixa, um leitor de código de barras USB é opcional, mas recomendado: ele funciona como um teclado, sem instalar nada.

**Perfis de acesso.** Cada pessoa tem seu próprio usuário. O que aparece no menu depende do perfil:

| Tela | Gerente | Atendente |
| --- | :---: | :---: |
| Produtos — consultar e buscar | ✔ | ✔ |
| Produtos — incluir, editar e remover | ✔ | — |
| Estoque — saldo, alertas e entrada de mercadorias | ✔ | — |
| Clientes e pets — cadastrar, consultar e editar | ✔ | ✔ |
| Vendas (PDV) | ✔ | ✔ |
| Relatório de vendas | ✔ | — |

> **Primeiro acesso do dia:** o servidor do sistema "dorme" quando fica um tempo sem uso. A primeira tela do dia pode levar **até 1 minuto** para responder; depois disso o sistema fica rápido.

---

## 2. Entrar e sair

![Tela de login](manual/01-login.png)

1. Abra o endereço do sistema.
2. Informe seu **E-mail** e sua **Senha**.
3. Clique em **Entrar** (ou tecle **Enter**).

Depois de entrar, seu nome e seu perfil (Gerente ou Atendente) aparecem no canto superior direito.

**Sair:** clique no ícone de saída (seta para fora), ao lado do seu nome. Saia sempre ao terminar o turno em um computador compartilhado.

**Sessão:** se você recarregar a página, continua conectado. Depois de muito tempo sem uso, o sistema pode pedir o login de novo.

**Esqueci a senha / novo funcionário:** não há cadastro nem troca de senha pela tela de login. Fale com o responsável pelo sistema, que cria usuários e redefine senhas.

---

## 3. A tela principal e o menu

O menu fica à esquerda (em telas pequenas, abra pelo ícone ☰ no topo). A tela de **Produtos** é a primeira depois do login.

![Menu do atendente: Produtos, Clientes e pets e Vendas](manual/11-menu-atendente.png)

*Menu do atendente.* O gerente vê também **Estoque** e **Relatórios**.

Se alguém abrir pelo endereço uma tela que não é do seu perfil, o sistema mostra o aviso abaixo e nada é exibido:

![Aviso de tela sem permissão](manual/12-sem-permissao.png)

---

## 4. Produtos

![Lista de produtos](manual/02-produtos.png)

### Consultar (todos)

A lista mostra os produtos ativos, com **categoria**, **código de barras**, **preço** e **estoque mínimo**. Use o campo **Buscar por nome ou código de barras**:

- por nome, sem se preocupar com acentos ou maiúsculas (`racao` encontra "Ração");
- por parte do código de barras.

### Incluir um produto (gerente)

1. Clique em **Novo produto**.
2. Preencha os campos e clique em **Salvar**.

![Formulário de novo produto](manual/03-novo-produto.png)

| Campo | Regra | Exemplo |
| --- | --- | --- |
| Nome * | Obrigatório, até 120 caracteres | Ração Premium Cães Adultos 15 kg |
| Categoria * | Obrigatória, até 60 caracteres. O campo sugere as categorias já usadas | Ração, Higiene, Acessórios |
| Preço * | Maior que zero, com até 2 casas decimais; aceita vírgula | 29,90 |
| Código de barras * | De 8 a 14 dígitos, só números; não pode repetir o de outro produto | 7890000000017 |
| Estoque mínimo | Número inteiro, 0 ou mais. É o saldo a partir do qual o sistema avisa para repor | 5 |

> Todo produto novo começa com **saldo zero**. Para poder vendê-lo, registre uma entrada no **Estoque** (seção 5).

### Editar um produto (gerente)

Clique no ícone de **lápis** na linha do produto, altere e salve. Mudar o preço vale para as **próximas** vendas: as vendas já feitas mantêm o preço da época. O saldo em estoque não muda ao editar.

### Remover um produto (gerente)

Clique no ícone de **lixeira** e confirme. O produto deixa de aparecer na lista, no estoque e no caixa, mas **as vendas antigas continuam no relatório**. O código de barras fica livre para um novo cadastro.

---

## 5. Estoque (gerente)

![Tela de estoque com alerta de estoque baixo](manual/04-estoque.png)

Para cada produto, a tabela mostra o **saldo atual**, o **estoque mínimo** e a **situação**:

- **Regular** (verde): saldo acima do mínimo;
- **Estoque baixo** (laranja): saldo **igual ou abaixo** do mínimo — hora de repor.

Quando existe produto em alerta, um aviso no topo informa quantos são. Ative **Somente estoque baixo** para listar só esses, e use a busca por nome ou código.

### Registrar a chegada de mercadoria

1. Clique em **Registrar entrada** (no topo, ou na linha do produto para já trazê-lo escolhido).
2. Escolha o **Produto**, informe a **Quantidade recebida** e, se quiser, uma **Observação** (ex.: número da nota do fornecedor).
3. Clique em **Registrar entrada**. O sistema mostra o novo saldo.

![Formulário de entrada de mercadorias](manual/05-registrar-entrada.png)

| Campo | Regra |
| --- | --- |
| Produto * | Um produto ativo do cadastro |
| Quantidade recebida * | Número inteiro maior que zero |
| Observação | Opcional, até 500 caracteres |

Cada entrada fica registrada com o usuário que a fez. **As vendas dão baixa no estoque sozinhas**: não é preciso registrar saída.

---

## 6. Clientes e pets

![Lista de clientes com os pets de uma cliente](manual/06-clientes.png)

### Cadastrar um cliente com seus pets

1. Clique em **Novo cliente**.
2. Informe o **Nome do cliente** e, se tiver, **Telefone** e **E-mail**.
3. Em **Pets do cliente**, preencha **Nome do pet**, **Espécie** e, se souber, **Raça**. Para mais animais, clique em **Adicionar outro pet**.
4. Clique em **Salvar cliente**.

![Formulário de novo cliente e pets](manual/07-novo-cliente.png)

| Campo | Regra |
| --- | --- |
| Nome do cliente * | Obrigatório, até 120 caracteres |
| Telefone | Opcional; com DDD, 10 ou 11 dígitos (pode digitar com parênteses, espaço ou traço) |
| E-mail | Opcional; precisa ser um e-mail válido |
| Nome do pet * | Obrigatório, até 80 caracteres |
| Espécie * | Obrigatória, até 60 caracteres (ex.: Cão, Gato, Ave) |
| Raça | Opcional, até 80 caracteres |

Todo cliente é cadastrado com **pelo menos 1 pet** (até 20 de uma vez). Se algum campo estiver errado, nada é salvo até a correção.

### Consultar

Busque por **nome do cliente, telefone, e-mail ou nome do pet**. Clique no cliente para abrir seus dados e a lista de animais.

### Editar e adicionar pets

- **Editar cliente:** altera nome, telefone e e-mail.
- **Editar pet:** na linha do animal, altera nome, espécie e raça.
- **Adicionar pet:** inclui um novo animal no cadastro já existente.

---

## 7. Vendas (PDV)

Tela do caixa, feita para registrar uma venda **em menos de um minuto**.

![PDV com quatro produtos no carrinho e Pix selecionado](manual/08-pdv-carrinho.png)

### Passo a passo

1. **Adicione os produtos.** O cursor já começa no campo de busca:
   - **com leitor de código de barras:** leia o produto — ele entra direto na venda;
   - **sem leitor:** digite parte do nome (ou do código) e tecle **Enter** para adicionar o primeiro da lista, ou clique no produto desejado.

   A lista mostra o preço e quanto há em estoque. Produtos **sem estoque** aparecem esmaecidos e não podem ser escolhidos. Ler ou escolher o mesmo produto outra vez soma 1 à quantidade.
2. **Ajuste as quantidades** com **−** e **+** ou digitando no campo. Embaixo do nome aparece o saldo disponível; o sistema não deixa passar dele. A **lixeira** tira o item da venda.
3. **Cliente (opcional):** escolha um cliente cadastrado para vincular a venda.
4. **Forma de pagamento:** clique em **Dinheiro**, **Pix** ou **Cartão**. O sistema só registra a forma escolhida; a cobrança (maquininha, Pix, troco) é feita fora dele.
5. **Confira o total** e clique em **Finalizar venda** ou tecle **F2**.

### Depois de finalizar

![Venda concluída com aviso de estoque mínimo](manual/09-pdv-venda-concluida.png)

- aparece **"Venda concluída"** com o valor e a forma de pagamento;
- o estoque de cada produto é **baixado automaticamente**;
- se algum produto chegou ao estoque mínimo, um **aviso amarelo** diz qual repor (avise o gerente);
- a tela fica limpa e pronta para a próxima venda.

### Bom saber

- **Desistiu da venda?** Clique em **Cancelar venda**: nada é registrado e o estoque não muda.
- **O total da tela é uma prévia.** O valor gravado é sempre calculado pelo sistema com os preços do cadastro.
- **Venda tudo ou nada:** se um item não puder ser vendido, a venda inteira é recusada e **nenhum** produto é baixado. Corrija e finalize de novo.
- **"Estoque insuficiente" mesmo com o produto na tela:** outra venda pode ter usado o estoque ao mesmo tempo, em outro caixa. Os saldos se atualizam sozinhos; ajuste a quantidade e finalize de novo.
- **Venda registrada não é editada nem cancelada pela tela.** Em caso de erro, avise o gerente.

---

## 8. Relatório de vendas (gerente)

![Relatório de vendas do período](manual/10-relatorio.png)

1. Escolha a **Data inicial** e a **Data final**. Ao abrir, a tela já traz do **dia 1º do mês até hoje**.
2. Clique em **Consultar**.

O relatório mostra:

- **Quantidade de vendas** do período e o total de itens vendidos;
- **Valor total do período**;
- a **lista das vendas**: data e hora, forma de pagamento, itens, cliente (quando informado), atendente e valor.

**Como o período é contado:** as duas datas entram no período — de 0h da data inicial até 23h59 da data final, no horário de Brasília. Para ver um único dia, use a mesma data nos dois campos. O período pode ter até **366 dias**.

**Dica de fechamento de caixa:** no fim do dia, consulte o relatório só do dia e compare o total e a lista (por forma de pagamento) com o dinheiro em caixa e os comprovantes de Pix e cartão.

---

## 9. Rotina sugerida da loja

| Momento | Quem | O que fazer |
| --- | --- | --- |
| Abertura | Gerente | Abrir o sistema (o primeiro acesso pode demorar até 1 min) e olhar o **Estoque** com **Somente estoque baixo** ligado |
| Chegada de mercadoria | Gerente | **Registrar entrada** de cada produto recebido, com o número da nota na observação |
| Atendimento | Atendente | Vender no **PDV**; cadastrar clientes novos em **Clientes e pets** |
| Aviso amarelo no caixa | Atendente → Gerente | Avisar o gerente do produto que chegou ao mínimo |
| Fechamento | Gerente | **Relatório** do dia para conferir o caixa |
| Fim do turno | Todos | **Sair** do sistema |

---

## 10. Mensagens do sistema e o que fazer

| Mensagem | Onde | O que significa / o que fazer |
| --- | --- | --- |
| E-mail ou senha incorretos. | Login | Confira os dados. Esqueceu a senha? Fale com o responsável pelo sistema |
| Não foi possível conectar ao servidor. Verifique sua conexão. | Qualquer tela | Sem internet, ou o servidor está acordando. Aguarde 1 minuto e tente de novo |
| Usuário sem perfil cadastrado. Fale com o gerente da loja. | Login | O usuário existe, mas falta o perfil. O responsável pelo sistema precisa ajustar |
| Seu perfil não tem acesso a esta tela | Estoque, Relatórios | Tela exclusiva do gerente |
| Já existe um produto com este código de barras. | Produtos | O código pertence a outro produto ativo. Confira o código ou edite o produto existente |
| Use um valor como 29,90. | Produtos | Preço com mais de 2 casas decimais ou com letras |
| De 8 a 14 dígitos, apenas números. | Produtos | Código de barras inválido |
| Informe uma quantidade inteira… | Estoque, PDV | Quantidade vazia, zero, negativa ou com vírgula |
| Informe DDD e telefone com 10 ou 11 dígitos. | Clientes | Telefone incompleto; deixe em branco se não tiver |
| Cadastre de 1 a 20 pets junto do cliente. | Clientes | Todo cliente precisa de pelo menos um pet |
| *Produto* está sem estoque. | PDV | Saldo zero: o gerente precisa registrar uma entrada |
| Estoque insuficiente para *produto*: *N* disponível(is). | PDV | A quantidade passou do saldo. Reduza a quantidade |
| Estoque insuficiente para concluir a venda. Nenhum item foi baixado. | PDV | Outro caixa vendeu o mesmo produto antes. Ajuste e finalize de novo |
| Adicione pelo menos um produto à venda. | PDV | Carrinho vazio |
| Escolha a forma de pagamento. | PDV | Clique em Dinheiro, Pix ou Cartão antes de finalizar |
| A data final deve ser igual ou posterior à inicial. | Relatório | As datas estão invertidas |
| O período pode ter no máximo 366 dias. | Relatório | Consulte em partes menores |

---

## 11. Perguntas frequentes

**Um produto não aparece no caixa.**
Ele está sem estoque (aparece esmaecido) ou foi removido do cadastro. O gerente pode registrar uma entrada ou cadastrá-lo de novo.

**Vendi errado. Como cancelo?**
A venda finalizada não é cancelada pela tela. Avise o gerente. Para devolver os produtos ao estoque, o gerente pode registrar uma entrada com a observação "devolução da venda de dd/mm".

**Mudei o preço de um produto. As vendas antigas mudam?**
Não. Cada venda guarda o preço do momento em que foi feita.

**Removi um produto por engano.**
Cadastre-o de novo com o mesmo código de barras e registre a entrada do saldo atual. As vendas antigas continuam no relatório.

**O relatório não mostra uma venda de hoje.**
Confira se a data final é hoje e clique em **Consultar** de novo: o relatório não se atualiza sozinho.

**Posso usar no celular?**
Sim, as telas se ajustam; o menu abre pelo ícone ☰. Para o caixa, o computador com leitor de código de barras é mais rápido.

**O sistema emite nota fiscal ou cobra no cartão?**
Não. O SGPet registra a venda e a forma de pagamento; nota fiscal e cobrança ficam fora do sistema.

---

## 12. Atalhos de teclado

| Tecla | Onde | O que faz |
| --- | --- | --- |
| **Enter** | Login | Entra no sistema |
| **Enter** | PDV, campo de busca | Adiciona o produto lido pelo leitor ou o primeiro da lista |
| **F2** | PDV | Finaliza a venda |
| **Esc** | Janelas de cadastro | Fecha sem salvar |
| **Tab** | Formulários | Vai para o próximo campo |
