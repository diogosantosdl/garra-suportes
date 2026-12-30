// Loja da Garra: frete (Melhor Envio) e pagamento (Mercado Pago).
// Nenhuma senha fica aqui. As chaves são variáveis de ambiente na Netlify:
//   MP_TOKEN  Access Token de produção do Mercado Pago
//   ME_TOKEN  token do Melhor Envio com permissão de cotação
//   VENDEDOR  identificação exigida por lei: nome completo, CPF ou CNPJ e endereço
// Enquanto faltar uma delas, o site continua recebendo pedidos só por e-mail.
import { randomInt, randomUUID } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import catalogo from '../produtos.js';

const { PRODUTOS, CEP_ORIGEM, EMAIL_LOJA, somaPedido } = catalogo;
const MAX_ITENS = 5;
const env = k => (process.env[k] || '').trim();
const ativa = () => !!(env('MP_TOKEN') && env('ME_TOKEN') && env('VENDEDOR'));
const json = (d, status = 200, h = {}) => new Response(JSON.stringify(d), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const cent = v => Math.round(v * 100) / 100;
class Aviso extends Error { constructor(m, status = 400) { super(m); this.status = status; } }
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

const pagar = async req => {
  const b = await req.json(), itens = carrinho(b.itens), c = b.cliente || {}, cep = cepOk(c.cep);
  const cli = { nome: txt(c.nome), email: txt(c.email).toLowerCase(), fone: soNum(c.fone).replace(/^55(?=\d{10,11}$)/, '').slice(0, 11), rua: txt(c.rua), numero: txt(c.numero, 12), complemento: txt(c.complemento, 60), bairro: txt(c.bairro, 80), cidade: txt(c.cidade, 80), uf: txt(c.uf, 2).toUpperCase() };
  if (cli.nome.split(' ').length < 2) throw new Aviso('Escreva o nome e o sobrenome de quem vai receber.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cli.email)) throw new Aviso('Confira o e-mail.');
  if (cli.fone.length < 10) throw new Aviso('Confira o telefone com DDD.');
  for (const [k, n] of [['rua', 'a rua'], ['numero', 'o número'], ['bairro', 'o bairro'], ['cidade', 'a cidade']]) if (!cli[k]) throw new Aviso(`Preencha ${n}.`);
  if (!/^[A-Z]{2}$/.test(cli.uf)) throw new Aviso('Confira o estado, com duas letras.');
  if (b.confirma !== true) throw new Aviso('Marque a confirmação para continuar.');

  const op = (await cota(cep, itens)).find(o => o.id === Number(b.frete));
  const conta = somaPedido(itens.map(i => ({ id: i.p.id, qtd: i.q }))), produtos = conta.total; // já com o preço do kit
  if (!op || cent(produtos + op.valor) !== cent(Number(b.total))) throw new Aviso('O valor do pedido mudou. Calcule o frete de novo para continuar.', 409);
  const total = cent(produtos + op.valor);
  const ref = 'GARRA-' + Date.now().toString(36).toUpperCase() + randomInt(1296).toString(36).toUpperCase().padStart(2, '0');
  const site = new URL(req.url).origin;
  const [nome, ...sobre] = cli.nome.split(' ');
  const volta = v => `${site}/obrigado.html?situacao=${v}&pedido=${ref}`;
  // O endereço fica guardado aqui até o pagamento cair. O Mercado Pago só devolve o número do pedido.
  await loja().setJSON(`pedido-${ref}`, {
    ref, total, lista: itens.map(i => `${i.q}x ${i.p.nome}`).join(', ') + (conta.desconto ? ' (preço de kit)' : ''), frete: `${op.nome}, ${reais(op.valor)}, ${op.dias} dias úteis`,
    nome: cli.nome, email: cli.email, telefone: cli.fone, detalhes: txt(b.detalhes, 160),
    entrega: `${cli.rua}, ${cli.numero}${cli.complemento ? ' - ' + cli.complemento : ''}, ${cli.bairro}, ${cli.cidade}/${cli.uf}, CEP ${cep.slice(0, 5)}-${cep.slice(5)}`
  });
  // API de Orders. Não há campo de frete: ele entra como um item, e a soma dos itens tem que bater com o total.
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
        ...conta.linhas.map(l => ({ title: `${l.nome} - Garra`, unit_price: l.valor.toFixed(2), quantity: l.qtd, external_code: l.id.slice(0, 30) })),
        { title: `Frete - ${op.nome}`, unit_price: op.valor.toFixed(2), quantity: 1, external_code: 'frete' }
      ],
      config: { statement_descriptor: 'GARRA', online: { success_url: volta('ok'), pending_url: volta('pendente'), failure_url: volta('falhou'), auto_return: 'approved' } }
    })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.checkout_url) { console.error('Mercado Pago respondeu', r.status, JSON.stringify(d.errors || d).slice(0, 400)); await loja().delete(`pedido-${ref}`); throw new Aviso('Não conseguimos abrir o pagamento agora. Tente de novo ou peça por e-mail.', 502); }
  await limpa().catch(e => console.error('Limpeza falhou', e.message));
  return json({ link: d.checkout_url, pedido: ref });
};

