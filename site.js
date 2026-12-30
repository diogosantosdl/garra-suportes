// quem entra pelo endereço antigo vai para o novo, na mesma página
if (location.hostname === 'garra-suportes.netlify.app') location.replace('https://garrasuportes.com.br' + location.pathname + location.search + location.hash);
{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const MODELO = PRODUTOS.find(p => p.id === document.body.dataset.modelo); // vazio na página inicial

// endereços antigos, de quando havia um modelo só
if (!MODELO && /^#(como|video|parede)$/.test(location.hash)) location.replace(PRODUTOS[0].pagina + '.html' + location.hash);

/* ---------- Menu de modelos ---------- */
const menu = document.querySelector('.menu');
addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });

/* ---------- Olhos da pantera seguem o cursor ---------- */
const fera = $('fera'), luz = $('luz');
if (fera && !calmo) {
  let alvo = [0, 0], pos = [0, 0], raf = 0;
  const anda = () => {
    pos = pos.map((p, i) => p + (alvo[i] - p) * .14);
    fera.style.setProperty('--ox', pos[0] * 4.5 + '%');
    fera.style.setProperty('--oy', pos[1] * 3.5 + '%');
    raf = Math.hypot(alvo[0] - pos[0], alvo[1] - pos[1]) > .004 ? requestAnimationFrame(anda) : 0;
  };
  addEventListener('pointermove', e => {
    const r = fera.getBoundingClientRect();
    if (r.bottom < 0) return;
    alvo = [clamp((e.clientX - r.left - r.width / 2) / (r.width / 2), -1, 1), clamp((e.clientY - r.top - r.height * .22) / (r.height * .7), -1, 1)];
    luz.style.setProperty('--x', e.clientX - r.left + 'px');
    luz.style.setProperty('--y', e.clientY - r.top + 'px');
    luz.classList.toggle('on', e.pointerType === 'mouse');
    if (!raf) raf = requestAnimationFrame(anda);
  }, { passive: true });
}

/* ---------- A garra rasga o preto e revela a parede ---------- */
const abre = $('inicio'), foto = $('foto');
if (!calmo) {
  document.documentElement.classList.add('rasga');
  const mod = abre.classList.contains('mod'), diz = abre.querySelector('.diz');
  // nas páginas de modelo o rasgo já começa aberto, ao lado do texto (embaixo dele no celular)
  const rasgo = (p, w, h) => {
    const alonga = mod ? 1 : 1 - (1 - clamp(p / .42)) ** 2, abreL = clamp((p - (mod ? .08 : .38)) / (mod ? .7 : .5)) ** (mod ? 1.7 : 2.2);
    if (!mod && p <= .001) return 'polygon(0 0,0 0,0 0)';
    if (abreL >= 1) return 'none';
    const fimTexto = diz ? diz.offsetTop + diz.offsetHeight - 58 : 0;
    const pe = w < 821, k0 = mod ? abreL : 1, y0 = mix(pe ? Math.min(.9, Math.max(.56, fimTexto / h)) : .02, -.12, k0), y1 = mix(pe ? 1.06 : 1.04, 1.12, k0), ix = mod && !pe ? Math.min(w * .11, h * .22) : 0, xt = (Math.max(w * .05, 18) + Math.min(520, w * .42) + ix + w * .04 + 14) / w, // o rasgo começa depois do texto
      x0 = mix(pe ? .16 : xt, .17, k0), dx = mix(pe ? .235 : (1 - ix / w * .5 - xt) / 3, .22, k0);
    let d = '';
    const N = 22, cheio = Math.min(w * .16, h * .22), inc = mod ? mix(pe ? cheio * .55 : ix, cheio, abreL) : cheio, larg = mod ? mix(pe ? 58 : Math.min(w * .08, 128), Math.min(Math.max(w * .032, 22), 46), abreL) : Math.min(Math.max(w * .032, 22), 46);
    for (let k = 0; k < 4; k++) {
      const fim = clamp(alonga * 1.25 - k * .08) * (1.02 - Math.abs(k - 1.4) * .05);
      const cx = w * (x0 + k * dx), A = [], B = [], desce = mod ? (Math.abs(k - 1.4) * .06) * (1 - abreL) : 0;
      for (let i = 0; i <= N; i++) {
        const t = i / N, y = h * (y0 + desce + (y1 - y0 - desce * 2) * t * fim) + (t - .5) * h * abreL * .5;
        const x = cx + inc * (1 - 2 * t * fim) - Math.sin(t * Math.PI) * inc * .28;
        const serra = 1 + (mod ? .07 : .22) * Math.sin(i * 2.7 + k * 5) * (1 - abreL);
        const gordo = larg * Math.sin(Math.PI * t ** .8) ** .7 * serra + w * .42 * abreL;
        A.push(`${(x - gordo * .5).toFixed(1)} ${y.toFixed(1)}`);
        B.unshift(`${(x + gordo * .5).toFixed(1)} ${y.toFixed(1)}`);
      }
      d += 'M' + A.concat(B).join('L') + 'Z';
    }
    return `path("${d}")`;
  };
  let pend = 0;
  const pinta = () => {
    pend = 0;
    const p = clamp(-abre.getBoundingClientRect().top / (abre.offsetHeight - innerHeight));
    foto.classList.toggle('cheia', p > .62);
    foto.style.clipPath = rasgo(clamp((p - .04) / .74), foto.offsetWidth, foto.offsetHeight);
  };
  const pede = () => { if (!pend) pend = requestAnimationFrame(pinta); };
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); pinta();
}

