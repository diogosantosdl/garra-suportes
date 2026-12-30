// Cria as páginas do site a partir do produtos.js: a inicial e uma para cada suporte, todas com a mesma apresentação.
// A Netlify roda isto sozinha a cada publicação. Para ver no computador: node gera.mjs e abra a pasta dist.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const { PRODUTOS, KITS, CLIENTES, INSTAGRAM, DUVIDAS, MOSTRAR_EM_BREVE, WHATSAPP, EMAIL_LOJA, aVenda } = createRequire(import.meta.url)('./produtos.js');
const SITE = 'https://garrasuportes.com.br/', PREVIA = !!process.env.PREVIA, D = process.env.SAIDA || 'dist';
const e = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const v = f => `${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}`;
const pos = x => x ? ` style="object-position:${x}"` : ''; // que parte da foto aparece quando ela é cortada
const pag = p => p.pagina + '.html';
const existe = f => { if (!fs.existsSync(f)) throw new Error(`Falta o arquivo ${f}, citado no produtos.js`); return f; };

// confere o catálogo antes de publicar: melhor parar aqui do que mostrar página quebrada
const vistos = new Set(['index', 'obrigado', 'politicas', '404', '__forms', 'api']);
for (const p of PRODUTOS) {
  if (!/^[a-z0-9-]+$/.test(p.id) || !/^[a-z0-9-]+$/.test(p.pagina)) throw new Error(`"${p.nome}": id e pagina só podem ter letras minúsculas, números e traço`);
  for (const k of [p.pagina, 'id:' + p.id]) { if (vistos.has(k)) throw new Error(`"${p.nome}": ${k} repetido ou reservado`); vistos.add(k); }
  [p.foto[0], p.abertura.foto, p.abertura.alta, ...p.peca.fotos.map(f => f[0]), ...(p.video ? [p.video.arquivo, p.video.capa] : [])].filter(Boolean).forEach(existe);
  if (p.valor && p.preco && p.preco.replace(/\u00a0/g, ' ') !== 'R$ ' + p.valor.toFixed(2).replace('.', ',')) throw new Error(`"${p.nome}": o preço mostrado (${p.preco}) é diferente do cobrado (${p.valor})`);
  if (p.caixa && !['altura', 'largura', 'comprimento', 'peso'].every(k => p.caixa[k] > 0)) throw new Error(`"${p.nome}": preencha as quatro medidas da caixa`);
}

for (const k of KITS) {
  const l = k.itens.map(i => PRODUTOS.find(p => p.id === i)); if (l.some(p => !p || !aVenda(p))) throw new Error(`"${k.nome}": o kit tem um suporte que não existe ou não está à venda`);
  if (k.preco.replace(/\u00a0/g, ' ') !== 'R$ ' + k.valor.toFixed(2).replace('.', ',')) throw new Error(`"${k.nome}": o preço mostrado (${k.preco}) é diferente do cobrado (${k.valor})`);
  if (k.valor >= l.reduce((s, p) => s + p.valor, 0)) throw new Error(`"${k.nome}": o kit não está mais barato que os suportes separados`);
  k.fotos.forEach(f => existe(f[0]));
}
CLIENTES.forEach(c => existe(c.foto));

const contato = (t, a) => WHATSAPP ? `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}` : `mailto:${EMAIL_LOJA}?subject=${encodeURIComponent(a)}&body=${encodeURIComponent(t)}`;
const preco = p => p.preco ? `<strong>${e(p.preco)}</strong>` : '';
const reais = n => 'R$ ' + n.toFixed(2).replace('.', ',');
const insta = `https://www.instagram.com/${INSTAGRAM}/`;
const chama = p => aVenda(p) ? 'Quero o meu' : 'Quero ser avisado';

const topo = (p, secoes) => `<a class="pula" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <a href="${p ? 'index.html' : '#inicio'}" aria-label="Garra Suportes, início"><img src="logo.jpg" alt="Garra" width="760" height="215"></a>
  <details class="menu"><summary>Suportes</summary><div>${PRODUTOS.map(x => `<a href="${pag(x)}"${x === p ? ' aria-current="page"' : ''}><img src="${x.foto[0]}" alt="" loading="lazy"><span>${e(x.curto)}<small>${aVenda(x) ? e(x.preco) : 'Em breve'}</small></span></a>`).join('')}</div></details>
  <nav aria-label="Seções">${secoes.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <a class="bt" href="#pedido">${p ? (aVenda(p) ? 'Quero o meu' : 'Avise-me') : 'Comprar'}</a>
</header>`;

