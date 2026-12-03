// Testes de ponta a ponta da API do SGPet, seguindo o roteiro de testes
// (docs/roteiro-testes-fluxo-completo.md) e casos de borda.
//
// Padrão: roda contra o modo de demonstração local (npm run demo no back-end),
// que aceita qualquer senha e não toca no Supabase.
//
// Contra outro ambiente (ex.: o publicado), estes testes CRIAM produtos, clientes,
// entradas e vendas de teste (com "E2E" no nome). Por isso exigem confirmação:
//   SGPET_API=https://... SGPET_PERMITIR_ESCRITA=1 \
//   SGPET_GERENTE_EMAIL=... SGPET_GERENTE_SENHA=... \
//   SGPET_ATENDENTE_EMAIL=... SGPET_ATENDENTE_SENHA=... node e2e/api.mjs
import { grupo, teste, igual, verdade, criarApi, finalizar, novoCodigo, diaBrasilia } from './lib.mjs';

const BASE = (process.env.SGPET_API || 'http://127.0.0.1:3333').replace(/\/$/, '');
const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(BASE);
if (!local && process.env.SGPET_PERMITIR_ESCRITA !== '1') {
  console.error(`Recusado: ${BASE} não é local. Estes testes gravam dados; use SGPET_PERMITIR_ESCRITA=1 se tiver certeza.`);
  process.exit(2);
}
const api = criarApi(BASE);
const CRED = {
  gerente: [process.env.SGPET_GERENTE_EMAIL || 'gerente@sgpet.test', process.env.SGPET_GERENTE_SENHA || 'demo'],
  atendente: [process.env.SGPET_ATENDENTE_EMAIL || 'atendente@sgpet.test', process.env.SGPET_ATENDENTE_SENHA || 'demo'],
};
const tk = {};
const criados = { produtos: [] };
const centavos = (v) => Math.round(v * 100);

async function criarProduto({ preco = 10, minimo = 0, saldo = 0, nome } = {}) {
  const r = await api('/produtos', {
    metodo: 'POST',
    token: tk.gerente,
    corpo: { nome: nome || 'E2E Produto ' + novoCodigo(), categoria: 'E2E', preco, codigoBarras: novoCodigo(), estoqueMinimo: minimo },
  });
  igual(r.status, 201, 'criar produto:');
  criados.produtos.push(r.dados.id);
  if (saldo > 0) {
    const e = await api('/estoque/entradas', { metodo: 'POST', token: tk.gerente, corpo: { produtoId: r.dados.id, quantidade: saldo } });
    igual(e.status, 201, 'entrada inicial:');
  }
  return r.dados;
}
async function saldoDe(id) {
  const r = await api('/vendas/produtos', { token: tk.gerente });
  const p = r.dados.find((x) => x.id === id);
  return p ? p.saldo : null;
}
const vender = (token, itens, formaPagamento = 'pix', extra = {}) =>
  api('/vendas', { metodo: 'POST', token, corpo: { formaPagamento, itens, ...extra } });
const relatorio = (dataInicio, dataFim, token = tk.gerente) =>
  api(`/relatorios/vendas?dataInicio=${dataInicio}&dataFim=${dataFim}`, { token });

console.log('SGPet – testes de ponta a ponta da API em ' + BASE);

// ---------------------------------------------------------------------------
grupo('1. Login e controle de permissões (3.1)');

