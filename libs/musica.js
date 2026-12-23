/* Trilha gravada: baixa só a faixa do momento, em repetição. Créditos em CREDITOS (licença CC BY 4.0). */
const CREDITOS = { autor: 'Kevin MacLeod', site: 'incompetech.com', licenca: 'Creative Commons Atribuição 4.0', faixas: ['Monkeys Spinning Monkeys', 'Sneaky Snitch', 'Hyperfun', 'Pixel Peeker Polka - faster'] };
const Musica = (() => {
  const pasta = new URL('../musica/', document.currentScript.src).href;
  const FAIXA = { festa: 'saguao', bomba: 'bomba', panela: 'panela', corrida: 'corrida' };
  return function (ac, alvo = -25) {
    const geral = ac.createGain(); geral.connect(ac.destination);
    const pronta = {}, tentou = {}; let nome = '', toca = null, vel = 1;
    async function carrega(k) {
      const r = await fetch(pasta + FAIXA[k] + '.mp3'); if (!r.ok) throw Error('música ' + r.status);
      const dados = await r.arrayBuffer(), b = await new Promise((ok, erro) => ac.decodeAudioData(dados, ok, erro));
      // tira o silêncio das pontas, para a repetição emendar
      const d = b.getChannelData(0); let a = 0, z = d.length - 1; while (a < z && Math.abs(d[a]) < .004) a++; while (z > a && Math.abs(d[z]) < .004) z--;
      let q = 0; for (let i = a; i < z; i += 7) q += d[i] * d[i];
      const media = 10 * Math.log10(q * 7 / Math.max(1, z - a) + 1e-9); // cada faixa foi gravada em um volume; aqui todas saem iguais
      return { b, v: Math.min(1.3, 10 ** ((alvo - media) / 20)), a: a / b.sampleRate, z: Math.min(b.duration, z / b.sampleRate + .35) };
    }
    function para() { if (!toca) return; const { s, g } = toca, t = ac.currentTime; toca = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .12); s.stop(t + .8); s.onended = () => g.disconnect(); }
    function comeca(k) {
      const m = pronta[k], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime;
      s.buffer = m.b; s.loop = true; s.loopStart = m.a; s.loopEnd = m.z; s.playbackRate.value = vel; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(m.v, t + .25);
      s.connect(g).connect(geral); s.start(t, m.a); toca = { s, g };
    }
    return {
      get tema() { return nome; }, get tocando() { return !!toca; },
      /* k = '' silencia; v acelera aos poucos (a batata perto de explodir) */
      toca(k, v = 1) {
        if (v !== vel) { vel = v; toca?.s.playbackRate.setTargetAtTime(v, ac.currentTime, .4); }
        if (k !== nome) { para(); nome = k; }
        if (!k || toca) return;
        if (pronta[k]) return comeca(k);
        if (tentou[k] > Date.now() - 15000) return; tentou[k] = Date.now();
        carrega(k).then(m => { for (const x in pronta) if (x !== 'festa' && x !== nome) delete pronta[x]; pronta[k] = m; if (nome === k && !toca) comeca(k); }).catch(e => console.warn('sem música:', e.message));
      },
    };
  };
})();