const fundo = (a, tag) => `<div class="foto" id="foto">
    <picture>${a.alta ? `<source media="(max-aspect-ratio:1/1)" srcset="${a.alta}">` : ''}<img src="${a.foto}" alt="${e(a.alt)}"></picture>
    <${tag}>${e(a.titulo)}</${tag}>
  </div>`;

const lista = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' e ' + l.at(-1) : l[0];
const ideia = `${WHATSAPP ? ' target="_blank" rel="noopener"' : ''} href="${contato('Oi! Quero saber dos próximos suportes da Garra. Eu queria um suporte para: ', 'Quero saber dos próximos suportes')}"`;
// foto que aparece quando a garra rasga a tela na página inicial: sem produto nem preço, só a imagem da marca
const CAPA = PRODUTOS[0].abertura;
const abreCasa = `<section class="abre" id="inicio"><div class="palco">
  <div class="cena">
    <div class="fera" id="fera">
      <img src="pantera.jpg" width="1600" height="850" alt="Logo Garra Suportes: os olhos amarelos de uma pantera no escuro e a pata com as garras presas no nome">
      <img class="luz" id="luz" src="pantera-luz.jpg" alt="" aria-hidden="true">
      <div class="olho e" aria-hidden="true"><i></i><b></b></div><div class="olho d" aria-hidden="true"><i></i><b></b></div>
    </div>
    <div class="fala"><h1>Sua parede pode muito mais do que segurar quadro.</h1>
      <div><p>Suportes de parede ${lista(PRODUTOS.map(p => p.curto.toLowerCase()))}. Escolha o seu e veja ele funcionando em 3D.</p><a class="bt" href="#suportes">Ver os suportes</a></div></div>
  </div>
  ${fundo(CAPA, 'h2')}
</div></section>`;

const abreModelo = p => `<section class="abre mod" id="inicio"><div class="palco">
  <div class="cena"><div class="diz"><h1>${e(p.nome)}</h1><p>${e(p.abertura.texto)}</p>
    <div class="pc">${preco(p)}${aVenda(p) ? '' : '<span>Em breve</span>'}</div>${aVenda(p) ? `
    <form class="frete" id="frete" hidden><label for="fcep">Frete para</label><input id="fcep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="Seu CEP"><button type="submit">Calcular</button><p id="fres" role="status"></p></form>` : ''}
    <div class="a"><a class="bt" href="#pedido">${chama(p)}</a><a class="txt" href="#como">Ver funcionando</a></div></div></div>
  ${fundo(p.abertura, 'h2')}