await teste('1.1', 'API no ar (/health)', async () => {
  const r = await api('/health');
  igual([r.status, r.dados.status], [200, 'ok']);
});
await teste('1.2', 'Login do gerente devolve token e perfil gerente', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: CRED.gerente[0], senha: CRED.gerente[1] } });
  igual(r.status, 200);
  igual(r.dados.usuario.papel, 'gerente');
  verdade(r.dados.token && r.dados.refreshToken, 'sem token');
  tk.gerente = r.dados.token;
  tk.refreshGerente = r.dados.refreshToken;
});
await teste('1.3', 'Login do atendente devolve perfil atendente', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: CRED.atendente[0], senha: CRED.atendente[1] } });
  igual(r.status, 200);
  igual(r.dados.usuario.papel, 'atendente');
  tk.atendente = r.dados.token;
});
await teste('1.4', '/auth/me identifica o usuário do token', async () => {
  const r = await api('/auth/me', { token: tk.atendente });
  igual([r.status, r.dados.usuario.papel, r.dados.usuario.email], [200, 'atendente', CRED.atendente[0]]);
});
await teste('1.5', 'Login com e-mail desconhecido é recusado (401)', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: 'ninguem@sgpet.test', senha: 'x' } });
  igual([r.status, r.dados.erro], [401, 'E-mail ou senha incorretos.']);
});
await teste('1.6', 'Login sem senha ou com e-mail inválido é recusado (400)', async () => {
  const a = await api('/auth/login', { metodo: 'POST', corpo: { email: CRED.gerente[0], senha: '' } });
  const b = await api('/auth/login', { metodo: 'POST', corpo: { email: 'nao-e-email', senha: 'x' } });
  igual([a.status, Boolean(a.dados.detalhes.senha), b.status, Boolean(b.dados.detalhes.email)], [400, true, 400, true]);
});
await teste('1.7', 'Renovação de sessão devolve um novo token válido', async () => {
  const r = await api('/auth/renovar', { metodo: 'POST', corpo: { refreshToken: tk.refreshGerente } });
  igual(r.status, 200);
  igual((await api('/auth/me', { token: r.dados.token })).status, 200);
});
const protegidas = [
  ['GET', '/auth/me'], ['GET', '/produtos'], ['POST', '/produtos'], ['GET', '/estoque'], ['POST', '/estoque/entradas'],
  ['GET', '/clientes'], ['POST', '/clientes'], ['GET', '/vendas/produtos'], ['POST', '/vendas'],
  ['GET', '/relatorios/vendas?dataInicio=2026-12-01&dataFim=2026-12-01'],
];
await teste('1.8', `Todas as ${protegidas.length} rotas protegidas exigem login (401)`, async () => {
  for (const [metodo, rota] of protegidas) {
    const r = await api(rota, { metodo, corpo: metodo === 'POST' ? {} : undefined });
    igual(r.status, 401, `${metodo} ${rota}:`);
  }
});
await teste('1.9', 'Token inválido é recusado (401)', async () => {
  igual((await api('/produtos', { token: 'token-falso' })).status, 401);
});
await teste('1.10', 'Atendente é bloqueado (403) em estoque, relatório e alteração de produtos', async () => {
  const p = await criarProduto();
  const bloqueadas = [
    ['GET', '/estoque'], ['POST', '/estoque/entradas', { produtoId: p.id, quantidade: 1 }],
    ['GET', '/relatorios/vendas?dataInicio=2026-12-01&dataFim=2026-12-01'],
    ['POST', '/produtos', { nome: 'X', categoria: 'X', preco: 1, codigoBarras: novoCodigo() }],
    ['PUT', '/produtos/' + p.id, { nome: 'X', categoria: 'X', preco: 1, codigoBarras: p.codigoBarras }],
    ['DELETE', '/produtos/' + p.id],
  ];
  for (const [metodo, rota, corpo] of bloqueadas) {
    igual((await api(rota, { metodo, corpo, token: tk.atendente })).status, 403, `${metodo} ${rota}:`);
  }
  igual(await saldoDe(p.id), 0, 'saldo após entrada negada:');
});
await teste('1.11', 'Atendente acessa produtos, clientes e o catálogo do PDV (200)', async () => {
  for (const rota of ['/produtos', '/clientes', '/vendas/produtos']) {
    igual((await api(rota, { token: tk.atendente })).status, 200, rota);
  }
});

// ---------------------------------------------------------------------------
grupo('2. Cadastro e busca de produtos (3.2)');

