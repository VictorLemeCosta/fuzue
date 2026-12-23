/* Trilha original do Fuzuê, tocada por sintetizador no próprio aparelho: nenhum arquivo de áudio.
   Cada tema é uma lista de compassos de 16 passos: nota toca, "." segura a anterior, "_" cala. */
const Musica = (() => {
  const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const TEMAS = {
    /* baião para o galpão: sanfona, zabumba e triângulo */
    festa: { bpm: 104, voz: 'sanfona', base: 'baiao', ac: 'G C G D G C D G Em Am D G C G D G', mel: `
      B4 . D5 . . B4 . A4 G4 . . . _ . B4 C5 | E5 . . D5 . . C5 . E5 . . . _ . _ . | D5 . B4 . . G4 . A4 B4 . . . _ . A4 G4 | A4 . . B4 . . C5 . A4 . . . _ . _ .
    | B4 . D5 . . B4 . D5 G5 . . . _ . F5 E5 | E5 . . F5 . . E5 . C5 . . . _ . D5 C5 | A4 . C5 . . F#4 . A4 C5 . B4 . A4 . F#4 . | G4 . . . B4 . D5 . G5 . . . _ . _ .
    | E5 E5 . D5 . B4 . . G4 . B4 . D5 . B4 . | C5 C5 . B4 . A4 . . E4 . A4 . C5 . E5 . | D5 D5 . C5 . A4 . . F#4 . A4 . C5 . A4 . | B4 . . A4 . . G4 . D5 . . . _ . _ .
    | E5 . G5 . . E5 . D5 C5 . . . E5 . D5 . | B4 . D5 . . B4 . A4 G4 . . . B4 . G4 . | A4 . . B4 . C5 . A4 F#4 . A4 . D5 . C5 . | B4 . A4 . G4 . . . G4 . . . _ . _ .` },
    /* suspense na ponta dos pés; o jogo acelera conforme o pavio queima */
    bomba: { bpm: 112, voz: 'pizz', base: 'relogio', ac: 'Am Am Dm E Am F Dm E', mel: `
      A4 _ C5 _ E5 _ D#5 E5 _ _ C5 _ A4 _ _ _ | A4 _ C5 _ E5 _ F5 E5 _ _ C5 _ B4 _ _ _ | D5 _ F5 _ A5 _ G#5 A5 _ _ F5 _ D5 _ _ _ | E5 _ D5 _ C5 _ B4 _ G#4 _ B4 _ E5 _ _ _
    | A4 A4 _ C5 _ E5 _ A5 _ G5 _ E5 C5 _ _ _ | F5 F5 _ E5 _ C5 _ A4 _ C5 _ F5 _ _ _ _ | D5 _ D5 F5 _ D5 _ A4 _ D5 _ F5 E5 _ D5 _ | E5 _ G#4 _ B4 _ E5 _ D5 _ B4 _ G#4 _ _ _` },
    /* a nave: notas em cascata e um sino distante */
    nave: { bpm: 120, voz: 'sino', base: 'cascata', ac: 'Dm Bb F C Dm Bb Gm A', mel: `
      A5 . . . . . F5 . . . . . E5 . . . | D5 . . . . . F5 . . . . . _ . . . | C6 . . . . . A5 . . . . . G5 . . . | E5 . . . . . G5 . . . . . _ . . .
    | A5 . . . . . F5 . . . . . D5 . . . | D5 . . . F5 . . . Bb5 . . . A5 . . . | G5 . . . Bb5 . . . D5 . . . G5 . . . | E5 . . . C#5 . . . A5 . . . _ . . .` },
    /* galope da corrida */
    corrida: { bpm: 148, voz: 'sanfona', base: 'galope', ac: 'A A D E F#m D E A', mel: `
      A4 . C#5 E5 . E5 . C#5 A4 . C#5 E5 . . _ . | A5 . E5 . . C#5 . E5 F#5 . E5 . C#5 . _ . | D5 . F#5 A5 . A5 . F#5 D5 . F#5 A5 . . _ . | G#5 . E5 . . B4 . E5 G#5 . B5 . G#5 . E5 .
    | F#5 . A5 . . F#5 . E5 C#5 . E5 . F#5 . _ . | D5 . F#5 . . A5 . F#5 E5 . D5 . F#5 . _ . | E5 . G#5 . . B5 . G#5 E5 . F#5 . G#5 . B5 . | A5 . . E5 . . C#5 . A4 . . . _ . _ .` },
  };
  for (const k in TEMAS) {
    const T = TEMAS[k], p = T.mel.split('|').join(' ').trim().split(/\s+/); T.n = p.length;
    T.ac = T.ac.split(' ').map(a => { const m = /^([A-G][#b]?)(m)?$/.exec(a), r = midi(m[1] + '3'); return [r, r + (m[2] ? 3 : 4), r + 7]; });
    if (T.n !== T.ac.length * 16) throw Error('tema ' + k + ': ' + T.n);
    T.mel = p.map((x, i) => { if (x === '.' || x === '_') return null; let d = 1; while (p[i + d] === '.') d++; return [hz(midi(x)), d]; });
  }
  return function (ac) {
    const geral = ac.createGain(), comp = ac.createDynamicsCompressor(); geral.gain.value = .5; geral.connect(comp).connect(ac.destination);
    const ru = ac.createBuffer(1, ac.sampleRate * .3 | 0, ac.sampleRate), rd = ru.getChannelData(0); for (let i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
    let sai = null, nome = '', passo = 0, prox = 0, vel = 1, rel = 0;
    const env = (t, a, d, v, para) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(para || sai); return g; };
    const osc = (tp, f, t, d, g, f2, cents) => { const o = ac.createOscillator(); o.type = tp; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); if (cents) o.detune.value = cents; o.connect(g); o.start(t); o.stop(t + d + .02); };
    const filtro = (tp, f, q) => { const b = ac.createBiquadFilter(); b.type = tp; b.frequency.value = f; if (q) b.Q.value = q; b.connect(sai); return b; };
    const ruido = (t, d, v, tp, f) => { const s = ac.createBufferSource(); s.buffer = ru; s.connect(env(t, .002, d, v, filtro(tp, f))); s.start(t); s.stop(t + d + .02); };
    const VOZ = {
      sanfona(f, t, d) { const g = ac.createGain(), b = filtro('lowpass', 2300); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.13, t + .02); g.gain.setValueAtTime(.12, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d); g.connect(b); osc('sawtooth', f, t, d, g, 0, -7); osc('sawtooth', f, t, d, g, 0, 8); },
      pizz(f, t) { const g = env(t, .004, .2, .3); osc('triangle', f, t, .2, g); osc('sine', f * 2, t, .1, g); },
      sino(f, t, d) { const n = Math.max(.7, d * 1.2); osc('sine', f, t, n, env(t, .01, n, .17)); osc('sine', f * 3, t, n * .4, env(t, .004, n * .4, .035)); },
    };
    const baixo = (m, t, d, v = .34) => osc('triangle', hz(m), t, d, env(t, .008, d, v));
    const zabumba = (t, v = .5) => osc('sine', 125, t, .2, env(t, .003, .2, v), 52);
    const estalo = t => ruido(t, .06, .16, 'highpass', 1800), tri = (t, d, v) => ruido(t, d, v, 'highpass', 7500);
    const fole = (c, t, d) => { const g = env(t, .012, d, .05, filtro('lowpass', 1700)); c.forEach(m => osc('sawtooth', hz(m + 12), t, d, g)); };
    const BASE = {
      baiao(i, t, s, c) { const b = i % 8; if (b === 0 || b === 3) { zabumba(t, b ? .36 : .5); baixo(c[0] - 12 + (b && i % 16 > 7 ? 7 : 0), t, s * 2.6); } if (b === 6) { estalo(t); baixo(c[2] - 12, t, s * 1.6, .22); } if (b === 2 || b === 6) fole(c, t, s * 1.5); if (i % 2 === 0) tri(t, i % 4 === 2 ? .16 : .04, i % 4 === 2 ? .075 : .05); },
      galope(i, t, s, c) { const b = i % 4; if (b === 0) { zabumba(t, i % 8 ? .36 : .5); baixo(c[i % 8 ? 2 : 0] - 12, t, s * 1.8); } if (b === 2) { fole(c, t, s * 1.3); estalo(t); } if (b !== 1) tri(t, b === 2 ? .1 : .035, b === 2 ? .07 : .045); },
      relogio(i, t, s, c) { const b = i % 8; if (i % 4 === 0) { const f = i % 8 ? 780 : 1050; osc('sine', f, t, .05, env(t, .001, .05, .2)); } if (b === 0 || b === 6) baixo(c[0] - 12, t, s * 1.5, .32); if (b === 4) baixo(c[2] - 12, t, s * 1.5, .26); if (i % 16 === 14) estalo(t); },
      cascata(i, t, s, c) { const m = [c[0], c[2], c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12, c[0] + 12, c[2]][i % 8]; osc('square', hz(m), t, s * 1.4, env(t, .004, s * 1.4, .045, filtro('lowpass', 1500))); if (i % 8 === 0) baixo(c[0] - 12, t, s * 7, .28); if (i % 8 === 4) tri(t, .05, .05); if (i % 16 === 0) zabumba(t, .28); },
    };
    const tocaPasso = t => { const T = TEMAS[nome], i = passo % T.n, s = 15 / (T.bpm * vel), m = T.mel[i]; if (m) VOZ[T.voz](m[0], t, m[1] * s * .94); BASE[T.base](i, t, s, T.ac[i >> 4]); passo++; return s; };
    const anda = ate => { while (nome && prox < ate) prox += tocaPasso(prox); };
    const pulso = () => { if (ac.state !== 'running') return; const t = ac.currentTime; if (prox < t - .05) prox = t + .05; anda(t + .4); };
    return {
      get tema() { return nome; },
      /* troca de tema com uma passagem curta; '' silencia */
      toca(k, v = 1) { vel = v; if (k === nome) return; const t = ac.currentTime; if (sai) { const g = sai; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .09); setTimeout(() => g.disconnect(), 900); sai = null; } clearInterval(rel); nome = k; passo = 0; if (!k) return; sai = ac.createGain(); sai.connect(geral); prox = t + .12; rel = setInterval(pulso, 90); pulso(); },
      /* para conferir sem caixa de som: agenda tudo de uma vez em um OfflineAudioContext */
      agenda(k, seg, v = 1) { vel = v; nome = k; passo = 0; prox = .05; sai = ac.createGain(); sai.connect(geral); anda(seg); },
    };
  };
})();