/* ---------- Vídeo com momentos ---------- */
const v = $('v');
if (v) {
  const vb = $('vb'), sv = $('video'), DUR = +sv.dataset.dur, MOMENTOS = JSON.parse(sv.dataset.momentos);
  $('caps').innerHTML = MOMENTOS.map(([t, n], i) => `<li><button type="button" data-i="${i}"><span>0:${String(Math.floor(t)).padStart(2, '0')}</span>${n}</button></li>`).join('');
  const caps = [...$('caps').querySelectorAll('button')];
  // se o navegador barrar o som, o vídeo segue no mudo
  const vs = $('vs');
  const som = liga => { v.muted = !liga; vs.textContent = liga ? 'Desligar a música' : 'Ligar a música'; vs.setAttribute('aria-pressed', liga); };
  const toca = () => v.play().catch(e => { if (!v.muted && e.name === 'NotAllowedError') { som(false); v.play().catch(() => {}); } });
  vs.onclick = () => { const liga = v.muted; som(liga); if (liga) { v.volume = .8; if (v.paused) { pausou = false; toca(); } } };
  let pausou = calmo;
  const tempo = () => caps.forEach((b, i) => {
    const a = MOMENTOS[i][0], f = MOMENTOS[i + 1]?.[0] ?? DUR, p = clamp((v.currentTime - a) / (f - a));
    b.style.setProperty('--p', p); b.classList.toggle('on', p > 0 && p < 1);
  });
  v.ontimeupdate = tempo;
  v.onplay = () => vb.textContent = 'Pausar'; v.onpause = () => vb.textContent = 'Reproduzir';
  vb.onclick = () => { if (v.paused) { pausou = false; toca(); } else { pausou = true; v.pause(); } };
  $('caps').onclick = e => { const b = e.target.closest('button'); if (b) { v.currentTime = MOMENTOS[b.dataset.i][0] + .05; pausou = false; toca(); } };
  const verVideo = new IntersectionObserver(([e]) => { if (e.isIntersecting && !pausou) toca(); else if (!e.isIntersecting) v.pause(); }, { threshold: .35 });
  verVideo.observe(v);
}