let produtoBase;
await teste('2.1', 'Gerente cadastra produto (preço com vírgula "29,90")', async () => {
  const codigo = novoCodigo();
  const r = await api('/produtos', { metodo: 'POST', token: tk.gerente, corpo: { nome: ' E2E Ração Teste ', categoria: 'Ração', preco: '29,90', codigoBarras: codigo, estoqueMinimo: 5 } });
  igual(r.status, 201);
  igual([r.dados.nome, r.dados.preco, r.dados.codigoBarras, r.dados.estoqueMinimo], ['E2E Ração Teste', 29.9, codigo, 5]);
  produtoBase = r.dados;
  criados.produtos.push(r.dados.id);
});
await teste('2.2', 'Produto novo aparece na lista e na consulta por id', async () => {
  const lista = await api('/produtos', { token: tk.atendente });
  verdade(lista.dados.some((p) => p.id === produtoBase.id), 'não está na lista');
  const um = await api('/produtos/' + produtoBase.id, { token: tk.atendente });
  igual([um.status, um.dados.nome], [200, 'E2E Ração Teste']);
});
const invalidos = [
  ['nome vazio', { nome: '' }, 'nome'],
  ['nome com 121 caracteres', { nome: 'a'.repeat(121) }, 'nome'],
  ['categoria vazia', { categoria: '' }, 'categoria'],
  ['preço zero', { preco: 0 }, 'preco'],
  ['preço negativo', { preco: -5 }, 'preco'],
  ['preço com 3 casas', { preco: 1.999 }, 'preco'],
  ['preço em texto', { preco: 'abc' }, 'preco'],
  ['código com 5 dígitos', { codigoBarras: '12345' }, 'codigoBarras'],
  ['código com letras', { codigoBarras: '78900000ABCDE' }, 'codigoBarras'],
  ['código com 15 dígitos', { codigoBarras: '123456789012345' }, 'codigoBarras'],
  ['estoque mínimo negativo', { estoqueMinimo: -1 }, 'estoqueMinimo'],
  ['estoque mínimo fracionado', { estoqueMinimo: 1.5 }, 'estoqueMinimo'],
];
await teste('2.3', `Recusa ${invalidos.length} cadastros inválidos (400, erro no campo certo) sem gravar nada`, async () => {
  const antes = (await api('/produtos', { token: tk.gerente })).dados.length;
  for (const [nome, troca, campo] of invalidos) {
    const corpo = { nome: 'E2E Inválido', categoria: 'E2E', preco: 10, codigoBarras: novoCodigo(), estoqueMinimo: 0, ...troca };
    const r = await api('/produtos', { metodo: 'POST', token: tk.gerente, corpo });
    igual(r.status, 400, nome + ':');
    verdade(r.dados.detalhes && r.dados.detalhes[campo], `${nome}: sem erro no campo ${campo}`);
  }
  igual((await api('/produtos', { token: tk.gerente })).dados.length, antes, 'quantidade de produtos:');
});
await teste('2.4', 'Código de barras repetido é recusado (409)', async () => {
  const r = await api('/produtos', { metodo: 'POST', token: tk.gerente, corpo: { nome: 'E2E Duplicado', categoria: 'E2E', preco: 1, codigoBarras: produtoBase.codigoBarras } });
  igual([r.status, r.dados.erro], [409, 'Já existe um produto com este código de barras.']);
});
await teste('2.5', 'Gerente edita a categoria e a lista reflete a mudança', async () => {
  const r = await api('/produtos/' + produtoBase.id, { metodo: 'PUT', token: tk.gerente, corpo: { ...produtoBase, categoria: 'Alimentação' } });
  igual([r.status, r.dados.categoria], [200, 'Alimentação']);
  igual((await api('/produtos/' + produtoBase.id, { token: tk.gerente })).dados.categoria, 'Alimentação');
});
await teste('2.6', 'Produto inexistente ou id inválido devolve 404', async () => {
  igual((await api('/produtos/99999999-9999-4999-8999-999999999999', { token: tk.gerente })).status, 404);
  igual((await api('/produtos/abc', { token: tk.gerente })).status, 404);
});
await teste('2.7', 'Produto removido some da lista, do estoque e do PDV, e libera o código', async () => {
  const p = await criarProduto({ saldo: 3 });
  igual((await api('/produtos/' + p.id, { metodo: 'DELETE', token: tk.gerente })).status, 204);
  for (const rota of ['/produtos', '/estoque', '/vendas/produtos']) {
    verdade(!(await api(rota, { token: tk.gerente })).dados.some((x) => x.id === p.id), 'ainda aparece em ' + rota);
  }
  const de_novo = await api('/produtos', { metodo: 'POST', token: tk.gerente, corpo: { nome: 'E2E Recadastro', categoria: 'E2E', preco: 1, codigoBarras: p.codigoBarras } });
  igual(de_novo.status, 201, 'recadastro com o mesmo código:');
  criados.produtos.push(de_novo.dados.id);
});

