// Carrinho da Garra: vale para o site todo e fica guardado no aparelho do cliente.
// Também cuida do menu, da janelinha "adicionado ao carrinho" e do frete logo abaixo do preço.

// Os e-mails de confirmação e a entrada com o Google voltam pela página inicial: leva para a conta
if (/[#&](confirmation_token|recovery_token|access_token|email_change_token|invite_token|error_description)=/.test(location.hash) && !document.getElementById('conta')) location.replace('conta.html' + location.hash);
else if (location.hash === '#pedido' && !document.getElementById('pedido')) location.replace('carrinho.html');

const REAIS = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const ESC = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const API = async (rota, dados, token) => {
  const r = await fetch('/api/' + rota, { method: dados ? 'POST' : 'GET', headers: { ...(dados && { 'content-type': 'application/json' }), ...(token && { authorization: 'Bearer ' + token }) }, ...(dados && { body: JSON.stringify(dados) }) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(d.erro || 'Algo falhou. Tente de novo.'), { status: r.status }); return d;
};
const TEM_LOJA = /^https?:$/.test(location.protocol) && !/claude|github\.io$/.test(location.hostname); // a prévia não tem servidor
const LOJA = TEM_LOJA ? API('loja').catch(() => ({ ativa: false })) : Promise.resolve({ ativa: false });
const CEP = {
  arruma(c) { const n = c.value.replace(/\D/g, '').slice(0, 8); c.value = n.length > 5 ? n.slice(0, 5) + '-' + n.slice(5) : n; return n; },
  lembra(c) { try { sessionStorage.setItem('garra-cep', c); } catch { } }, le() { try { return sessionStorage.getItem('garra-cep') || ''; } catch { return ''; } }
};
const prazo = d => `até ${d} ${d === 1 ? 'dia útil' : 'dias úteis'} após a postagem`;

const CARRINHO = (() => {
  const K = 'garra-carrinho', MAX = 5, VENDA = PRODUTOS.filter(aVenda); let q = {};
  const n = () => Object.values(q).reduce((s, x) => s + x, 0);
  const le = () => { q = {}; try { const d = JSON.parse(localStorage.getItem(K)) || {}; for (const p of VENDA) { const x = Math.floor(+d[p.id]) || 0; if (x > 0) q[p.id] = Math.min(x, MAX - n()); } } catch { } for (const k in q) if (q[k] < 1) delete q[k]; };
  const guarda = () => { try { localStorage.setItem(K, JSON.stringify(q)); } catch { } dispatchEvent(new Event('garra:carrinho')); };
  le(); addEventListener('storage', e => { if (e.key === K) { le(); dispatchEvent(new Event('garra:carrinho')); } });
  return {
    MAX, n, tem: id => q[id] || 0, itens: () => VENDA.filter(p => q[p.id]).map(p => ({ id: p.id, qtd: q[p.id] })), conta() { return somaPedido(this.itens()); },
    // devolve quantos couberam: cada pedido leva até MAX suportes
    poe(id, x) { if (!VENDA.some(p => p.id === id)) return 0; const antes = q[id] || 0, livre = MAX - n() + antes, v = Math.max(0, Math.min(Math.round(x) || 0, livre)); if (v) q[id] = v; else delete q[id]; guarda(); return v - antes; },
    limpa() { q = {}; guarda(); }
  };
})();

// falta um modelo para fechar um kit? devolve o kit e o que falta
const kitQuase = () => { for (const k of KITS) { const f = k.itens.filter(i => !CARRINHO.tem(i)); if (f.length === 1) return { k, falta: PRODUTOS.find(p => p.id === f[0]) }; } };

{
const $ = id => document.getElementById(id);
/* ---------- Menu e contador ---------- */
const menu = document.querySelector('.menu');
if (menu) {
  addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });
}
const conta = () => { const n = CARRINHO.n(), b = $('nsac'); if (!b) return; b.textContent = n; b.hidden = !n; b.closest('a').setAttribute('aria-label', n ? `Carrinho, ${n} ${n === 1 ? 'item' : 'itens'}` : 'Carrinho vazio'); };
conta(); addEventListener('garra:carrinho', conta);

/* ---------- Janelinha ---------- */
let volta = null;
const mini = document.createElement('div'); mini.className = 'mini claro'; mini.id = 'mini'; mini.setAttribute('role', 'dialog'); mini.setAttribute('aria-label', 'Adicionado ao carrinho'); mini.inert = true; document.body.append(mini);
const fecha = foco => { if (!mini.classList.contains('on')) return; mini.classList.remove('on'); mini.inert = true; if (foco) volta?.focus(); };
const foto = p => `<span class="ft"><img src="${p.foto[0]}" alt=""${p.foto[2] ? ` style="object-position:${p.foto[2]}"` : ''}></span>`;
const abre = (linhas, cheio) => {
  const n = CARRINHO.n(), d = CARRINHO.conta().desconto, quase = kitQuase(), outros = PRODUTOS.filter(p => aVenda(p) && !CARRINHO.tem(p.id)).slice(0, 2);
  mini.innerHTML = `<div class="mt"><p class="mok${cheio ? ' ruim' : ''}">${cheio ? `Cada pedido leva até ${CARRINHO.MAX} itens` : 'Adicionado ao carrinho'}</p><button type="button" class="mx" aria-label="Fechar"></button></div>
    <ul>${linhas.map(l => `<li>${l.fotos.map(foto).join('')}<div><b>${ESC(l.nome)}</b><small>${ESC(l.sub)}</small><strong>${ESC(l.preco)}</strong></div></li>`).join('')}</ul>
    ${d ? `<p class="mk">Preço de kit aplicado. Você economiza ${REAIS(d)}.</p>` : ''}
    <a class="bt pt" href="carrinho.html">Ver carrinho (${n})</a><button type="button" class="lk2" data-fecha>Continuar comprando</button>
    ${outros.length ? `<div class="mo"><h3>${quase && outros.length === 1 ? 'Complete o kit' : 'Aproveite também'}</h3>${outros.map(p => `<div class="mp">${foto(p)}<div><b>${ESC(p.nome)}</b><small>${quase?.falta === p ? `No kit, os dois saem por ${ESC(quase.k.preco)}` : ESC(p.preco)}</small></div><button type="button" class="vaz" data-pede="${p.id}">Adicionar</button></div>`).join('')}</div>` : ''}`;
  mini.inert = false; mini.classList.add('on'); mini.querySelector('.bt').focus({ preventScroll: true });
};
const linhaDe = p => ({ fotos: [p], nome: p.nome, sub: `Quantidade: ${CARRINHO.tem(p.id)}`, preco: p.preco });
const adiciona = (id, x = 1) => { const p = PRODUTOS.find(p => p.id === id); if (!p) return; const pos = CARRINHO.poe(id, CARRINHO.tem(id) + x); abre([linhaDe(p)], pos < x); };
window.ADICIONA = adiciona;
addEventListener('click', e => {
  const t = e.target.closest?.('[data-pede],[data-kit],[data-fecha],.mx');
  if (!t) { if (mini.classList.contains('on') && !mini.contains(e.target)) fecha(); return; }
  if (t.matches('.mx,[data-fecha]')) return fecha(true);
  if (!mini.contains(t)) volta = t;
  if (t.dataset.pede) return adiciona(t.dataset.pede);
  const k = KITS.find(k => k.id === t.dataset.kit); if (!k) return;
  const ps = k.itens.map(i => PRODUTOS.find(p => p.id === i)), cabe = CARRINHO.MAX - CARRINHO.n() >= ps.length; // ou entra o kit inteiro, ou nada
  if (cabe) ps.forEach(p => CARRINHO.poe(p.id, CARRINHO.tem(p.id) + 1));
  abre([{ fotos: ps, nome: k.nome, sub: ps.map(p => p.curto).join(' e '), preco: k.preco }], !cabe);
});
addEventListener('keydown', e => { if (e.key === 'Escape') fecha(true); });

/* ---------- Frete logo abaixo do preço, na página do modelo: conta para uma unidade ---------- */
const f = $('frete'), p = PRODUTOS.find(x => x.id === document.body.dataset.modelo);
if (f && p) LOJA.then(l => {
  if (!l.ativa) return;
  const c = $('fcep'), r = $('fres'), mede = () => dispatchEvent(new Event('resize')); let n = 0, ultimo = ''; // o rasgo da garra começa depois do texto
  const ve = async () => {
    const cep = CEP.arruma(c), vez = ++n; r.classList.remove('ruim');
    if (cep.length !== 8) { r.textContent = 'Confira o CEP: são 8 números.'; r.classList.add('ruim'); return mede(); }
    if (cep === ultimo) return; ultimo = cep; r.textContent = 'Calculando…'; mede();
    try {
      const d = await API('frete', { cep, itens: [{ id: p.id, qtd: 1 }] }); if (vez !== n) return;
      const o = d.opcoes[0], b = document.createElement('b'); b.textContent = `Total ${REAIS(p.valor + o.valor)}`;
      r.replaceChildren(`Frete ${REAIS(o.valor)}${d.endereco?.cidade ? ` para ${d.endereco.cidade}` : ''}, ${prazo(o.dias)}. `, b); CEP.lembra(cep);
    } catch (e) { if (vez !== n) return; ultimo = ''; r.textContent = e.message; r.classList.add('ruim'); }
    mede();
  };
  c.oninput = () => { if (CEP.arruma(c).length === 8) ve(); }; f.onsubmit = e => { e.preventDefault(); ve(); };
  f.hidden = false; mede(); if (CEP.le()) { c.value = CEP.le(); ve(); }
});

/* ---------- Quem vende, no rodapé da compra e das políticas ---------- */
LOJA.then(l => { if (l.vendedor) document.querySelectorAll('[data-vendedor]').forEach(x => x.textContent = l.vendedor); });
}
