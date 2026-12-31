// Os suportes em 3D. Unidades em centímetros; a parede é o plano z = 0.
// Cada modelo é uma função em CENAS: monta as peças e devolve o roteiro (um quadro de câmera por passo) e o que se mexe.
{
const tela = document.getElementById('tela'), secao = document.getElementById('como'), botao = document.getElementById('tira'), CENA = secao.dataset.cena, NOMES = secao.dataset.botao.split('|');
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const monta = () => {
  const T = THREE, R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .74;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), C = new T.PerspectiveCamera(30, 1, 1, 4000);
  S.background = new T.Color('#dcbd94').convertSRGBToLinear();

  /* texturas desenhadas em canvas */
  const tex = (w, h, f, cor) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (cor) t.encoding = T.sRGBEncoding; return t; };
  let sem = 7; const rnd = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  const veio = tex(512, 1024, (g, w, h) => {
    g.fillStyle = '#dcb27c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { const x = rnd() * w, a = rnd() * 9, l = h * (.3 + rnd()), y = rnd() * h - l / 2; g.strokeStyle = `rgba(${rnd() > .4 ? '139,84,38' : '255,228,180'},${.05 + rnd() * .16})`; g.lineWidth = .6 + rnd() * 2.6; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + a, y + l * .3, x - a, y + l * .6, x + a * .5, y + l); g.stroke(); }
  }, true);
  const grao = (n, a, b) => tex(n, n, (g, w, h) => { const d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = a + rnd() * (b - a); d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,255' : '0,0,0'},.07)`; g.beginPath(); g.ellipse(rnd() * w, rnd() * h, 3 + rnd() * 22, 2 + rnd() * 9, rnd() * 3, 0, 7); g.fill(); } });
  const reboco = grao(512, 105, 150); reboco.repeat.set(45, 18);
  const pele = grao(128, 80, 175); pele.repeat.set(3, 2);
  const paredeT = tex(2048, 1024, (g, w, h) => {
    g.fillStyle = '#c79d76'; g.fillRect(0, 0, w, h);
    g.filter = 'blur(16px)';
    for (const [x, l, a] of [[620, 150, .4], [830, 60, .3], [1090, 210, .42], [1370, 70, .32], [1530, 170, .36], [330, 90, .2]]) { g.fillStyle = `rgba(255,224,180,${a})`; g.beginPath(); g.moveTo(x + 330, -40); g.lineTo(x + 330 + l, -40); g.lineTo(x - 330 + l, h + 40); g.lineTo(x - 330, h + 40); g.fill(); }
    g.filter = 'blur(7px)'; // sombra de folhas
    for (let i = 0; i < 70; i++) { const s = 14 + rnd() * 26; g.fillStyle = 'rgba(146,104,70,.32)'; g.save(); g.translate(1150 + rnd() * 620, rnd() * 420); g.rotate(-.9 + rnd() * .8); g.beginPath(); g.ellipse(0, 0, s, s * .38, 0, 0, 7); g.fill(); g.restore(); }
    g.filter = 'none';
  }, true);

  // a marca da garra, contornada da foto da peça: [cm ao longo do braço, ângulo em volta dele] x 100
  const GARRA = [[[211,-24],[173,-21],[126,-15],[89,-7],[41,6],[3,19],[-32,35],[-57,47],[-122,93],[-119,94],[-113,91],[-79,72],[11,35],[110,2],[171,-15]],[[200,-62],[188,-61],[145,-56],[83,-45],[13,-29],[-34,-15],[-81,3],[-124,24],[-164,48],[-194,72],[-204,79],[-211,87],[-215,89],[-216,92],[-211,91],[-196,81],[-187,75],[-143,51],[-97,31],[-9,-1],[89,-32],[159,-51]],[[114,-82],[67,-76],[12,-65],[-37,-53],[-73,-42],[-114,-26],[-147,-11],[-188,12],[-204,23],[-210,29],[-205,28],[-154,5],[-117,-9],[-57,-30],[-22,-42],[36,-60],[63,-68]]];
  const garraT = tex(512, 512, (g, w, h) => {
    const X = y => w / 2 - y / 150 * w / 2, Y = x => h / 2 + x / 250 * h / 2; // a volta do braço fica na horizontal da textura
    g.fillStyle = '#4d2210'; g.beginPath(); for (const c of GARRA) { c.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(y), Y(x))); g.closePath(); } g.fill();
    g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${rnd() > .5 ? '140,72,34' : '28,10,4'},.35)`; g.lineWidth = 1; const x = rnd() * w, y = rnd() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 5 + rnd() * 12); g.stroke(); }
  }, true);
  garraT.wrapS = garraT.wrapT = T.ClampToEdgeWrapping;

  paredeT.wrapS = paredeT.wrapT = T.MirroredRepeatWrapping; paredeT.repeat.set(5, 3); paredeT.offset.set(0, 0);
  /* reflexos de estúdio para o metal */
  const am = new T.Scene(); am.background = new T.Color('#8a827a').convertSRGBToLinear();
  const pl = (c, i, x, y, z, w, h) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).convertSRGBToLinear().multiplyScalar(i), side: 2 })); o.position.set(x, y, z); o.lookAt(0, 0, 0); am.add(o); };
  pl('#fff1da', 7, 30, 50, 50, 45, 30); pl('#ffffff', 3, -60, 15, 35, 14, 70); pl('#4a3d33', 1, 0, -50, 10, 120, 120);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(am, .03).texture;

  const linear = o => ({ ...o, ...(o.color && { color: new T.Color(o.color).convertSRGBToLinear() }) }), M = o => new T.MeshStandardMaterial(linear(o));
  const mat = {
    parede: M({ map: paredeT, bumpMap: reboco, bumpScale: .12, roughness: 1, envMapIntensity: .3 }),
    aco: M({ color: '#2b2928', metalness: .85, roughness: .42, bumpMap: pele, bumpScale: .012 }), luva: M({ color: '#a49b90', metalness: 1, roughness: .3 }),
    preto: M({ color: '#141414', metalness: .5, roughness: .5 }), zinco: M({ color: '#c9c6c0', metalness: 1, roughness: .28 }),
    garra: M({ map: garraT, transparent: true, roughness: .8, envMapIntensity: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
    sulco: M({ map: veio, color: '#a06f3c', roughness: .7, envMapIntensity: .3 }), fundo: M({ color: '#1d0f07', roughness: 1 }), borda: M({ color: '#a9743f', roughness: .7 }), plast: M({ color: '#141414', roughness: .45, metalness: .1 }), arame: M({ color: '#8f8c88', metalness: .95, roughness: .3 }), ziper: M({ color: '#17181a', roughness: .5, metalness: .3 }),
    pau: M({ map: veio, color: '#e6cdb0', roughness: .55, envMapIntensity: .6 }), linha: M({ color: '#c48a5a', roughness: .8 }), couro: M({ color: '#4c2214', roughness: .55, bumpMap: pele, bumpScale: .05, envMapIntensity: .7 }),
    quadro: new T.MeshPhysicalMaterial(linear({ color: '#ffa900', roughness: .34, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .7 })),
    carb: M({ color: '#101010', roughness: .38, metalness: .2 }), pneu: M({ color: '#161616', roughness: .9 }), raio: M({ color: '#2a2a2a', metalness: .7, roughness: .4 })
  };
  const sombra = o => { o.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; }); return o; };
  const cil = (r1, r2, h, m, seg = 40) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m);
  const tubo = (a, b, r1, r2, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = cil(r2, r1, A.distanceTo(B), m, 28); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; };
  const curva = (ps, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => new T.Vector3(...p))), 48, r, 14), m);

  const parede = new T.Mesh(new T.PlaneGeometry(3600, 1260), mat.parede); parede.receiveShadow = true; parede.position.set(0, 10, 0); S.add(parede);

  const mix = (a, b, t) => a + (b - a) * t, su = t => t * t * (3 - 2 * t);
  /* suporte */
  const marca = (k = 1) => new T.Mesh(new T.CylinderGeometry(1.848, 1.848, 5 * k, 48, 1, true, Math.PI / 2 - 1.5 * k, 3 * k), mat.garra);
  const suporte = (x, y, madeira) => { // madeira(eixo, grupo do braço): o que muda de um modelo para outro
    const g = new T.Group(); g.position.set(x, y, 0);
    const L = 6.2, H = 5.4, P = 8, e = .36;
    const cx = (w, h, d, px, py, pz) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), mat.aco); o.position.set(px, py, pz); g.add(o); };
    cx(L, H, e, 0, 0, e / 2);
    const aba = new T.Shape(); aba.moveTo(-L / 2, 0); aba.lineTo(L / 2, 0); aba.lineTo(L / 2, -P + 1.6); aba.lineTo(L / 2 - 1.6, -P); aba.lineTo(-L / 2 + 1.6, -P); aba.lineTo(-L / 2, -P + 1.6);
    const gAba = new T.ExtrudeGeometry(aba, { depth: e, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2 });
    for (const s of [1, -1]) { const o = new T.Mesh(gAba, mat.aco); o.rotation.x = -Math.PI / 2; o.position.y = s * H / 2 - e / 2; g.add(o); }
    for (const s of [-1.7, 1.7]) { const w = cil(.95, .95, .14, mat.zinco); w.rotation.x = Math.PI / 2; w.position.set(s, 0, e + .07); const p = cil(.62, .62, .5, mat.zinco, 6); p.rotation.x = Math.PI / 2; p.position.set(s, 0, e + .35); g.add(w, p); }
    const ez = 6.1, topo = H / 2 + e / 2;
    for (const s of [1, -1]) { const w = cil(1, 1, .16, mat.zinco); w.position.set(0, s * (topo + .1), ez); g.add(w); const c = cil(.62, .62, .85, mat.preto, s > 0 ? 32 : 6); c.position.set(0, s * (topo + .6), ez); g.add(c); }
    const furo = cil(.3, .3, .02, M({ color: '#000' })); furo.position.set(0, topo + 1.04, ez); g.add(furo);
    const man = new T.Group(), hs = cil(.36, .36, 4.4, mat.preto, 20); hs.position.y = -1.6; man.add(hs);
    const cab = cil(1.05, 1.05, 1.25, mat.preto, 48); cab.position.y = 1.2; man.add(cab);
    for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, d = new T.Mesh(new T.BoxGeometry(.09, 1.15, .1), mat.preto); d.position.set(Math.cos(a) * 1.06, 1.2, Math.sin(a) * 1.06); d.rotation.y = -a; man.add(d); }
    man.position.set(0, topo, 2.7); g.add(man);
    const br = new T.Group(); br.position.z = ez;
    const eixo = (o, z) => { o.rotation.x = Math.PI / 2; o.position.z = z; br.add(o); };
    eixo(cil(1.98, 1.98, 7, mat.luva, 56), .4); madeira(eixo, br);
    g.add(br); sombra(g); g.traverse(o => { if (o.material === mat.garra) o.castShadow = false; }); S.add(g); return { man, br, topo };
  };

  const CENAS = {};
  CENAS.bike = () => {
  /* bicicleta, vista de lado, roda da frente para a direita */
  const bike = new T.Group(), rodas = [];
  { const Q = mat.quadro, K = mat.carb, bb = [0, 0, 0], se = [-14, 49, 0], ht = [37, 56, 0], hb = [40.6, 43, 0], ra = [-41, 7], fa = [59, 7];
    const add = (...o) => bike.add(...o);
    add(tubo(bb, se, 1.8, 1.6, Q), tubo(se, ht, 1.55, 1.75, Q), tubo(bb, [39.5, 46, 0], 2.5, 2.3, Q), tubo(ht, hb, 2.1, 2.5, Q));
    for (const s of [1, -1]) add(tubo([-3, .6, s * 2.4], [ra[0], ra[1], s * 6.6], 1.1, .8, Q), tubo([-12, 41, s * 1], [ra[0], ra[1], s * 6.4], .8, .7, Q), tubo([41.5, 40, s * 2.6], [fa[0], fa[1], s * 5.4], 1.35, .8, K));
    add(tubo([40.2, 44, 0], [41.6, 39.5, 0], 2.5, 2.9, K), tubo(se, [-19.6, 68, 0], 1.45, 1.4, K));
    const sel = curva([[-32, 70.6, 0], [-22, 70.6, 0], [-10, 70, 0], [-3, 69, 0]], 2.2, K); sel.scale.y = .985; add(sel);
    const as = new T.Mesh(new T.SphereGeometry(1, 32, 20), K); as.scale.set(8, 2, 7); as.position.set(-25, 70.2, 0); add(as);
    add(tubo(ht, [36, 60, 0], 1.7, 1.7, K), tubo([36, 59, 0], [46, 60.5, 0], 1.6, 1.6, K));
    for (const s of [1, -1]) add(curva([[46, 60.5, 0], [46.4, 60.6, s * 15], [48, 60.4, s * 19.5], [55, 59.6, s * 20.4], [58.4, 54.5, s * 21], [55, 48.6, s * 21.4], [47, 47.2, s * 21.4]], 1.45, K), tubo([54.5, 60, s * 20.4], [61.5, 64.5, s * 20.4], 1.5, 1.7, K), tubo([61, 62, s * 20.6], [62.4, 53, s * 21.4], .7, .45, K));
    for (const [cx, cy] of [ra, fa]) { const r = new T.Group(); r.position.set(cx, cy, 0);
      r.add(new T.Mesh(new T.TorusGeometry(32.4, 1.45, 18, 110), mat.pneu)); const aro = new T.Mesh(new T.TorusGeometry(29.6, 1.25, 12, 110), K); aro.scale.z = .9; r.add(aro);
      const cu = cil(1.9, 1.9, 9, K); cu.rotation.x = Math.PI / 2; r.add(cu);
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, b = a + (i % 4 < 2 ? .5 : -.5), z = i % 2 ? 3.4 : -3.4; r.add(tubo([Math.cos(b) * 1.9, Math.sin(b) * 1.9, z], [Math.cos(a) * 28.8, Math.sin(a) * 28.8, 0], .11, .11, mat.raio)); }
      const di = new T.Mesh(new T.RingGeometry(5.4, 8, 48), M({ color: '#8d8a86', metalness: 1, roughness: .35, side: 2 })); di.position.z = -4.2; r.add(di);
      if (cx < 0) for (let i = 0; i < 8; i++) { const c = cil(5.6 - i * .42, 5.6 - i * .42, .22, mat.zinco); c.rotation.x = Math.PI / 2; c.position.z = 2.6 + i * .36; r.add(c); }
      rodas.push(r); add(r); }
    const co = new T.Group(); for (const [r, z] of [[9.6, 4.6], [7.2, 3.9]]) { co.add(Object.assign(new T.Mesh(new T.TorusGeometry(r, .5, 8, 64), K), {})); co.children[co.children.length - 1].position.z = z; }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5; co.add(tubo([0, 0, 4.7], [Math.cos(a) * 9.4, Math.sin(a) * 9.4, 4.6], 1.2, .8, K)); }
    co.add(tubo([0, 0, 6], [17.2, 0, 7.2], 1.4, 1, K), tubo([0, 0, -6], [-17.2, 0, -7.2], 1.4, 1, K)); const mov = cil(2.4, 2.4, 12, K); mov.rotation.x = Math.PI / 2; co.add(mov); add(co);
    for (const [y1, y2] of [[9.6, 11.6], [-9.6, -4.5]]) add(tubo([0, y1, 4.5], [ra[0], y2, 4], .28, .28, mat.zinco));
    add(tubo([-41, 5, 6.6], [-39, -5, 5], 1.3, .8, K), curva([[-39, -4, 4], [-36, -6.5, 4], [-37.5, -9, 4], [-40, -7.5, 4], [-39, -4, 4]], .7, K));
    sombra(bike); S.add(bike);
  }
  const noTubo = x => 49 + (x + 14) / 51 * 7, X1 = -9, X2 = 33, CY = -30;
  const sup = [X1, X2].map(x => suporte(x, CY + noTubo(x) - 3.4, (eixo, br) => {
    eixo(cil(1.84, 1.84, 33.6, mat.pau, 56), 20.7); // 36 cm da base (z = 1.9) até a ponta
    { const co = 32.6, l = 2.1, p = [[1.8, -l], [1.97, -l], [2.03, -l + .1], [2.03, l - .1], [1.97, l], [1.8, l]], t = new T.Mesh(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 72), mat.couro); eixo(t, co); // proteção costurada em volta da madeira
      for (const s of [1, -1]) for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, d = new T.Mesh(new T.BoxGeometry(.17, .035, .05), mat.linha); d.position.set(Math.cos(a) * 2.035, Math.sin(a) * 2.035, co + s * (l - .3)); d.rotation.z = a + Math.PI / 2; br.add(d); } }
    const pta = new T.Mesh(new T.SphereGeometry(1.84, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat.pau); pta.scale.y = .22; eixo(pta, 37.5);
    eixo(marca(), 18); // a garra fica no lado que aparece com o braço recolhido
  }));
  const y1 = CY + noTubo(X1) - 3.4, y2 = CY + noTubo(X2) - 3.4;
  const Q = [ // olho, alvo, braço aberto, manípulo solto, bike
    { o: [62, 48, 128], a: [0, 20, 4], br: 0, mn: 0, bk: 0, r: 40 },
    { o: [X2 + 33, y2 + 21, 42], a: [X2 - 3, y2 + 1.5, 4], br: 0, mn: 1, bk: 0, r: 13.5 },
    { o: [88, 58, 122], a: [10, 21, 10], br: 1, mn: 1, bk: 0, r: 38 },
    { o: [X1 - 26, y1 + 21, 40], a: [X1 + 1, y1, 7], br: 1, mn: 0, bk: 0, r: 13 },
    { o: [70, 38, 268], a: [9, 6, 14], br: 1, mn: 0, bk: 1, r: 92 }
  ];
    return { Q, sup, fecha: -1, carga(e, pl) {
      const ch = 1 - su(Math.min(1, e / .8)), ab = 1 - su(Math.max(0, (e - .72) / .28));
      bike.visible = e > .004; bike.position.set(ch * 260, CY + ab * 7, 38.7 + ch * 14 + ab * 4); rodas.forEach(r => r.rotation.z = -ch * 7);
    } };
  };

  /* roupas: um braço com sulcos, aberto para a direita. 22 cm da base (z = 1.9) até a ponta */
  CENAS.roupas = () => {
    const Y = 34, SULCOS = [6, 8.5, 11, 13.5, 16, 18.5, 21], R0 = 1.84, RS = 1.5, FIM = 23.9;
    const sup = [suporte(0, Y, (eixo, br) => {
      const p = [[0, 3.9], [R0, 3.9]]; for (const s of SULCOS) p.push([R0, s - .42], [R0 - .07, s - .36], [RS, s - .2], [RS, s + .2], [R0 - .07, s + .36], [R0, s + .42]);
      p.push([R0, FIM - .7], [R0 - .08, FIM - .4], [R0 - .3, FIM - .12], [R0 - .62, FIM], [0, FIM]);
      const g = new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 56), uv = g.attributes.uv, ps = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, ps.getY(i) / 24);
      const n = g.toNonIndexed(); n.computeVertexNormals(); // cantos vivos nos sulcos
      { const N = n.attributes.normal, P = n.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); if (r > R0 - .001 && Math.abs(N.getY(i)) < .2) N.setXYZ(i, x / r, 0, z / r); else if (r > .01) { const h = Math.hypot(N.getX(i), N.getZ(i)); N.setXYZ(i, x / r * h, N.getY(i), z / r * h); } } }
      eixo(new T.Mesh(n, mat.pau), 0);
      for (const s of SULCOS) eixo(cil(RS + .012, RS + .012, .46, mat.sulco, 56), s);
      const gr = new T.Group(), mk = marca(.42); mk.rotation.x = Math.PI / 2; gr.add(mk); gr.rotation.y = Math.PI; gr.position.z = 12.25; br.add(gr);
    })];
    const eixoZ = 6.1, roupas = [];
    // cabide de plástico ou de arame: gancho por cima do braço, no sulco, haste e ombros
    const cabide = arame => {
      const c = new T.Group(), M1 = arame ? mat.arame : mat.plast, r = arame ? .13 : .3, k = RS + r, topo = -6.2;
      const g = [[0, topo, 0], [0, -4.2, 0], [.25, -3.3, 0], [k * .92, -1.7, 0], [k + .05, 0, 0], [k * .72, k * .72, 0], [0, k, 0], [-k * .72, k * .72, 0], [-k - .05, .1, 0], [-k * .86, -.9, 0]];
      c.add(curva(g, r, M1)); const o = arame ? .16 : .5;
      for (const s of [1, -1]) c.add(curva([[0, topo, 0], [s * 2.6, topo - 1.1, 0], [s * 9, topo - 4.9, 0], [s * 16.5, topo - 8.8, 0], [s * 17.6, topo - 10, 0]], o, M1));
      c.add(tubo([-17.6, topo - 10, 0], [17.6, topo - 10, 0], o * .8, o * .8, M1)); return c;
    };
    // tecido de ciclismo desenhado: furinhos, faixas na diagonal, costuras e barra. O topo do desenho é o ombro
    const malha = (cor, faixa, manga) => { const t = tex(manga ? 512 : 1536, manga ? 512 : 1536, (g, w, h) => {
      g.fillStyle = cor; g.fillRect(0, 0, w, h);
      const alto = v => Math.max(0, v) ** (manga ? 1 : 1 / 1.7) * h, risca = (v0, v1) => { g.beginPath(); for (const [v, d] of [[v0, 1], [v1, -1]]) for (let k = 0; k <= 80; k++) { const u = d > 0 ? k / 80 : 1 - k / 80; g.lineTo(u * w, alto(v - .115 * Math.cos(u * Math.PI * 2))); } g.fill(); };
      g.fillStyle = faixa; if (manga) g.fillRect(0, h * .84, w, h); else { risca(.33, .405); risca(.445, .52); g.fillRect(0, alto(.972), w, h); }
      const n = manga ? 60 : 210; for (let y = 0; y < n * 1.4; y++) for (let x = 0; x < n; x++) { g.fillStyle = (x + y) % 2 ? 'rgba(0,0,0,.2)' : 'rgba(255,255,255,.09)'; g.fillRect(x * w / n, y * h / n / 1.4, w / n * .55, h / n * .4); }
      if (!manga) { g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 4; for (const s of [1, -1]) { g.beginPath(); for (let k = 0; k <= 30; k++) { const v = .02 + k / 30 * .24, x = .2 + (k / 30) ** .7 * .62; g.lineTo(Math.acos(s * x) / Math.PI / 2 * w, alto(v)); } g.stroke(); } }
    }, true); t.flipY = false; return t; };
    // camisa de ciclismo: corpo e mangas são tubos de tecido com dobras; gola alta e zíper por cima
    const camisa = (cor, faixa, H, sem) => {
      const g = new T.Group(), mk = (map, o) => M({ map, roughness: .86, envMapIntensity: .25, side: 2, ...o }), m1 = mk(malha(cor, faixa)), m2 = mk(malha(cor, faixa, 1)), dob = (a, v) => Math.sin(a * 3 + sem) * .42 + Math.sin(a * 7 + sem * 2.3 + v * 2.4) * .3 + Math.sin(a * 13 - sem + v * 4) * .12;
      const pano = (f, U, V, m = m1) => { const p = [], uv = [], ix = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { p.push(...f(i / U * Math.PI * 2, j / V)); uv.push(i / U, j / V); } for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; ix.push(a, c, b, b, c, d); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); return new T.Mesh(q, m); };
      const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
      // ombro cai do pescoço para a manga; mais embaixo o tecido abre
      g.add(pano((a, t0) => { const v = t0 ** 1.7, w = 20.5 - 1.6 * sm(0, .35, v) + 1.2 * v, d = (1.9 + 3 * sm(0, .22, v) + .5 * v) * Math.sqrt(Math.min(1, v / .035)), x = Math.cos(a) * w, cai = Math.abs(Math.cos(a)) * 8.2 * (1 - sm(.02, .5, v)); const amp = sm(.08, .7, v) * (Math.sin(a) > 0 ? 1 - .85 * Math.exp(-(Math.cos(a) ** 2) * 60) : 1); return [x + Math.cos(a) * dob(a, v) * amp * .6, -5.6 - cai - v * H + sm(.8, 1, v) * (1 - Math.sin(a)) * 2.2, Math.sin(a) * (d + dob(a, v) * amp)]; }, 96, 44));
      for (const s of [1, -1]) {
        const comp = 17.5; g.add(pano((a, v) => { const rr = (5.6 - .5 * v) * Math.sqrt(Math.min(1, v / .06)), cx = s * (15.4 + 6.6 * sm(0, .5, v) + 2.6 * v), cy = -12.1 - v * comp + (1 - v) * Math.cos(a) * -s * 1.5, cz = -.6 + 2.2 * v * v; const am = .5 * sm(.05, .4, v); return [cx + Math.cos(a) * (rr * .72 + dob(a + s, v * 3) * am), cy, cz + Math.sin(a) * (rr * .62 + dob(a, v * 3) * am)]; }, 40, 40, m2));
      }
      const pe = new T.Mesh(new T.CylinderGeometry(3.7, 5, 4.8, 40, 1, true), M({ color: cor, roughness: .86, bumpMap: trama, bumpScale: .05, envMapIntensity: .25, side: 2 })); pe.scale.z = .5; pe.position.set(0, -6.9, 0); g.add(pe);
      const fr = y => { const v = Math.max(.001, (-5.6 - y) / H); return (1.9 + 3 * sm(0, .22, v) + .5 * v) * Math.sqrt(Math.min(1, v / .035)) + .16 * sm(.08, .7, v) + .22; };
      { const p = [], uv = [], ix = [], n = 40; for (let i = 0; i <= n; i++) { const y = -9.6 - i / n * (H - 4.6); for (const [x, z] of [[-.5, -.4], [-.42, 0], [.42, 0], [.5, -.4]]) { p.push(x, y, fr(y) + z); uv.push(x / 8, i / n * 6); } if (i < n) for (let k = 0; k < 3; k++) { const q = i * 4 + k; ix.push(q, q + 4, q + 1, q + 1, q + 4, q + 5); } }
        const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(ix); const w = q.toNonIndexed(); w.computeVertexNormals(); g.add(new T.Mesh(w, mat.ziper)); }
g.add(tubo([0, -4.5, 1.8], [0, -10, fr(-10) - .12], .36, .4, mat.ziper)); const px = new T.Mesh(new T.BoxGeometry(.6, 1.5, .22), mat.zinco); px.position.set(0, -5.9, 2.32); px.rotation.x = -.18; g.add(px);
      return g;
    };
    const trama = tex(128, 128, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 4) { g.fillStyle = `rgba(255,255,255,${.12 + rnd() * .2})`; g.fillRect(i, 0, 2, h); g.fillStyle = `rgba(0,0,0,${.12 + rnd() * .2})`; g.fillRect(0, i, w, 2); } }); trama.repeat.set(5, 5);
    // [sulco, de arame?, cor, cor das faixas, comprimento, em que grupo entra]
    for (const [z, ar, cor, faixa, H, q] of [[21, 1, '#1d1e21', '#f2b705', 52, 1], [13.5, 1, '#4a484c', '#1b1c1f', 53, 1], [18.5, 0, '#e9e4da', '#1b1c1f', 52, 2], [11, 0, '#f2b705', '#1b1c1f', 53, 2], [6, 1, '#26272b', '#e9e4da', 52, 2]]) {
      const c = cabide(ar); c.add(camisa(cor, faixa, H, z)); sombra(c); c.position.set(0, Y, eixoZ + z); S.add(c); roupas.push({ c, z: eixoZ + z, q, ar });
    }
    const Q = [
      { o: [-26, 34, 92], a: [10.5, Y - 2, 5], br: 0, mn: 0, bk: 0, r: 21 },
      { o: [30, Y + 24, 46], a: [6, Y + 1.5, 5], br: 0, mn: 1, bk: 0, r: 13.5 },
      { o: [-62, Y + 26, 68], a: [0, Y - 2, 14], br: 1, mn: 1, bk: 0, r: 20 },
      { o: [-34, Y + 21, 38], a: [-1, Y, 9], br: 1, mn: 0, bk: 0, r: 12.5 },
      { o: [-30, Y + 24, 56], a: [0, Y - 3.4, 21], br: 1, mn: 0, bk: .5, r: 13 },
      { o: [-112, Y + 12, 118], a: [0, Y - 27.5, 13], br: 1, mn: 0, bk: 1, r: 46 }
    ];
    return { Q, sup, fecha: 1, carga(e) { // até a metade entram os dois primeiros; depois, o resto
      roupas.forEach((u, i) => { const v = Math.min(1, Math.max(0, u.q === 1 ? e / .46 - i * .12 : (e - .5) / .46 - (i - 2) * .1)), k = 1 - su(v); u.c.visible = v > .01;
        u.c.position.set(0, Y + Math.sin(Math.min(1, k * 1.6) * Math.PI / 2) * 6, u.z + Math.max(0, k - .12) * 150); u.c.rotation.z = Math.sin(v * 9) * k * .12; u.c.rotation.x = -k * .25; });
    } };
  };

  /* luz de fim de tarde */
  S.add(new T.HemisphereLight('#fff0dc', '#a87a55', .34));
  const sol = new T.DirectionalLight('#ffe6c4', 1.95); sol.position.set(110, 150, 190); sol.castShadow = true;
  const sc = sol.shadow.camera; sc.left = -130; sc.right = 130; sc.top = 110; sc.bottom = -110; sc.near = 60; sc.far = 460; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .12; sol.shadow.radius = 5; S.add(sol);

  const { Q, sup, fecha, carga } = CENAS[CENA](), ULT = Q.length - 1;
  const est = { p: 0, br: 0, mn: 0, bk: 0, mx: 0, my: 0 }; let alvoM = [0, 0], tirada = false, W = 0, H = 0, deitado = true;
  const medir = () => { W = tela.clientWidth; H = tela.clientHeight; deitado = W > 820; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); C.aspect = W / H; };
  const progresso = () => { const r = secao.getBoundingClientRect(); return Math.min(ULT, Math.max(0, -r.top / innerHeight)); };
  const quadro = f => {
    const p = progresso(), i = Math.min(ULT - 1, Math.floor(p)), t = su(Math.min(1, Math.max(0, (p - i - .12) / .76))), a = Q[i], b = Q[i + 1];
    let br = mix(a.br, b.br, t), mn = mix(a.mn, b.mn, t), bk = mix(a.bk, b.bk, t);
    if (tirada && p > ULT - .4) { bk = 0; br = est.bk > .12 ? 1 : 0; }
    const s = 1 - Math.exp(-f * 9), l = tirada || est.solta > 0 ? 1 - Math.exp(-f * 3.4) : s;
    est.solta = Math.max(0, (est.solta || 0) - f);
    let mexeu = 0; const vai = (k, v, q) => { const d = (v - est[k]) * q; est[k] += d; mexeu += Math.abs(d); };
    vai('br', br, l); vai('mn', mn, s); vai('bk', bk, l); vai('mx', alvoM[0], s * .5); vai('my', alvoM[1], s * .5); mexeu += Math.abs(p - est.p); est.p = p;
    sup.forEach((u, k) => { const x = Math.min(1, Math.max(0, est.br * 1.25 - k * .25)); u.br.rotation.y = fecha * Math.PI / 2 * (1 - x); u.man.position.y = u.topo + est.mn * 1.5; u.man.rotation.y = est.mn * 11; });
    carga(est.bk);
    // distância: o assunto (raio r) cabe na área livre ao lado ou acima do texto
    const raio = mix(a.r, b.r, t), tg = Math.tan(C.fov * Math.PI / 360), larg = deitado ? W * .62 : W * .96, alt = deitado ? H * .86 : H * .56, dist = raio / tg * H / Math.min(larg, alt * 1.35);
    const alvo = new T.Vector3(...a.a).lerp(new T.Vector3(...b.a), t), dir = new T.Vector3(...a.o).sub(new T.Vector3(...a.a)).normalize().lerp(new T.Vector3(...b.o).sub(new T.Vector3(...b.a)).normalize(), t).normalize();
    dir.applyAxisAngle(new T.Vector3(0, 1, 0), est.mx * .22); dir.y += est.my * .12; dir.normalize();
    C.position.copy(alvo).addScaledVector(dir, dist); C.lookAt(alvo);
    if (deitado) C.setViewOffset(W, H, -W * .17, 0, W, H); else C.setViewOffset(W, H, 0, H * .12, W, H);
    C.updateProjectionMatrix(); R.render(S, C);
    return mexeu;
  };
  let rodando = false, visivel = false, ult = 0, quieto = 0;
  const laço = t => { if (!visivel) { rodando = false; return; } const f = Math.min(.05, (t - ult) / 1000 || .016); ult = t; quieto = quadro(calmo ? 1 : f) < .0002 ? quieto + 1 : 0; if (quieto > 12) { rodando = false; return; } requestAnimationFrame(laço); };
  const acorda = () => { quieto = 0; if (!rodando && visivel) { rodando = true; ult = performance.now(); requestAnimationFrame(laço); } };
  const olha = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; acorda(); }, { rootMargin: '25% 0px' }); olha.observe(secao);
  const tam = new ResizeObserver(() => { medir(); acorda(); }); tam.observe(tela);
  addEventListener('scroll', acorda, { passive: true });
  if (!calmo) secao.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { alvoM = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2]; acorda(); } }, { passive: true });
  if (botao) botao.onclick = () => { tirada = !tirada; est.solta = 3; botao.textContent = NOMES[+tirada]; acorda(); };
  medir(); quadro(1); tela.replaceChildren(R.domElement);
  R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', 'Modelo 3D do suporte: abre, trava e recebe a carga conforme a página rola');
};
try { monta(); } catch (e) { console.warn('3D indisponível, foto no lugar', e); if (botao) botao.hidden = true; }
}