// ---------------------------------------------------------------------------
grupo('3. Entrada de estoque e alerta de estoque mínimo (3.3)');

await teste('3.1', 'Produto novo começa com saldo 0 e em alerta (mínimo 5)', async () => {
  const p = (await api('/estoque', { token: tk.gerente })).dados.find((x) => x.id === produtoBase.id);
  igual([p.saldo, p.estoqueMinimo, p.alertaEstoqueBaixo], [0, 5, true]);
});
await teste('3.2', 'Entrada de 5 deixa saldo 5 ainda em alerta (igual ao mínimo); +1 sai do alerta', async () => {
  const a = await api('/estoque/entradas', { metodo: 'POST', token: tk.gerente, corpo: { produtoId: produtoBase.id, quantidade: 5, observacao: 'NF 123' } });
  igual([a.status, a.dados.saldo, a.dados.alertaEstoqueBaixo], [201, 5, true]);
  const b = await api('/estoque/entradas', { metodo: 'POST', token: tk.gerente, corpo: { produtoId: produtoBase.id, quantidade: 1 } });
  igual([b.dados.saldo, b.dados.alertaEstoqueBaixo], [6, false]);
});
await teste('3.3', 'Entradas inválidas (0, -1, 1,5, "3", sem produto, observação longa) não mudam o saldo', async () => {
  const casos = [
    { produtoId: produtoBase.id, quantidade: 0 }, { produtoId: produtoBase.id, quantidade: -1 },
    { produtoId: produtoBase.id, quantidade: 1.5 }, { produtoId: produtoBase.id, quantidade: '3' },
    { quantidade: 2 }, { produtoId: produtoBase.id, quantidade: 1, observacao: 'x'.repeat(501) },
  ];
  for (const corpo of casos) {
    igual((await api('/estoque/entradas', { metodo: 'POST', token: tk.gerente, corpo })).status, 400, JSON.stringify(corpo).slice(0, 60));
  }
  igual(await saldoDe(produtoBase.id), 6, 'saldo:');
});
await teste('3.4', 'Entrada para produto inexistente devolve 404', async () => {
  igual((await api('/estoque/entradas', { metodo: 'POST', token: tk.gerente, corpo: { produtoId: '99999999-9999-4999-8999-999999999999', quantidade: 1 } })).status, 404);
});
await teste('3.5', 'Editar o produto não altera o saldo, mesmo enviando "saldo" no corpo', async () => {
  await api('/produtos/' + produtoBase.id, { metodo: 'PUT', token: tk.gerente, corpo: { ...produtoBase, categoria: 'Ração', saldo: 999 } });
  igual(await saldoDe(produtoBase.id), 6);
});

// ---------------------------------------------------------------------------
grupo('4. Cadastro de clientes e pets (3.4)');

