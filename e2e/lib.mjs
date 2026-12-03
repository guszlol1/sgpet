// Mini framework de testes de ponta a ponta do SGPet: sem dependências (Node 22+).
// Cada teste tem um id (o cenário do roteiro), um nome e uma função; o resultado
// vai para o terminal e para um arquivo JSON, usado no relatório de testes.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const resultados = [];
let grupoAtual = '';

export function grupo(nome) {
  grupoAtual = nome;
  console.log('\n## ' + nome);
}

export async function teste(id, nome, fn) {
  const inicio = Date.now();
  try {
    await fn();
    resultados.push({ grupo: grupoAtual, id, nome, ok: true, ms: Date.now() - inicio });
    console.log(`  ✔ ${id} ${nome}`);
  } catch (e) {
    resultados.push({ grupo: grupoAtual, id, nome, ok: false, ms: Date.now() - inicio, erro: e.message });
    console.log(`  ✘ ${id} ${nome}\n      ${e.message}`);
  }
}

export function igual(recebido, esperado, msg = '') {
  const a = JSON.stringify(recebido);
  const b = JSON.stringify(esperado);
  if (a !== b) throw new Error(`${msg} esperado ${b}, recebido ${a}`.trim());
}

export function verdade(cond, msg) {
  if (!cond) throw new Error(msg);
}

// Cliente HTTP simples: devolve { status, dados, cabecalhos }.
export function criarApi(base) {
  return async function api(caminho, { metodo = 'GET', corpo, token, cabecalhos = {}, bruto } = {}) {
    const r = await fetch(base + caminho, {
      method: metodo,
      headers: {
        ...(token && { Authorization: 'Bearer ' + token }),
        ...(corpo !== undefined && { 'Content-Type': 'application/json' }),
        ...cabecalhos,
      },
      body: bruto !== undefined ? bruto : corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    const texto = await r.text();
    let dados = null;
    try {
      dados = texto ? JSON.parse(texto) : null;
    } catch {
      dados = texto;
    }
    return { status: r.status, dados, cabecalhos: r.headers };
  };
}

export function finalizar(arquivo, meta = {}) {
  const total = resultados.length;
  const falhas = resultados.filter((r) => !r.ok);
  console.log(`\n${total - falhas.length}/${total} testes aprovados` + (falhas.length ? `, ${falhas.length} falharam` : ''));
  if (arquivo) {
    mkdirSync(dirname(arquivo), { recursive: true });
    writeFileSync(arquivo, JSON.stringify({ ...meta, executadoEm: new Date().toISOString(), resultados }, null, 2));
  }
  process.exitCode = falhas.length ? 1 : 0;
}

export const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// Código de barras único por execução (prefixo 2 = uso interno da loja).
let contador = 0;
const raiz = String(Date.now()).slice(-8);
export function novoCodigo() {
  return '2' + raiz + String(++contador).padStart(4, '0');
}

// Data local AAAA-MM-DD no fuso de Brasília.
export function diaBrasilia(deslocamentoDias = 0) {
  const d = new Date(Date.now() + deslocamentoDias * 86400000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(d);
}
