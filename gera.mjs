// Cria as páginas do site a partir do produtos.js: a inicial e uma para cada suporte, todas com a mesma apresentação.
// A Netlify roda isto sozinha a cada publicação. Para ver no computador: node gera.mjs e abra a pasta dist.
import fs from 'node:fs'; import crypto from 'node:crypto'; import { createRequire } from 'node:module';
const { PRODUTOS, FEITO, KITS, CLIENTES, INSTAGRAM, DUVIDAS, MOSTRAR_EM_BREVE, WHATSAPP, EMAIL_LOJA, aVenda } = createRequire(import.meta.url)('./produtos.js');
const SITE = 'https://garrasuportes.com.br/', PREVIA = !!process.env.PREVIA, D = process.env.SAIDA || 'dist';
const SRI = ''; // confere que o arquivo do 3D não foi trocado
const e = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const v = f => `${f}?v=${crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 8)}`;
const pos = x => x ? ` style="object-position:${x}"` : ''; // que parte da foto aparece quando ela é cortada
const pag = p => p.pagina + '.html';
const existe = f => { if (!fs.existsSync(f)) throw new Error(`Falta o arquivo ${f}, citado no produtos.js`); return f; };

// confere o catálogo antes de publicar: melhor parar aqui do que mostrar página quebrada
const vistos = new Set(['index', 'carrinho', 'conta', 'obrigado', 'politicas', '404', '__forms', 'api']);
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