let cliente;
await teste('4.1', 'Atendente cadastra cliente com dois pets (e-mail normalizado, telefone com máscara)', async () => {
  const r = await api('/clientes', { metodo: 'POST', token: tk.atendente, corpo: {
    nome: 'E2E Ana Teste', telefone: '(16) 99123-4567', email: ' ANA.E2E@EXEMPLO.COM ',
    pets: [{ nome: 'Luna', especie: 'Gato', raca: '' }, { nome: 'Rex', especie: 'Cão', raca: 'SRD' }],
  } });
  igual(r.status, 201);
  igual([r.dados.pets.length, r.dados.email, r.dados.telefone], [2, 'ana.e2e@exemplo.com', '16991234567']);
  cliente = r.dados;
});
await teste('4.2', 'Editar telefone, editar um pet e adicionar um terceiro', async () => {
  igual((await api('/clientes/' + cliente.id, { metodo: 'PUT', token: tk.atendente, corpo: { nome: 'E2E Ana Teste', telefone: '1633334444', email: '' } })).status, 200);
  const luna = cliente.pets.find((p) => p.nome === 'Luna');
  igual((await api(`/clientes/${cliente.id}/pets/${luna.id}`, { metodo: 'PUT', token: tk.atendente, corpo: { nome: 'Luna', especie: 'Gato', raca: 'Siamês' } })).status, 200);
  igual((await api(`/clientes/${cliente.id}/pets`, { metodo: 'POST', token: tk.atendente, corpo: { nome: 'Bia', especie: 'Ave' } })).status, 201);
  const c = (await api('/clientes/' + cliente.id, { token: tk.atendente })).dados;
  igual([c.telefone, c.email, c.pets.length, c.pets.find((p) => p.nome === 'Luna').raca], ['1633334444', '', 3, 'Siamês']);
});
const clientesInvalidos = [
  ['sem nome', { nome: '' }], ['sem pets', { pets: [] }], ['pet sem espécie', { pets: [{ nome: 'X', especie: '' }] }],
  ['telefone com 8 dígitos', { telefone: '12345678' }], ['e-mail inválido', { email: 'ana@' }],
  ['21 pets', { pets: Array.from({ length: 21 }, (_, i) => ({ nome: 'P' + i, especie: 'Cão' })) }],
];
await teste('4.3', `Recusa ${clientesInvalidos.length} cadastros inválidos sem salvar nada pela metade`, async () => {
  const antes = (await api('/clientes', { token: tk.atendente })).dados.length;
  for (const [nome, troca] of clientesInvalidos) {
    const corpo = { nome: 'E2E Inválido', telefone: '', email: '', pets: [{ nome: 'Pet', especie: 'Cão' }], ...troca };
    igual((await api('/clientes', { metodo: 'POST', token: tk.atendente, corpo })).status, 400, nome + ':');
  }
  igual((await api('/clientes', { token: tk.atendente })).dados.length, antes, 'quantidade de clientes:');
});
await teste('4.4', 'Não é possível editar o pet pela rota de outro cliente (404)', async () => {
  const outro = (await api('/clientes', { metodo: 'POST', token: tk.atendente, corpo: { nome: 'E2E Bruno', pets: [{ nome: 'Thor', especie: 'Cão' }] } })).dados;
  const r = await api(`/clientes/${outro.id}/pets/${cliente.pets[0].id}`, { metodo: 'PUT', token: tk.atendente, corpo: { nome: 'Forjado', especie: 'Cão' } });
  igual(r.status, 404);
});
await teste('4.5', 'Busca de cliente inexistente devolve 404', async () => {
  igual((await api('/clientes/99999999-9999-4999-8999-999999999999', { token: tk.atendente })).status, 404);
});

// ---------------------------------------------------------------------------
grupo('5. Registro de venda no PDV (3.5)');