</div></section>`;

const cartao = p => `<article class="pr"><div class="im">${aVenda(p) ? '' : '<span class="sel">Em breve</span>'}<img src="${p.foto[0]}" alt="${e(p.foto[1])}"${pos(p.foto[2])} loading="lazy"></div><div class="t"><h3>${e(p.nome)}</h3><p>${e(p.resumo)}</p>${preco(p)}${p.aviso ? `<p class="av">${e(p.aviso)}</p>` : ''}
  <div class="a"><a class="bt" href="${pag(p)}">Ver funcionando</a>${aVenda(p) ? `<button class="vaz" type="button" data-pede="${p.id}">Quero este</button>` : `<a class="vaz" href="${pag(p)}#pedido">Quero ser avisado</a>`}</div></div></article>`;
const cartaoKit = k => { const cheio = k.itens.reduce((s, i) => s + PRODUTOS.find(p => p.id === i).valor, 0); return `<article class="pr kit"><div class="im">${k.fotos.map(f => `<div><img src="${f[0]}" alt="${e(f[1])}"${pos(f[2])} loading="lazy"></div>`).join('')}</div><div class="t"><h3>${e(k.nome)}</h3><p>${e(k.texto)}</p>
  <p class="pk"><strong>${e(k.preco)}</strong><span>Separados, <s>${reais(cheio)}</s></span></p><div class="a"><button class="bt" type="button" data-kit="${k.id}">Quero o kit</button></div></div></article>`; };
const vitrine = `<section class="vit" id="suportes"><div><h2>Nossos suportes</h2><div class="grade" data-n="${PRODUTOS.length}">${PRODUTOS.map(cartao).join('\n')}
${KITS.map(cartaoKit).join('\n')}
${MOSTRAR_EM_BREVE ? `<article class="pr br"><div class="im"><img src="pantera.jpg" alt="" loading="lazy"></div><div class="t"><h3>Vem mais suporte por aí</h3><p>Novos modelos estão a caminho. Conte o que você quer prender na parede e avisamos quando sair.</p>
  <div class="a"><a class="bt pt"${ideia}>Contar minha ideia</a></div></div></article>` : ''}</div></div></section>`;
const tambem = p => { const o = PRODUTOS.filter(x => x !== p).slice(0, 3); return o.length ? `<section class="tambem"><div><h2>${o.length > 1 ? 'Outros suportes Garra' : 'Conheça o outro Garra'}</h2><div class="grade" data-n="${o.length}">${o.map(cartao).join('\n')}
${KITS.filter(k => k.itens.includes(p.id)).map(cartaoKit).join('\n')}</div></div></section>` : ''; };

const historia = p => `<section class="como claro" id="como" data-cena="${p.cena || ''}" data-botao="${e((p.botao3d || []).join('|'))}" aria-label="Como funciona: ${e(p.nome)}">
  <div class="tela" id="tela"><img class="reserva" src="${p.foto[0]}" alt="${e(p.foto[1])}"></div>
  <ol class="passos" id="passos">${p.passos.map(([t, x], i) => `
    <li><div class="cx"><h2>${e(t)}</h2><p>${e(x)}</p>${i === p.passos.length - 1 && p.botao3d ? `<button class="bt pt" id="tira" type="button">${e(p.botao3d[0])}</button>` : ''}</div></li>`).join('')}
  </ol></section>`;

const peca = x => `<section class="peca claro" id="peca"><div><h2>${e(x.titulo)}</h2>${x.texto ? `<p class="selo">${e(x.texto)}</p>` : ''}
  <div class="trio">${x.fotos.map(f => `
    <figure><div class="im"><img loading="lazy" src="${f[0]}" alt="${e(f[1])}"${pos(f[4])}></div><figcaption><h3>${e(f[2])}</h3><p>${e(f[3])}</p></figcaption></figure>`).join('')}
  </div></div></section>`;
// vale para qualquer modelo: nada aqui fala de material ou de base
const comprar = `<section class="cmp claro" id="comprar"><div><h2>Do site para a sua parede</h2><ol>
  <li><h3>Escolha e calcule o frete</h3><p>Coloque o seu CEP e veja o valor e o prazo de cada transportadora antes de pagar.</p></li>
  <li><h3>Pague por Pix ou cartão</h3><p>O pagamento é na página do Mercado Pago. Os dados do cartão não passam pelo nosso site.</p></li>
  <li><h3>Receba e instale</h3><p>O código de rastreio chega por e-mail. Você tem 7 dias depois da entrega para desistir da compra.</p></li></ol></div></section>`;

// só fotos reais de clientes. Sem nenhuma, os espaços ficam vazios e a seção vira um convite
const parede = INSTAGRAM || CLIENTES.length ? `<section class="cli" id="clientes"><div><div class="ct"><h2>Garra na sua parede</h2><p>${CLIENTES.length ? 'Suportes instalados por quem comprou.' : 'Aqui vão entrar as fotos de quem já instalou.'} ${INSTAGRAM ? `Instalou o seu? Poste a foto e marque <b>@${INSTAGRAM}</b>. Com a sua autorização, ela aparece aqui.` : ''}</p>${INSTAGRAM ? `<a class="bt" href="${insta}" target="_blank" rel="noopener">Ver o Instagram</a>` : ''}</div>
  <ul class="gal">${CLIENTES.map(c => `<li><img src="${c.foto}" alt="${e(c.alt)}" loading="lazy">${c.nome ? `<span>${e(c.nome)}</span>` : ''}</li>`).join('')}${CLIENTES.length < 3 ? `<li class="vz"><span>Sua foto aqui</span></li>${'<li class="vz" aria-hidden="true"></li>'.repeat(2 - CLIENTES.length > 0 ? 2 - CLIENTES.length : 0)}` : ''}</ul></div></section>` : '';

const video = x => x ? `<section class="video" id="video" data-momentos="${e(JSON.stringify(x.momentos))}" data-dur="${x.segundos}"><div>
  <div><h2>${e(x.titulo)}</h2><p style="margin-top:18px">${e(x.texto)}</p><ol class="caps" id="caps"></ol></div>
  <div class="q"><video id="v" src="${v(x.arquivo)}" poster="${x.capa}" muted loop playsinline preload="metadata" aria-label="Vídeo com música: ${e(x.momentos.map(m => m[1].toLowerCase()).join(', '))}"></video><div class="vbs"><button class="bt pt" id="vb" type="button">Reproduzir</button><button class="bt" id="vs" type="button" aria-pressed="false">Ligar a música</button></div></div>