/* ---------- Simuladores (medidas em metros) ---------- */
const BIKES = { Estrada: [1.7, 1.0, .34], MTB: [1.85, 1.08, .37], Urbana: [1.8, 1.05, .35], Infantil: [1.35, .85, .25] };
const PAREDES = ['Tijolo ou bloco', 'Concreto', 'Drywall', 'Não sei'];
const opc = (nome, l, s) => l.map((x, i) => `<label><input type="radio" name="${nome}" id="${nome}${i}" value="${x}"${x === s ? ' checked' : ''}><span>${x}</span></label>`).join('');
const val = n => document.querySelector(`input[name=${n}]:checked`)?.value;
const m = x => x.toFixed(1).replace('.', ',') + ' m';
const sim = $('parede');
let cabem = 1;
// desenho da bike: caixa de 1 x h, roda r (proporções da medida total)
const bikeSVG = (x, y, L, H, r) => {
  const c = r, X = t => x + t, Y = t => y + H - t, a = [r, r], f = [L - r, r], bb = [L * .42, r * .82], s = [L * .335, H * .72], ht = [L * .665, H * .8], hb = [L * .69, H * .65];
  const l = (p, q, w, k) => `<line x1="${X(p[0])}" y1="${Y(p[1])}" x2="${X(q[0])}" y2="${Y(q[1])}" stroke="${k}" stroke-width="${w}" stroke-linecap="round"/>`;
  const roda = p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${c - .025}" fill="none" stroke="#000" stroke-width=".045"/><circle cx="${X(p[0])}" cy="${Y(p[1])}" r=".03"/>`;
  const br = t => { const px = s[0] + (ht[0] - s[0]) * t, py = s[1] + (ht[1] - s[1]) * t; return `<circle cx="${X(px)}" cy="${Y(py - .045)}" r=".034" fill="#e9c795" stroke="#5b2a1c" stroke-width=".014"/>`; };
  return `<ellipse cx="${x + L / 2 + .05}" cy="${y + H * .62}" rx="${L * .46}" ry="${H * .4}" fill="#000" opacity=".07"/>` + roda(a) + roda(f) +
    l(a, bb, .03, '#000') + l(a, s, .025, '#000') + l(bb, s, .042, '#ffc400') + l(s, ht, .042, '#ffc400') + l(bb, hb, .05, '#ffc400') + l(ht, hb, .05, '#ffc400') + l(hb, f, .035, '#000') +
    l(s, [L * .305, H * .93], .03, '#000') + l([L * .24, H * .955], [L * .37, H * .945], .045, '#000') + l(ht, [L * .655, H * .9], .03, '#000') + l([L * .655, H * .9], [L * .75, H * .92], .035, '#000') +
    `<circle cx="${X(bb[0])}" cy="${Y(bb[1])}" r=".08" fill="none" stroke="#000" stroke-width=".03"/>` + br(.14) + br(.84);
};
const simulaBike = () => {
  const W = +$('larg').value, A = +$('alt').value, t = val('tipo'), [L, H, r] = BIKES[t], F = .15, chao = .25;
  $('lo').textContent = m(W); $('ao').textContent = m(A);
  const n = Math.max(0, Math.floor((W - .1 + F) / (L + F) + 1e-6)), k = Math.max(0, Math.min(2, Math.floor((A - chao - .1 + F) / (H + F) + 1e-6)));
  cabem = n * k;
  let s = `<rect width="${W}" height="${A}" fill="#cda883"/><path d="M0 0H${W * .5}L${W * .2} ${A}H0z" fill="#fff" opacity=".1"/><path d="M${W * .62} 0H${W * .8}L${W * .5} ${A}H${W * .32}z" fill="#fff" opacity=".13"/>`;
  const sobra = (W - n * L - (n - 1) * F) / 2;
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) s += bikeSVG(sobra + i * (L + F), A - chao - H - j * (H + F) - (k === 1 ? Math.max(0, (A - H) * .28) : 0), L, H, r);
  s += `<rect y="${A - .09}" width="${W}" height=".09" fill="#f3e8da"/><rect y="${A}" width="${W}" height=".16" fill="#8a4f28"/>`;
  $('planta').setAttribute('viewBox', `0 0 ${W} ${A + .16}`); $('planta').innerHTML = s;
  const nome = t === 'Estrada' ? 'de estrada' : t === 'MTB' ? 'MTB' : t === 'Urbana' ? (cabem > 1 ? 'urbanas' : 'urbana') : (cabem > 1 ? 'infantis' : 'infantil');
  $('rt').textContent = !cabem ? `Falta largura: uma bike ${nome} pede cerca de ${m(L + .1)} de parede.` : `${cabem === 1 ? 'Cabe 1 bike' : `Cabem ${cabem} bikes`} ${nome}${k > 1 ? `, em duas fileiras de ${n}` : n > 1 ? ', lado a lado' : ''}.`;
  $('leva').hidden = !cabem;
};