const vendasFeitas = [];
const hoje = diaBrasilia(0);
const baseRelatorio = (await relatorio(hoje, hoje)).dados || { quantidadeVendas: 0, valorTotal: 0 };
let P1, P2, P3;
await teste('5.1', 'Prepara massa: P1 R$ 29,90 (mín. 5, saldo 10), P2 R$ 15,50 (mín. 1, saldo 2), P3 R$ 0,10 (saldo 50)', async () => {
  P1 = await criarProduto({ preco: 29.9, minimo: 5, saldo: 10, nome: 'E2E P1 Ração' });
  P2 = await criarProduto({ preco: 15.5, minimo: 1, saldo: 2, nome: 'E2E P2 Areia' });
  P3 = await criarProduto({ preco: 0.1, minimo: 0, saldo: 50, nome: 'E2E P3 Petisco' });
  igual([await saldoDe(P1.id), await saldoDe(P2.id), await saldoDe(P3.id)], [10, 2, 50]);
});
await teste('5.2', 'Venda de 3×P1 + 1×P2 + 3×P3 no Pix: total R$ 105,50 e baixa exata do estoque', async () => {
  const r = await vender(tk.atendente, [
    { produtoId: P1.id, quantidade: 3 }, { produtoId: P2.id, quantidade: 1 }, { produtoId: P3.id, quantidade: 3 },
  ], 'pix', { clienteId: cliente.id });
  igual(r.status, 201);
  igual([r.dados.valorTotal, r.dados.quantidadeItens, r.dados.formaPagamento, r.dados.clienteId], [105.5, 7, 'pix', cliente.id]);
  igual(r.dados.itens.map((i) => i.subtotal).sort((a, b) => a - b), [0.3, 15.5, 89.7]);
  igual([await saldoDe(P1.id), await saldoDe(P2.id), await saldoDe(P3.id)], [7, 1, 47]);
  vendasFeitas.push(r.dados.valorTotal);
});
await teste('5.3', 'Alerta de estoque mínimo após a venda: P2 chega a saldo 1 = mínimo 1', async () => {
  const ultima = vendasFeitas.length;
  verdade(ultima > 0, 'venda 5.2 não ocorreu');
  const e = (await api('/estoque', { token: tk.gerente })).dados.find((x) => x.id === P2.id);
  igual([e.saldo, e.alertaEstoqueBaixo], [1, true]);
});
await teste('5.4', 'A resposta da venda lista os produtos que atingiram o mínimo', async () => {
  const r = await vender(tk.atendente, [{ produtoId: P1.id, quantidade: 2 }]); // P1: 7 → 5 = mínimo
  igual(r.status, 201);
  igual(r.dados.alertasEstoque.map((a) => [a.nome, a.saldo, a.estoqueMinimo]), [['E2E P1 Ração', 5, 5]]);
  vendasFeitas.push(r.dados.valorTotal);
});
await teste('5.5', 'Quantidade acima do saldo: 409 e NENHUM item é baixado', async () => {
  const r = await vender(tk.atendente, [{ produtoId: P3.id, quantidade: 1 }, { produtoId: P2.id, quantidade: 2 }]);
  igual(r.status, 409);
  verdade(/Nenhum item foi baixado/.test(r.dados.erro), r.dados.erro);
  igual([await saldoDe(P3.id), await saldoDe(P2.id)], [47, 1]);
});
const vendasInvalidas = [
  ['carrinho vazio', { formaPagamento: 'pix', itens: [] }, 400],
  ['quantidade 0', { formaPagamento: 'pix', itens: [{ quantidade: 0 }] }, 400],
  ['quantidade negativa', { formaPagamento: 'pix', itens: [{ quantidade: -1 }] }, 400],
  ['quantidade fracionada', { formaPagamento: 'pix', itens: [{ quantidade: 1.5 }] }, 400],
  ['quantidade em texto', { formaPagamento: 'pix', itens: [{ quantidade: '2' }] }, 400],
  ['forma de pagamento "boleto"', { formaPagamento: 'boleto', itens: [{ quantidade: 1 }] }, 400],
  ['sem forma de pagamento', { itens: [{ quantidade: 1 }] }, 400],
  ['produto inexistente', { formaPagamento: 'pix', itens: [{ produtoId: '99999999-9999-4999-8999-999999999999', quantidade: 1 }] }, 404],
  ['cliente inexistente', { formaPagamento: 'pix', clienteId: '99999999-9999-4999-8999-999999999999', itens: [{ quantidade: 1 }] }, 404],
];
await teste('5.6', `Recusa ${vendasInvalidas.length} vendas inválidas sem baixar estoque`, async () => {
  for (const [nome, corpo, status] of vendasInvalidas) {
    corpo.itens = corpo.itens.map((i) => ({ produtoId: P3.id, ...i }));
    igual((await api('/vendas', { metodo: 'POST', token: tk.atendente, corpo })).status, status, nome + ':');
  }
  igual(await saldoDe(P3.id), 47);
});
await teste('5.7', 'Produto removido não pode ser vendido (404)', async () => {
  const p = await criarProduto({ saldo: 5 });
  await api('/produtos/' + p.id, { metodo: 'DELETE', token: tk.gerente });
  igual((await vender(tk.atendente, [{ produtoId: p.id, quantidade: 1 }])).status, 404);
});
await teste('5.8', 'O total vem do servidor: preço e total enviados pelo navegador são ignorados', async () => {
  const r = await vender(tk.atendente, [{ produtoId: P3.id, quantidade: 2, preco: 0.01, subtotal: 0.02 }], 'pix', { valorTotal: 0.02 });
  igual([r.status, r.dados.valorTotal, r.dados.itens[0].precoUnitario], [201, 0.2, 0.1]);
  vendasFeitas.push(r.dados.valorTotal);
});
await teste('5.9', 'Forma de pagamento aceita "Cartão", "PIX" e "Dinheiro" e grava normalizada', async () => {
  for (const [entrada, gravada] of [['Cartão', 'cartao'], ['PIX', 'pix'], ['Dinheiro', 'dinheiro']]) {
    const r = await vender(tk.atendente, [{ produtoId: P3.id, quantidade: 1 }], entrada);
    igual([r.status, r.dados.formaPagamento], [201, gravada], entrada);
    vendasFeitas.push(r.dados.valorTotal);
  }
});
await teste('5.10', 'Itens repetidos do mesmo produto são somados na conferência de saldo', async () => {
  const r = await vender(tk.atendente, [{ produtoId: P2.id, quantidade: 1 }, { produtoId: P2.id, quantidade: 1 }]); // saldo 1
  igual(r.status, 409);
  igual(await saldoDe(P2.id), 1);
});
await teste('5.11', 'Duas vendas simultâneas da última unidade: só uma passa e o saldo fica 0', async () => {
  const [a, b] = await Promise.all([
    vender(tk.atendente, [{ produtoId: P2.id, quantidade: 1 }]),
    vender(tk.gerente, [{ produtoId: P2.id, quantidade: 1 }], 'cartao'),
  ]);
  igual([a.status, b.status].sort(), [201, 409]);
  igual(await saldoDe(P2.id), 0);
  vendasFeitas.push((a.status === 201 ? a : b).dados.valorTotal);
});
await teste('5.12', 'Produto com saldo 0 não pode ser vendido', async () => {
  igual((await vender(tk.atendente, [{ produtoId: P2.id, quantidade: 1 }])).status, 409);
});
await teste('5.13', 'Precisão: 10 vendas de R$ 0,10 somam exatamente R$ 1,00 no relatório', async () => {
  for (let i = 0; i < 10; i++) {
    const r = await vender(tk.atendente, [{ produtoId: P3.id, quantidade: 1 }]);
    igual(r.status, 201);
    vendasFeitas.push(r.dados.valorTotal);
  }
});

