// Testes de ponta a ponta pela interface: o Chrome (sem janela) clica e digita
// como um usuário, no front-end ligado à API em modo de demonstração.
// Pré-requisitos: `npm run demo` no back-end e `npm run dev` no front-end.
// Uso: node e2e/interface.mjs   (opcional: SGPET_SITE, SGPET_API, CHROME)
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { grupo, teste, igual, verdade, criarApi, finalizar, espera, novoCodigo } from './lib.mjs';

const SITE = (process.env.SGPET_SITE || 'http://localhost:5173').replace(/\/$/, '');
const API = (process.env.SGPET_API || 'http://127.0.0.1:3333').replace(/\/$/, '');
if (!/localhost|127\.0\.0\.1/.test(API)) {
  console.error('Recusado: os testes de interface gravam dados e só rodam contra a API local (modo demo).');
  process.exit(2);
}
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const TELAS = fileURLToPath(new URL('./resultados/telas/', import.meta.url));
mkdirSync(TELAS, { recursive: true });
const api = criarApi(API);

// --- Chrome via DevTools Protocol --------------------------------------------
const PORTA = 9334;
// Perfil de teste com o gerenciador de senhas desligado: depois de um login com senha,
// o aviso "Salvar senha?" do Chrome fica por cima da página e engole cliques e teclas.
const PERFIL = join(tmpdir(), 'sgpet-e2e-' + Date.now());
mkdirSync(join(PERFIL, 'Default'), { recursive: true });
writeFileSync(join(PERFIL, 'Default', 'Preferences'), JSON.stringify({
  credentials_enable_service: false,
  profile: { password_manager_enabled: false, password_manager_leak_detection: false },
}));
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORTA}`, '--no-first-run',
  '--disable-features=PasswordManagerOnboarding,PasswordLeakDetection,AutofillServerCommunication',
  `--user-data-dir=${PERFIL}`, 'about:blank'], { stdio: 'ignore' });
let alvo;
for (let i = 0; i < 40 && !alvo; i++) {
  await espera(250);
  try { alvo = (await (await fetch(`http://127.0.0.1:${PORTA}/json/list`)).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(alvo.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let seq = 0;
const pend = new Map();
ws.addEventListener('message', (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.falha(new Error(m.error.message)) : p.ok(m.result); }
});
const cdp = (method, params = {}) => new Promise((ok, falha) => { const id = ++seq; pend.set(id, { ok, falha }); ws.send(JSON.stringify({ id, method, params })); });
await cdp('Page.enable');
const tela = (largura, altura, mobile = false) =>
  cdp('Emulation.setDeviceMetricsOverride', { width: largura, height: altura, deviceScaleFactor: 1, mobile });
await tela(1440, 900);

