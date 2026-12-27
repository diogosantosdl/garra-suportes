// ===== CONFIGURAÇÃO =====
// Coloque aqui o WhatsApp da Garra com 55 + DDD + número, só dígitos. Ex.: '5511999990000'
// Vazio: o WhatsApp abre com a mensagem pronta e pede para escolher o contato.
const WHATSAPP = '';

{
const $ = id => document.getElementById(id);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/* ---------- Olhos da pantera seguem o cursor ---------- */
const fera = $('fera'), luz = $('luz');
if (!calmo) {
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
  const rasgo = (p, w, h) => {
    const alonga = 1 - (1 - clamp(p / .42)) ** 2, abreL = clamp((p - .38) / .5) ** 2.2;
    if (p <= .001) return 'polygon(0 0,0 0,0 0)';
    if (abreL >= 1) return 'none';
    let d = '';
    const N = 22, inc = Math.min(w * .16, h * .22);
    for (let k = 0; k < 4; k++) {
      const fim = clamp(alonga * 1.25 - k * .08) * (1.02 - Math.abs(k - 1.4) * .05);
      const cx = w * (.17 + k * .22), A = [], B = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N, y = h * (-.12 + 1.24 * t * fim) + (t - .5) * h * abreL * .5;
        const x = cx + inc * (1 - 2 * t * fim) - Math.sin(t * Math.PI) * inc * .28;
        const serra = 1 + .22 * Math.sin(i * 2.7 + k * 5) * (1 - abreL);
        const gordo = Math.min(Math.max(w * .032, 22), 46) * Math.sin(Math.PI * t ** .8) ** .7 * serra + w * .42 * abreL;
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
const v = $('v'), vb = $('vb'), DUR = 22.7;
const MOMENTOS = [[0, 'Solta o manípulo'], [2.4, 'O braço gira e encosta na parede'], [6, 'Aberto, o manípulo desce e trava'], [20.3, 'Solta de novo e recolhe']];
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

/* ---------- Simulador de parede (medidas em metros) ---------- */
const BIKES = { Estrada: [1.7, 1.0, .34], MTB: [1.85, 1.08, .37], Urbana: [1.8, 1.05, .35], Infantil: [1.35, .85, .25] };
const PAREDES = ['Tijolo ou bloco', 'Concreto', 'Drywall', 'Não sei'];
const opc = (nome, l, s) => l.map((x, i) => `<label><input type="radio" name="${nome}" id="${nome}${i}" value="${x}"${x === s ? ' checked' : ''}><span>${x}</span></label>`).join('');
$('tipos').innerHTML = opc('tipo', Object.keys(BIKES), 'Estrada');
$('tipos2').innerHTML = opc('pbike', Object.keys(BIKES), 'Estrada');
$('mat').innerHTML = opc('pmat', PAREDES, 'Tijolo ou bloco');
const val = n => document.querySelector(`input[name=${n}]:checked`).value;
const m = x => x.toFixed(1).replace('.', ',') + ' m';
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
const simula = () => {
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

/* ---------- Pedido ---------- */
const lim = x => clamp(Math.round(+x) || 1, 1, 50);
let texto = '';
const pedido = () => {
  const q = lim($('qtd').value), c = $('cidade').value.trim();
  texto = `Oi! Quero o suporte Garra para ${q} ${q > 1 ? 'bikes' : 'bike'}.\nTipo de bike: ${val('pbike')}\nParede: ${val('pmat')}${c ? `\nEntrega em: ${c}` : ''}\nQual o valor e o prazo?`;
  $('msg').textContent = texto;
  $('zap').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
};
$('parede').addEventListener('input', simula);
$('form').addEventListener('input', pedido);
$('form').onsubmit = e => e.preventDefault();
$('qtd').onchange = e => { e.target.value = lim(e.target.value); pedido(); };
$('form').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { $('qtd').value = lim(lim($('qtd').value) + +b.dataset.d); pedido(); } };
$('leva').onclick = () => { $('qtd').value = cabem; document.querySelector(`input[name=pbike][value="${val('tipo')}"]`).checked = true; pedido(); $('pedido').scrollIntoView(); };
$('copia').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(texto); b.textContent = 'Mensagem copiada'; }
  catch { getSelection().selectAllChildren($('msg')); b.textContent = 'Texto selecionado, copie'; }
  setTimeout(() => b.textContent = 'Copiar mensagem', 2200);
};

// guarda o que a pessoa preencheu se a página for atualizada no meio
const IDS = ['larg', 'alt', 'qtd', 'cidade'], NOMES = ['tipo', 'pbike', 'pmat'];
const inicia = d => {
  if (d?.ids) IDS.forEach(i => d.ids[i] != null && ($(i).value = d.ids[i]));
  if (d?.nomes) NOMES.forEach(n => { const e = [...document.getElementsByName(n)].find(x => x.value === d.nomes[n]); if (e) e.checked = true; });
  simula(); pedido();
};
inicia();
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ ids: Object.fromEntries(IDS.map(i => [i, $(i).value])), nomes: Object.fromEntries(NOMES.map(n => [n, val(n)])) }));
if (hot?.ready) hot.ready(inicia); else if (hot?.data) inicia(hot.data);
}
