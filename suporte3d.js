// O suporte em 3D. Unidades em centímetros; a parede é o plano z = 0.
{
const tela = document.getElementById('tela'), secao = document.getElementById('como'), botao = document.getElementById('tira');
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
    pau: M({ map: veio, color: '#e6cdb0', roughness: .55, envMapIntensity: .6 }), couro: M({ color: '#5e2a1d', roughness: .55, bumpMap: pele, bumpScale: .05, envMapIntensity: .7 }),
    quadro: new T.MeshPhysicalMaterial(linear({ color: '#ffa900', roughness: .34, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .7 })),
    carb: M({ color: '#101010', roughness: .38, metalness: .2 }), pneu: M({ color: '#161616', roughness: .9 }), raio: M({ color: '#2a2a2a', metalness: .7, roughness: .4 })
  };
  const sombra = o => { o.traverse(x => { if (x.isMesh) x.castShadow = x.receiveShadow = true; }); return o; };
  const cil = (r1, r2, h, m, seg = 40) => new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg), m);
  const tubo = (a, b, r1, r2, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = cil(r2, r1, A.distanceTo(B), m, 28); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o; };
  const curva = (ps, r, m) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p => new T.Vector3(...p))), 48, r, 14), m);

  const parede = new T.Mesh(new T.PlaneGeometry(3600, 1260), mat.parede); parede.receiveShadow = true; parede.position.set(0, 10, 0); S.add(parede);

  /* suporte */
  const suporte = (x, y) => {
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
    eixo(cil(1.98, 1.98, 7, mat.luva, 56), .4); eixo(cil(1.84, 1.84, 21, mat.pau, 56), 14.4);
    eixo(cil(1.7, 1.7, 6.6, mat.couro, 56), 28); eixo(cil(1.84, 1.84, 1.7, mat.pau, 56), 32);
    // garra gravada no lado que fica para a frente quando o braço está recolhido
    const gr = new T.Mesh(new T.CylinderGeometry(1.848, 1.848, 5, 48, 1, true, Math.PI / 2 - 1.5, 3), mat.garra); eixo(gr, 15.5);
    const pta = new T.Mesh(new T.SphereGeometry(1.84, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat.pau); pta.scale.y = .16; eixo(pta, 32.85);
    g.add(br); sombra(g); gr.castShadow = false; S.add(g); return { man, br, topo };
  };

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
  const noTubo = x => 49 + (x + 14) / 51 * 7, X1 = -7, X2 = 30, CY = -30;
  const sup = [X1, X2].map(x => suporte(x, CY + noTubo(x) - 3.4));

  /* luz de fim de tarde */
  S.add(new T.HemisphereLight('#fff0dc', '#a87a55', .34));
  const sol = new T.DirectionalLight('#ffe6c4', 1.95); sol.position.set(110, 150, 190); sol.castShadow = true;
  const sc = sol.shadow.camera; sc.left = -130; sc.right = 130; sc.top = 110; sc.bottom = -110; sc.near = 60; sc.far = 460; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0006; sol.shadow.normalBias = .12; sol.shadow.radius = 5; S.add(sol);

  /* roteiro: um quadro por passo */
  const y1 = CY + noTubo(X1) - 3.4, y2 = CY + noTubo(X2) - 3.4;
  const Q = [ // olho, alvo, braço aberto, manípulo solto, bike
    { o: [62, 48, 128], a: [0, 20, 4], br: 0, mn: 0, bk: 0, r: 40 },
    { o: [X2 + 33, y2 + 21, 42], a: [X2 - 3, y2 + 1.5, 4], br: 0, mn: 1, bk: 0, r: 13.5 },
    { o: [88, 58, 122], a: [10, 21, 10], br: 1, mn: 1, bk: 0, r: 38 },
    { o: [X1 - 26, y1 + 21, 40], a: [X1 + 1, y1, 7], br: 1, mn: 0, bk: 0, r: 13 },
    { o: [70, 38, 268], a: [9, 6, 14], br: 1, mn: 0, bk: 1, r: 92 }
  ];
  const mix = (a, b, t) => a + (b - a) * t, su = t => t * t * (3 - 2 * t);
  const est = { p: 0, br: 0, mn: 0, bk: 0, mx: 0, my: 0 }; let alvoM = [0, 0], tirada = false, W = 0, H = 0, deitado = true;
  const medir = () => { W = tela.clientWidth; H = tela.clientHeight; deitado = W > 820; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.setSize(W, H, false); C.aspect = W / H; };
  const progresso = () => { const r = secao.getBoundingClientRect(); return Math.min(4, Math.max(0, -r.top / innerHeight)); };
  const quadro = f => {
    const p = progresso(), i = Math.min(3, Math.floor(p)), t = su(Math.min(1, Math.max(0, (p - i - .12) / .76))), a = Q[i], b = Q[i + 1];
    let br = mix(a.br, b.br, t), mn = mix(a.mn, b.mn, t), bk = mix(a.bk, b.bk, t);
    if (tirada && p > 3.6) { bk = 0; br = est.bk > .12 ? 1 : 0; }
    const s = 1 - Math.exp(-f * 9), l = tirada || est.solta > 0 ? 1 - Math.exp(-f * 3.4) : s;
    est.solta = Math.max(0, (est.solta || 0) - f);
    let mexeu = 0; const vai = (k, v, q) => { const d = (v - est[k]) * q; est[k] += d; mexeu += Math.abs(d); };
    vai('br', br, l); vai('mn', mn, s); vai('bk', bk, l); vai('mx', alvoM[0], s * .5); vai('my', alvoM[1], s * .5); mexeu += Math.abs(p - est.p); est.p = p;
    sup.forEach((u, k) => { const x = Math.min(1, Math.max(0, est.br * 1.25 - k * .25)); u.br.rotation.y = -Math.PI / 2 * (1 - x); u.man.position.y = u.topo + est.mn * 1.5; u.man.rotation.y = est.mn * 11; });
    const e = est.bk, ch = 1 - su(Math.min(1, e / .8)), ab = 1 - su(Math.max(0, (e - .72) / .28));
    bike.visible = e > .004; bike.position.set(ch * 260, CY + ab * 7, 30.4 + ch * 14 + ab * 4); rodas.forEach(r => r.rotation.z = -ch * 7);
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
  botao.onclick = () => { tirada = !tirada; est.solta = 3; botao.textContent = tirada ? 'Pendurar a bike' : 'Tirar a bike'; acorda(); };
  medir(); quadro(1); tela.replaceChildren(R.domElement);
  R.domElement.setAttribute('role', 'img'); R.domElement.setAttribute('aria-label', 'Modelo 3D do suporte: os braços abrem, travam e recebem a bicicleta conforme a página rola');
};
try { monta(); } catch (e) { console.warn('3D indisponível, foto no lugar', e); botao.hidden = true; }
}
