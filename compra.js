// Compra pelo site: CEP, frete, endereço e pagamento no Mercado Pago.
// Só aparece quando o servidor diz que a loja está ligada. Sem isso, o pedido por e-mail continua igual.
{
const $ = id => document.getElementById(id), caixa = $('compra'), painel = $('painelmsg');
const R$ = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const api = async (rota, dados) => {
  const r = await fetch('/api/' + rota, dados && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(dados) });
  const d = await r.json(); if (!r.ok) throw Object.assign(new Error(d.erro || 'Algo falhou. Tente de novo.'), { status: r.status }); return d;
};
let ops = [], vez = 0, ocupado = false;
const itens = () => window.GARRA.itens().filter(i => i.qtd > 0);
const produtos = () => itens().reduce((s, i) => s + (PRODUTOS.find(p => p.id === i.id).valor || 0) * i.qtd, 0);
const escolha = () => ops.find(o => String(o.id) === caixa.querySelector('input[name=fr]:checked')?.value);
const diz = (t, erro) => { $('cerro').textContent = t; $('cerro').classList.toggle('ruim', !!erro); };
const soma = () => {
  const o = escolha(), p = produtos();
  $('sprod').textContent = R$(p); $('sfrete').textContent = o ? R$(o.valor) : 'informe o CEP'; $('stot').textContent = R$(p + (o?.valor || 0));
  $('cend').hidden = !o;
};
const zera = () => { ops = []; vez++; $('cops').replaceChildren(); soma(); };
const calcula = async () => {
  const cep = $('ccep').value.replace(/\D/g, ''), n = ++vez;
  if (cep.length !== 8) return diz('Confira o CEP: são 8 números.', true);
  if (!itens().length) return diz('Escolha pelo menos um suporte.', true);
  $('ccalc').disabled = true; diz('Calculando o frete…');
  try {
    const d = await api('frete', { cep, itens: itens() }); if (n !== vez) return;
    ops = d.opcoes;
    $('cops').replaceChildren(...ops.map((o, i) => {
      const l = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'), b = document.createElement('b');
      r.type = 'radio'; r.name = 'fr'; r.value = o.id; r.id = 'fr' + i; r.checked = !i;
      s.textContent = `${o.nome}: até ${o.dias} ${o.dias === 1 ? 'dia útil' : 'dias úteis'} após a postagem`; b.textContent = R$(o.valor); l.append(r, s, b); return l;
    }));
    const e = d.endereco; if (e) for (const k of ['rua', 'bairro', 'cidade', 'uf']) if (e[k]) $('c' + k).value = e[k];
    diz(''); soma();
  } catch (e) { if (n === vez) { zera(); diz(e.message, true); } }
  finally { $('ccalc').disabled = false; }
};
const paga = async () => {
  const o = escolha(); if (ocupado) return; if (!o) return diz('Calcule o frete primeiro.', true);
  const ruim = [...caixa.querySelectorAll('#cend input')].find(i => !i.checkValidity());
  if (ruim) { ruim.focus(); return diz(ruim.type === 'checkbox' ? 'Confirme o limite de peso para continuar.' : `Confira o campo: ${ruim.labels[0].textContent.trim()}.`, true); }
  ocupado = true; $('cpaga').disabled = true; diz('Abrindo o Mercado Pago…');
  try {
    const v = k => $('c' + k).value;
    const d = await api('pagar', { itens: itens(), frete: o.id, total: Math.round((produtos() + o.valor) * 100) / 100, confirma: $('cconf').checked, detalhes: window.GARRA.detalhes(),
      cliente: { nome: v('nome'), email: v('email'), fone: v('fone'), cep: v('cep'), rua: v('rua'), numero: v('num'), complemento: v('comp'), bairro: v('bairro'), cidade: v('cidade'), uf: v('uf') } });
    if (!/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//.test(d.link)) throw new Error('Não conseguimos abrir o pagamento. Tente de novo.');
    location.href = d.link;
  } catch (e) { diz(e.message, true); if (e.status === 409) { zera(); } }
  ocupado = false; $('cpaga').disabled = false;
};
const mascara = () => { const n = $('ccep').value.replace(/\D/g, '').slice(0, 8); $('ccep').value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n; if (ops.length) zera(); if (n.length === 8) calcula(); };
const liga = d => {
  caixa.hidden = false; painel.hidden = true; $('campocidade').hidden = true;
  $('cvend').textContent = 'Vendido por ' + d.vendedor; $('rodvend').textContent = d.vendedor;
  if (d.teste) $('cteste').hidden = false;
  $('ccep').oninput = mascara; $('ccalc').onclick = calcula; $('cpaga').onclick = paga; $('cops').onchange = soma;
  $('cmail').onclick = () => { caixa.hidden = true; painel.hidden = false; $('campocidade').hidden = false; $('volta').hidden = false; };
  $('volta').onclick = () => { painel.hidden = true; caixa.hidden = false; $('campocidade').hidden = true; };
  addEventListener('garra:itens', () => { if (ops.length) { zera(); if ($('ccep').value.length === 9 && itens().length) calcula(); } soma(); });
  addEventListener('pageshow', e => { if (e.persisted) { ocupado = false; $('cpaga').disabled = false; diz(''); } });
  soma();
};
if (/^https?:$/.test(location.protocol) && !/claude|github\.io$/.test(location.hostname)) api('loja').then(d => d.ativa && liga(d)).catch(() => {});
}
