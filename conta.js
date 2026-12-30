// Contas de cliente. A senha vai direto para o Netlify Identity, que confere e devolve um passe com prazo curto.
// Nenhuma senha passa pelo servidor da Garra nem fica guardada no aparelho.
const CONTA = (() => {
  const B = '/.netlify/identity', K = 'garra-conta'; let s = null, renova = null;
  try { s = JSON.parse(localStorage.getItem(K)); } catch { }
  const guarda = x => { s = x; try { x ? localStorage.setItem(K, JSON.stringify(x)) : localStorage.removeItem(K); } catch { } };
  const TROCA = [[/not confirmed/i, 'Falta confirmar o seu e-mail. Abra a mensagem que enviamos e toque no link.'], [/invalid.*(password|grant)|no user found|user not found/i, 'E-mail ou senha não conferem.'], [/already.*regist|already.*exist/i, 'Já existe uma conta com esse e-mail. Entre ou recupere a senha.'], [/rate limit/i, 'Muitos pedidos em pouco tempo. Espere uns 15 minutos e tente de novo.'], [/token.*(expired|invalid|not found)|expired|not found/i, 'Esse link já foi usado ou venceu. Peça um novo.'], [/password/i, 'Escolha uma senha mais forte, com pelo menos 8 caracteres.'], [/email/i, 'Confira o e-mail.']];
  const pede = async (rota, { metodo = 'POST', dados, form, token } = {}) => {
    const r = await fetch(B + rota, { method: metodo, headers: { ...(dados && { 'content-type': 'application/json' }), ...(form && { 'content-type': 'application/x-www-form-urlencoded' }), ...(token && { authorization: 'Bearer ' + token }) }, body: dados ? JSON.stringify(dados) : form ? new URLSearchParams(form) : undefined });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { const m = String(d.error_description || d.msg || d.error || ''); throw Object.assign(new Error(TROCA.find(([x]) => x.test(m))?.[1] || 'Não conseguimos falar com o sistema de contas. Tente de novo.'), { status: r.status }); }
    return d;
  };
  const passe = d => guarda({ a: d.access_token, r: d.refresh_token, e: Date.now() + (Number(d.expires_in) || 3600) * 1000 });
  return {
    entrou: () => !!s,
    async token() {
      if (!s) return '';
      if (s.e - Date.now() > 6e4) return s.a;
      renova ||= pede('/token', { form: { grant_type: 'refresh_token', refresh_token: s.r } }).then(passe).catch(e => { if (e.status >= 400 && e.status < 500) guarda(null); else throw e; }).finally(() => renova = null);
      await renova; return s?.a || '';
    },
    async api(rota, dados) { try { return await API(rota, dados, await this.token()); } catch (e) { if (e.status === 401) guarda(null); throw e; } },
    async entra(email, senha) { passe(await pede('/token', { form: { grant_type: 'password', username: email, password: senha } })); },
    async cria(nome, email, senha) { const u = await pede('/signup', { dados: { email, password: senha, data: { full_name: nome } } }); if (u.confirmed_at) { await this.entra(email, senha); return true; } return false; },
    async confirma(token, type) { passe(await pede('/verify', { dados: { token, type } })); },
    recupera: email => pede('/recover', { dados: { email } }),
    async novaSenha(password) { await pede('/user', { metodo: 'PUT', dados: { password }, token: await this.token() }); },
    doLink(p) { passe({ access_token: p.get('access_token'), refresh_token: p.get('refresh_token'), expires_in: p.get('expires_in') }); },
    async sai() { const t = s?.a; guarda(null); if (t) await pede('/logout', { token: t }).catch(() => { }); },
    ajustes: TEM_LOJA ? fetch(B + '/settings').then(r => r.ok ? r.json() : null).catch(() => null) : Promise.resolve(null),
    google() { try { sessionStorage.setItem('garra-google', '1'); } catch { } location.href = B + '/authorize?provider=google'; }
  };
})();
const VOLTA = { poe() { try { sessionStorage.setItem('garra-volta', '1'); } catch { } }, tira() { try { const v = sessionStorage.getItem('garra-volta'); sessionStorage.removeItem('garra-volta'); return !!v; } catch { return false; } } };