const IC = { conta: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.2"/><path d="M3.8 21c.6-4.6 4-7 8.2-7s7.6 2.4 8.2 7"/></svg>', sacola: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8h15l1.2 13H3.3zM8.3 10.5V6.8a3.7 3.7 0 0 1 7.4 0v3.7"/></svg>' };
const topo = (p, secoes = [], aqui) => `<a class="pula" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <a href="${p || aqui ? 'index.html' : '#inicio'}" aria-label="Garra Suportes, início"><img src="logo.jpg" alt="Garra" width="760" height="215"></a>
  <details class="menu"><summary>Suportes</summary><div>${PRODUTOS.map(x => `<a href="${pag(x)}"${x === p ? ' aria-current="page"' : ''}><img src="${x.foto[0]}" alt="" loading="lazy"><span>${e(x.curto)}<small>${aVenda(x) ? e(x.preco) : 'Em breve'}</small></span></a>`).join('')}</div></details>
  ${secoes.length ? `<nav aria-label="Seções">${secoes.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>` : ''}
  <div class="ics"><a class="ic" href="conta.html" aria-label="Minha conta"${aqui === 'conta' ? ' aria-current="page"' : ''}>${IC.conta}</a><a class="ic" href="carrinho.html" aria-label="Carrinho"${aqui === 'carrinho' ? ' aria-current="page"' : ''}>${IC.sacola}<b id="nsac" hidden></b></a></div>
</header>`;

const fundo = (a, tag) => `<div class="foto${a.escura ? ' esc' : ''}" id="foto">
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
      <div><p>Suportes de parede ${lista(PRODUTOS.filter(p => !p.acessorio).map(p => p.curto.toLowerCase()))}. Escolha o seu e veja ele funcionando em 3D.</p><a class="bt" href="#suportes">Ver os suportes</a></div></div>
  </div>
  ${fundo(CAPA, 'h2')}
</div></section>`;

const bota = (p, cl = 'bt') => aVenda(p) ? `<button class="${cl}" type="button" data-pede="${p.id}">Adicionar ao carrinho</button>` : `<a class="${cl}" href="#pedido">Quero ser avisado</a>`;
const abreModelo = p => `<section class="abre mod" id="inicio"><div class="palco">
  <div class="cena"><div class="diz"><h1>${e(p.nome)}</h1><p>${e(p.abertura.texto)}</p>
    <div class="pc">${preco(p)}${aVenda(p) ? '' : '<span>Em breve</span>'}</div>${aVenda(p) ? `
    <form class="frete" id="frete" hidden><label for="fcep">Frete para</label><input id="fcep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="Seu CEP"><button type="submit">Calcular</button><p id="fres" role="status"></p></form>` : ''}
    <div class="a">${bota(p)}<a class="txt" href="#${p.cena ? 'como' : 'peca'}">${p.cena ? 'Ver funcionando' : 'Ver detalhes'}</a></div></div></div>
  ${fundo(p.abertura, 'h2')}
</div></section>`;

const cartao = p => `<article class="pr"><div class="im">${aVenda(p) ? '' : '<span class="sel">Em breve</span>'}<img src="${p.foto[0]}" alt="${e(p.foto[1])}"${pos(p.foto[2])} loading="lazy"></div><div class="t"><h3>${e(p.nome)}</h3><p>${e(p.resumo)}</p>${preco(p)}${p.aviso ? `<p class="av">${e(p.aviso)}</p>` : ''}
  <div class="a">${aVenda(p) ? bota(p) : `<a class="bt" href="${pag(p)}#pedido">Quero ser avisado</a>`}<a class="vaz" href="${pag(p)}">${p.cena ? 'Ver funcionando' : 'Ver detalhes'}</a></div></div></article>`;
const cartaoKit = k => { const cheio = k.itens.reduce((s, i) => s + PRODUTOS.find(p => p.id === i).valor, 0); return `<article class="pr kit"><div class="im">${k.fotos.map(f => `<div><img src="${f[0]}" alt="${e(f[1])}"${pos(f[2])} loading="lazy"></div>`).join('')}</div><div class="t"><h3>${e(k.nome)}</h3><p>${e(k.texto)}</p>
  <p class="pk"><strong>${e(k.preco)}</strong><span>Separados, <s>${reais(cheio)}</s></span></p><div class="a"><button class="bt" type="button" data-kit="${k.id}">Adicionar o kit</button></div></div></article>`; };
const vitrine = `<section class="vit" id="suportes"><div><h2>Nossos suportes</h2><div class="grade" data-n="${PRODUTOS.length}">${PRODUTOS.map(cartao).join('\n')}
${KITS.map(cartaoKit).join('\n')}
${MOSTRAR_EM_BREVE ? `<article class="pr br"><div class="im"><img src="pantera.jpg" alt="" loading="lazy"></div><div class="t"><h3>Vem mais suporte por aí</h3><p>Novos modelos estão a caminho. Conte o que você quer prender na parede e avisamos quando sair.</p>
  <div class="a"><a class="bt pt"${ideia}>Contar minha ideia</a></div></div></article>` : ''}</div></div></section>`;
const tambem = p => { const o = PRODUTOS.filter(x => x !== p).slice(0, 3); return o.length ? `<section class="tambem"><div><h2>Veja também</h2><div class="grade" data-n="${o.length}">${o.map(cartao).join('\n')}
${KITS.filter(k => k.itens.includes(p.id)).map(cartaoKit).join('\n')}</div></div></section>` : ''; };

const historia = p => `<section class="como claro" id="como" data-cena="${p.cena || ''}" data-botao="${e((p.botao3d || []).join('|'))}" aria-label="Como funciona: ${e(p.nome)}">
  <div class="tela" id="tela"><img class="reserva" src="${p.foto[0]}" alt="${e(p.foto[1])}"></div>
  <ol class="passos" id="passos">${p.passos.map(([t, x], i) => `
    <li><div class="cx"><h2>${e(t)}</h2><p>${e(x)}</p>${i === p.passos.length - 1 && p.botao3d ? `<button class="bt pt" id="tira" type="button">${e(p.botao3d[0])}</button>` : ''}</div></li>`).join('')}
  </ol></section>`;

const peca = x => `<section class="peca claro" id="peca"><div><h2>${e(x.titulo)}</h2>${x.texto ? `<p class="selo">${e(x.texto)}</p>` : ''}
  <div class="trio">${x.fotos.map(f => `
    <figure><div class="im"${f[5] ? ` style="aspect-ratio:${f[5]}"` : ''}><img loading="lazy" src="${f[0]}" alt="${e(f[1])}"${pos(f[4])}></div><figcaption><h3>${e(f[2])}</h3><p>${e(f[3])}</p></figcaption></figure>`).join('')}
  </div></div></section>`;
const feito = `<section class="feito2" id="feito"><div><h2>${e(FEITO.titulo)}</h2>${FEITO.partes.map(([t, x]) => `<div><h3>${e(t)}</h3><p>${e(x)}</p></div>`).join('')}</div></section>`;
// vale para qualquer modelo: nada aqui fala de material ou de base
const comprar = `<section class="cmp claro" id="comprar"><div><h2>Do site para a sua parede</h2><ol>
  <li><h3>Escolha e calcule o frete</h3><p>Coloque o seu CEP e veja o valor e o prazo de cada transportadora antes de pagar.</p></li>
  <li><h3>Pague por Pix ou cartão</h3><p>O pagamento é na página do Mercado Pago. Os dados do cartão não passam pelo nosso site.</p></li>
  <li><h3>Receba e instale</h3><p>Acompanhe a entrega em Minha conta. Você tem 7 dias depois da entrega para desistir da compra.</p></li></ol></div></section>`;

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
    <div class="d"><svg id="planta" role="img" aria-labelledby="rt"></svg><div class="res"><p id="rt" aria-live="polite"></p><button class="bt pt" type="button" id="leva">Adicionar ao carrinho</button></div>
      <p class="nota">Conta feita com medidas típicas de cada tipo de bike e 15 cm de folga entre elas. Meça a sua antes de furar.</p></div></div></div></section>` },
  roupas: { menu: 'Quantos cabides', h: p => `<section class="sim claro" id="parede" data-sim="roupas" data-sulcos="${p.sulcos}"><div><h2>Quantos cabides cabem?</h2><div class="g">
    <div class="campos">
      <div><label for="larg">Suportes na parede <output id="lo"></output></label><input type="range" id="larg" min="1" max="6" step="1" value="1"></div></div>
    <div class="d"><svg id="planta" role="img" aria-labelledby="rt"></svg><div class="res"><p id="rt" class="total" aria-live="polite"></p></div>
      <p class="nota">Um cabide por sulco, com roupas finas. Casacos ocupam mais de um lugar.</p></div></div></div></section>` }
};

