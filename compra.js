// Página do carrinho em 3 passos: carrinho, identificação e pagamento.
// O preço, o frete e o cupom são sempre refeitos no servidor antes de cobrar.
{
const $ = id => document.getElementById(id), box = $('loja');
let semContas = false;
let op = [], fr = null, vez = 0, cup = null, loja = { ativa: false }, eu = null, D = {}, sub = 'quem', ocupado = false;
const K = 'garra-dados';
try { D = JSON.parse(sessionStorage.getItem(K)) || {}; } catch { }
const guarda = () => { try { const { cpf, ...r } = D; sessionStorage.setItem(K, JSON.stringify(r)); } catch { } }; // o CPF não fica guardado
const cpfOk = v => { const c = String(v || '').replace(/\D/g, ''); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; return [9, 10].every(n => { let t = 0; for (let i = 0; i < n; i++) t += c[i] * (n + 1 - i); return t * 10 % 11 % 10 === +c[n]; }); };
const cpfV = c => { const n = String(c).replace(/\D/g, '').slice(0, 11); return n.replace(/^(\d{3})(\d)/, '$1.$2').replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1-$2'); };
const foneV = v => { let n = String(v).replace(/\D/g, ''); if (n.length > 11 && n.startsWith('55')) n = n.slice(2); n = n.slice(0, 11); return n.length < 3 ? n : `(${n.slice(0, 2)}) ${n.length > 10 ? n.slice(2, 7) + '-' + n.slice(7) : n.length > 6 ? n.slice(2, 6) + '-' + n.slice(6) : n.slice(2)}`; };
const diz = (id, t, ruim = true) => { const x = $(id); x.textContent = t; x.className = 'aviso' + (t && ruim ? ' ruim' : ''); };
const valores = () => { const c = CARRINHO.conta(), desc = cup ? cup.valor : 0, p = Math.round((c.total - desc) * 100) / 100; return { cheio: Math.round((c.total + c.desconto) * 100) / 100, kit: c.desconto, desc, p, total: Math.round((p + (fr?.valor || 0)) * 100) / 100 }; };
const passo = () => ({ '#identificacao': 2, '#pagamento': 3 })[location.hash] || 1;
const pessoaOk = () => D.nome?.trim().split(/\s+/).length > 1 && cpfOk(D.cpf) && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(eu?.email || D.email || '') && String(D.fone || '').replace(/\D/g, '').length >= 10;
const casaOk = () => ['rua', 'numero', 'bairro', 'cidade'].every(k => D[k]?.trim()) && /^[a-z]{2}$/i.test(D.uf || '');

/* ---------- Passo 1 ---------- */
const linhas = () => {
  $('linhas').innerHTML = CARRINHO.itens().map(({ id, qtd }) => { const p = PRODUTOS.find(x => x.id === id); return `<li><a class="ft" href="${p.pagina}.html"><img src="${p.foto[0]}" alt=""${p.foto[2] ? ` style="object-position:${p.foto[2]}"` : ''}></a>
    <div class="nm"><a href="${p.pagina}.html"><b>${ESC(p.nome)}</b></a><small>${ESC(p.preco)} cada</small></div>
    <div class="cont" role="group" aria-label="Quantidade de ${ESC(p.nome)}"><button type="button" data-m="-1" data-id="${id}" aria-label="Diminuir"${qtd < 2 ? ' disabled' : ''}>−</button><output>${qtd}</output><button type="button" data-m="1" data-id="${id}" aria-label="Aumentar"${CARRINHO.n() >= CARRINHO.MAX ? ' disabled' : ''}>+</button></div>
    <strong>${REAIS(p.valor * qtd)}</strong><button type="button" class="lixo" data-m="0" data-id="${id}" aria-label="Tirar ${ESC(p.nome)} do carrinho"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M9 6V3.5h6V6M6 6.5l1 14h10l1-14M10 10.5v6M14 10.5v6"/></svg></button></li>`; }).join('');
  const k = kitQuase(), d = $('dica'); d.hidden = !k || CARRINHO.n() >= CARRINHO.MAX;
  if (k) d.innerHTML = `<span>Junte o ${ESC(k.falta.nome[0].toLowerCase() + k.falta.nome.slice(1))} e o ${ESC(k.k.nome)} sai por <b>${ESC(k.k.preco)}</b>.</span><button type="button" data-soma="${k.falta.id}">Completar o kit</button>`;
  $('limite').hidden = CARRINHO.n() < CARRINHO.MAX;
};
const fretes = () => {
  $('cops').innerHTML = op.map((o, i) => `<label><input type="radio" name="fr" value="${+o.id}"${fr?.id === o.id ? ' checked' : ''} id="fr${i}"><span><b>${ESC(o.nome)}</b><small>${ESC(prazo(o.dias))}</small></span><strong>${REAIS(o.valor)}</strong></label>`).join('');
};
const calcula = async () => {
  const cep = CEP.arruma($('ccep')), n = ++vez, antes = fr?.id;
  if (cep.length !== 8) { op = []; fr = null; fretes(); resumo(); return diz('cf', 'Confira o CEP: são 8 números.'); }
  if (!CARRINHO.n()) return;
  if (!loja.ativa) return diz('cf', TEM_LOJA ? 'O cálculo está fora do ar agora. Tente de novo em instantes.' : 'Nesta prévia o frete não é calculado. No site, sim.');
  diz('cf', 'Calculando…', false); op = []; fr = null; fretes(); resumo();
  try {
    const d = await API('frete', { cep, itens: CARRINHO.itens() }); if (n !== vez) return;
    op = d.opcoes; fr = op.find(o => o.id === antes) || op[0]; CEP.lembra(cep);
    const e = d.endereco; if (D.cep !== cep) { D.cep = cep; for (const k of ['rua', 'bairro', 'cidade', 'uf']) D[k] = e?.[k] || ''; D.numero = D.complemento = ''; guarda(); }
    diz('cf', ''); $('clocal').textContent = e?.cidade ? `Entrega em ${e.cidade}/${e.uf}` : '';
  } catch (e) { if (n !== vez) return; diz('cf', e.message); $('clocal').textContent = ''; }
  fretes(); resumo(); if (passo() > 1) mostra();
};
const cupom = async cod => { try { cup = await API('cupom', { codigo: cod, itens: CARRINHO.itens() }); diz('cu', `Cupom ${cup.codigo} aplicado.`, false); $('ctira').hidden = false; } catch (e) { cup = null; $('ctira').hidden = true; diz('cu', e.message); } resumo(); };

/* ---------- Resumo, igual nos três passos ---------- */
const resumo = () => {
  const v = valores(), n = CARRINHO.n(), p = passo();
  $('rs').innerHTML = `<div><dt>Produtos (${n})</dt><dd>${REAIS(v.cheio)}</dd></div>${v.kit ? `<div class="k"><dt>Desconto do kit</dt><dd>− ${REAIS(v.kit)}</dd></div>` : ''}${v.desc ? `<div class="k"><dt>Cupom ${ESC(cup.codigo)}</dt><dd>− ${REAIS(v.desc)}</dd></div>` : ''}<div><dt>Frete</dt><dd>${fr ? REAIS(fr.valor) : 'informe o CEP'}</dd></div><div class="t"><dt>Total</dt><dd>${REAIS(v.total)}</dd></div>`;
  $('mini3').innerHTML = p > 1 ? CARRINHO.itens().map(i => { const x = PRODUTOS.find(y => y.id === i.id); return `<li><span class="ft"><img src="${x.foto[0]}" alt=""></span><div><b>${ESC(x.nome)}</b><small>Quantidade: ${i.qtd}</small></div></li>`; }).join('') : '';
  $('segue').hidden = p !== 1;
  $('fixo2').querySelector('span').textContent = REAIS(v.total);
};

/* ---------- Passo 2 ---------- */
const campo = (k, r, at = '', l) => `<div class="cp${l ? ' l' : ''}"><label for="i${k}">${r}</label><input id="i${k}" data-k="${k}" ${at} value="${ESC(D[k] || '')}"></div>`;
const passo2 = () => {
  const c = $('e2'); if (sub === 'quem' && eu) sub = 'dados'; if (sub === 'casa' && !pessoaOk()) sub = 'dados';
  if (sub === 'quem') {
    c.innerHTML = `<h1>Identificação</h1><div class="quem"><div><h2>Entre ou crie uma conta</h2><p>Você acompanha o pedido, vê o rastreio e compra mais rápido da próxima vez.</p><a class="bt pt" href="conta.html" id="vaiconta">Entrar ou criar conta</a></div><div><h2>Compre sem conta</h2><p>Se criar uma depois com o mesmo e-mail, este pedido aparece nela.</p><button type="button" class="vaz" id="semconta">Continuar sem uma conta</button></div></div>`;
    $('vaiconta').onclick = () => VOLTA.poe(); $('semconta').onclick = () => { sub = 'dados'; passo2(); foca(); }; return;
  }
  const topo = eu ? `<p class="como2">Comprando como <b>${ESC(eu.email)}</b> <button type="button" class="lk2" id="troca">Sair</button></p>` : semContas ? '' : `<p class="como2"><button type="button" class="lk2" id="troca">Entrar na minha conta</button></p>`;
  if (sub === 'dados') c.innerHTML = `<h1>Dados pessoais</h1>${topo}<form class="cps" id="fp2" novalidate>${campo('nome', 'Nome completo de quem vai receber', 'autocomplete="name" maxlength="120"', 1)}${campo('cpf', 'CPF', 'inputmode="numeric" maxlength="14" placeholder="000.000.000-00" autocomplete="off" aria-describedby="porque"')}${campo('fone', 'Telefone com DDD', 'type="tel" autocomplete="tel" maxlength="20" placeholder="(11) 90000-0000"')}${eu ? '' : campo('email', 'E-mail', 'type="email" autocomplete="email" maxlength="120"') + campo('email2', 'Confirme o e-mail', 'type="email" autocomplete="off" maxlength="120"')}
    <p class="mini2 l" id="porque">A transportadora exige o CPF de quem recebe para emitir a etiqueta. Não usamos para mais nada.</p><p class="aviso l" id="a2" role="status"></p><div class="l ac"><button class="bt pt" type="submit">Continuar para endereço</button><a class="lk2" href="#carrinho">Voltar ao carrinho</a></div></form>`;
  else c.innerHTML = `<h1>Endereço de entrega</h1><form class="cps" id="fc2" novalidate><div class="cp"><label for="icep">CEP</label><input id="icep" value="${ESC($('ccep').value)}" readonly></div><div class="cp fim"><a class="lk2" href="#carrinho">Trocar o CEP</a></div>${campo('rua', 'Rua', 'autocomplete="address-line1" maxlength="120"', 1)}${campo('numero', 'Número', 'maxlength="12"')}${campo('complemento', 'Complemento (opcional)', 'maxlength="60"')}${campo('bairro', 'Bairro', 'maxlength="80"', 1)}${campo('cidade', 'Cidade', 'autocomplete="address-level2" maxlength="80"')}${campo('uf', 'Estado (sigla)', 'autocomplete="address-level1" maxlength="2"')}${campo('obs', 'Observação para a gente (opcional)', 'maxlength="200"', 1)}
    ${eu ? `<label class="conf l"><input type="checkbox" id="isalva"${D.salvar === false ? '' : ' checked'}><span>Salvar estes dados na minha conta</span></label>` : ''}<p class="aviso l" id="a2" role="status"></p><div class="l ac"><button class="bt pt" type="submit">Continuar para pagamento</button><button type="button" class="lk2" id="volta2">Voltar aos dados pessoais</button></div></form>`;
  c.oninput = e => { const i = e.target, k = i.dataset.k; if (!k) return; if (k === 'cpf') i.value = cpfV(i.value); if (k === 'fone') i.value = foneV(i.value); if (k === 'uf') i.value = i.value.toUpperCase(); D[k] = i.value; i.removeAttribute('aria-invalid'); guarda(); };
  const erra = (k, t) => { diz('a2', t); const i = $('i' + k); i.setAttribute('aria-invalid', 'true'); i.focus(); };
  if ($('troca')) $('troca').onclick = async () => { if (eu) { await CONTA.sai(); eu = null; D = {}; guarda(); sub = 'quem'; passo2(); } else { VOLTA.poe(); location.href = 'conta.html'; } };
  if ($('fp2')) $('fp2').onsubmit = e => {
    e.preventDefault(); D.email = (D.email || '').trim();
    if (!(D.nome || '').trim().includes(' ')) return erra('nome', 'Escreva o nome e o sobrenome.');
    if (!cpfOk(D.cpf)) return erra('cpf', 'Confira o CPF: algum número não bate.');
    if (String(D.fone || '').replace(/\D/g, '').length < 10) return erra('fone', 'Confira o telefone com DDD.');
    if (!eu && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(D.email)) return erra('email', 'Confira o e-mail.');
    if (!eu && D.email.toLowerCase() !== (D.email2 || '').trim().toLowerCase()) return erra('email2', 'Os dois e-mails estão diferentes.');
    sub = 'casa'; passo2(); foca();
  };
  if ($('fc2')) { $('volta2').onclick = () => { sub = 'dados'; passo2(); foca(); }; $('fc2').onsubmit = e => {
    e.preventDefault(); if ($('isalva')) D.salvar = $('isalva').checked;
    for (const [k, n] of [['rua', 'a rua'], ['numero', 'o número'], ['bairro', 'o bairro'], ['cidade', 'a cidade']]) if (!(D[k] || '').trim()) return erra(k, `Preencha ${n}.`);
    if (!/^[A-Z]{2}$/i.test(D.uf || '')) return erra('uf', 'Confira o estado, com duas letras.');
    guarda(); location.hash = 'pagamento';
  }; }
};

/* ---------- Passo 3 ---------- */
const passo3 = () => {
  const r = CARRINHO.itens().map(i => PRODUTOS.find(p => p.id === i.id).confirma).filter(Boolean);
  $('e3').innerHTML = `<h1>Pagamento</h1><div class="rev"><div><h2>Quem recebe</h2><p>${ESC(D.nome)}<br>CPF ${ESC(cpfV(D.cpf))}<br>${ESC(eu?.email || D.email)}<br>${ESC(foneV(D.fone))}</p><button type="button" class="lk2" data-vai="dados">Editar</button></div><div><h2>Entrega</h2><p>${ESC(D.rua)}, ${ESC(D.numero)}${D.complemento ? ' - ' + ESC(D.complemento) : ''}<br>${ESC(D.bairro)}, ${ESC(D.cidade)}/${ESC((D.uf || '').toUpperCase())}<br>CEP ${ESC($('ccep').value)}<br>${ESC(fr.nome)}, ${ESC(prazo(fr.dias))}</p><button type="button" class="lk2" data-vai="casa">Editar</button></div></div>
    <div class="mp2"><h2>Pague com segurança no Mercado Pago</h2><ul><li><b>Pix</b><span>Aprovação na hora</span></li><li><b>Cartão de crédito</b><span>À vista ou parcelado, com os juros mostrados lá</span></li><li><b>Boleto</b><span>Aprovação em até 3 dias úteis</span></li></ul><p>Você escolhe a forma de pagamento na próxima tela. Os dados do cartão não passam pelo nosso site.</p></div>
    <label class="conf"><input type="checkbox" id="cconf"><span>${r.length ? `Entendi que ${ESC(r.join('; '))}.` : 'Conferi os produtos e as quantidades.'}</span></label><p class="aviso" id="a3" role="status"></p><button class="bt pt" type="button" id="cpaga">Pagar ${REAIS(valores().total)}</button>
    <p class="mini2">Vendido por <span>${ESC(loja.vendedor || 'Garra Suportes')}</span>. Você tem 7 dias para desistir depois de receber. <a href="politicas.html">Entrega, trocas e privacidade</a></p>`;
  $('e3').querySelectorAll('[data-vai]').forEach(b => b.onclick = () => { sub = b.dataset.vai; location.hash = 'identificacao'; });
  $('cpaga').onclick = paga;
};
const paga = async () => {
  if (ocupado) return; if (!$('cconf').checked) { $('cconf').focus(); return diz('a3', 'Marque a confirmação para continuar.'); }
  ocupado = true; $('cpaga').disabled = true; diz('a3', 'Abrindo o Mercado Pago…', false);
  try {
    const token = eu ? await CONTA.token() : ''; if (eu && !token) { eu = null; throw new Error('A sua sessão terminou. Entre de novo ou continue sem conta.'); }
    const d = await API('pagar', { itens: CARRINHO.itens(), frete: fr.id, cupom: cup?.codigo, total: valores().total, confirma: true, obs: D.obs, salvar: !!eu && D.salvar !== false,
      cliente: { nome: D.nome, cpf: D.cpf, email: eu?.email || D.email, fone: D.fone, cep: $('ccep').value, rua: D.rua, numero: D.numero, complemento: D.complemento, bairro: D.bairro, cidade: D.cidade, uf: D.uf } }, token);
    if (!/^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//.test(d.link)) throw new Error('Não conseguimos abrir o pagamento. Tente de novo.');
    location.href = d.link; return;
  } catch (e) { diz('a3', e.message); if (e.status === 409) { await calcula(); if (cup) await cupom(cup.codigo); passo3(); diz('a3', e.message); } if (e.status === 404 && cup) { cup = null; $('ctira').hidden = true; resumo(); passo3(); diz('a3', e.message); } }
  ocupado = false; if ($('cpaga')) $('cpaga').disabled = false;
};

/* ---------- Andar entre os passos ---------- */
const foca = () => { const h = [...box.querySelectorAll('h1')].find(x => x.offsetParent); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } scrollTo(0, 0); };
let ult = 0;
const mostra = () => {
  const cheio = CARRINHO.n() > 0; let p = passo();
  if (p > 1 && (!cheio || !fr)) { if (cheio && op.length === 0 && $('ccep').value.length === 9 && loja.ativa && !$('cf').classList.contains('ruim')) return; history.replaceState(null, '', '#carrinho'); p = 1; }
  if (p === 3 && !(pessoaOk() && casaOk())) { sub = pessoaOk() ? 'casa' : 'dados'; history.replaceState(null, '', '#identificacao'); p = 2; }
  box.hidden = false; $('vazio').hidden = cheio; $('cheio').hidden = !cheio;
  [1, 2, 3].forEach(i => $('e' + i).hidden = i !== p);
  document.querySelectorAll('#etapas li').forEach((l, i) => { l.className = i + 1 < p ? 'foi' : ''; i + 1 === p ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'); });
  document.body.dataset.passo = p; if (p === 1) linhas(); if (p === 2) passo2(); if (p === 3) passo3(); resumo();
  if (ult && ult !== p) foca(); ult = p;
};
$('linhas').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const id = b.dataset.id, m = +b.dataset.m; CARRINHO.poe(id, m ? CARRINHO.tem(id) + m : 0); const n = $('linhas').querySelector(`[data-id="${id}"][data-m="${m}"]:not(:disabled)`) || $('linhas').querySelector('button:not(:disabled)'); n?.focus(); };
$('dica').onclick = e => { const b = e.target.closest('[data-soma]'); if (b) CARRINHO.poe(b.dataset.soma, CARRINHO.tem(b.dataset.soma) + 1); };
let espera;
addEventListener('garra:carrinho', () => { mostra(); clearTimeout(espera); if (CARRINHO.n()) { if ($('ccep').value.length === 9) { vez++; op = []; fr = null; fretes(); resumo(); espera = setTimeout(calcula, 350); } if (cup) cupom(cup.codigo); } });
$('ccep').oninput = () => { if (CEP.arruma($('ccep')).length === 8) calcula(); else if (op.length) { vez++; op = []; fr = null; fretes(); $('clocal').textContent = ''; resumo(); } };
$('fcep2').onsubmit = e => { e.preventDefault(); calcula(); };
$('cops').onchange = e => { fr = op.find(o => o.id === +e.target.value); resumo(); };
$('fcupom').onsubmit = e => { e.preventDefault(); if ($('ccupom').value.trim()) cupom($('ccupom').value); };
$('ctira').onclick = () => { cup = null; $('ccupom').value = ''; $('ctira').hidden = true; diz('cu', ''); resumo(); };
const segue = () => { if (!loja.ativa) return diz('cf', TEM_LOJA ? 'A compra está fora do ar agora. Escreva para ' + EMAIL_LOJA + '.' : 'Nesta prévia a compra não funciona. No site, sim.'); if (!fr) { $('ccep').focus(); if (!$('cf').textContent) diz('cf', 'Informe o CEP para ver o frete e continuar.'); return $('prazo').scrollIntoView({ block: 'center' }); } location.hash = 'identificacao'; };
new IntersectionObserver(([e]) => $('fixo2').classList.toggle('off', e.isIntersecting)).observe($('segue')); // o botão do resumo já está na tela
$('segue').onclick = segue; $('fixo2').onclick = segue;
addEventListener('hashchange', mostra);
addEventListener('pageshow', e => { if (e.persisted) { ocupado = false; if ($('cpaga')) { $('cpaga').disabled = false; diz('a3', ''); } } });
(async () => {
  $('ccep').value = CEP.le(); CEP.arruma($('ccep')); if (passo() === 1) mostra();
  const conta = CONTA.entrou() ? CONTA.api('conta').catch(() => null) : null; loja = await LOJA; $('cxcupom').hidden = !loja.cupom; eu = await conta; if (!await CONTA.ajustes) semContas = true, sub = 'dados'; // contas desligadas: compra direto
  if (eu?.perfil) { // o endereço salvo só entra se for do mesmo CEP
    const pf = eu.perfil; if (!$('ccep').value && pf.cep) { $('ccep').value = pf.cep; CEP.arruma($('ccep')); }
    const mesmo = pf.cep && $('ccep').value.replace('-', '') === pf.cep; if (mesmo) D.cep = pf.cep;
    for (const k in pf) if (pf[k] && !D[k] && (mesmo || ['nome', 'cpf', 'fone'].includes(k))) D[k] = pf[k];
  }
  if (eu && !D.nome) D.nome = eu.nome; if (D.cpf) D.cpf = cpfV(D.cpf); if (D.fone) D.fone = foneV(D.fone);
  if (CARRINHO.n() && $('ccep').value.length === 9) await calcula(); mostra();
})();
}