// braço visto de lado, com um cabide em cada lugar ocupado
const ROUPA = ['#e9dcc6', '#2f4a33', '#1a1a1a', '#ffc400', '#7a3b28', '#c9c4bb', '#5d6b57', '#3b3b3b', '#b98d5e', '#f4f1ea'];
const simulaRoupas = () => {
  const n = +$('larg').value, t = val('tipo'), S = +sim.dataset.sulcos, F = +sim.dataset.furos, por = t === 'Plástico' ? S : S + F, tot = n * por;
  $('lo').textContent = n;
  const col = n < 3 ? n : n === 4 ? 2 : 3, lin = Math.ceil(n / col), W = 50, H = 62; let s = `<rect width="${col * W}" height="${lin * H}" fill="#cda883"/><path d="M0 0H${col * 22}L${col * 6} ${lin * H}H0z" fill="#fff" opacity=".12"/><path d="M${col * 30} 0H${col * 41}L${col * 25} ${lin * H}H${col * 14}z" fill="#fff" opacity=".12"/>`;
  for (let i = 0; i < n; i++) {
    const x = (i % col) * W + 5, y = Math.floor(i / col) * H + 14, passo = 30 / S, lug = [];
    for (let k = 0; k < S; k++) lug.push([x + 11 + k * passo, 0]);
    if (por > S) for (let k = 0; k < F; k++) lug.push([x + 11 + (k < F / 2 ? k + .5 : k + S - F - .5) * passo, 1]);
    lug.sort((a, b) => a[0] - b[0]);
    s += `<path d="M${x} ${y - 5}h8v1.1h-6.8v8.8h6.8v1.1h-8z" fill="#222"/><rect x="${x + 2.6}" y="${y - 9}" width="1.2" height="4.4" fill="#111"/><rect x="${x + 1.7}" y="${y - 11}" width="3" height="2.6" fill="#111"/><rect x="${x + 2}" y="${y - 2.9}" width="6" height="6.8" fill="#9a938a"/><path d="M${x + 8} ${y - 3}h32.5q1.5 0 1.5 1.5v3.8q0 1.5 -1.5 1.5h-32.5z" fill="#e9b673" stroke="#8a5a2a" stroke-width=".3"/>`;
    for (let k = 0; k < S; k++) s += `<rect x="${x + 10.35 + k * passo}" y="${y - 2.9}" width="1.3" height="6.6" fill="#a96f35"/>`;
    lug.forEach(([lx, furo], k) => {
      const c = ROUPA[(k + i * 3) % ROUPA.length], l = 1.25, h = 27 + (k * 7 + i * 5) % 9, arame = furo || t === 'Arame';
      s += `<path d="M${lx} ${y + (furo ? -2.4 : -3.4)}v${furo ? 9.6 : 10.6}" stroke="${arame ? '#777' : '#111'}" stroke-width="${arame ? .45 : .95}"/><path d="M${lx} ${y + 6}L${lx + l} ${y + 9.5}L${lx + l * 1.25} ${y + 9 + h}H${lx - l * 1.25}L${lx - l} ${y + 9.5}z" fill="${c}" stroke="#000" stroke-opacity=".25" stroke-width=".25"/>`;
    });
  }
  $('planta').setAttribute('viewBox', `0 0 ${col * W} ${lin * H}`); $('planta').innerHTML = s;
  $('rt').textContent = `${n === 1 ? 'Em 1 suporte cabem' : `Em ${n} suportes cabem`} até ${tot} cabides${t === 'Os dois' ? `: ${n * S} de plástico e ${n * F} de arame` : ''}.`;
};
const simula = { bike: simulaBike, roupas: simulaRoupas }[sim?.dataset.sim];
if (sim) {
  $('tipos').innerHTML = sim.dataset.sim === 'bike' ? opc('tipo', Object.keys(BIKES), 'Estrada') : opc('tipo', ['Plástico', 'Arame', 'Os dois'], 'Os dois');
  sim.addEventListener('input', simula);
}