const mailL = `<a href="mailto:${EMAIL_LOJA}">${EMAIL_LOJA}</a>`;
const leve = p => `<section class="leve claro" id="leve"><div><div class="im"><img src="${p.foto[0]}" alt=""${pos(p.foto[2])} loading="lazy"></div><div class="t"><h2>${e(p.nome)}</h2><p>${e(p.aviso || p.resumo)}</p>${preco(p)}<div class="a"><button class="bt pt" type="button" data-pede="${p.id}">Adicionar ao carrinho</button><a class="vaz" href="carrinho.html">Ver carrinho</a></div><p class="nt">${e(p.vai || 'Vai montado, com parafusos e buchas.')} Pix, cartão ou boleto pelo Mercado Pago, e 7 dias para desistir depois de receber.</p></div></div></section>`;

// carrinho: o conteúdo de cada passo é montado pelo compra.js
const carrinho = `<main class="loja claro" id="conteudo"><ol class="etapas" id="etapas"><li><a href="#carrinho"><i>1</i>Carrinho</a></li><li><a href="#identificacao"><i>2</i>Identificação</a></li><li><a href="#pagamento"><i>3</i>Pagamento</a></li></ol>
<div id="loja" hidden>
  <div class="vaz2" id="vazio" hidden><h1>Seu carrinho está vazio</h1><p>Escolha um produto e ele aparece aqui.</p><a class="bt pt" href="index.html#suportes">Ver os produtos</a></div>
  <div class="duas" id="cheio" hidden><div>
    <section id="e1"><h1>Seu carrinho</h1><ul class="lin" id="linhas"></ul><p class="dica" id="dica" hidden></p><p class="mini2" id="limite" hidden>Cada pedido leva até 5 itens. Para mais, escreva para ${mailL}.</p>
      <div class="par"><div id="prazo"><h2>Prazo de entrega</h2><form class="jun" id="fcep2"><label for="ccep">CEP de entrega</label><input id="ccep" inputmode="numeric" autocomplete="postal-code" maxlength="9" placeholder="00000-000"><button type="submit">Calcular</button></form><p class="loc" id="clocal"></p><div class="ops2" id="cops" role="radiogroup" aria-label="Opções de entrega"></div><p class="aviso" id="cf" role="status"></p><a class="lk2" href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noopener">Não sei o CEP</a></div>
      <div id="cxcupom" hidden><h2>Cupom de desconto</h2><form class="jun" id="fcupom"><label for="ccupom">Cupom</label><input id="ccupom" maxlength="20" autocomplete="off" placeholder="Digite seu cupom"><button type="submit">Aplicar</button></form><p class="aviso" id="cu" role="status"></p><button type="button" class="lk2" id="ctira" hidden>Tirar o cupom</button></div></div>
      <a class="lk2" href="index.html#suportes">Continuar comprando</a></section>
    <section id="e2" hidden></section><section id="e3" hidden></section></div>
    <aside class="resu" aria-label="Resumo do pedido"><h2>Resumo</h2><ul class="its" id="mini3"></ul><dl id="rs"></dl><button class="bt" type="button" id="segue">Continuar</button><p>Pagamento seguro pelo Mercado Pago. Você tem 7 dias para desistir depois de receber.</p></aside></div>
</div><button class="fixo" type="button" id="fixo2"><b>Continuar</b><span></span></button><noscript><p>Para comprar, ligue o JavaScript do navegador ou escreva para ${EMAIL_LOJA}.</p></noscript></main>`;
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
const rodape = p => `<footer><div><img src="logo.jpg" alt="Garra Suportes" loading="lazy"><nav class="rod" aria-label="Suportes">${PRODUTOS.map(x => `<a href="${pag(x)}">${e(x.nome)}</a>`).join('')}</nav><p class="fale">Fale com a gente<br>${mailL}${INSTAGRAM ? `<br><a href="${insta}" target="_blank" rel="noopener">@${INSTAGRAM} no Instagram</a>` : ''}</p>${p ? bota(p) : ''}</div><div class="rodinfo"><span>Garra Suportes</span><a href="conta.html">Minha conta</a><a href="politicas.html">Quem vende, entrega, trocas e privacidade</a></div></footer>`;