{
const area = document.getElementById('conta');
if (area) {
  const $ = id => document.getElementById(id), data = d => d ? new Date(d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const campo = (id, r, at = '', l = 1) => `<div class="cp${l ? ' l' : ''}"><label for="${id}">${r}</label>${at.includes('type="password"') ? `<div class="csenha"><input id="${id}" ${at} autocapitalize="off" spellcheck="false"><button type="button" data-olho="${id}" aria-label="Mostrar a senha" title="Mostrar a senha"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path class="risco" d="M4 3.5l16 17"/></svg></button></div>` : `<input id="${id}" ${at}>`}</div>`;
  // o olhinho mostra e esconde a senha; ao enviar, ela volta a ficar escondida
  const olho = (b, ver) => { const i = $(b.dataset.olho), t = ver ? 'Esconder a senha' : 'Mostrar a senha'; i.type = ver ? 'text' : 'password'; b.classList.toggle('ve', ver); b.setAttribute('aria-label', t); b.title = t; };
  area.addEventListener('click', e => { const b = e.target.closest('[data-olho]'); if (b) olho(b, !b.classList.contains('ve')); });
  area.addEventListener('submit', e => e.target.querySelectorAll('.csenha .ve').forEach(b => olho(b, false)), true);
  const diz = (id, t, ruim = true) => { const x = $(id); x.textContent = t; x.className = 'aviso' + (ruim ? ' ruim' : ' bom'); };
  const envia = (form, erro, faz) => form.onsubmit = async e => { e.preventDefault(); const b = form.querySelector('[type=submit]'); b.disabled = true; diz(erro, '', false); try { await faz(); } catch (x) { diz(erro, x.message); } b.disabled = false; };
  const RASTREIO = c => 'https://www.melhorrastreio.com.br/rastreio/' + encodeURIComponent(c);

  /* ---------- Entrar, criar conta, senha ---------- */
  const portas = async (qual = 'entra', aviso = '') => {
    const aj = await CONTA.ajustes, google = aj?.external?.google;
    const T = { entra: ['Entre na sua conta', 'Acompanhe os seus pedidos e compre mais rápido.'], cria: ['Crie a sua conta', 'É rápido, e os pedidos feitos com este e-mail aparecem nela.'], esqueci: ['Recupere a sua senha', 'Enviamos um link para você escolher uma nova.'] }[qual];
    area.innerHTML = `<div class="porta"><div class="pl"><h1>${T[0]}</h1><p>${T[1]}</p></div><div class="pf">
      ${qual !== 'esqueci' ? `<div class="abas" role="group" aria-label="Entrar ou criar conta"><button type="button" data-p="entra" aria-pressed="${qual === 'entra'}">Entrar</button><button type="button" data-p="cria" aria-pressed="${qual === 'cria'}">Criar conta</button></div>` : ''}
      ${google && qual !== 'esqueci' ? '<button type="button" class="vaz g" id="google">Continuar com o Google</button><p class="oub">ou use o seu e-mail</p>' : ''}
      <form id="fp" class="cps" novalidate>${qual === 'cria' ? campo('pn', 'Nome completo', 'autocomplete="name" required maxlength="120"') : ''}${campo('pe', 'E-mail', 'type="email" autocomplete="email" required maxlength="120"')}${qual !== 'esqueci' ? campo('ps', qual === 'cria' ? 'Senha, com 8 caracteres ou mais' : 'Senha', `type="password" required minlength="8" autocomplete="${qual === 'cria' ? 'new-password' : 'current-password'}"`) : ''}
        <p class="aviso" id="pa" role="status"></p><button class="bt pt l" type="submit">${{ entra: 'Entrar', cria: 'Criar conta', esqueci: 'Enviar o link' }[qual]}</button></form>
      <button type="button" class="lk2" data-p="${qual === 'entra' ? 'esqueci' : 'entra'}">${qual === 'entra' ? 'Esqueci a senha' : 'Já tenho conta'}</button>
      ${qual === 'cria' ? '<p class="mini2">Ao criar a conta, você concorda com o uso dos seus dados descrito em <a href="politicas.html">Entrega, trocas e privacidade</a>.</p>' : ''}</div></div>`;
    if (aviso) diz('pa', aviso.t, aviso.ruim);
    if (!aj) { diz('pa', TEM_LOJA ? 'As contas estão fora do ar agora. Você pode comprar sem conta.' : 'Nesta prévia as contas não funcionam. No site, sim.'); area.querySelector('[type=submit]').disabled = true; }
    area.querySelectorAll('[data-p]').forEach(b => b.onclick = () => portas(b.dataset.p)); if ($('google')) $('google').onclick = () => CONTA.google();
    const f = $('fp'); envia(f, 'pa', async () => {
      const ruim = [...f.querySelectorAll('input')].find(i => !i.checkValidity()); if (ruim) { ruim.focus(); throw new Error(ruim.id === 'ps' ? 'A senha precisa ter pelo menos 8 caracteres.' : ruim.id === 'pe' ? 'Confira o e-mail.' : 'Escreva o seu nome.'); }
      const email = $('pe').value.trim().toLowerCase();
      if (qual === 'esqueci') { try { await CONTA.recupera(email); } catch (e) { if (e.status !== 404 && e.status !== 422) throw e; } return diz('pa', 'Se existir uma conta com esse e-mail, o link chega em alguns minutos. A mensagem vem em inglês, de no-reply@netlify.com. Veja também o spam.', false); }
      if (qual === 'cria' && !await CONTA.cria($('pn').value.trim(), email, $('ps').value)) { area.querySelector('.pf').innerHTML = `<div class="feito"><h2>Falta um toque</h2><p>Enviamos um link para <b>${ESC(email)}</b>. Abra a mensagem e toque nele para liberar a sua conta.</p><p>Ela vem em inglês, de no-reply@netlify.com, o sistema que cuida das nossas contas. Se não achar, veja o spam.</p>${VOLTAvai() ? '<p><a href="carrinho.html#identificacao">Prefiro comprar sem conta</a></p>' : ''}</div>`; return; }
      if (qual === 'entra') await CONTA.entra(email, $('ps').value);
      await dentro();
    });
  };
  const VOLTAvai = () => { try { return !!sessionStorage.getItem('garra-volta'); } catch { return false; } };
  const senhaNova = () => {
    area.innerHTML = `<div class="porta"><div class="pl"><h1>Escolha uma nova senha</h1><p>Depois disso você já entra na sua conta.</p></div><div class="pf"><form id="fs" class="cps" novalidate>${campo('n1', 'Nova senha, com 8 caracteres ou mais', 'type="password" required minlength="8" autocomplete="new-password"')}<p class="aviso" id="sa" role="status"></p><button class="bt pt l" type="submit">Salvar a senha</button></form></div></div>`;
    envia($('fs'), 'sa', async () => { if ($('n1').value.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.'); await CONTA.novaSenha($('n1').value); await dentro(); });
  };

  /* ---------- Dentro da conta ---------- */
  const SIT = { aguardando: 'Aguardando pagamento', pago: 'Pagamento aprovado', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado', reembolsado: 'Reembolsado' };
  const PASSOS = [['aguardando', 'Pedido feito'], ['pago', 'Pagamento aprovado'], ['enviado', 'Enviado'], ['entregue', 'Entregue']];
  const itensHTML = p => p.itens.map(i => { const c = PRODUTOS.find(x => x.id === i.id); return `<li>${c ? `<span class="ft"><img src="${c.foto[0]}" alt=""${c.foto[2] ? ` style="object-position:${c.foto[2]}"` : ''}></span>` : ''}<div><b>${ESC(i.nome)}</b><small>Quantidade: ${+i.qtd}</small></div></li>`; }).join('');
  const linha = p => { if (!PASSOS.some(x => x[0] === p.situacao)) return ''; const n = PASSOS.findIndex(x => x[0] === p.situacao); return `<ol class="anda">${PASSOS.map(([k, t], i) => `<li class="${i <= n ? 'ok' : ''}"${i === n ? ' aria-current="step"' : ''}><b>${t}</b><small>${i <= n && p.datas?.[k] ? new Date(p.datas[k]).toLocaleDateString('pt-BR') : ''}</small></li>`).join('')}</ol>`; };
  const cartao = p => `<article class="ped2"><header><div><h3>Pedido ${ESC(p.ref)}</h3><p>${data(p.criado)}</p></div><span class="sit s-${ESC(p.situacao)}">${SIT[p.situacao] || ''}</span></header>${linha(p)}
    <div class="pc2"><ul class="its">${itensHTML(p)}</ul><dl><div><dt>Produtos</dt><dd>${REAIS(p.produtos)}</dd></div>${p.desconto ? `<div><dt>Cupom ${ESC(p.cupom)}</dt><dd>− ${REAIS(p.desconto)}</dd></div>` : ''}<div><dt>Frete</dt><dd>${REAIS(p.frete.valor)}</dd></div><div class="t"><dt>Total</dt><dd>${REAIS(p.total)}</dd></div></dl></div>
    <p class="ent"><b>Entrega</b> ${ESC(p.nome)}, ${ESC(p.entrega)}. ${ESC(p.frete.nome)}, ${prazo(+p.frete.dias)}.</p>
    <div class="ac">${p.rastreio ? `<a class="bt pt" href="${RASTREIO(p.rastreio)}" target="_blank" rel="noopener">Rastrear entrega</a><span class="cod">Código ${ESC(p.rastreio)}</span>` : ''}${p.link && /^https:\/\/([a-z0-9-]+\.)*mercadopago\.com(\.br)?\//.test(p.link) ? `<a class="bt" href="${ESC(p.link)}">Pagar agora</a>` : ''}<a class="lk2" href="mailto:${EMAIL_LOJA}?subject=${encodeURIComponent('Pedido ' + p.ref)}">Preciso de ajuda</a></div></article>`;

  const pedidos = d => `<h2>Meus pedidos</h2>${d.pedidos.length ? d.pedidos.map(cartao).join('') : `<div class="vaz2"><h3>Você ainda não tem pedidos</h3><p>Quando comprar com ${ESC(d.email)}, o pedido aparece aqui com a situação e o rastreio.</p><a class="bt pt" href="index.html#suportes">Ver os suportes</a></div>`}`;
  const F = [['nome', 'Nome completo', 'autocomplete="name" maxlength="120"', 1], ['cpf', 'CPF', 'inputmode="numeric" maxlength="14" placeholder="000.000.000-00"'], ['fone', 'Telefone com DDD', 'type="tel" autocomplete="tel" maxlength="20"'], ['cep', 'CEP', 'inputmode="numeric" autocomplete="postal-code" maxlength="9"'], ['uf', 'Estado (sigla)', 'autocomplete="address-level1" maxlength="2"'], ['rua', 'Rua', 'autocomplete="address-line1" maxlength="120"', 1], ['numero', 'Número', 'maxlength="12"'], ['complemento', 'Complemento (opcional)', 'maxlength="60"'], ['bairro', 'Bairro', 'maxlength="80"'], ['cidade', 'Cidade', 'autocomplete="address-level2" maxlength="80"']];
  const dados = d => `<h2>Meus dados</h2><p class="exp">Com os dados salvos, a próxima compra já vem preenchida. O CPF é exigido pela transportadora na etiqueta.</p>
    <form id="fd" class="cps" novalidate><div class="cp l"><label for="demail">E-mail da conta</label><input id="demail" value="${ESC(d.email)}" readonly></div>${F.map(([k, r, a, l]) => campo('d' + k, r, a + ` value="${ESC(({ cpf: cpfV, fone, cep: c => String(c).replace(/^(\d{5})(\d{3})$/, '$1-$2') }[k] || (x => x))(d.perfil?.[k] ?? (k === 'nome' ? d.nome : '')))}"`, l || 0)).join('')}<p class="aviso l" id="da" role="status"></p><div class="l ac"><button class="bt pt" type="submit">Salvar</button><button class="lk2" type="button" id="dx">Apagar estes dados</button></div></form>
    <h2 class="sep">Senha</h2><form id="fs" class="cps" novalidate>${campo('n1', 'Nova senha, com 8 caracteres ou mais', 'type="password" minlength="8" autocomplete="new-password"')}<p class="aviso l" id="sa" role="status"></p><div class="l"><button class="vaz" type="submit">Trocar a senha</button></div></form>
    <p class="mini2">Para encerrar a conta, escreva para <a href="mailto:${EMAIL_LOJA}">${EMAIL_LOJA}</a>.</p>`;

  /* ---------- Painel da loja: só abre para o e-mail da Garra, e o servidor confere de novo ---------- */
  const cpfV = c => String(c || '').replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
  const fone = f => String(f || '').replace(/^(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
  let filtro = 'pago';
  const painel = async cx => {
    cx.innerHTML = '<h2>Painel da loja</h2><p>Carregando…</p>';
    const d = await CONTA.api('painel'), conta = k => d.pedidos.filter(p => p.situacao === k).length;
    const pinta = () => {
      const l = d.pedidos.filter(p => filtro === 'todos' || p.situacao === filtro);
      cx.innerHTML = `<h2>Painel da loja</h2><div class="abas f" role="group" aria-label="Filtrar pedidos">${[['pago', 'Para enviar'], ['enviado', 'Enviados'], ['entregue', 'Entregues'], ['aguardando', 'Sem pagamento'], ['todos', 'Todos']].map(([k, t]) => `<button type="button" data-f="${k}" aria-pressed="${filtro === k}">${t} (${k === 'todos' ? d.pedidos.length : conta(k)})</button>`).join('')}</div>
        ${l.length ? l.map(p => `<article class="ped2" data-ref="${ESC(p.ref)}"><header><div><h3>${ESC(p.ref)}</h3><p>${data(p.criado)}, ${REAIS(p.total)}</p></div><span class="sit s-${ESC(p.situacao)}">${SIT[p.situacao]}</span></header>
          <ul class="its">${itensHTML(p)}</ul><dl class="et"><div><dt>Nome</dt><dd>${ESC(p.cliente.nome)}</dd></div><div><dt>CPF</dt><dd>${ESC(cpfV(p.cliente.cpf))}</dd></div><div><dt>Contato</dt><dd>${ESC(fone(p.cliente.fone))}, <a href="mailto:${ESC(p.cliente.email)}">${ESC(p.cliente.email)}</a></dd></div><div><dt>Endereço</dt><dd>${ESC(p.entrega)}</dd></div><div><dt>Envio</dt><dd>${ESC(p.frete.nome)}, ${REAIS(p.frete.valor)}</dd></div>${p.obs ? `<div><dt>Observação</dt><dd>${ESC(p.obs)}</dd></div>` : ''}</dl>
          <form class="env"><div class="cp"><label>Situação<select name="s">${Object.entries(SIT).map(([k, t]) => `<option value="${k}"${k === p.situacao ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><div class="cp"><label>Código de rastreio<input name="r" value="${ESC(p.rastreio || '')}" maxlength="40"></label></div><button class="bt pt" type="submit">Salvar</button><p class="aviso" role="status"></p></form></article>`).join('') : '<div class="vaz2"><p>Nenhum pedido aqui.</p></div>'}
        <h2 class="sep">Cupons de desconto</h2><p class="exp">Valem na hora, sem precisar publicar o site. O campo de cupom só aparece no carrinho quando existe pelo menos um.</p>
        <ul class="cup">${Object.entries(d.cupons).map(([c, k]) => `<li><b>${ESC(c)}</b><span>${k.tipo === '%' ? `${+k.valor}%` : REAIS(+k.valor)} de desconto</span><button type="button" class="lk2" data-x="${ESC(c)}">Apagar</button></li>`).join('')}</ul>
        <form id="fc" class="env"><div class="cp"><label>Cupom<input name="c" maxlength="20" placeholder="PEDAL10"></label></div><div class="cp"><label>Desconto<input name="v" inputmode="decimal" placeholder="10"></label></div><div class="cp"><label>Tipo<select name="t"><option value="%">% do pedido</option><option value="R$">R$ fixo</option></select></label></div><button class="vaz" type="submit">Criar cupom</button><p class="aviso" role="status"></p></form>`;
      cx.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { filtro = b.dataset.f; pinta(); });
      cx.querySelectorAll('[data-ref] form').forEach(f => f.onsubmit = async e => {
        e.preventDefault(); const a = f.querySelector('.aviso'), ref = f.closest('[data-ref]').dataset.ref; let s = f.s.value; if (f.r.value.trim() && s === 'pago') s = 'enviado';
        a.className = 'aviso'; a.textContent = 'Salvando…';
        try { const { pedido } = await CONTA.api('painel', { ref, situacao: s, rastreio: f.r.value }); d.pedidos[d.pedidos.findIndex(p => p.ref === ref)] = pedido; pinta(); } catch (x) { a.textContent = x.message; a.className = 'aviso ruim'; }
      });
      const cupom = async (c, a) => { try { d.cupons = (await CONTA.api('painel', { cupom: c })).cupons; pinta(); } catch (x) { a.textContent = x.message; a.className = 'aviso ruim'; } };
      const fc = $('fc'); fc.onsubmit = e => { e.preventDefault(); cupom({ codigo: fc.c.value, valor: fc.v.value.replace(',', '.'), tipo: fc.t.value }, fc.querySelector('.aviso')); };
      cx.querySelectorAll('[data-x]').forEach(b => b.onclick = () => cupom({ codigo: b.dataset.x, apagar: true }, fc.querySelector('.aviso')));
    };
    pinta();
  };

  const dentro = async () => {
    let d; try { d = await CONTA.api('conta'); } catch (e) { return portas('entra', { t: e.status === 401 ? 'Entre de novo para continuar.' : e.message, ruim: true }); }
    if (VOLTA.tira()) return location.replace('carrinho.html#identificacao');
    const abas = [['pedidos', 'Meus pedidos'], ['dados', 'Meus dados'], ...(d.dono ? [['painel', 'Painel da loja']] : [])], nome = (d.nome || '').split(' ')[0];
    area.innerHTML = `<div class="dentro"><aside><h1>${nome ? `Olá, ${ESC(nome)}` : 'Minha conta'}</h1><nav aria-label="Minha conta">${abas.map(([k, t]) => `<a href="#${k}">${t}</a>`).join('')}<button type="button" id="sair">Sair</button></nav></aside><div id="cx"></div></div>`;
    $('sair').onclick = async () => { await CONTA.sai(); history.replaceState(null, '', location.pathname); portas(); };
    const mostra = async () => {
      const k = abas.some(a => a[0] === location.hash.slice(1)) ? location.hash.slice(1) : d.dono ? 'painel' : 'pedidos', cx = $('cx'); if (!cx) return;
      area.querySelectorAll('nav a').forEach(a => a.hash === '#' + k ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      if (k === 'painel') { try { await painel(cx); } catch (e) { cx.innerHTML = `<h2>Painel da loja</h2><p class="aviso ruim">${ESC(e.message)}</p>`; } return; }
      cx.innerHTML = k === 'dados' ? dados(d) : pedidos(d); if (k !== 'dados') return;
      $('dcep').oninput = async () => { if (CEP.arruma($('dcep')).length !== 8) return; try { const e = await (await fetch(`https://viacep.com.br/ws/${$('dcep').value.replace('-', '')}/json/`)).json(); if (!e.erro) { $('drua').value = e.logradouro || $('drua').value; $('dbairro').value = e.bairro || $('dbairro').value; $('dcidade').value = e.localidade; $('duf').value = e.uf; } } catch { } };
      envia($('fd'), 'da', async () => { const r = await CONTA.api('conta', { perfil: Object.fromEntries(F.map(([k]) => [k, $('d' + k).value])) }); d.perfil = r.perfil; if (r.perfil.nome) d.nome = r.perfil.nome; diz('da', 'Dados salvos.', false); });
      $('dx').onclick = async () => { try { await CONTA.api('conta', { apagar: true }); d.perfil = null; mostra(); } catch (e) { diz('da', e.message); } };
      envia($('fs'), 'sa', async () => { if ($('n1').value.length < 8) throw new Error('A senha precisa ter pelo menos 8 caracteres.'); await CONTA.novaSenha($('n1').value); $('n1').value = ''; diz('sa', 'Senha trocada.', false); });
    };
    addEventListener('hashchange', mostra); mostra();
  };

  /* ---------- Chegada: link do e-mail, volta do Google ou visita normal ---------- */
  (async () => {
    const h = new URLSearchParams(location.hash.slice(1)), limpa = () => history.replaceState(null, '', location.pathname);
    try {
      if (h.get('confirmation_token')) { limpa(); await CONTA.confirma(h.get('confirmation_token'), 'signup'); return dentro(); }
      if (h.get('recovery_token')) { limpa(); await CONTA.confirma(h.get('recovery_token'), 'recovery'); return senhaNova(); }
      if (h.get('access_token')) { limpa(); let meu; try { meu = sessionStorage.getItem('garra-google'); sessionStorage.removeItem('garra-google'); } catch { } if (!meu) throw new Error('Por segurança, comece a entrada por aqui.'); CONTA.doLink(h); return dentro(); }
      if (h.get('error_description')) { limpa(); return portas('entra', { t: 'Não deu para entrar com o Google. Tente de novo ou use o seu e-mail.', ruim: true }); }
    } catch (e) { return portas('entra', { t: e.message, ruim: true }); }
    CONTA.entrou() ? dentro() : portas(location.hash === '#criar' ? 'cria' : 'entra');
  })();
}
}
