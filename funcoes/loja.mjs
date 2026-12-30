// Loja da Garra: frete (Melhor Envio) e pagamento (Mercado Pago).
// Nenhuma senha fica aqui. As chaves são variáveis de ambiente na Netlify:
//   MP_TOKEN  Access Token de produção do Mercado Pago
//   ME_TOKEN  token do Melhor Envio com permissão de cotação
//   VENDEDOR  quem vende: nome, CNPJ e endereço. CPF e complemento (apto, bloco) nunca saem daqui para o site
// Enquanto faltar uma delas, o site continua recebendo pedidos só por e-mail.
import { createHash, randomInt, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import catalogo from '../produtos.js';

const { PRODUTOS, CEP_ORIGEM, EMAIL_LOJA, somaPedido } = catalogo;
const MAX_ITENS = 5;
const env = k => (process.env[k] || '').trim();
const ativa = () => !!(env('MP_TOKEN') && env('ME_TOKEN') && env('VENDEDOR'));
const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const cent = v => Math.round(v * 100) / 100;
class Aviso extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
// O CPF e o complemento do endereço ficam só no servidor. CNPJ, quando houver, aparece.
const vendedor = () => env('VENDEDOR').split(',').map(x => x.trim()).filter(x => x && !/^(cpf\b|ap(to|artamento)?\b|bloco\b|bl\b)/i.test(x) && !/^\d{3}\.?\d{3}\.?\d{3}-?\d{2}$/.test(x)).join(', ');
const loja = () => getStore({ name: 'pedidos', consistency: 'strong' });
const reais = v => 'R$ ' + v.toFixed(2).replace('.', ',');
const soNum = v => String(v ?? '').replace(/\D/g, '');
const txt = (v, max = 120) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const busca = (url, o = {}, ms = 9000) => fetch(url, { ...o, signal: AbortSignal.timeout(ms) });

// O preço sempre sai do catálogo, nunca do navegador do cliente.
const carrinho = lista => {
  if (!Array.isArray(lista)) throw new Aviso('Escolha pelo menos um suporte.');
  const itens = new Map();
  for (const { id, qtd } of lista) {
    const p = PRODUTOS.find(x => x.id === id), q = Number(qtd);
    if (!p || !(p.valor > 0) || !p.caixa) throw new Aviso('Esse suporte ainda não está à venda pelo site.');
    if (!Number.isInteger(q) || q < 1) throw new Aviso('Quantidade inválida.');
    itens.set(id, { p, q: (itens.get(id)?.q || 0) + q });
  }
  const r = [...itens.values()], n = r.reduce((s, i) => s + i.q, 0);
  if (!n) throw new Aviso('Escolha pelo menos um suporte.');
  if (n > MAX_ITENS) throw new Aviso(`Pelo site vendemos até ${MAX_ITENS} suportes por pedido. Para mais, fale com a gente por e-mail.`);
  return r;
};
const cpfOk = v => {
  const c = soNum(v); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return '';
  for (const n of [9, 10]) { let t = 0; for (let i = 0; i < n; i++) t += c[i] * (n + 1 - i); if (t * 10 % 11 % 10 !== +c[n]) return ''; }
  return c;
};
const cepOk = v => { const c = soNum(v); if (c.length !== 8) throw new Aviso('Confira o CEP: são 8 números.'); return c; };

// Só transportadoras que entregam na porta e aceitam postagem comum.
const ACEITA = /correios|jadlog|loggi|j&?e?t/i, RECUSA = /centralizado|coleta|mini/i;
const cota = async (cep, itens) => {
  const r = await busca('https://www.melhorenvio.com.br/api/v2/me/shipment/calculate', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${env('ME_TOKEN')}`, 'user-agent': `Garra Suportes (${EMAIL_LOJA})` },
    body: JSON.stringify({
      from: { postal_code: CEP_ORIGEM }, to: { postal_code: cep },
      products: itens.map(({ p, q }) => ({ id: p.id, width: p.caixa.largura, height: p.caixa.altura, length: p.caixa.comprimento, weight: p.caixa.peso, insurance_value: p.valor, quantity: q }))
    })
  });
  if (r.status === 422) throw new Aviso('Não encontramos esse CEP. Confira os números.', 422);
  if (!r.ok) { console.error('Melhor Envio respondeu', r.status); throw new Aviso('Não conseguimos calcular o frete agora. Tente de novo em instantes ou peça por e-mail.', 502); }
  const d = await r.json();
  const todas = (Array.isArray(d) ? d : []).filter(s => !s.error && ACEITA.test(s.company?.name || '') && !RECUSA.test(s.name || ''))
    .map(s => ({ id: s.id, nome: `${s.company.name} ${String(s.name).replace(/^\./, '')}`, valor: cent(Number(s.custom_price ?? s.price)), dias: Number(s.custom_delivery_time ?? s.delivery_time) }))
    .filter(s => s.valor > 0 && s.dias > 0).sort((a, b) => a.valor - b.valor || a.dias - b.dias);
  // a mais barata e, depois dela, só as que chegam antes
  const op = []; for (const s of todas) if (!op.length || s.dias < op[op.length - 1].dias) op.push(s);
  if (!op.length) throw new Aviso('Nenhuma transportadora atende esse CEP pelo site. Fale com a gente por e-mail.', 404);
  return op.slice(0, 3);
};
const endereco = async cep => {
  try {
    const d = await (await busca(`https://viacep.com.br/ws/${cep}/json/`, {}, 4000)).json();
    return d.erro ? null : { rua: d.logradouro || '', bairro: d.bairro || '', cidade: d.localidade || '', uf: d.uf || '' };
  } catch { return null; }
};

const frete = async req => {
  const b = await req.json(), cep = cepOk(b.cep), itens = carrinho(b.itens);
  const [opcoes, end] = await Promise.all([cota(cep, itens), endereco(cep)]);
  return json({ opcoes, endereco: end });
};

// ---------- Contas ----------
// Quem confere a senha é o Netlify Identity. Aqui só entra quem ele reconhece e já confirmou o e-mail.
const quem = async req => {
  const t = /^Bearer (\S{20,4000})$/.exec(req.headers.get('authorization') || '')?.[1]; if (!t) return null;
  const r = await busca(new URL('/.netlify/identity/user', req.url), { headers: { authorization: `Bearer ${t}` } }, 6000);
  if (!r.ok) return null;
  const u = await r.json(); if (!u.id || !u.email || !u.confirmed_at) return null;
  const email = String(u.email).toLowerCase();
  // O painel é de quem prova ser dono do e-mail da loja. Por isso, nunca ligue o cadastro sem confirmação de e-mail na Netlify.
  return { id: String(u.id).replace(/[^\w-]/g, ''), email, nome: txt(u.user_metadata?.full_name), dono: email === EMAIL_LOJA };
};
const exige = async (req, dono) => { const u = await quem(req); if (!u) throw new Aviso('Entre na sua conta para continuar.', 401); if (dono && !u.dono) throw new Aviso('Esta área é só da loja.', 403); return u; };
const marca = email => createHash('sha256').update(email).digest('hex').slice(0, 40);

// ---------- Pedidos ----------
// p/REF guarda o pedido. e/… e u/… dizem de quem ele é. aberto/REF existe enquanto ninguém pagou.
const SITUACOES = ['aguardando', 'pago', 'enviado', 'entregue', 'cancelado', 'reembolsado'];
const REF = /^GARRA-[A-Z0-9]{6,16}$/;
const chaves = async prefix => (await loja().list({ prefix })).blobs.map(b => b.key.split('/').pop()).filter(k => REF.test(k));
const quando = ref => parseInt(ref.slice(6, -2), 36);
const carrega = async (refs, max) => (await Promise.all([...new Set(refs)].sort((a, b) => quando(b) - quando(a)).slice(0, max).map(k => loja().get(`p/${k}`, { type: 'json' })))).filter(Boolean);
// o que o cliente vê: sem CPF, e o link de pagamento só enquanto vale
const paraCliente = p => ({ ref: p.ref, criado: p.criado, situacao: p.situacao, itens: p.itens, produtos: p.produtos, desconto: p.desconto, cupom: p.cupom, frete: p.frete, total: p.total, entrega: p.entrega, nome: p.cliente.nome, datas: p.datas, rastreio: p.rastreio || '', ...(p.situacao === 'aguardando' && Date.now() - quando(p.ref) < 23 * 36e5 && { link: p.link }) });
const muda = async (ref, situacao, mais = {}) => {
  const p = await loja().get(`p/${ref}`, { type: 'json' }); if (!p) return null;
  const n = { ...p, ...mais, situacao, datas: { ...p.datas, [situacao]: p.datas?.[situacao] || new Date().toISOString() } };
  await loja().setJSON(`p/${ref}`, n); if (situacao !== 'aguardando') await loja().delete(`aberto/${ref}`); return n;
};

// ---------- Cupons (criados no painel) ----------
const cupons = async () => await loja().get('cupons', { type: 'json' }) || {};
const codigo = v => String(v ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
const descontoDo = async (cod, produtos) => {
  const c = codigo(cod); if (!c) return { codigo: '', valor: 0 };
  const k = (await cupons())[c]; if (!k) throw new Aviso('Esse cupom não existe ou já acabou.', 404);
  return { codigo: c, valor: Math.min(cent(k.tipo === '%' ? produtos * k.valor / 100 : k.valor), cent(produtos - 1)) };
};
const cupom = async req => { const b = await req.json(), t = somaPedido(carrinho(b.itens).map(i => ({ id: i.p.id, qtd: i.q }))).total, d = await descontoDo(b.codigo, t); if (!d.codigo) throw new Aviso('Digite o cupom.'); return json(d); };

const lerPessoa = c => ({ nome: txt(c.nome), cpf: cpfOk(c.cpf), fone: soNum(c.fone).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11), cep: soNum(c.cep).slice(0, 8), rua: txt(c.rua), numero: txt(c.numero, 12), complemento: txt(c.complemento, 60), bairro: txt(c.bairro, 80), cidade: txt(c.cidade, 80), uf: txt(c.uf, 2).toUpperCase() });

const pagar = async req => {
  const b = await req.json(), itens = carrinho(b.itens), c = b.cliente || {}, cep = cepOk(c.cep), u = await quem(req);
  const cli = { ...lerPessoa(c), email: u ? u.email : txt(c.email).toLowerCase() };
  if (cli.nome.split(' ').length < 2) throw new Aviso('Escreva o nome e o sobrenome de quem vai receber.');
  if (!cli.cpf) throw new Aviso('Confira o CPF de quem vai receber.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cli.email)) throw new Aviso('Confira o e-mail.');
  if (cli.fone.length < 10) throw new Aviso('Confira o telefone com DDD.');
  for (const [k, n] of [['rua', 'a rua'], ['numero', 'o número'], ['bairro', 'o bairro'], ['cidade', 'a cidade']]) if (!cli[k]) throw new Aviso(`Preencha ${n}.`);
  if (!/^[A-Z]{2}$/.test(cli.uf)) throw new Aviso('Confira o estado, com duas letras.');
  if (b.confirma !== true) throw new Aviso('Marque a confirmação para continuar.');

  const op = (await cota(cep, itens)).find(o => o.id === Number(b.frete));
  const conta = somaPedido(itens.map(i => ({ id: i.p.id, qtd: i.q }))), cup = await descontoDo(b.cupom, conta.total), produtos = cent(conta.total - cup.valor); // já com o kit e o cupom
  if (!op || cent(produtos + op.valor) !== cent(Number(b.total))) throw new Aviso('O valor do pedido mudou. Confira o total e tente de novo.', 409);
  const total = cent(produtos + op.valor);
  const ref = 'GARRA-' + Date.now().toString(36).toUpperCase() + randomInt(1296).toString(36).toUpperCase().padStart(2, '0');
  const site = new URL(req.url).origin;
  const [nome, ...sobre] = cli.nome.split(' ');
  const volta = v => `${site}/obrigado.html?situacao=${v}&pedido=${ref}`;
  // API de Orders. Não há campo de frete nem de desconto: o frete entra como um item, e a soma dos itens tem que bater com o total.
  const r = await busca('https://api.mercadopago.com/v1/orders', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${env('MP_TOKEN')}`, 'x-idempotency-key': randomUUID() },
    body: JSON.stringify({
      type: 'online', processing_mode: 'manual', external_reference: ref, total_amount: total.toFixed(2), expiration_time: 'P1D',
      payer: {
        email: cli.email, first_name: nome, last_name: sobre.join(' '), phone: { area_code: cli.fone.slice(0, 2), number: cli.fone.slice(2) },
        address: { zip_code: cep, street_name: cli.rua.slice(0, 100), street_number: cli.numero.slice(0, 10), neighborhood: cli.bairro.slice(0, 55), city: cli.cidade.slice(0, 40), state: cli.uf, ...(cli.complemento && { complement: cli.complemento }) }
      },
      items: [
        ...(cup.valor ? [{ title: `Pedido Garra com cupom ${cup.codigo}`, unit_price: produtos.toFixed(2), quantity: 1, external_code: 'pedido' }]
          : conta.linhas.map(l => ({ title: `${l.nome} - Garra`, unit_price: l.valor.toFixed(2), quantity: l.qtd, external_code: l.id.slice(0, 30) }))),
        { title: `Frete - ${op.nome}`, unit_price: op.valor.toFixed(2), quantity: 1, external_code: 'frete' }
      ],
      config: { statement_descriptor: 'GARRA', online: { success_url: volta('ok'), pending_url: volta('pendente'), failure_url: volta('falhou'), auto_return: 'approved' } }
    })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.checkout_url) { console.error('Mercado Pago respondeu', r.status, JSON.stringify(d.errors || d).slice(0, 400)); throw new Aviso('Não conseguimos abrir o pagamento agora. Tente de novo ou peça por e-mail.', 502); }
  const agora = new Date().toISOString();
  await loja().setJSON(`p/${ref}`, {
    ref, criado: agora, situacao: 'aguardando', datas: { aguardando: agora }, uid: u?.id || '', link: d.checkout_url,
    itens: itens.map(i => ({ id: i.p.id, nome: i.p.nome, qtd: i.q })), produtos: conta.total, desconto: cup.valor, cupom: cup.codigo, kit: conta.desconto, total,
    frete: { nome: op.nome, valor: op.valor, dias: op.dias }, cliente: cli, obs: txt(b.obs, 200),
    entrega: `${cli.rua}, ${cli.numero}${cli.complemento ? ' - ' + cli.complemento : ''}, ${cli.bairro}, ${cli.cidade}/${cli.uf}, CEP ${cep.slice(0, 5)}-${cep.slice(5)}`
  });
  await Promise.all([loja().set(`aberto/${ref}`, '1'), loja().set(`e/${marca(cli.email)}/${ref}`, '1'), u && loja().set(`u/${u.id}/${ref}`, '1'), u && b.salvar === true && loja().setJSON(`perfil/${u.id}`, lerPessoa(c))]);
  await limpa().catch(e => console.error('Limpeza falhou', e.message));
  return json({ link: d.checkout_url, pedido: ref });
};

// Pedidos que ninguém pagou são apagados depois de 15 dias, junto com os dados do cliente.
const limpa = async () => {
  const velhos = (await chaves('aberto/')).filter(k => Date.now() - quando(k) > 15 * 864e5).slice(0, 10);
  await Promise.all(velhos.map(async k => { const p = await loja().get(`p/${k}`, { type: 'json' }); await Promise.all([`aberto/${k}`, `p/${k}`, p && `e/${marca(p.cliente.email)}/${k}`, p?.uid && `u/${p.uid}/${k}`].filter(Boolean).map(x => loja().delete(x))); }));
};

// ---------- Área do cliente ----------
const conta = async req => {
  const u = await exige(req);
  if (req.method === 'POST') {
    const b = await req.json();
    if (b.apagar === true) { await loja().delete(`perfil/${u.id}`); return json({ perfil: null }); }
    const p = lerPessoa(b.perfil || {});
    if (b.perfil?.cpf && !p.cpf) throw new Aviso('Confira o CPF: algum número não bate.');
    if (p.cep && p.cep.length !== 8) throw new Aviso('Confira o CEP: são 8 números.');
    if (p.fone && p.fone.length < 10) throw new Aviso('Confira o telefone com DDD.');
    await loja().setJSON(`perfil/${u.id}`, p); return json({ perfil: p });
  }
  const [perfil, a, b] = await Promise.all([loja().get(`perfil/${u.id}`, { type: 'json' }), chaves(`u/${u.id}/`), chaves(`e/${marca(u.email)}/`)]);
  return json({ email: u.email, nome: perfil?.nome || u.nome, dono: u.dono, perfil, pedidos: (await carrega([...a, ...b], 60)).map(paraCliente) });
};

// ---------- Painel da loja ----------
const painel = async req => {
  await exige(req, true);
  if (req.method === 'POST') {
    const b = await req.json();
    if (b.cupom) {
      const c = codigo(b.cupom.codigo), t = await cupons(), v = Number(b.cupom.valor);
      if (c.length < 3) throw new Aviso('O cupom precisa ter pelo menos 3 letras ou números.');
      if (b.cupom.apagar) delete t[c]; else { if (!(v > 0) || (b.cupom.tipo === '%' && v > 90)) throw new Aviso('Confira o valor do cupom.'); t[c] = { tipo: b.cupom.tipo === '%' ? '%' : 'R$', valor: cent(v) }; }
      await loja().setJSON('cupons', t); return json({ cupons: t });
    }
    if (!REF.test(b.ref || '') || !SITUACOES.includes(b.situacao)) throw new Aviso('Pedido inválido.');
    const rastreio = String(b.rastreio ?? '').toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 40);
    const p = await muda(b.ref, b.situacao, { rastreio }); if (!p) throw new Aviso('Pedido não encontrado.', 404);
    return json({ pedido: p });
  }
  const [refs, t] = await Promise.all([chaves('p/'), cupons()]);
  return json({ pedidos: await carrega(refs, 150), total: refs.length, cupons: t });
};

// O Mercado Pago chama aqui quando um pedido muda (evento "Order"). Nada do que vem na chamada
// é aceito como verdade: o pedido é consultado de novo com a chave da loja.
const aviso = async req => {
  const u = new URL(req.url), b = await req.json().catch(() => ({}));
  const tipo = b.type || u.searchParams.get('type'), id = String(b.data?.id || u.searchParams.get('data.id') || '');
  if (tipo !== 'order' || !/^[A-Z0-9]{10,60}$/i.test(id) || !env('MP_TOKEN')) return json({ ok: true });
  const r = await busca(`https://api.mercadopago.com/v1/orders/${id.toUpperCase()}`, { headers: { accept: 'application/json', authorization: `Bearer ${env('MP_TOKEN')}` } });
  if (r.status === 404 || r.status === 400) return json({ ok: true }); // teste do painel ou pedido de outra conta
  if (!r.ok) return json({ ok: false }, 502);
  const o = await r.json(), ref = String(o.external_reference || '');
  if (!REF.test(ref)) return json({ ok: true });
  if (o.status === 'refunded' || o.status === 'canceled' || o.status === 'expired') { const p = await loja().get(`p/${ref}`, { type: 'json' }), volta = o.status === 'refunded'; if (volta || p?.situacao === 'aguardando') await muda(ref, volta ? 'reembolsado' : 'cancelado'); return json({ ok: true }); }
  if (o.status !== 'processed') return json({ ok: true });
  const { modified } = await loja().setJSON(`pago-${ref}`, { order: o.id, em: new Date().toISOString() }, { onlyIfNew: true });
  if (!modified) return json({ ok: true });
  try {
    const p = await loja().get(`p/${ref}`, { type: 'json' }), c = p?.cliente || {};
    if (p && ['aguardando', 'cancelado'].includes(p.situacao)) await muda(ref, 'pago');
    const site = u.origin;
    const f = await busca(`${site}/__forms.html`, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'form-name': 'pedido-pago', subject: `PAGO: pedido ${ref}`, pedido: ref, itens: p ? p.itens.map(i => `${i.qtd}x ${i.nome}`).join(', ') + (p.cupom ? ` (cupom ${p.cupom})` : '') : 'ver no Mercado Pago', valor_pago: reais(Number(o.total_paid_amount || o.total_amount)),
        frete: p ? `${p.frete.nome}, ${reais(p.frete.valor)}, ${p.frete.dias} dias úteis` : '', nome: c.nome || '', email: c.email || '', telefone: c.fone || '', entrega: p?.entrega || 'Endereço não encontrado: fale com o cliente',
        detalhes: `${p?.obs ? p.obs + '. ' : ''}O CPF para a etiqueta está no painel: ${site}/conta`, pagamento_mercado_pago: o.id
      })
    });
    if (!f.ok) throw new Error('formulário respondeu ' + f.status);
  } catch (e) { console.error('Aviso do pedido falhou', ref, e.message); await loja().delete(`pago-${ref}`); return json({ ok: false }, 500); }
  return json({ ok: true });
};

export default async req => {
  const rota = new URL(req.url).pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  try {
    if (rota === 'loja') return json({ ativa: ativa(), vendedor: ativa() ? vendedor() : '', cupom: Object.keys(await cupons().catch(() => ({}))).length > 0 });
    if (rota === 'conta') return await conta(req);
    if (rota === 'painel') return await painel(req);
    if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);
    if (rota === 'aviso') return await aviso(req);
    if (!ativa()) return json({ erro: 'A compra pelo site ainda não está ligada. Peça por e-mail.' }, 503);
    if (rota === 'frete') return await frete(req);
    if (rota === 'cupom') return await cupom(req);
    if (rota === 'pagar') return await pagar(req);
    return json({ erro: 'Não encontrado.' }, 404);
  } catch (e) {
    if (e instanceof Aviso) return json({ erro: e.message }, e.status);
    if (e instanceof SyntaxError) return json({ erro: 'Pedido inválido.' }, 400);
    console.error(rota, e.message); return json({ erro: 'Algo falhou do nosso lado. Tente de novo ou peça por e-mail.' }, 500);
  }
};
export const config = { path: ['/api/conta', '/api/painel', '/api/cupom', '/api/loja', '/api/frete', '/api/pagar', '/api/aviso'] };