// ---------------------------------------------------------------------------
grupo('6. Relatório de vendas (3.6)');

await teste('6.1', 'Relatório de hoje soma exatamente as vendas feitas nesta execução', async () => {
  const r = await relatorio(hoje, hoje);
  igual(r.status, 200);
  igual(r.dados.quantidadeVendas - baseRelatorio.quantidadeVendas, vendasFeitas.length, 'quantidade:');
  const esperado = vendasFeitas.reduce((s, v) => s + centavos(v), 0);
  igual(centavos(r.dados.valorTotal) - centavos(baseRelatorio.valorTotal), esperado, 'valor (centavos):');
  igual(centavos(r.dados.valorTotal), r.dados.vendas.reduce((s, v) => s + centavos(v.valorTotal), 0), 'total = soma das linhas:');
});
await teste('6.2', 'As linhas trazem atendente, cliente, pagamento e itens', async () => {
  const r = await relatorio(hoje, hoje);
  const v = r.dados.vendas.find((x) => x.clienteId === cliente.id && centavos(x.valorTotal) === 10550);
  verdade(v, 'venda da 5.2 não encontrada');
  igual([v.clienteNome, v.formaPagamento, v.quantidadeItens, v.itens.length], ['E2E Ana Teste', 'pix', 7, 3]);
  verdade(v.atendenteNome, 'sem atendente');
});
await teste('6.3', 'Ontem a ontem não inclui as vendas de hoje', async () => {
  const ontem = diaBrasilia(-1);
  const r = await relatorio(ontem, ontem);
  igual(r.status, 200);
  verdade(!r.dados.vendas.some((v) => v.clienteId === cliente.id), 'venda de hoje apareceu em ontem');
});
await teste('6.4', 'Período sem vendas devolve tudo zerado', async () => {
  const r = await relatorio('2020-01-01', '2020-01-31');
  igual([r.dados.quantidadeVendas, r.dados.quantidadeItens, r.dados.valorTotal, r.dados.vendas.length], [0, 0, 0, 0]);
});
await teste('6.5', 'Período de 366 dias é aceito; 367 dias, datas invertidas ou inválidas dão 400', async () => {
  igual((await relatorio('2025-12-03', '2026-12-03')).status, 200, '366 dias:');
  for (const [a, b] of [['2025-12-02', '2026-12-03'], ['2026-12-03', '2026-12-01'], ['03/12/2026', '2026-12-03'], ['2026-02-30', '2026-03-01'], ['', '']]) {
    igual((await relatorio(a, b)).status, 400, `${a} a ${b}:`);
  }
});

