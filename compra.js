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
const conta = () => somaPedido(itens()), produtos = () => conta().total;
const escolha = () => ops.find(o => String(o.id) === caixa.querySelector('input[name=fr]:checked')?.value);
const diz = (t, erro) => { $('cerro').textContent = t; $('cerro').classList.toggle('ruim', !!erro); };
const soma = () => {
  const o = escolha(), { total: p, desconto } = conta();
  $('sprod').textContent = R$(p + desconto); $('lkit').hidden = !desconto; $('skit').textContent = '− ' + R$(desconto); $('sfrete').textContent = o ? R$(o.valor) : 'informe o CEP'; $('stot').textContent = R$(p + (o?.valor || 0));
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
    ops = d.opcoes; lembra(cep);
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
  if (ruim) { ruim.focus(); return diz(ruim.type === 'checkbox' ? 'Marque a confirmação para continuar.' : `Confira o campo: ${ruim.labels[0].textContent.trim()}.`, true); }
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
const arruma = c => { const n = c.value.replace(/\D/g, '').slice(0, 8); c.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n; return n; };
// o CEP digitado uma vez vale para o site todo, enquanto a aba estiver aberta
const lembra = cep => { try { sessionStorage.setItem('garra-cep', cep); } catch { } }, lembrado = () => { try { return sessionStorage.getItem('garra-cep') || ''; } catch { return ''; } };
// frete logo abaixo do preço, na página do modelo: conta para uma unidade
const rapido = () => {
  const f = $('frete'), c = $('fcep'), r = $('fres'), p = PRODUTOS.find(x => x.id === document.body.dataset.modelo); let n = 0, ultimo = '';
  if (!f || !p) return;
  const mede = () => dispatchEvent(new Event('resize')); // o rasgo da garra começa depois do texto
  const ve = async () => {
    const cep = arruma(c), vez = ++n; r.classList.remove('ruim');
    if (cep.length !== 8) { r.textContent = 'Confira o CEP: são 8 números.'; r.classList.add('ruim'); return mede(); }
    if (cep === ultimo) return; ultimo = cep; r.textContent = 'Calculando…'; mede();
    try {
      const d = await api('frete', { cep, itens: [{ id: p.id, qtd: 1 }] }); if (vez !== n) return;
      const o = d.opcoes[0], b = document.createElement('b'); b.textContent = `Total ${R$(p.valor + o.valor)}`;
      r.replaceChildren(`Frete ${R$(o.valor)}${d.endereco?.cidade ? ` para ${d.endereco.cidade}` : ''}, até ${o.dias} ${o.dias === 1 ? 'dia útil' : 'dias úteis'} após a postagem. `, b); lembra(cep);
      if (!$('ccep').value) $('ccep').value = c.value;
    } catch (e) { if (vez !== n) return; ultimo = ''; r.textContent = e.message; r.classList.add('ruim'); }
    mede();
  };
  c.oninput = () => { if (arruma(c).length === 8) ve(); }; f.onsubmit = e => { e.preventDefault(); ve(); };
  f.hidden = false; mede(); if (lembrado()) { c.value = lembrado(); ve(); }
};
const mascara = () => { const n = arruma($('ccep')); if (ops.length) zera(); if (n.length === 8) calcula(); };
const liga = d => {
  caixa.hidden = false; painel.hidden = true; $('campocidade').hidden = true;
  $('cvend').textContent = 'Vendido por ' + d.vendedor; $('rodvend').textContent = d.vendedor;
  rapido();
  $('ccep').oninput = mascara; $('ccalc').onclick = calcula; $('cpaga').onclick = paga; $('cops').onchange = soma;
  $('cmail').onclick = () => { caixa.hidden = true; painel.hidden = false; $('campocidade').hidden = false; $('volta').hidden = false; };
  $('volta').onclick = () => { painel.hidden = true; caixa.hidden = false; $('campocidade').hidden = true; };
  addEventListener('garra:itens', () => { if (ops.length) { zera(); if ($('ccep').value.length === 9 && itens().length) calcula(); } soma(); });
  addEventListener('pageshow', e => { if (e.persisted) { ocupado = false; $('cpaga').disabled = false; diz(''); } });
  if (lembrado() && !$('ccep').value) { $('ccep').value = lembrado(); arruma($('ccep')); }
  // com o CEP já conhecido, o frete do pedido é calculado quando a pessoa chega nele
  const chegou = new IntersectionObserver(([e]) => { if (e.isIntersecting && !ops.length && $('ccep').value.length === 9 && itens().length) calcula(); }); chegou.observe(caixa);
  soma();
};
if (/^https?:$/.test(location.protocol) && !/claude|github\.io$/.test(location.hostname)) api('loja').then(d => d.ativa && liga(d)).catch(() => {});
}