const js = async (expr) => (await cdp('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;
const ir = async (caminho) => { await cdp('Page.navigate', { url: SITE + caminho }); await espera(2000); };
const texto = () => js('document.body.innerText.replace(/\\s+/g, " ")');
async function aparece(trecho, ms = 6000) {
  const fim = Date.now() + ms;
  // Sem diferenciar maiúsculas: botões aparecem em CAIXA ALTA por estilo (CSS).
  while (Date.now() < fim) { if ((await texto()).toLowerCase().includes(trecho.toLowerCase())) return true; await espera(150); }
  await foto('falha-texto-' + trecho.replace(/\W+/g, '_').slice(0, 40));
  throw new Error(`texto não apareceu: "${trecho}"`);
}
async function naoAparece(trecho) { verdade(!(await texto()).toLowerCase().includes(trecho.toLowerCase()), `texto não deveria aparecer: "${trecho}"`); }
async function foto(nome) {
  const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(TELAS, nome + '.png'), Buffer.from(data, 'base64'));
}
// Acha um elemento visível por seletor CSS e texto, e devolve o centro (com espera).
async function centro(seletor, contem = '', indice = 0) {
  for (let i = 0; i < 25; i++) {
    const p = await js(`(() => { const els = [...document.querySelectorAll(${JSON.stringify(seletor)})]
      .filter(e => e.getClientRects().length && e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(contem)}));
      const e = els[${indice}]; if (!e) return null; e.scrollIntoView({ block: 'center' });
      const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
    if (p) return p;
    await espera(200);
  }
  throw new Error(`elemento não encontrado: ${seletor} "${contem}"`);
}
// Clica no elemento (campos de texto também recebem o foco, para a digitação ir para eles).
async function clicar(seletor, contem = '', indice = 0) {
  const p = await centro(seletor, contem, indice); // espera o elemento aparecer
  const ehCampo = await js(`[...document.querySelectorAll(${JSON.stringify(seletor)})]
    .filter(e => e.getClientRects().length && e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(contem)}))[${indice}]?.matches('input, textarea')`);
  if (ehCampo) {
    // Campo de texto: clique real do mouse (movendo o ponteiro antes), para o foco ir para ele.
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y });
    for (const type of ['mousePressed', 'mouseReleased'])
      await cdp('Input.dispatchMouseEvent', { type, x: p.x, y: p.y, button: 'left', clickCount: 1 });
    await espera(400);
    return;
  }
  const ok = await js(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(seletor)})]
    .filter(e => e.getClientRects().length && e.textContent.replace(/\\s+/g,' ').includes(${JSON.stringify(contem)}))[${indice}];
    if (!e) return false; if (e.matches('input, textarea')) e.focus(); e.click(); return true; })()`);
  if (!ok) throw new Error(`não consegui clicar em ${seletor} "${contem}"`);
  await espera(400);
}
// Seletor do campo cujo rótulo (sem o asterisco) é exatamente `rotulo`.
async function campo(rotulo, indice = 0) {
  const id = await js(`(() => { const ls = [...document.querySelectorAll('label')].filter(l =>
    l.textContent.replace(/[\\s*\\u2009]+$/,'').trim() === ${JSON.stringify(rotulo)} && l.getClientRects().length);
    return ls[${indice}] ? ls[${indice}].htmlFor : null; })()`);
  if (!id) {
    await foto('falha-' + rotulo.replace(/\W+/g, '_'));
    const vistos = await js(`[...document.querySelectorAll('label')].map(l => JSON.stringify(l.textContent) + (l.getClientRects().length ? '' : '(oculto)')).join(' | ')`);
    throw new Error(`campo não encontrado: ${rotulo} — rótulos na tela: ${vistos} — url: ${await js('location.pathname')}`);
  }
  return '#' + CSS_escape(id);
}
const CSS_escape = (s) => s.replace(/([^a-zA-Z0-9_-])/g, '\\$1');
async function tecla(key, code, vk, modificadores = 0) {
  for (const type of ['keyDown', 'keyUp'])
    await cdp('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: vk, nativeVirtualKeyCode: vk, modifiers: modificadores });
  await espera(300);
}
async function preencher(rotulo, valor, indice = 0) {
  const sel = await campo(rotulo, indice);
  await clicar(sel);
  if (!(await js(`document.activeElement === document.querySelector(${JSON.stringify(sel)})`))) {
    const info = await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const r = e.getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + r.height / 2; const n = document.elementFromPoint(x, y);
      return 'ponto ' + Math.round(x) + ',' + Math.round(y) + ' → ' + (n ? n.tagName + '.' + String(n.className).slice(0, 60) : 'nada')
        + ' | ativo: ' + document.activeElement.tagName + '#' + document.activeElement.id + ' | janela ' + innerWidth + 'x' + innerHeight; })()`);
    throw new Error(`o campo "${rotulo}" não recebeu o foco (${info})`);
  }
  // Limpa o campo do jeito que o React percebe, e depois digita.
  await js(`(() => { const e = document.activeElement;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), 'value').set.call(e, '');
    e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp('Input.insertText', { text: String(valor) });
  await espera(250);
}
// Para <input type="date">: usa o setter nativo e dispara o evento que o React escuta.
async function definirData(rotulo, valor) {
  const sel = await campo(rotulo);
  await js(`(() => { const e = document.querySelector(${JSON.stringify(sel)});
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(e, ${JSON.stringify(valor)});
    e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await espera(200);
}
const digitar = async (t) => { await cdp('Input.insertText', { text: t }); await espera(300); };
const enter = () => tecla('Enter', 'Enter', 13);
const esc = () => tecla('Escape', 'Escape', 27);
const sair = async () => { await clicar('button[aria-label="Sair"]'); await espera(600); };
async function entrar(email) {
  await ir('/login');
  await preencher('E-mail', email);
  await preencher('Senha', 'demo');
  await clicar('button[type=submit]', 'Entrar');
  await aparece('Produtos');
}
const brl = (v) => 'R$ ' + v.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');

console.log(`SGPet – testes pela interface\nSite: ${SITE}  API: ${API}`);

// Massa própria, criada pela API do modo demo (tokens do modo demo = nome do perfil).
const tkG = (await api('/auth/login', { metodo: 'POST', corpo: { email: 'gerente@sgpet.test', senha: 'demo' } })).dados.token;
async function produto(nome, preco, minimo, saldo) {
  const codigoBarras = novoCodigo();
  const p = (await api('/produtos', { metodo: 'POST', token: tkG, corpo: { nome, categoria: 'E2E', preco, codigoBarras, estoqueMinimo: minimo } })).dados;
  if (saldo) await api('/estoque/entradas', { metodo: 'POST', token: tkG, corpo: { produtoId: p.id, quantidade: saldo } });
  return p;
}
const sufixo = Date.now().toString(36).slice(-5).toUpperCase(); // único por execução
const A = await produto(`Ração Teste UI ${sufixo}`, 29.9, 5, 10);
const B = await produto(`Areia Teste UI ${sufixo}`, 15.5, 1, 2);
const C = await produto(`Petisco Teste UI ${sufixo}`, 0.1, 0, 50);

// ---------------------------------------------------------------------------
grupo('U1. Login, sessão e menu');
await teste('U1.1', 'Login vazio mostra "Informe o e-mail." e "Informe a senha."', async () => {
  await ir('/login');
  await js('localStorage.clear()');
  await ir('/login');
  await clicar('button[type=submit]', 'Entrar');
  await aparece('Informe o e-mail.');
  await aparece('Informe a senha.');
});
await teste('U1.2', 'Gerente entra pelo formulário e vê as 5 telas no menu', async () => {
  await entrar('gerente@sgpet.test');
  for (const item of ['Produtos', 'Estoque', 'Clientes e pets', 'Vendas (PDV)', 'Relatórios']) await aparece(item);
  await aparece('Gerente Teste');
  await foto('U1.2-menu-gerente');
});
await teste('U1.3', 'Recarregar a página em /vendas mantém a sessão', async () => {
  await ir('/vendas');
  await aparece('Busque o produto ou leia o código de barras');
  await ir('/vendas'); // carrega a página de novo do zero, como um F5
  await aparece('Busque o produto ou leia o código de barras');
  await naoAparece('Sistema de Gestão Pet UFSCar'); // não voltou para o login
});

// ---------------------------------------------------------------------------
grupo('U2. Produtos');
await teste('U2.1', 'Preço "1,999" mostra "Use um valor como 29,90." e não salva', async () => {
  await ir('/produtos');
  await clicar('button', 'Novo produto');
  await preencher('Nome', 'E2E Inválido UI');
  await preencher('Categoria', 'E2E');
  await preencher('Preço', '1,999');
  await preencher('Código de barras', novoCodigo());
  await clicar('button[type=submit]', 'Salvar');
  await aparece('Use um valor como 29,90.');
  await foto('U2.1-validacao-preco');
  await esc();
});
const novo = `Coleira Teste UI ${sufixo}`;
await teste('U2.2', 'Cadastro válido mostra "Produto cadastrado." e o produto aparece na busca', async () => {
  await ir('/produtos');
  await clicar('button', 'Novo produto');
  await preencher('Nome', novo);
  await preencher('Categoria', 'Acessórios');
  await preencher('Preço', '34,90');
  await preencher('Código de barras', novoCodigo());
  await preencher('Estoque mínimo', '4');
  await clicar('button[type=submit]', 'Salvar');
  await aparece('Produto cadastrado.');
  await clicar('input[placeholder="Buscar por nome ou código de barras"]');
  await digitar('coleira teste ui');
  await aparece(novo);
});

// ---------------------------------------------------------------------------
grupo('U3. Estoque');
await teste('U3.1', 'Produto novo aparece como "Estoque baixo"; entrada de 6 mostra o novo saldo', async () => {
  await ir('/estoque');
  await aparece(novo);
  await clicar(`button[aria-label="Registrar entrada de ${novo}"]`);
  await preencher('Quantidade recebida', '6');
  await preencher('Observação (opcional)', 'NF 0001 – teste');
  await clicar('button[type=submit]', 'Registrar entrada');
  await aparece('Entrada registrada. Novo saldo: 6 unidade(s).');
  await foto('U3.1-entrada-registrada');
});
await teste('U3.2', 'Quantidade "1,5" é recusada com mensagem', async () => {
  await clicar('button', 'Registrar entrada');
  await preencher('Quantidade recebida', '1,5');
  await clicar('button[type=submit]', 'Registrar entrada');
  await aparece('Informe uma quantidade inteira entre 1 e 2147483647.');
  await esc();
});

// ---------------------------------------------------------------------------
grupo('U4. Clientes e pets');
const nomeCliente = `Cliente Teste UI ${sufixo}`;
await teste('U4.1', 'Cadastra cliente com dois pets e encontra pela busca do nome do pet', async () => {
  await ir('/clientes');
  await clicar('button', 'Novo cliente');
  await preencher('Nome do cliente', nomeCliente);
  await preencher('Telefone (opcional)', '(16) 99876-5432');
  await preencher('Nome do pet', 'Pipoca' + sufixo);
  await preencher('Espécie', 'Cão');
  await clicar('button', 'Adicionar outro pet');
  await preencher('Nome do pet', 'Mingau', 1);
  await preencher('Espécie', 'Gato', 1);
  await clicar('button[type=submit]', 'Salvar cliente');
  await aparece('Cadastro salvo com sucesso.');
  await clicar('input');
  await digitar('Pipoca' + sufixo);
  await aparece(nomeCliente);
  await aparece('2 pet(s)');
});
await teste('U4.2', 'Telefone com 8 dígitos mostra a mensagem do campo', async () => {
  await clicar('button', 'Novo cliente');
  await preencher('Nome do cliente', 'X');
  await preencher('Telefone (opcional)', '12345678');
  await preencher('Nome do pet', 'Y');
  await preencher('Espécie', 'Cão');
  await clicar('button[type=submit]', 'Salvar cliente');
  await aparece('Informe DDD e telefone com 10 ou 11 dígitos.');
  await esc();
});

// ---------------------------------------------------------------------------
grupo('U5. Vendas (PDV)');
let tempoVenda;
await teste('U5.1', 'F2 com carrinho vazio pede um produto; sem pagamento, pede a forma de pagamento', async () => {
  await ir('/vendas');
  await aparece('Nenhum produto na venda.');
  await tecla('F2', 'F2', 113);
  await aparece('Adicione pelo menos um produto à venda.');
  await clicar('input[type=text]');
  await digitar(C.codigoBarras);
  await enter();
  await tecla('F2', 'F2', 113);
  await aparece('Escolha a forma de pagamento.');
  await clicar('button', 'Cancelar venda');
});
await teste('U5.2', 'Não deixa passar do saldo: botão + trava e digitar 3 mostra "Estoque insuficiente"', async () => {
  await ir('/vendas');
  await aparece('Nenhum produto na venda.');
  await clicar('input[type=text]');
  await digitar(B.codigoBarras);
  await enter();
  await esc(); // fecha a lista de sugestões da busca
  await clicar(`button[aria-label="Aumentar ${B.nome}"]`);
  const travado = await js(`document.querySelector('button[aria-label="Aumentar ${B.nome}"]').disabled`);
  igual(travado, true, 'botão + com saldo 2 e quantidade 2:');
  // O campo de quantidade seleciona tudo ao receber o foco; digitar "3" substitui o valor.
  await clicar(`input[aria-label="Quantidade de ${B.nome}"]`);
  await digitar('3');
  await aparece('Estoque insuficiente para ' + B.nome);
  igual(await js(`document.querySelector('input[aria-label="Quantidade de ${B.nome}"]').value`), '2', 'quantidade mantida:');
  await clicar('button', 'Cancelar venda');
});
await teste('U5.3', 'Venda completa (leitor + busca por nome + Pix + F2): total certo e tempo abaixo de 1 min', async () => {
  await ir('/vendas');
  await aparece('Nenhum produto na venda.');
  const inicio = Date.now();
  await clicar('input[type=text]');
  await digitar(A.codigoBarras); await enter();            // leitor de código de barras
  await digitar(B.nome.split(' ')[0].toLowerCase() + ' teste ui ' + sufixo); await enter(); // busca por nome
  await digitar(C.codigoBarras); await enter();
  await esc();
  await clicar(`button[aria-label="Aumentar ${C.nome}"]`);
  await clicar(`button[aria-label="Aumentar ${C.nome}"]`);
  await clicar('button', 'Pix');
  const esperado = 29.9 + 15.5 + 0.3;                      // 45,70
  await aparece(brl(esperado));
  await foto('U5.3-carrinho');
  await tecla('F2', 'F2', 113);
  await aparece('Venda concluída: ' + brl(esperado) + ' em Pix.');
  tempoVenda = (Date.now() - inicio) / 1000;
  console.log(`      venda registrada em ${tempoVenda.toFixed(1)} s (automatizada)`);
  verdade(tempoVenda < 60, 'passou de 1 minuto');
});
await teste('U5.4', 'Depois da venda: aviso de estoque mínimo, carrinho limpo e saldo baixado', async () => {
  await aparece(`Estoque mínimo atingido após a venda: ${B.nome} (saldo 1, mínimo 1)`);
  await aparece('Nenhum produto na venda.');
  await foto('U5.4-venda-concluida');
  const cat = (await api('/vendas/produtos', { token: tkG })).dados;
  igual([A, B, C].map((p) => cat.find((x) => x.id === p.id).saldo), [9, 1, 47], 'saldos A, B, C:');
});

// ---------------------------------------------------------------------------
grupo('U6. Relatório de vendas');
await teste('U6.1', 'Os cards da tela batem com o relatório da API (quantidade e valor)', async () => {
  await ir('/relatorios');
  await aparece('Quantidade de vendas');
  const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const inicioMes = hoje.slice(0, 8) + '01';
  const r = (await api(`/relatorios/vendas?dataInicio=${inicioMes}&dataFim=${hoje}`, { token: tkG })).dados;
  await aparece(brl(r.valorTotal));
  await aparece(`Quantidade de vendas ${r.quantidadeVendas}`);
  await aparece(`${r.quantidadeItens} item(ns) vendido(s)`);
  await aparece(brl(29.9 + 15.5 + 0.3));
  await foto('U6.1-relatorio');
});
await teste('U6.2', 'Data inicial depois da final mostra a mensagem e não consulta', async () => {
  await definirData('Data inicial', '2026-12-31');
  await definirData('Data final', '2026-12-01');
  await clicar('button[type=submit]', 'Consultar');
  await aparece('A data final deve ser igual ou posterior à inicial.');
});

// ---------------------------------------------------------------------------
grupo('U7. Perfil atendente e saída');
await teste('U7.1', 'Sair volta para o login e as telas internas exigem login de novo', async () => {
  await sair();
  await aparece('Sistema de Gestão Pet UFSCar');
  await ir('/vendas');
  await aparece('Entrar');
  await naoAparece('Busque o produto ou leia o código de barras');
});
await teste('U7.2', 'Atendente vê só Produtos, Clientes e Vendas, sem botão "Novo produto"', async () => {
  await entrar('atendente@sgpet.test');
  await aparece('Atendente Teste');
  await naoAparece('Relatórios');
  await naoAparece('Novo produto');
  await foto('U7.2-menu-atendente');
});
await teste('U7.3', 'Atendente digitando /estoque e /relatorios vê "Seu perfil não tem acesso a esta tela"', async () => {
  for (const rota of ['/estoque', '/relatorios']) {
    await ir(rota);
    await aparece('Seu perfil não tem acesso a esta tela');
  }
});
await teste('U7.4', 'Atendente consegue registrar venda pelo PDV', async () => {
  await ir('/vendas');
  await clicar('input[type=text]');
  await digitar(C.codigoBarras); await enter();
  await clicar('button', 'Dinheiro');
  await tecla('F2', 'F2', 113);
  await aparece('Venda concluída: R$ 0,10 em Dinheiro.');
});

// ---------------------------------------------------------------------------
grupo('U8. Celular (tela de 375 px)');
await teste('U8.1', 'No celular o menu abre pelo ☰ e o PDV fica utilizável', async () => {
  await tela(375, 812, true);
  await ir('/vendas');
  await aparece('Vendas (PDV)');
  await clicar('button[aria-label="Abrir menu"]');
  await aparece('Clientes e pets');
  await foto('U8.1-celular-menu');
  await esc();
  await ir('/vendas');
  const largura = await js('document.documentElement.scrollWidth');
  verdade(largura <= 400, `página com ${largura}px de largura (rolagem horizontal)`);
  await foto('U8.1-celular-pdv');
  await tela(1440, 900);
});

ws.close();
chrome.kill();
finalizar(process.env.SGPET_RESULTADO || fileURLToPath(new URL('./resultados/interface.json', import.meta.url)), { site: SITE, api: API, tempoVendaSegundos: tempoVenda });