const pagina = ({ arq, titulo, desc, busca, capa = 'compartilhar.jpg', corpo, p, fechada, js = ['site.js'] }) => {
  const url = SITE + (arq === 'index.html' ? '' : arq.replace('.html', ''));
  const dados = !p ? { '@context': 'https://schema.org', '@type': 'Organization', name: 'Garra Suportes', url: SITE, logo: SITE + 'logo.jpg', email: EMAIL_LOJA, ...(INSTAGRAM && { sameAs: [insta] }) } : { '@context': 'https://schema.org', '@type': 'Product', name: p.nome, description: p.resumo, image: SITE + p.foto[0], brand: { '@type': 'Brand', name: 'Garra Suportes' }, ...(p.valor && { offers: { '@type': 'Offer', url, price: p.valor.toFixed(2), priceCurrency: 'BRL', availability: 'https://schema.org/' + (aVenda(p) ? 'InStock' : 'OutOfStock') } }) };
  fs.writeFileSync(`${D}/${arq}`, `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${e(titulo)}</title>
${PREVIA ? `<meta name="claude:search" content="${e(busca)}">` : `<link rel="icon" href="favicon.png">
${fechada ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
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
<script src="${v('carrinho.js')}"></script>
${js.map(f => `<script src="${v(f)}"></script>`).join('\n')}
${p?.cena ? `<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"${SRI} crossorigin="anonymous"></script>\n<script src="${v('suporte3d.js')}"></script>\n` : ''}</body>
</html>
`);
};

fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
for (const f of fs.readdirSync('.')) if (/\.(jpg|png|mp4|woff2|css)$/.test(f) || ['site.js', 'carrinho.js', 'conta.js', 'compra.js', 'suporte3d.js', 'produtos.js', 'obrigado.html', 'politicas.html', '404.html', '__forms.html'].includes(f)) fs.copyFileSync(f, `${D}/${f}`);

pagina({ arq: 'index.html', titulo: 'Garra Suportes', capa: 'compartilhar.jpg', desc: `Suportes de parede ${lista(PRODUTOS.filter(p => !p.acessorio).map(p => p.curto.toLowerCase()))}. Veja cada um funcionando em 3D e compre com frete para todo o Brasil.`,
  busca: 'Site e loja da Garra Suportes, suportes de parede para bike, para roupas e outros usos. Página inicial com vitrine de modelos, carrinho e dúvidas. Preto e amarelo, olhos de pantera que seguem o cursor.',
  corpo: [topo(null, [['#suportes', 'Modelos'], ['#comprar', 'Como comprar'], ['#duvidas', 'Dúvidas']]), abreCasa, '<main id="conteudo">', vitrine, feito, comprar, parede, duvidas(DUVIDAS), '</main>', rodape()].join('\n') });
for (const p of PRODUTOS) {
  const s = SIM[p.simulador];
  pagina({ arq: pag(p), titulo: `${p.nome} | Garra Suportes`, capa: fs.existsSync(`compartilhar-${p.pagina}.jpg`) ? `compartilhar-${p.pagina}.jpg` : 'compartilhar.jpg', desc: p.resumo, p,
    busca: `Página do ${p.nome} da Garra: ${p.cena ? 'apresentação em 3D passo a passo, detalhes da peça, vídeo, simulador e compra' : 'fotos, detalhes, dúvidas e compra'}.`,
    corpo: [topo(p, [...(p.cena ? [['#como', 'Como funciona']] : []), ['#peca', p.cena ? 'A peça' : 'Detalhes'], ...(p.video ? [['#video', 'Vídeo']] : []), ...(s ? [['#parede', s.menu]] : []), ['#duvidas', 'Dúvidas']]), abreModelo(p), '<main id="conteudo">', p.cena ? historia(p) : '', peca(p.peca), p.acessorio ? '' : feito, video(p.video), s ? s.h(p) : '', aVenda(p) ? leve(p) : avise(p), duvidas([...p.duvidas, ...DUVIDAS]), parede, tambem(p), '</main>', rodape(p), aVenda(p) ? `<button class="fixo" id="fixo" type="button" data-pede="${p.id}" inert><b>Adicionar</b><span>${e(p.preco)}</span></button>` : ''].join('\n') });
}
pagina({ arq: 'carrinho.html', titulo: 'Seu carrinho | Garra Suportes', desc: 'Carrinho da Garra Suportes.', busca: 'Carrinho da Garra: compra em três passos, com frete, identificação e pagamento.', fechada: true, js: ['conta.js', 'compra.js'], corpo: [topo(null, [], 'carrinho'), carrinho, rodape()].join('\n') });
pagina({ arq: 'conta.html', titulo: 'Minha conta | Garra Suportes', desc: 'Pedidos e dados da sua conta na Garra Suportes.', busca: 'Minha conta na Garra: entrar, criar conta, pedidos, dados e painel da loja.', fechada: true, js: ['conta.js'], corpo: [topo(null, [], 'conta'), '<main class="loja claro" id="conteudo"><div id="conta"><p>Carregando…</p></div></main>', rodape()].join('\n') });
if (!PREVIA) {
  fs.writeFileSync(`${D}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', ...PRODUTOS.map(p => p.pagina), 'politicas'].map(u => `<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`);
  fs.writeFileSync(`${D}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}sitemap.xml\n`);
}
console.log('Páginas criadas:', ['index', ...PRODUTOS.map(p => p.pagina)].join(', '));