/* ---------- Avise-me: quando o suporte ainda não está à venda ---------- */
const linkZap = t => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const linkMail = (t, assunto) => `mailto:${EMAIL_LOJA}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(t.replace(/\n/g, '\r\n'))}`;
const avise = $('avise');
if (avise) avise.onsubmit = async ev => {
  ev.preventDefault();
  const b = avise.querySelector('.bt'), d = $('aerro'), modelo = avise.dataset.modelo, email = $('aemail').value.trim();
  b.disabled = true; d.className = 'erro'; d.textContent = 'Enviando…';
  try {
    if (/claude/.test(location.hostname)) throw 0; // prévia, sem servidor
    const r = await fetch('/__forms.html', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ 'form-name': 'avise-me', subject: `Avise-me: ${modelo}`, modelo, email, sobrenome: $('amel').value }) });
    if (!r.ok) throw 0;
    avise.innerHTML = '<h3>Pronto, anotado</h3><p>Você recebe um e-mail quando ele entrar à venda.</p>';
  } catch {
    b.disabled = false; d.classList.add('ruim');
    d.innerHTML = `Não conseguimos anotar agora. <a href="${linkMail(`Oi! Quero ser avisado quando o ${modelo} entrar à venda.`, `Avise-me: ${modelo}`).replace(/"/g, '&quot;')}">Avise por e-mail</a>`;
  }
};

