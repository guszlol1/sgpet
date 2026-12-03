// Testes do ambiente publicado que NÃO gravam nada e não usam senhas reais:
// disponibilidade, segurança (login, permissões, CORS) e o front-end na Vercel.
// Uso: node e2e/publicado.mjs   (opcional: SGPET_API e SGPET_SITE)
import { grupo, teste, igual, verdade, criarApi, finalizar } from './lib.mjs';

const API = (process.env.SGPET_API || 'https://sgpet-api.onrender.com').replace(/\/$/, '');
const SITE = (process.env.SGPET_SITE || 'https://sgpet.vercel.app').replace(/\/$/, '');
const api = criarApi(API);
const preflight = (origem) =>
  fetch(API + '/auth/login', {
    method: 'OPTIONS',
    headers: { Origin: origem, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
  });

console.log(`SGPet – testes do ambiente publicado (somente leitura)\nAPI: ${API}\nSite: ${SITE}`);

grupo('P1. Disponibilidade');
await teste('P1.1', 'API responde /health (acorda o servidor se estiver dormindo)', async () => {
  const inicio = Date.now();
  const r = await api('/health');
  igual([r.status, r.dados.status], [200, 'ok']);
  console.log(`      primeira resposta em ${((Date.now() - inicio) / 1000).toFixed(1)} s`);
});
await teste('P1.2', 'Tempo de resposta com o servidor acordado: média de 10 chamadas abaixo de 1 s', async () => {
  const tempos = [];
  for (let i = 0; i < 10; i++) {
    const t = Date.now();
    igual((await api('/health')).status, 200);
    tempos.push(Date.now() - t);
  }
  const media = tempos.reduce((a, b) => a + b, 0) / tempos.length;
  console.log(`      média ${Math.round(media)} ms, máximo ${Math.max(...tempos)} ms`);
  verdade(media < 1000, `média de ${Math.round(media)} ms`);
});
const telas = ['/', '/login', '/produtos', '/estoque', '/clientes', '/vendas', '/relatorios'];
await teste('P1.3', `Site abre todas as ${telas.length} rotas, inclusive recarregando direto (sem 404)`, async () => {
  for (const t of telas) {
    const r = await fetch(SITE + t);
    igual(r.status, 200, t);
    verdade((await r.text()).includes('<div id="root">'), t + ' não é a aplicação');
  }
});
await teste('P1.4', 'O front-end publicado aponta para a API do Render', async () => {
  const html = await (await fetch(SITE + '/')).text();
  const js = html.match(/assets\/index-[^"]+\.js/)?.[0];
  verdade(js, 'bundle não encontrado');
  const codigo = await (await fetch(`${SITE}/${js}`)).text();
  verdade(codigo.includes(new URL(API).host), 'bundle não contém ' + new URL(API).host);
  verdade(!/sb_secret_|service_role/.test(codigo), 'o bundle contém referência à chave secreta');
});

grupo('P2. Login e permissões no ambiente real');
await teste('P2.1', 'Senha errada é recusada pelo Supabase Auth (401)', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: 'gerente@sgpet.test', senha: 'senha-errada-e2e' } });
  igual([r.status, r.dados.erro], [401, 'E-mail ou senha incorretos.']);
});
await teste('P2.2', 'Dados de login inválidos são recusados antes de consultar o Supabase (400)', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: 'x', senha: '' } });
  igual([r.status, Boolean(r.dados.detalhes.email), Boolean(r.dados.detalhes.senha)], [400, true, true]);
});
await teste('P2.3', 'Refresh token inválido é recusado (401)', async () => {
  igual((await api('/auth/renovar', { metodo: 'POST', corpo: { refreshToken: 'invalido' } })).status, 401);
});
const rotas = [
  ['GET', '/auth/me'], ['GET', '/produtos'], ['POST', '/produtos'], ['PUT', '/produtos/99999999-9999-4999-8999-999999999999'],
  ['DELETE', '/produtos/99999999-9999-4999-8999-999999999999'], ['GET', '/estoque'], ['POST', '/estoque/entradas'],
  ['GET', '/clientes'], ['POST', '/clientes'], ['GET', '/vendas/produtos'], ['POST', '/vendas'],
  ['GET', '/relatorios/vendas?dataInicio=2026-12-01&dataFim=2026-12-01'],
];
await teste('P2.4', `As ${rotas.length} rotas protegidas recusam acesso sem login (401) e não gravam nada`, async () => {
  for (const [metodo, rota] of rotas) {
    const r = await api(rota, { metodo, corpo: ['POST', 'PUT'].includes(metodo) ? { nome: 'E2E' } : undefined });
    igual(r.status, 401, `${metodo} ${rota}:`);
  }
});
await teste('P2.5', 'Token forjado (formato JWT falso) é recusado (401)', async () => {
  const falso = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.assinatura';
  igual((await api('/vendas/produtos', { token: falso })).status, 401);
});

grupo('P3. CORS e robustez');
await teste('P3.1', 'O site da Vercel é liberado no CORS', async () => {
  const r = await preflight(SITE);
  igual(r.headers.get('access-control-allow-origin'), SITE);
});
await teste('P3.2', 'Um site qualquer NÃO é liberado no CORS', async () => {
  const r = await preflight('https://site-malicioso.example');
  igual(r.headers.get('access-control-allow-origin'), null);
});
await teste('P3.3', 'JSON malformado devolve 400 com mensagem clara', async () => {
  const r = await api('/auth/login', { metodo: 'POST', bruto: '{"email":', cabecalhos: { 'Content-Type': 'application/json' } });
  igual([r.status, r.dados.erro], [400, 'Corpo da requisição não é um JSON válido.']);
});
await teste('P3.4', 'Rota inexistente devolve 404 em JSON', async () => {
  const r = await api('/nao-existe');
  igual([r.status, r.dados.erro], [404, 'Rota não encontrada.']);
});
await teste('P3.5', 'Respostas de erro não expõem detalhes internos (stack trace, SQL)', async () => {
  const r = await api('/auth/login', { metodo: 'POST', corpo: { email: 'a@b.co', senha: "' OR 1=1 --" } });
  const texto = JSON.stringify(r.dados);
  igual(r.status, 401);
  verdade(!/at |stack|select |postgres|supabase/i.test(texto), 'resposta expõe detalhes: ' + texto);
});
await teste('P3.6', 'Banco do Supabase não aceita leitura direta pela API pública sem chave', async () => {
  const r = await fetch('https://edmsthhofkddhnvkqnfh.supabase.co/rest/v1/produtos?select=*');
  verdade([401, 403].includes(r.status), 'status ' + r.status);
});

finalizar(process.env.SGPET_RESULTADO || new URL('./resultados/publicado.json', import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'), { api: API, site: SITE });
