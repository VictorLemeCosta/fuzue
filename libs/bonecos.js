/* Bonecos: põe em cena o elenco e os objetos do Fuzuê (modelos de libs/modelos.js) e os anima.
   Cada função recebe g (Mini3D) e desenha na posição pedida; y=0 é o chão e z cresce na direção de quem olha. */
window.Bonecos = (() => {
  /* elenco: topete, pompons, bigodão, vovó, capivara, onça, tranças, tucano */
  const PELE = ['#f2b98c', '#8a5433', '#e0a077', '#f3c4a0', '#9a6538', '#ffc65a', '#f8cba6', '#33333f'];
  const PAPEL = ['#ffc928', '#e63b2e', '#2e7df6', '#3fc46f', '#fff3d9'], PI = Math.PI;
  /* roupa de cada um: jardineira, listrada, xadrez, vestido */
  const ROUPA = ['corpoA', 'corpoB', 'corpoC', 'corpoD', 'corpoC', 'corpoA', 'corpoD', 'corpoB'];
  const acaso = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  /* mancha de sombra: só quando a sombra projetada está desligada */
  const sombra = (g, x, z, s, y = .012) => { if (!g.temSombra()) g.f('cil', '#1a1420', x, y, z, s, .004, s, .28); };

  const cabeca = (g, i, o) => { const c = 'cab' + i % 8; g.m(c).m(c + (o.susto || o.pure || o.triste ? '_s' : o.up || o.feliz || o.coroa ? '_f' : '_n')); if (o.coroa) g.guarda().vai(0, .36, -.02).rx(-.1).esc(.95).m('coroa').volta(); if (o.pure) g.guarda().vai(0, .07, 0).m('pure').volta(); if (o.feijao) g.guarda().vai(0, .27, .04).rx(.1).esc(.72, 1.5, .72).m('feijao').volta(); if (o.ac && o.ac !== 'dois') acessorio(g, i % 8, o.ac); };
  /* cada cabeça tem um formato: [boca y, z, inclinação], [venda y, largura, frente], [ouvido x, y, altura do arco] */
  const AJUSTE = [[[-.19, .325], [0, 1, 1], [.40, -.03, .60]], [[-.19, .325], [.01, 1, 1], [.40, -.03, .56]], [[-.23, .33], [0, 1, 1], [.40, -.05, .62]], [[-.19, .325], [-.01, 1, 1.09], [.40, -.03, .52]], [[-.15, .44], [.125, .98, .93], [.35, -.02, .62]], [[-.19, .36], [.01, 1.06, 1.02], [.41, -.04, .50]], [[-.19, .325], [0, 1, 1], [.41, -.02, .55]], [[-.20, .70, .5], [.045, .96, .93], [.36, -.03, .60]]];
  function acessorio(g, c, k) {
    const [r, v, a] = AJUSTE[c];
    if (k === 'rolha') g.guarda().vai(0, r[0], r[1]).rx(r[2] || 0).esc(1.7).m('rolha').volta();
    else if (k === 'venda') g.guarda().vai(0, v[0], 0).esc(v[1], 1.12, v[2]).m('venda').volta();
    else { for (const s of [-1, 1]) g.guarda().vai(s * a[0], a[1], 0).m('abafa', '#ffffff', s).volta(); g.guarda().vai(0, a[1] + .06, 0).esc(a[0] + .075, a[2] * .92, 1).m('arco').volta(); }
  }
  /* o = {up mãos para cima, feliz, susto, triste, pure, coroa, ac: rolha | abafador | venda, mexe braços da mímica, deitado, tomba, y altura, an fase do movimento} */
  function gente(g, cor, i, x, z, dir = 0, o = {}) {
    const w = o.an || 0, k = 1 + (w ? Math.sin(w) * .05 : 0);
    sombra(g, x, z, .8 / (1 + (o.y || 0) * .5), (o.chao || 0) + .012);
    g.guarda().vai(x, o.y || 0, z).ry(dir); if (o.deitado) g.vai(0, .25, .3).rx(-1.4); if (o.tomba) g.rz(o.tomba); g.esc(2 - k, k, 2 - k);
    g.m(ROUPA[i % 8], cor);
    g.guarda().vai(0, .86, 0).rx(o.triste ? .06 : -.16).rz(w ? Math.sin(w * .5) * .07 : 0); cabeca(g, i, o); g.volta();
    if (o.mexe) { mimica(g, i, o.mexe); return g.volta(); }
    for (const s of [-1, 1]) { const b = w ? Math.sin(w + s) * .16 : 0, sus = o.susto && !o.pure; g.guarda().vai(s * .275, .415, .02); if (sus) g.rz(b * .3); else if (o.up) g.rz(s * -.08 + b); else g.rx(b); g.m(sus ? 'bracoS' : o.up ? 'bracoU' : 'bracoN', PELE[i % 8], s).volta(); }
    g.volta();
  }

  /* braços de quem faz mímica: um sobe enquanto o outro balança */
  function mimica(g, i, t) { for (const s of [-1, 1]) { const f = Math.sin(t / 900 + s * 1.57) > 0; g.guarda().vai(s * .275, .415, .02).rz(Math.sin(t / 130 + s) * (f ? .28 : .1)).rx(f ? 0 : Math.sin(t / 150) * .5).m(f ? 'bracoU' : 'bracoB', PELE[i % 8], s).volta(); } }

  function batata(g, x, y, z, s, ry = 0, t = 0, soco = 1) {
    g.guarda().vai(x, y, z).ry(ry).esc(s).m('batata');
    if (soco) for (const q of [-1, 1]) g.guarda().vai(q * .415, .40, .08).rz(Math.sin(t / 170 + q) * .14).esc(1.3).m('bracoB', '#c98a40', q).volta();
    const p = 1 + Math.sin(t / 60) * .2; g.guarda().vai(.25, 1.13, .02).rz(t / 300).esc(p).f('esf', '#ff8a1f', 0, 0, 0, .17, .17, .17, 1, 1).f('esf', '#fff0a0', 0, 0, .05, .11, .11, .11, 1, 1);
    for (let i = 0; i < 7; i++) { const a = i * .9, r = .13 + ((t / 260 + i * .37) % 1) * .15; g.f('caixa', i & 1 ? '#ffd23f' : '#ff7a2f', Math.cos(a) * r, Math.sin(a) * r, .02, .045, .045, .045, 1, 1); }
    g.volta().volta();
  }

  const chama = (g, k, t) => { for (const [c, a, b, h] of [['#ff6a1f', .30, .30, .62], ['#ffa62e', .22, .24, .48], ['#fff0a0', .13, .16, .30]]) { const v = k * (1 + Math.sin(t / 45 + a * 9) * .16); g.f('cone', c, 0, h * v / 2, 0, a, h * v, b, 1, 1); } };
  /* panela de pressão no fogareiro. o = {t, u pressão de 0 a 1, cara '_n' '_f' '_s', aberta, fogo, fogao, tomba} */
  function panela(g, cor, x, y, z, s = 1, o = {}) {
    const t = o.t || 0, u = o.u || 0, fg = o.fogao !== 0, tr = u * u;
    if (fg) { sombra(g, x, z, 1.5 * s, y + .012); g.guarda().vai(x, y, z).esc(s).m('fogao'); if (o.fogo !== 0) for (const [a, b, k] of [[-.17, .12, .62], [.02, .2, .8], [.19, .1, .66], [0, -.12, .7]]) g.guarda().vai(a, .09, b), chama(g, k * (.42 + u * .2), t + a * 900), g.volta(); g.volta(); }
    g.guarda().vai(x + Math.sin(t / 23) * .022 * tr, y + (fg ? .365 * s : 0) + Math.abs(Math.sin(t / 47)) * .03 * tr, z).ry(o.ry || 0).rz((o.tomba || 0) + Math.sin(t / 31) * .035 * tr).esc(s * (1 + .05 * u + Math.sin(t / 90) * .014 * u), s * (1 - .02 * u), s * (1 + .05 * u));
    g.m('panela', cor).m('panela' + (o.cara || (u > .6 ? '_s' : '_n')));
    if (!o.aberta) { g.guarda().vai(0, .535 + (u > .5 ? Math.abs(Math.sin(t / 38)) * .035 * u : 0), 0).rz(Math.sin(t / 43) * .05 * tr).m('tampa').guarda().vai(0, .182 + Math.abs(Math.sin(t / 55)) * .03 * u, 0).ry(t / 160 * (u > .2 ? 1 : 0)).m('pino').volta().volta(); }
    else g.f('cil', '#4f2013', 0, .515, 0, .93, .03, .93);
    g.volta();
    if (u > .25 && !o.aberta) fumaca(g, x + .02 * s, y + (fg ? 1.25 : .9) * s, z, t * (1 + u), '#fff6e8', 3 + Math.round(u * 4), (.3 + u * .55) * s);
  }

  /* kart: a frente aponta para +z; o = {y, turbo, giro das rodas, vira} */
  function kart(g, cor, i, x, z, ry = 0, s = 1, o = {}) {
    sombra(g, x, z, 1.3); g.guarda().vai(x, o.y || 0, z).ry(ry).esc(s); if (o.tomba) g.rz(o.tomba); g.m('kart', cor);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { g.guarda().vai(a * .44, .235, b * .43 + .02).ry(b > 0 ? (o.vira || 0) : 0).rx(o.giro || 0).rz(PI / 2); if (b < 0) g.esc(1.12); g.m('roda').volta(); }
    g.guarda().vai(0, .24, -.16).esc(.82).m(ROUPA[i % 8], cor).guarda().vai(0, .84, 0).rx(-.05).rz(o.tomba ? -o.tomba * 2 : 0); cabeca(g, i, { up: o.feliz, susto: o.susto }); g.volta();
    for (const q of [-1, 1]) g.guarda().vai(q * .275, .415, .02).m('bracoK', PELE[i % 8], q).volta(); g.volta();
    if (o.turbo) for (const a of [-1, 1]) { g.guarda().vai(a * .15, .40, -.80).rx(-PI / 2).esc(.85); chama(g, 1 + Math.random() * .5, a * 50); g.volta(); }
    if (o.escudo) g.f('esf', '#8fe3ff', 0, .62, 0, 1.9, 1.9, 2.2, .30, .6);
    g.volta();
  }

  const peca = (nome, d) => (g, x, z, s = 1, ry = 0, y = 0) => { if (d) sombra(g, x, z, d * s, y + .012); g.guarda().vai(x, y, z).ry(ry).esc(s).m(nome).volta(); };
  const arvore = peca('arvore', 1.5), arbusto = peca('arbusto', .9), barraca = peca('barraca', 0), caixote = peca('caixote', .9), feijao = peca('feijao', 0), tampa = peca('tampa', .9);
  const feno = (g, x, z, y = 0, ry = 0) => { sombra(g, x, z, 1.15, y + .01); g.guarda().vai(x, y, z).ry(ry).m('feno').volta(); };
  const lama = (g, x, z, y = 0) => g.guarda().vai(x, y, z).m('lama', '#ffffff', 1, 1, 1, 1, 2.2).volta();
  function galinha(g, x, z, t, y = 0) { const p = Math.abs(Math.sin(t / 110)); sombra(g, x, z, .7, y + .01); g.guarda().vai(x, y + p * .16, z).ry(Math.sin(t / 500) * .9).rz(Math.sin(t / 110) * .1).esc(1 - p * .04, 1 + p * .06, 1).m('galinha').volta(); }
  function caixa(g, x, z, t, y = 0) { sombra(g, x, z, .75, y + .01); g.guarda().vai(x, y + .56 + Math.sin(t / 220 + x) * .06, z).ry(Math.sin(t / 420 + x) * .4).rz(Math.sin(t / 500 + x) * .06).m('surpresa').volta(); }
  const turbo = (g, x, z, t, y = 0) => { g.f('caixa', '#24466b', x, y + .03, z, 1.12, .07, 1.2).f('caixa', '#2f8fe0', x, y + .05, z, .98, .06, 1.06); for (let k = 0; k < 3; k++) { const q = ((t / 420 + k / 3) % 1); for (const s of [-1, 1]) g.guarda().vai(x + s * .17, y + .09, z + .4 - q * .8).ry(s * -.75).f('caixa', '#ffe14d', 0, 0, 0, .46, .04, .14, 1, .8).volta(); } };
  const mesa = (g, x, z, d, y = 0) => g.guarda().vai(x, y, z).esc(d).m('mesa').volta();
  const degrau = (g, x, z, h, c) => g.guarda().vai(x, 0, z).esc(1, h / .5, 1).m('degrau', c).volta();
  /* varal de bandeirinhas entre dois pontos */
  function varal(g, x0, x1, y, z, t = 0, n = 9, desce = .45, z1 = z) {
    const pt = a => [x0 + (x1 - x0) * a, y - Math.sin(a * PI) * desce, z + (z1 - z) * a];
    for (let i = 0; i < n; i++) { const p = pt(i / n), q = pt((i + 1) / n), d = q.map((v, k) => v - p[k]), l = Math.hypot(...d); g.guarda().vai((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2).ry(-Math.atan2(d[2], d[0])).rz(Math.asin(d[1] / l)).f('caixa', '#5a3a28', 0, 0, 0, l * 1.05, .025, .025); g.rx(Math.sin(t / 420 + i * 1.3 + x0) * .22).esc(1.15).m('bandeira', PAPEL[(i + (x0 > 0 ? 2 : 0)) % 5]).volta(); }
  }
  const mastro = (g, x, z, h) => { sombra(g, x, z, .4); g.guarda().vai(x, 0, z).guarda().esc(1.15, h, 1.15).m('mastro').volta().vai(0, h, 0).m('ponta').volta(); };
  function cerca(g, x0, x1, z, passo = .62) { for (let x = x0; x <= x1 + .01; x += passo) g.guarda().vai(x, 0, z).m('ripa').volta(); for (const y of [.24, .5]) g.f('caixa', '#e2cda4', (x0 + x1) / 2, y, z - .055, x1 - x0 + .3, .1, .06); }
  function chegada(g, x, z, l, y = 0) {
    for (const s of [-1, 1]) g.f('cil', '#e63b2e', x + s * l, y + 1.25, z, .22, 2.5, .22).f('cil', '#fff3d9', x + s * l, y + .9, z, .23, .4, .23).f('cil', '#fff3d9', x + s * l, y + 1.7, z, .23, .4, .23).f('esf', '#ffc928', x + s * l, y + 2.6, z, .36, .36, .36);
    const n = 12, q = l * 2 / n; g.f('caixa', '#fff3d9', x, y + 2.1, z, l * 2, .72, .1); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) if ((i + j) & 1) g.f('cubo', '#2b2030', x - l + q * (i + .5), y + 1.93 + j * .33, z + .02, q, .33, .1); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) g.f('cubo', (i + j) & 1 ? '#fff3d9' : '#2b2030', x - l + q * (i + .5), y + .012, z + j * q, q, .012, q);
  }
  function confete(g, larg, alt, prof, t, n = 34) { const q = acaso(33); for (let i = 0; i < n; i++) { const x = q() * larg, v = .5 + q() * .6, y = alt - ((t / 1000 * v + q() * alt) % alt), z = q() * prof; g.guarda().vai(x + Math.sin(t / 500 + i) * .12, y, z).rx(t / 300 + i).rz(t / 410 + i).f('caixa', PAPEL[i % 5], 0, 0, 0, .13, .13, .03).volta(); } }
  /* rolinhos de fumaça de massinha: crescem, sobem e somem encolhendo */
  const fumaca = (g, x, y, z, t, cor = '#6a625f', n = 6, k = 1) => { for (let i = 0; i < n; i++) { const q = (t / 1500 + i / n) % 1, r = (.16 + q * .46) * k * Math.min(1, (1 - q) * 3.2, q * 9); g.f('esf', cor, x + (Math.sin(i * 4 + t / 700) * .12 + q * .22) * k, y + q * 1.25 * k, z, r, r, r, 1, .12, .3); } };
  /* explosão: p vai de 0 a 1 */
  function explosao(g, x, y, z, p, s = 1, cores = ['#ff7a1f', '#ffc928', '#f04a2a', '#fff0b0', '#ff9d2e'], cacos = ['#ffe9a0', '#c98a40']) {
    const q = acaso(12);
    for (let i = 0; i < 26; i++) { const a = q() * 6.28, b = q() * 2 - .5, at = q() * .14, u = Math.max(0, Math.min(1, (p - at) / (.62 + q() * .2))), d = (1 - (1 - u) ** 3) * (.55 + q() * .75) * s, r = (.55 + q() * .55) * s * Math.min(1, u * 7) * Math.sqrt(1 - u); if (r > .02) g.f('esf', cores[i % 5], x + Math.cos(a) * d, y + b * d * .7 + u * .55, z + Math.sin(a) * d * .55, r, r, r, 1, .38, .3); }
    for (let i = 0; i < 18; i++) { const a = q() * 6.28, v = 1.6 + q() * 2.4, h = 2.4 + q() * 3, T = p * 2; g.guarda().vai(x + Math.cos(a) * v * T * s, Math.max(.06, y + h * T - 4.6 * T * T), z + Math.sin(a) * v * T * .5 * s).rx(p * 20 + i).f('caixa', cacos[i & 1], 0, 0, 0, .2, .14, .16).volta(); }
  }
  /* festa na chácara em volta de uma praça larg×prof: barracas, árvores, varal, caixotes */
  function festa(g, L, P, t, o = {}) {
    const m = L / 2, f = -1.25 - (o.fundo || 0);
    barraca(g, m - 1.75, f - .55, 1.15, .12); barraca(g, m + 1.75, f - .55, 1.15, -.12); arvore(g, m - 4.3, f - 1.1, 1.35, 1); arvore(g, m + 4.4, f - .9, 1.45, 2.4); arvore(g, m, f - 3.3, 1.7, .4); arvore(g, m - 6.8, f - 3, 1.7); arvore(g, m + 7, f - 3.2, 1.8, 2);
    mastro(g, m - 3.4, f + .75, 2.9); mastro(g, m + 3.4, f + .75, 2.9); varal(g, m - 3.4, m + 3.4, 2.8, f + .75, t, 13, .55); varal(g, m - 3.4, m - 5.2, 2.8, f + .75, t, 7, .4, P + 1); varal(g, m + 3.4, m + 5.2, 2.8, f + .75, t, 7, .4, P + 1);
    caixote(g, -.75, .25, .95, .5); caixote(g, L + .75, .1, .95, -.4); feno(g, -1.0, P * .62, 0, 1.2); feno(g, L + 1.05, P * .7, 0, 1.9); arbusto(g, -1.6, P + 1.1, 1.1); arbusto(g, L + 1.5, P + 1.4, 1.2, 2); arbusto(g, m - .4, P + 3.1, 1.1, 1); arvore(g, L + 2.6, P + 3.4, 1.2, 1); arvore(g, -2.6, P + 3.8, 1.2, 3); galinha(g, L + .5, P + 1.9, t * .5);
    cerca(g, m - 8, m - 3.5, f - 1.9); cerca(g, m + 3.5, m + 8, f - 1.9);
  }
  /* galpão de madeira: parede de tábuas ao fundo (z), varal com lampiões e fardos em volta de um chão larg×prof */
  function luzes(g, x0, x1, y, z, t, n = 6) { varal(g, x0, x1, y, z, t, Math.round((x1 - x0) * 1.7), .5); for (let i = 1; i < n; i++) { const a = i / n; g.guarda().vai(x0 + (x1 - x0) * a, y - Math.sin(a * PI) * .5, z + .02).rz(Math.sin(t / 700 + i) * .06).esc(1.25).m('lampiao').volta(); } }
  function parede(g, L, z) { for (let k = -8, x; (x = L / 2 + k * .9) < L / 2 + 8; k++) g.f('caixa', k & 1 ? '#9a5a30' : '#8a4d28', x, 2.4, z, .88, 4.9, .14); for (const y of [.5, 2.6, 4.6]) g.f('caixa', '#6b3a1e', L / 2, y, z + .12, 16, .26, .12); }
  function galpao(g, L, P, t, o = {}) {
    const z = -2.5 - (o.fundo || 0), y = o.y || 3.2; parede(g, L, z); luzes(g, L / 2 - 4, L / 2 + 4, y, z + 1, t);
    feno(g, -.6, z + 1.1, 0, .3); feno(g, -.3, z + 1, .65, -.2); caixote(g, L + .4, z + 1.3, 1.15, -.3); feno(g, L + 1.7, z + 1.1, 0, -.4); feno(g, -1.3, P * .7, 0, 1.2); caixote(g, L + 1.25, P * .75, 1.1, .4);
  }
  return { gente, batata, panela, kart, arvore, arbusto, barraca, caixote, feijao, tampa, feno, lama, galinha, caixa, turbo, chegada, mesa, degrau, varal, mastro, cerca, confete, fumaca, explosao, festa, galpao, luzes, sombra, acaso, chama };
})();
