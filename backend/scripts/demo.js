// Modo de demonstração: sobe a API com os dados só em memória, sem Supabase.
// Plano B da apresentação, caso o Supabase ou o Render fiquem indisponíveis.
//
// Uso: `npm run demo` (porta 3333) e, em outro terminal, `npm run dev` no front-end.
// Logins: gerente@sgpet.test e atendente@sgpet.test, com qualquer senha.
// Os dados voltam ao início a cada reinício.

const { randomUUID } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { criarCenario } = require('../tests/helpers/sprint2-fixtures');

const PORTA = Number(process.env.PORT) || 3333;
const SEED = path.join(__dirname, '..', '..', 'supabase', 'seed', '01_produtos.sql');

// Relógio ajustável: permite registrar o histórico de vendas em dias anteriores.
let relogio = null;
const cenario = criarCenario({ agora: () => relogio || new Date(), senhaValida: (s) => s.length > 0 });

// Produtos do seed do Supabase. Saldo inicial = 3× o mínimo, com dois produtos
// já em alerta, para a demonstração do estoque baixo.
const SALDOS_EM_ALERTA = { '7890000000031': 30, '7890000000079': 2 };
cenario.produtos.clear();
const linha = /\('([^']+)',\s*'([^']+)',\s*([\d.]+),\s*'(\d+)',\s*(\d+)\)/g;
for (const [, nome, categoria, preco, codigoBarras, minimo] of fs
  .readFileSync(SEED, 'utf8')
  .matchAll(linha)) {
  const id = randomUUID();
  const estoqueMinimo = Number(minimo);
  cenario.produtos.set(id, {
    id,
    nome,
    categoria,
    preco: Number(preco),
    codigoBarras,
    estoqueMinimo,
    saldo: SALDOS_EM_ALERTA[codigoBarras] ?? estoqueMinimo * 3,
    ativo: true,
  });
}

// Clientes de exemplo.
const CLIENTES = [
  ['Ana Souza', '16991234567', 'ana@exemplo.com', [['Luna', 'Gato', 'SRD'], ['Rex', 'Cão', 'Labrador']]],
  ['Bruno Lima', '16998765432', '', [['Thor', 'Cão', 'Pastor Alemão']]],
];
const idsClientes = [];
for (const [nome, telefone, email, pets] of CLIENTES) {
  const id = randomUUID();
  idsClientes.push(id);
  cenario.clientes.set(id, { id, nome, telefone, email });
  for (const [nomePet, especie, raca] of pets) {
    const petId = randomUUID();
    cenario.pets.set(petId, { id: petId, clienteId: id, nome: nomePet, especie, raca });
  }
}

// Histórico de vendas nos últimos dias, registrado pela própria API (com baixa de estoque).
async function registrarHistorico(base) {
  const produtos = [...cenario.produtos.values()];
  const porCodigo = (codigo) => produtos.find((p) => p.codigoBarras === codigo).id;
  const vendas = [
    [3, 'atendente', 'pix', null, [['7890000000017', 1], ['7890000000048', 2]]],
    [3, 'atendente', 'dinheiro', 0, [['7890000000062', 1]]],
    [2, 'gerente', 'cartao', 1, [['7890000000093', 1], ['7890000000086', 2]]],
    [1, 'atendente', 'pix', null, [['7890000000055', 1], ['7890000000109', 1]]],
    [1, 'atendente', 'cartao', 0, [['7890000000024', 1]]],
  ];
  for (const [diasAtras, token, formaPagamento, cliente, itens] of vendas) {
    relogio = new Date(Date.now() - diasAtras * 24 * 60 * 60 * 1000);
    relogio.setHours(10 + diasAtras, 15, 0, 0);
    const resposta = await fetch(base + '/vendas', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formaPagamento,
        clienteId: cliente === null ? null : idsClientes[cliente],
        itens: itens.map(([codigo, quantidade]) => ({ produtoId: porCodigo(codigo), quantidade })),
      }),
    });
    if (!resposta.ok) throw new Error('Falha ao criar o histórico: ' + (await resposta.text()));
  }
  relogio = null;
}

const servidor = cenario.app.listen(PORTA, async () => {
  await registrarHistorico(`http://localhost:${PORTA}`);
  console.log(`SGPet em modo de demonstração: http://localhost:${PORTA}`);
  console.log('Dados só em memória (voltam ao início a cada reinício).');
  console.log('Logins: gerente@sgpet.test ou atendente@sgpet.test, com qualquer senha.');
  console.log(
    `${cenario.produtos.size} produtos, ${cenario.clientes.size} clientes e ${cenario.vendas.length} vendas de exemplo.`
  );
});
servidor.on('error', (erro) => {
  console.error(erro.code === 'EADDRINUSE' ? `A porta ${PORTA} já está em uso.` : erro);
  process.exit(1);
});