</div></section>` : '';

const SIM = {
  bike: { menu: 'Sua parede', h: () => `<section class="sim claro" id="parede" data-sim="bike"><div><h2>Quantas bikes cabem na sua parede?</h2><div class="g">
    <div class="campos">
      <div><label for="larg">Largura da parede <output id="lo"></output></label><input type="range" id="larg" min="1" max="6" step=".1" value="3.8"></div>
      <div><label for="alt">Altura da parede <output id="ao"></output></label><input type="range" id="alt" min="2.2" max="3.4" step=".1" value="2.7"></div>
      <fieldset><legend>Tipo de bike</legend><div class="op" id="tipos"></div></fieldset></div>
    <div class="d"><svg id="planta" role="img" aria-labelledby="rt"></svg><div class="res"><p id="rt" aria-live="polite"></p><button class="bt pt" type="button" id="leva">Levar para o pedido</button></div>
      <p class="nota">Conta feita com medidas típicas de cada tipo de bike e 15 cm de folga entre elas. Meça a sua antes de furar.</p></div></div></div></section>` },
  roupas: { menu: 'Quantos cabides', h: p => `<section class="sim claro" id="parede" data-sim="roupas" data-sulcos="${p.sulcos}" data-furos="${p.furos}"><div><h2>Quantos cabides cabem?</h2><div class="g">
    <div class="campos">
      <fieldset><legend>Os seus cabides são de</legend><div class="op" id="tipos"></div></fieldset>
      <div><label for="larg">Suportes na parede <output id="lo"></output></label><input type="range" id="larg" min="1" max="6" step="1" value="1"></div></div>
    <div class="d"><svg id="planta" role="img" aria-labelledby="rt"></svg><div class="res"><p id="rt" class="total" aria-live="polite"></p></div>
      <p class="nota">Um cabide por sulco e um por furo, com roupas finas. Casacos ocupam mais de um lugar.</p></div></div></div></section>` }
};

const algumBike = PRODUTOS.some(p => aVenda(p) && p.usa === 'bike'), campo = (id, r, at, l) => `<div class="${l ? 'l' : ''}"><label for="${id}">${r}</label><input id="${id}" ${at}></div>`;
const mailL = `<a href="mailto:${EMAIL_LOJA}">${EMAIL_LOJA}</a>`;
const pedido = `<section class="ped claro" id="pedido"><div>
  <form id="form"><h2>Monte o seu pedido</h2><div class="itens" id="itens" role="group" aria-label="Suportes e quantidades"></div><p class="dica" id="dica" tabindex="-1" aria-live="polite" hidden></p>
    ${algumBike ? '<fieldset id="fbike"><legend>Tipo de bike</legend><div class="op" id="tipos2"></div></fieldset>' : ''}
    <fieldset><legend>Sua parede é de quê?</legend><div class="op" id="mat"></div></fieldset>
    <div id="campocidade"><label for="cidade">Cidade para entrega</label><input type="text" id="cidade" autocomplete="address-level2" placeholder="Cidade e estado"></div></form>
  <div class="msg comp" id="compra" hidden><h3>Entrega e pagamento</h3>
    <div class="cep"><div><label for="ccep">CEP de entrega</label><input id="ccep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"></div><button class="txt" type="button" id="ccalc">Calcular frete</button></div>
    <div class="ops" id="cops" role="radiogroup" aria-label="Opções de entrega"></div>
    <div class="end" id="cend" hidden>${campo('cnome', 'Nome completo', 'autocomplete="name" required maxlength="120"', 1)}${campo('cemail', 'E-mail', 'type="email" autocomplete="email" required maxlength="120"')}${campo('cfone', 'Telefone com DDD', 'type="tel" autocomplete="tel" required minlength="10" maxlength="20"')}${campo('crua', 'Rua', 'autocomplete="address-line1" required maxlength="120"', 1)}${campo('cnum', 'Número', 'required maxlength="12"')}${campo('ccomp', 'Complemento (opcional)', 'maxlength="60"')}${campo('cbairro', 'Bairro', 'required maxlength="80"', 1)}${campo('ccidade', 'Cidade', 'autocomplete="address-level2" required maxlength="80"')}${campo('cuf', 'Estado (sigla)', 'autocomplete="address-level1" required maxlength="2" pattern="[A-Za-z]{2}"')}
      <label class="conf l" for="cconf"><input type="checkbox" id="cconf" required><span id="cconft"></span></label></div>
    <dl class="soma"><div><dt>Suportes</dt><dd id="sprod"></dd></div><div class="k" id="lkit" hidden><dt>Desconto do kit</dt><dd id="skit"></dd></div><div><dt>Frete</dt><dd id="sfrete"></dd></div><div class="t"><dt>Total</dt><dd id="stot"></dd></div></dl>
    <p class="erro" id="cerro" role="status"></p><button class="bt" type="button" id="cpaga">Pagar com Mercado Pago</button>
    <p class="mini"><span id="cvend"></span>. Pix ou cartão na página segura do Mercado Pago. Você tem 7 dias para desistir depois de receber. <a href="politicas.html">Entrega, trocas e privacidade</a></p>
    <button class="lk" type="button" id="cmail">Prefiro pedir por e-mail</button></div>
  <div class="msg" id="painelmsg"><h3>Sua mensagem</h3><pre id="msg"></pre><div class="a"><a class="bt" id="zap" href="https://wa.me/" target="_blank" rel="noopener" hidden>Pedir no WhatsApp</a><a class="bt" id="mail" href="mailto:${EMAIL_LOJA}">Pedir por e-mail</a><button class="txt" id="copia" type="button">Copiar mensagem</button></div><p class="ou">Se preferir, copie a mensagem e envie para ${mailL}</p><button class="lk" type="button" id="volta" hidden>Voltar para a compra pelo site</button></div>