// ---------------------------------------------------------------------------
grupo('7. Robustez da API');

await teste('7.1', 'JSON malformado devolve 400 com mensagem clara', async () => {
  const r = await api('/vendas', { metodo: 'POST', token: tk.atendente, bruto: '{"itens": [', cabecalhos: { 'Content-Type': 'application/json' } });
  igual([r.status, r.dados.erro], [400, 'Corpo da requisição não é um JSON válido.']);
});
await teste('7.2', 'Rota inexistente devolve 404', async () => {
  igual((await api('/nao-existe', { token: tk.gerente })).status, 404);
});
await teste('7.3', 'Usuário vindo no corpo é ignorado: a venda fica com quem está logado', async () => {
  const r = await vender(tk.atendente, [{ produtoId: P3.id, quantidade: 1 }], 'pix', { usuarioId: '22222222-2222-4222-8222-222222222222' });
  igual(r.status, 201);
  const eu = (await api('/auth/me', { token: tk.atendente })).dados.usuario.id;
  igual(r.dados.usuarioId, eu);
  vendasFeitas.push(r.dados.valorTotal);
});

// Limpeza: remove os produtos de teste (remoção lógica; as vendas continuam no histórico).
for (const id of criados.produtos) await api('/produtos/' + id, { metodo: 'DELETE', token: tk.gerente });

finalizar(process.env.SGPET_RESULTADO || new URL('./resultados/api.json', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), { ambiente: BASE });