/* ---------- Pedido ---------- */
const form = $('form'), VENDA = PRODUTOS.filter(aVenda);
const lim = x => clamp(Math.round(+x) || 0, 0, 50);
const guarda = { le() { try { return JSON.parse(sessionStorage.getItem('garra')); } catch { return null; } }, poe(d) { try { sessionStorage.setItem('garra', JSON.stringify(d)); } catch { } } };
const inicial = MODELO && aVenda(MODELO) ? MODELO : VENDA[0], salvo = guarda.le(); // sem escolha guardada, sugere um do modelo da página
const qtd = Object.fromEntries(VENDA.map(p => [p.id, salvo ? lim(salvo[p.id]) : +(p === inicial)]));
let texto = '', escolheu = !!salvo;
if (form) {
  const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  $('zap').hidden = !WHATSAPP; $('mail').className = WHATSAPP ? 'txt' : 'bt';
  if ($('tipos2')) $('tipos2').innerHTML = opc('pbike', Object.keys(BIKES), 'Estrada');
  $('mat').innerHTML = opc('pmat', PAREDES, 'Tijolo ou bloco');
  const conta = (p, q) => `${q} ${(p.conta || ['unidade', 'unidades'])[q === 1 ? 0 : 1]}`;
  $('itens').innerHTML = VENDA.map(p => `<div class="item"><label for="q-${p.id}">${esc(p.nome)}<small>${esc(p.preco)} cada. Número de ${esc((p.conta || ['', 'unidades'])[1])}</small></label><div class="cont"><button type="button" data-d="-1" data-id="${p.id}" aria-label="Diminuir ${esc(p.nome)}">−</button><input id="q-${p.id}" data-id="${p.id}" type="number" inputmode="numeric" min="0" max="50"><button type="button" data-d="1" data-id="${p.id}" aria-label="Aumentar ${esc(p.nome)}">+</button></div></div>`).join('');
  const sel = () => VENDA.filter(p => qtd[p.id] > 0), temBike = () => sel().some(p => p.usa === 'bike');
  window.GARRA = {
    itens: () => VENDA.map(p => ({ id: p.id, qtd: qtd[p.id] })),
    detalhes: () => (temBike() ? `Bike: ${val('pbike')}. ` : '') + `Parede: ${val('pmat')}`
  };
  // falta um modelo para fechar um kit? oferece
  const dica = s => {
    const d = $('dica'), k = KITS.find(k => { const f = k.itens.filter(i => !qtd[i]); return f.length === 1 && k.itens.every(i => i in qtd) && s.length; }), tem = somaPedido(window.GARRA.itens()).desconto;
    d.hidden = !k && !tem; if (d.hidden) return;
    if (tem) { d.innerHTML = '<span>Preço de kit aplicado: você economiza ' + esc(tem.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })) + '.</span>'; return; }
    const p = PRODUTOS.find(p => p.id === k.itens.find(i => !qtd[i]));
    d.innerHTML = `<span>Com o ${esc(p.nome[0].toLowerCase() + p.nome.slice(1))}, o ${esc(k.nome)} sai por <b>${esc(k.preco)}</b>.</span><button type="button" data-kit="${k.id}">Completar o kit</button>`;
  };
  const pedido = () => {
    const c = $('cidade').value.trim(), s = sel(), regras = s.map(p => p.confirma).filter(Boolean);
    if ($('fbike')) $('fbike').hidden = !temBike();
    $('cconft').textContent = regras.length ? `Entendi que ${regras.join('; ')}.` : 'Conferi os suportes e as quantidades.';
    texto = s.length ? `Oi! Quero fazer um pedido na Garra:\n${s.map(p => `• ${p.nome}: ${conta(p, qtd[p.id])}`).join('\n')}\n${temBike() ? `Tipo de bike: ${val('pbike')}\n` : ''}Parede: ${val('pmat')}${c ? `\nEntrega em: ${c}` : ''}\nQual o frete e o prazo?` : 'Oi! Quero tirar uma dúvida sobre os suportes da Garra.';
    if (s.length && somaPedido(window.GARRA.itens()).desconto) texto = texto.replace('\nQual o frete', '\nCom o preço de kit\nQual o frete');
    dica(s); dispatchEvent(new Event('garra:itens'));
    $('msg').textContent = texto; $('zap').href = linkZap(texto); $('mail').href = linkMail(texto, s.length ? 'Pedido no site da Garra' : 'Dúvida sobre os suportes');
  };
  const poe = (id, q, pessoa = true) => { if (!(id in qtd)) return; qtd[id] = lim(q); $('q-' + id).value = qtd[id]; if (pessoa) { escolheu = true; guarda.poe(qtd); } $('cconf').checked = false; pedido(); };
  form.addEventListener('input', e => { const id = e.target.dataset.id; if (id) qtd[id] = lim(e.target.value); pedido(); });
  form.addEventListener('change', e => { const id = e.target.dataset.id; if (id) poe(id, e.target.value); });
  form.onsubmit = e => e.preventDefault();
  form.onclick = e => { const b = e.target.closest('[data-d]'); if (b) poe(b.dataset.id, qtd[b.dataset.id] + +b.dataset.d); };
  addEventListener('click', e => {
    const b = e.target.closest?.('[data-kit]'), kit = b && KITS.find(k => k.id === b.dataset.kit);
    if (kit) { kit.itens.forEach(i => poe(i, qtd[i] || 1)); if (!form.contains(b)) $('pedido').scrollIntoView(); else $('dica').focus(); return; }
    const id = e.target.closest?.('[data-pede]')?.dataset.pede; if (!id) return;
    if (!escolheu && id !== inicial.id) poe(inicial.id, 0, false); // tira só a sugestão inicial
    poe(id, qtd[id] || 1);
    $('pedido').scrollIntoView();
  });
  if ($('leva')) $('leva').onclick = () => { document.querySelector(`input[name=pbike][value="${val('tipo')}"]`).checked = true; poe(MODELO.id, cabem); $('pedido').scrollIntoView(); };
  $('copia').onclick = async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText(texto); b.textContent = 'Mensagem copiada'; }
    catch { getSelection().selectAllChildren($('msg')); b.textContent = 'Texto selecionado, copie'; }
    setTimeout(() => b.textContent = 'Copiar mensagem', 2200);
  };
  VENDA.forEach(p => poe(p.id, qtd[p.id], false));
} else addEventListener('click', e => { // página de um modelo que ainda não vende: leva o pedido para o início
  const kit = KITS.find(k => k.id === e.target.closest?.('[data-kit]')?.dataset.kit), id = e.target.closest?.('[data-pede]')?.dataset.pede; if (!id && !kit) return;
  if (!escolheu) for (const k in qtd) qtd[k] = 0;
  for (const i of kit ? kit.itens : [id]) qtd[i] = qtd[i] || 1; guarda.poe(qtd); location.href = 'index.html#pedido';
});
simula?.();

/* ---------- Botão de compra fixo no celular: some na abertura e no pedido, onde já existe outro ---------- */
const fixo = $('fixo');
if (fixo) {
  const vistos = new Set(), olha = new IntersectionObserver(l => { l.forEach(e => vistos[e.isIntersecting ? 'add' : 'delete'](e.target)); const v = !vistos.size; fixo.classList.toggle('on', v); fixo.inert = !v; document.body.classList.toggle('comfixo', v); });
  [$('inicio'), $('pedido')].forEach(x => olha.observe(x));
}
}