</div></section>`;
const avise = p => `<section class="ped claro" id="pedido"><div>
  <div class="avi"><h2>Ele está chegando</h2>${preco(p)}<p class="p">Deixe o seu e-mail e você fica sabendo assim que o ${e(p.nome[0].toLowerCase() + p.nome.slice(1))} entrar à venda.</p></div>
  <div class="msg"><form class="av2" id="avise" data-modelo="${e(p.nome)}"><div><label for="aemail">Seu e-mail</label><input type="email" id="aemail" autocomplete="email" required maxlength="120" placeholder="voce@exemplo.com"></div>
    <label class="mel" aria-hidden="true">Não preencha <input id="amel" tabindex="-1" autocomplete="off"></label>
    <button class="bt" type="submit">Quero ser avisado</button><p class="erro" id="aerro" role="status"></p></form>
    <p class="mini">Usamos o seu e-mail só para avisar deste lançamento. <a href="politicas.html">Privacidade</a></p></div>
</div></section>`;

const duvidas = l => `<section class="duv" id="duvidas"><div><h2>Dúvidas antes de comprar</h2><div>
${l.map(([q, r], i) => `  <details${i < 2 ? ' open' : ''}><summary>${e(q)}</summary><p>${e(r)}</p></details>`).join('\n')}
</div></div></section>`;
const rodape = p => `<footer><div><img src="logo.jpg" alt="Garra Suportes" loading="lazy"><nav class="rod" aria-label="Suportes">${PRODUTOS.map(x => `<a href="${pag(x)}">${e(x.nome)}</a>`).join('')}</nav><p class="fale">Fale com a gente<br>${mailL}${INSTAGRAM ? `<br><a href="${insta}" target="_blank" rel="noopener">@${INSTAGRAM} no Instagram</a>` : ''}</p><a class="bt" href="#pedido">${p ? chama(p) : 'Comprar'}</a></div><div class="rodinfo"><span id="rodvend">Garra Suportes</span><a href="politicas.html">Entrega, trocas e privacidade</a></div></footer>`;

const pagina = ({ arq, titulo, desc, busca, capa, corpo, p }) => {
  const url = SITE + (arq === 'index.html' ? '' : arq.replace('.html', ''));
  const dados = !p ? { '@context': 'https://schema.org', '@type': 'Organization', name: 'Garra Suportes', url: SITE, logo: SITE + 'logo.jpg', email: EMAIL_LOJA, ...(INSTAGRAM && { sameAs: [insta] }) } : { '@context': 'https://schema.org', '@type': 'Product', name: p.nome, description: p.resumo, image: SITE + p.foto[0], brand: { '@type': 'Brand', name: 'Garra Suportes' }, ...(p.valor && { offers: { '@type': 'Offer', url, price: p.valor.toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/' + (aVenda(p) ? 'InStock' : 'OutOfStock') } }) };
  fs.writeFileSync(`${D}/${arq}`, `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${e(titulo)}</title>