// Pedidos que ninguém pagou são apagados depois de 15 dias, junto com os dados do cliente.
const limpa = async () => {
  const { blobs } = await loja().list({ prefix: 'pedido-GARRA-' });
  const velhos = blobs.filter(b => Date.now() - parseInt(b.key.slice(13, -2), 36) > 15 * 864e5);
  await Promise.all(velhos.slice(0, 20).map(b => loja().delete(b.key)));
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
  if (o.status !== 'processed' || !/^GARRA-[A-Z0-9]+$/.test(ref)) return json({ ok: true });
  const { modified } = await loja().setJSON(`pago-${ref}`, { order: o.id, em: new Date().toISOString() }, { onlyIfNew: true });
  if (!modified) return json({ ok: true });
  try {
    const p = await loja().get(`pedido-${ref}`, { type: 'json' }) || {};
    const site = u.origin;
    const f = await busca(`${site}/__forms.html`, {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        'form-name': 'pedido-pago', subject: `PAGO: pedido ${ref}`, pedido: ref, itens: p.lista || 'ver no Mercado Pago', valor_pago: reais(Number(o.total_paid_amount || o.total_amount)),
        frete: p.frete || '', nome: p.nome || '', email: p.email || '', telefone: p.telefone || '', entrega: p.entrega || 'Endereço não encontrado: fale com o cliente', detalhes: p.detalhes || '', pagamento_mercado_pago: o.id
      })
    });
    if (!f.ok) throw new Error('formulário respondeu ' + f.status);
  } catch (e) { console.error('Aviso do pedido falhou', ref, e.message); await loja().delete(`pago-${ref}`); return json({ ok: false }, 500); }
  await loja().delete(`pedido-${ref}`).catch(() => {}); // os dados já foram no aviso
  return json({ ok: true });
};

export default async req => {
  const rota = new URL(req.url).pathname.replace(/^\/api\//, '').replace(/\/$/, '');
  try {
    if (rota === 'loja') return json({ ativa: ativa(), vendedor: ativa() ? env('VENDEDOR') : '' });
    if (req.method !== 'POST') return json({ erro: 'Use POST.' }, 405);
    if (rota === 'aviso') return await aviso(req);
    if (!ativa()) return json({ erro: 'A compra pelo site ainda não está ligada. Peça por e-mail.' }, 503);
    if (rota === 'frete') return await frete(req);
    if (rota === 'pagar') return await pagar(req);
    return json({ erro: 'Não encontrado.' }, 404);
  } catch (e) {
    if (e instanceof Aviso) return json({ erro: e.message }, e.status);
    if (e instanceof SyntaxError) return json({ erro: 'Pedido inválido.' }, 400);
    console.error(rota, e.message); return json({ erro: 'Algo falhou do nosso lado. Tente de novo ou peça por e-mail.' }, 500);
  }
};
export const config = { path: ['/api/loja', '/api/frete', '/api/pagar', '/api/aviso'] };
