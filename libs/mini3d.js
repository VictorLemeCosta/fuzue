/* Mini3D: desenhista WebGL mínimo do Fuzuê (sem dependências).
   Formas simples (caixa arredondada, esfera, cilindro, cone, disco) com luz suave.
   A câmera olha de cima, inclinada, e se ajusta sozinha para a cena caber na tela. */
window.Mini3D = function (canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: false });
  if (!gl) return null;

  const VS = `attribute vec3 p;attribute vec3 n;attribute vec3 c;uniform mat4 V,M;uniform vec3 I,K;varying vec3 vn,vc;
    void main(){vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*(n*I);vc=c*K;gl_Position=V*(M*vec4(p,1.));}`;
  const FS = `precision mediump float;varying vec3 vn,vc;uniform float A,E;
    void main(){vec3 n=normalize(vn);float d=dot(n,vec3(-.40,.80,.45));
    float l=mix(.58,1.06,smoothstep(-.25,.95,d));vec3 t=mix(vec3(.90,.88,1.05),vec3(1.03,1.,.95),smoothstep(0.,.8,d));
    gl_FragColor=vec4(mix(vc*l*t,vc,E),A);}`;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const pg = gl.createProgram();
  gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS));
  ['p', 'n', 'c'].forEach((a, i) => gl.bindAttribLocation(pg, i, a));
  gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('Mini3D', gl.getProgramInfoLog(pg)); return null; }
  gl.useProgram(pg);
  const U = {}; ['V', 'M', 'I', 'K', 'A', 'E'].forEach(u => U[u] = gl.getUniformLocation(pg, u));

  /* ---- formas ---- */
  const malha = (P, N, X) => ({ P, N, X });
  function caixa(r) { // cubo de lado 1 com cantos arredondados
    const P = [], N = [], X = [], g = [-.5, -.5 + r, .5 - r, .5], k = .5 - r;
    for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
      const b = P.length / 3;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const v = [0, 0, 0]; v[e] = s * .5; v[(e + 1) % 3] = g[i] * s; v[(e + 2) % 3] = g[j];
        const c = v.map(q => Math.max(-k, Math.min(k, q))), d = v.map((q, m) => q - c[m]), t = Math.hypot(...d) || 1;
        d.forEach((q, m) => { N.push(q / t); P.push(c[m] + q / t * r); });
      }
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = b + i * 4 + j; X.push(a, a + 4, a + 5, a, a + 5, a + 1); }
    }
    return malha(P, N, X);
  }
  function esfera(a, b) {
    const P = [], N = [], X = [];
    for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) {
      const t = i / b * Math.PI, f = j / a * 2 * Math.PI, v = [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)];
      N.push(...v); P.push(...v.map(q => q * .5));
    }
    for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const k = i * (a + 1) + j; X.push(k, k + a + 1, k + a + 2, k, k + a + 2, k + 1); }
    return malha(P, N, X);
  }
  function cilindro(a, topo) { // base com raio .5, topo com raio .5*topo, altura 1
    const P = [], N = [], X = [], ny = (1 - topo) * .5;
    for (let j = 0; j <= a; j++) {
      const f = j / a * 2 * Math.PI, s = Math.sin(f), c = Math.cos(f), h = Math.hypot(1, ny);
      P.push(s * .5, -.5, c * .5, s * .5 * topo, .5, c * .5 * topo); N.push(s / h, ny / h, c / h, s / h, ny / h, c / h);
      if (j < a) { const k = j * 2; X.push(k, k + 2, k + 3, k, k + 3, k + 1); }
    }
    for (const y of [-1, 1]) {
      const r = y > 0 ? topo : 1; if (!r) continue;
      const b = P.length / 3; P.push(0, y * .5, 0); N.push(0, y, 0);
      for (let j = 0; j <= a; j++) { const f = j / a * 2 * Math.PI * y; P.push(Math.sin(f) * .5 * r, y * .5, Math.cos(f) * .5 * r); N.push(0, y, 0); if (j < a) X.push(b, b + 1 + j, b + 2 + j); }
    }
    return malha(P, N, X);
  }
  const F = { caixa: caixa(.09), esf: esfera(14, 10), cil: cilindro(18, 1), tronco: cilindro(16, .72), cone: cilindro(12, 0), cubo: caixa(.0001) };
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const sobe = (m, cor) => ({ p: buf(gl.ARRAY_BUFFER, new Float32Array(m.P)), n: buf(gl.ARRAY_BUFFER, new Float32Array(m.N)), c: cor ? buf(gl.ARRAY_BUFFER, new Float32Array(m.C)) : null, x: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.X)), q: m.X.length });
  const G = {}; for (const k in F) G[k] = sobe(F[k]);

  /* ---- matrizes: só rotação, translação e escala uniforme na pilha ---- */
  let M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], V = null, grav = null, atual = null, cam = null;
  const pilha = [], memo = {};
  const cor = h => memo[h] ??= [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const gira = (a, i, j) => { const c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 3; k++) { const x = M[i * 4 + k], y = M[j * 4 + k]; M[i * 4 + k] = x * c + y * s; M[j * 4 + k] = y * c - x * s; } };
  function liga(g) {
    if (atual === g) return; atual = g;
    gl.bindBuffer(gl.ARRAY_BUFFER, g.p); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.n); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
    if (g.c) { gl.enableVertexAttribArray(2); gl.bindBuffer(gl.ARRAY_BUFFER, g.c); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0); }
    else { gl.disableVertexAttribArray(2); gl.vertexAttrib3f(2, 1, 1, 1); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.x);
  }
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
  gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const R = {
    gl,
    perdido: () => gl.isContextLost(),
    fecha() { try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } },
    guarda() { pilha.push(M.slice()); return R; },
    volta() { M = pilha.pop(); return R; },
    vai(x, y, z) { for (let k = 0; k < 3; k++) M[12 + k] += M[k] * x + M[4 + k] * y + M[8 + k] * z; return R; },
    rx(a) { gira(a, 1, 2); return R; }, ry(a) { gira(a, 2, 0); return R; }, rz(a) { gira(a, 0, 1); return R; },
    esc(s) { for (let k = 0; k < 12; k++) M[k] *= s; return R; },
    /* desenha uma forma centrada em (x,y,z), com lados (sx,sy,sz) */
    f(k, h, x, y, z, sx, sy, sz, alfa = 1, brilho = 0) {
      const m = M.slice(); for (let q = 0; q < 3; q++) { m[12 + q] += M[q] * x + M[4 + q] * y + M[8 + q] * z; m[q] *= sx; m[4 + q] *= sy; m[8 + q] *= sz; }
      const I = [1 / (sx * sx), 1 / (sy * sy), 1 / (sz * sz)], c = cor(h);
      if (grav) {
        const g = F[k]; let l = grav[grav.length - 1];
        if (!l || l.P.length / 3 + g.P.length / 3 > 65000) grav.push(l = { P: [], N: [], C: [], X: [] });
        const b = l.P.length / 3;
        for (let i = 0; i < g.P.length; i += 3) {
          const [px, py, pz] = [g.P[i], g.P[i + 1], g.P[i + 2]], [nx, ny, nz] = [g.N[i] * I[0], g.N[i + 1] * I[1], g.N[i + 2] * I[2]];
          const n = [0, 1, 2].map(q => m[q] * nx + m[4 + q] * ny + m[8 + q] * nz), t = Math.hypot(...n) || 1;
          for (let q = 0; q < 3; q++) { l.P.push(m[q] * px + m[4 + q] * py + m[8 + q] * pz + m[12 + q]); l.N.push(n[q] / t); l.C.push(c[q]); }
        }
        for (const i of g.X) l.X.push(b + i);
        return R;
      }
      const g = G[k]; liga(g);
      gl.uniformMatrix4fv(U.M, false, m); gl.uniform3fv(U.I, I); gl.uniform3fv(U.K, c); gl.uniform1f(U.A, alfa); gl.uniform1f(U.E, brilho);
      if (alfa < 1) { gl.enable(gl.BLEND); gl.depthMask(false); }
      gl.drawElements(gl.TRIANGLES, g.q, gl.UNSIGNED_SHORT, 0);
      if (alfa < 1) { gl.disable(gl.BLEND); gl.depthMask(true); }
      return R;
    },
    /* grava o cenário parado numa malha só (uma chamada por quadro) */
    grava(fn) { grav = []; fn(R); const l = grav.map(m => sobe(m, true)); grav = null; atual = null; return l; },
    cena(l) {
      for (const g of l) { liga(g); gl.uniformMatrix4fv(U.M, false, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); gl.uniform3f(U.I, 1, 1, 1); gl.uniform3f(U.K, 1, 1, 1); gl.uniform1f(U.A, 1); gl.uniform1f(U.E, 0); gl.drawElements(gl.TRIANGLES, g.q, gl.UNSIGNED_SHORT, 0); }
    },
    /* enquadra o retângulo larg×prof (altura alt) na área livre da tela, em pixels */
    camera(w, h, area, larg, prof, alt, ang = 1) {
      const F0 = 3.4, ca = Math.cos(ang), sa = Math.sin(ang), asp = w / h, tx = larg / 2, tz = prof / 2;
      const pr = (D, x, y, z) => { const W = D - (y * sa + (z - tz) * ca); return [F0 * (x - tx) / asp / W, F0 * (y * ca - (z - tz) * sa) / W]; };
      const lw = (area.r - area.l) / w * 2, lh = (area.b - area.t) / h * 2; let D = 5, b;
      for (; D < 90; D *= 1.02) {
        const c = []; for (const x of [0, larg]) for (const z of [0, prof]) for (const y of [0, alt]) c.push(pr(D, x, y, z));
        const X = c.map(q => q[0]), Y = c.map(q => q[1]); b = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
        if (b[1] - b[0] <= lw && b[3] - b[2] <= lh) break;
      }
      const ox = (area.l + area.r) / w - 1 - (b[0] + b[1]) / 2, oy = 1 - (area.t + area.b) / h - (b[2] + b[3]) / 2;
      const n = 1, f = 200, A = (f + n) / (f - n), B = -2 * f * n / (f - n), C = D + tz * ca; // w = C - y*sa - z*ca
      V = [F0 / asp, 0, 0, 0,
        -ox * sa, F0 * ca - oy * sa, -A * sa, -sa,
        -ox * ca, -F0 * sa - oy * ca, -A * ca, -ca,
        -F0 * tx / asp + ox * C, F0 * tz * sa + oy * C, A * C + B, C];
      cam = { w, h };
    },
    /* ponto do mundo para pixels da tela; e = pixels por unidade ali */
    tela(x, y, z) {
      const q = i => V[i] * x + V[4 + i] * y + V[8 + i] * z + V[12 + i], W = q(3);
      return { x: (q(0) / W + 1) / 2 * cam.w, y: (1 - q(1) / W) / 2 * cam.h, e: V[0] / W * cam.w / 2 };
    },
    comeca(ceu) {
      gl.viewport(0, 0, canvas.width, canvas.height); const c = cor(ceu); gl.clearColor(c[0], c[1], c[2], 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniformMatrix4fv(U.V, false, V); atual = null;
    }
  };
  return R;
};