${PREVIA ? `<meta name="claude:search" content="${e(busca)}">` : `<link rel="icon" href="favicon.png">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Garra Suportes"><meta property="og:title" content="${e(titulo)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}${capa}"><meta name="twitter:card" content="summary_large_image">${dados ? `\n<script type="application/ld+json">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>` : ''}`}
<meta name="description" content="${e(desc)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#000000">
<link rel="preload" href="saira-latin-wdth-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${v('estilo.css')}">
</head>
<body data-modelo="${p ? p.id : ''}">
${corpo}
<script src="${v('produtos.js')}"></script>
<script src="${v('site.js')}"></script>
${corpo.includes('id="compra"') ? `<script src="${v('compra.js')}"></script>\n` : `<script>fetch('/api/loja').then(r=>r.json()).then(d=>{if(d.vendedor)document.getElementById('rodvend').textContent=d.vendedor}).catch(()=>{})</script>\n`}${p ? `<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>\n<script src="${v('suporte3d.js')}"></script>\n` : ''}</body>
</html>
`);
};

fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
for (const f of fs.readdirSync('.')) if (/\.(jpg|png|mp4|woff2|css)$/.test(f) || ['site.js', 'compra.js', 'suporte3d.js', 'produtos.js', 'obrigado.html', 'politicas.html', '404.html', '__forms.html'].includes(f)) fs.copyFileSync(f, `${D}/${f}`);

pagina({ arq: 'index.html', titulo: 'Garra Suportes', capa: 'compartilhar.jpg', desc: `Suportes de parede ${lista(PRODUTOS.map(p => p.curto.toLowerCase()))}. Veja cada um funcionando em 3D e compre com frete para todo o Brasil.`,
  busca: 'Site e loja da Garra Suportes, suportes de parede para bike, para roupas e outros usos. Página inicial com vitrine de modelos, pedido com frete por CEP e dúvidas. Preto e amarelo, olhos de pantera que seguem o cursor.',
  corpo: [topo(null, [['#suportes', 'Modelos'], ['#comprar', 'Como comprar'], ['#duvidas', 'Dúvidas']]), abreCasa, '<main id="conteudo">', vitrine, comprar, parede, pedido, duvidas(DUVIDAS), '</main>', rodape()].join('\n') });
for (const p of PRODUTOS) {
  const s = SIM[p.simulador];
  pagina({ arq: pag(p), titulo: `${p.nome} | Garra Suportes`, capa: fs.existsSync(`compartilhar-${p.pagina}.jpg`) ? `compartilhar-${p.pagina}.jpg` : 'compartilhar.jpg', desc: p.resumo, p,
    busca: `Página do ${p.nome} da Garra: apresentação em 3D passo a passo, detalhes da peça, vídeo, simulador e pedido.`,
    corpo: [topo(p, [['#como', 'Como funciona'], ['#peca', 'A peça'], ...(p.video ? [['#video', 'Vídeo']] : []), ...(s ? [['#parede', s.menu]] : []), ['#duvidas', 'Dúvidas']]), abreModelo(p), '<main id="conteudo">', historia(p), peca(p.peca), video(p.video), s ? s.h(p) : '', aVenda(p) ? pedido : avise(p), duvidas([...p.duvidas, ...DUVIDAS]), parede, tambem(p), '</main>', rodape(p), aVenda(p) ? `<a class="fixo" id="fixo" href="#pedido" inert><b>Quero o meu</b><span>${e(p.preco)}</span></a>` : ''].join('\n') });
}
if (!PREVIA) {
  fs.writeFileSync(`${D}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...PRODUTOS.map(p => p.pagina), 'politicas'].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`);
  fs.writeFileSync(`${D}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}sitemap.xml\n`);
}
console.log('Páginas criadas:', ['index', ...PRODUTOS.map(p => p.pagina)].join(', '));
