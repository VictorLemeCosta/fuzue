/* Mini3D: desenhista WebGL do Fuzuê, sem dependências.
   Luz quente de fim de tarde, sombra projetada, brilho de massinha e chão pintado por código.
   Desenha os modelos esculpidos de libs/modelos.js e formas simples (caixa, esfera, cilindro, cone).
   Uso por quadro: camera(...) quando a tela muda; comeca(ambiente); f()/m() para cada peça; fim(). */
window.Mini3D = function (canvas, op = {}) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: !!op.vazio, premultipliedAlpha: false, preserveDrawingBuffer: !!op.guarda });
  if (!gl) return null;
  const NEUTRA = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], LUZ = (() => { const v = [-.50, .78, .46], t = Math.hypot(...v); return v.map(x => x / t); })();

  /* ---- programas ---- */
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec4 c;attribute float w;uniform mat4 V,M,S;uniform vec3 I,K;uniform float Rs;varying vec3 vn,vc,vp,vs;varying float va;
    void main(){vn=mat3(M[0].xyz,M[1].xyz,M[2].xyz)*(n*I);vc=c.rgb*mix(vec3(1.),K,w);va=c.a;vec4 q=M*vec4(p,1.);vp=q.xyz;vs=(S*vec4(q.xyz+normalize(vn)*Rs,1.)).xyz*.5+.5;gl_Position=V*q;}`;
  const COMUM = `precision highp float;uniform vec3 O,Nv;uniform vec2 Nd;uniform float Q;uniform sampler2D Z;
    float un(vec4 r){return dot(r,vec4(1.,1./255.,1./65025.,1./16581375.));}
    /* sombra: nove amostras com peso contínuo, para a borda sair lisa em vez de serrilhada */
    float am(vec3 s,vec2 d){return step(s.z,un(texture2D(Z,(floor(s.xy*1024.)+.5+d)/1024.)));}
    float som(vec3 s,float nl){if(Q<.5||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;s.z-=.0012;s.xy-=.5/1024.;vec2 f=fract(s.xy*1024.),g=1.-f;
      float r=g.x*g.y*am(s,vec2(-1.))+g.y*am(s,vec2(0.,-1.))+f.x*g.y*am(s,vec2(1.,-1.))+g.x*am(s,vec2(-1.,0.))+am(s,vec2(0.))+f.x*am(s,vec2(1.,0.))+g.x*f.y*am(s,vec2(-1.,1.))+f.y*am(s,vec2(0.,1.))+f.x*f.y*am(s,vec2(1.));
      vec2 e=min(s.xy,1.-s.xy);return mix(1.,r*.25,smoothstep(.01,.07,min(e.x,e.y)))*smoothstep(-.12,.22,nl);}
    vec3 luz(vec3 cor,vec3 n,vec3 p,float ao,float sh,float br){vec3 L=vec3(${LUZ.map(x => x.toFixed(4))}),v=normalize(O-p),a=pow(cor,vec3(2.2));float nl=dot(n,L),nv=max(dot(n,v),0.);
      float d=max(nl*.88+.12,0.)*mix(sh,1.,.06);vec3 c=a*vec3(2.85,2.22,1.50)*d;
      c+=a*mix(vec3(.46,.27,.20),vec3(.46,.56,.86),n.y*.5+.5)*ao*.92;c+=a*vec3(.42,.10,.03)*smoothstep(.45,0.,abs(nl-.08))*ao*.55;
      vec3 h=normalize(L+v);c+=vec3(1.,.9,.72)*(pow(max(dot(n,h),0.),26.)*.17+pow(max(dot(n,h),0.),120.)*.35)*sh*br;
      c+=mix(a,vec3(1.,.86,.66),.4)*pow(1.-nv,3.2)*(.30+.55*max(n.y,0.))*ao*br;
      float f=smoothstep(Nd.x,Nd.y,length(O-p));
      c*=.56;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,1.04);return mix(pow(clamp(c,0.,1.),vec3(1./2.2)),Nv,f);}`;
  const FS = COMUM + `varying vec3 vn,vc,vp,vs;varying float va;uniform float A,E,G;
    void main(){vec3 n=normalize(vn);float s=som(vs,dot(n,vec3(${LUZ.map(x => x.toFixed(4))})));gl_FragColor=vec4(mix(luz(vc,n,vp,va,s,G),vc,E),A);}`;
  /* chão: 0 grama, 1 paralelepípedo, 2 tábuas, 3 terra, 4 metal; praça redonda de outro tipo por cima */
  const CVS = `attribute vec3 p;uniform mat4 V,S;uniform vec4 D;varying vec3 vp,vs;void main(){vec4 q=vec4(p.x*D.x+D.z,D.y,p.y*D.x+D.w,1.);vp=q.xyz;vs=(S*q).xyz*.5+.5;gl_Position=V*q;}`;
  const CFS = `#extension GL_OES_standard_derivatives : enable
` + COMUM + `varying vec3 vp,vs;uniform vec4 P,Tk;uniform vec3 T;uniform vec2 Of;
    float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
    void piso(float t,vec2 u,out vec3 c,out vec3 n,out float ao){n=vec3(0.,1.,0.);ao=1.;float k=vn2(u*.55),m=vn2(u*2.3+7.);
      if(t<.5){float b=smoothstep(.47,.53,k*.75+m*.25);c=mix(vec3(.33,.52,.25),vec3(.47,.64,.29),b);vec2 g=u*3.4,i=floor(g);float r=h1(i);vec2 f=fract(g)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.5;
        if(r>.55){float d=min(min(length(f*vec2(3.6,1.)-vec2(0.,.02)),length((f+vec2(.10,.05))*vec2(3.2,1.1))),length((f-vec2(.10,-.05))*vec2(3.2,1.1)));c=mix(c,mix(vec3(.25,.43,.20),vec3(.60,.74,.36),step(.76,r)),smoothstep(.24,.16,d)*.8);}
        if(r<.045){float d=length(f);c=mix(c,r<.022?vec3(1.,.95,.86):vec3(1.,.78,.25),smoothstep(.15,.11,d));}n=normalize(vec3((m-.5)*.12,1.,(k-.5)*.12));}
      else if(t<1.5){u+=vec2(sin(u.y*1.7),sin(u.x*1.9))*.05;float r=floor(u.y/.36);vec2 q=vec2(u.x/.5+.5*mod(r,2.)+h1(vec2(r,1.))*.35,u.y/.36),i=floor(q);float id=h1(i+17.);vec2 f=(fract(q)-.5)*vec2(.5,.36);vec2 a=abs(f)-vec2(.155,.085)-.022*(id-.5);float d=length(max(a,0.))+min(max(a.x,a.y),0.)-.055;
        float e=smoothstep(.012,-.012,d);c=mix(vec3(.62,.53,.47),vec3(.80,.70,.60),id);c=mix(c,vec3(.58,.55,.62),step(.78,id));c*=.93+.13*m;c=mix(vec3(.37,.28,.25),c,e);n=normalize(vec3(f.x/.25,0.,f.y/.18)*smoothstep(-.075,-.005,d)*.62*e+vec3((h1(i)-.5)*.16,1.,(h1(i+5.)-.5)*.16));ao=mix(.45,1.,smoothstep(.014,-.045,d));}
      else if(t<2.5){float r=floor(u.x/.62);float l=2.6;vec2 i=vec2(r,floor(u.y/l+h1(vec2(r,3.))));float id=h1(i+2.);vec2 f=vec2(fract(u.x/.62)*.62,fract(u.y/l+h1(vec2(r,3.)))*l);float b=min(min(f.x,.62-f.x),min(f.y,l-f.y));float g=vn2(vec2(u.x*17.+id*30.,u.y*1.1+id*9.)),g2=vn2(vec2(u.x*5.+id*7.,u.y*.8));
        c=mix(vec3(.63,.38,.20),vec3(.80,.53,.29),id*.65+g*.28);c*=.90+.18*g2;float e=smoothstep(.006,.026,b);c=mix(vec3(.24,.12,.07),c,e);vec2 w=vec2(abs(f.x-.31)-.21,min(f.y,l-f.y)-.09);c=mix(c,vec3(.33,.20,.14),smoothstep(.026,.018,length(w)));n=normalize(vec3((smoothstep(.06,0.,.62-f.x)-smoothstep(.06,0.,f.x))*.55+(g-.5)*.16,1.,0.));ao=mix(.5,1.,smoothstep(0.,.05,b));}
      else if(t<3.5){c=mix(vec3(.74,.50,.30),vec3(.85,.62,.38),smoothstep(.35,.65,k*.6+m*.4));vec2 g=u*2.6,i=floor(g);vec2 f=fract(g)-.5-(vec2(h1(i+3.),h1(i+9.))-.5)*.6;float r=h1(i),d=length(f*vec2(1.,1.3))-.05-.07*h1(i+1.);if(r>.72)c=mix(c,mix(vec3(.62,.47,.38),vec3(.93,.80,.62),h1(i+4.)),smoothstep(.02,-.02,d));n=normalize(vec3((m-.5)*.25,1.,(k-.5)*.25));}
      else{vec2 q=u/1.1,i=floor(q),f=(fract(q)-.5)*1.1;float b=.55-max(abs(f.x),abs(f.y));c=mix(vec3(.42,.52,.63),vec3(.52,.62,.72),h1(i));c*=.94+.1*m;c=mix(vec3(.16,.21,.29),c,smoothstep(.012,.03,b));float d=length(abs(f)-.44);c=mix(c,vec3(.78,.84,.90),smoothstep(.045,.03,d));ao=mix(.5,1.,smoothstep(0.,.06,b));}}
    /* longe da câmera o desenho do piso vira a cor média: nada cintila */
    void longe(float t,float w,inout vec3 c,inout vec3 n,inout float ao){float k=t<.5?smoothstep(.05,.16,w):t<3.5&&t>2.5?smoothstep(.06,.2,w):smoothstep(.035,.14,w);c=mix(c,t<.5?vec3(.40,.58,.27):t<1.5?vec3(.64,.54,.47):t<2.5?vec3(.68,.43,.23):t<3.5?vec3(.80,.56,.34):vec3(.45,.55,.65),k);n=mix(n,vec3(0.,1.,0.),k);ao=mix(ao,.92,k);}
    void main(){vec3 c,n;float ao;vec2 u=vp.xz+Of;vec2 dw=fwidth(vp.xz);float w=max(dw.x,dw.y);piso(T.x,u,c,n,ao);longe(T.x,w,c,n,ao);
      if(T.y>=0.){float a=atan(vp.x-P.x,vp.z-P.y),d=length((vp.xz-P.xy)/vec2(1.,P.w))-P.z-.10*sin(a*7.)-.07*sin(a*11.+2.);if(d<.16){vec3 c2,n2;float o2;piso(T.y,u,c2,n2,o2);longe(T.y,w,c2,n2,o2);float e=smoothstep(.16,.10,d);c=mix(c,c2,e);n=mix(n,n2,e);ao=mix(ao,o2,e)*mix(.62,1.,smoothstep(0.,.10,abs(d-.12)));}}
      if(Tk.z>0.){float w=Tk.w-vp.z,x=vp.x-Tk.x-(w>0.?Tk.y*w*w:0.),d=abs(x)-Tk.z;if(d<.5){vec3 c2,n2;float o2;vec2 q=vec2(x,vp.z+Of.y);piso(3.,q,c2,n2,o2);float r=smoothstep(.16,.05,abs(abs(abs(x)-.0)-.34))+smoothstep(.16,.05,abs(abs(abs(x)-1.36)-.34));c2*=1.-.10*r*(.6+.4*vn2(q*vec2(4.,.7)));n2.y+=.0;
        float f=smoothstep(.055,.035,abs(abs(x)-.68))*step(.5,fract(q.y/2.2));c2=mix(c2,vec3(1.,.95,.84),f*(.75+.25*vn2(q*9.)));float e=smoothstep(.5,.3,d);c=mix(c,c2,e);n=mix(n,n2,e);ao=mix(ao,o2,e)*mix(1.,.72,smoothstep(.1,.0,abs(d-.02)));}}
      n=normalize(n);gl_FragColor=vec4(luz(c,n,vp,ao,som(vs,.8),.35),1.);}`;
  /* céu: 0 fim de tarde com nuvens, 1 espaço com estrelas */
  const SVS = `attribute vec3 p;varying vec2 u;void main(){u=p.xy*.5+.5;gl_Position=vec4(p.xy,.9999,1.);}`;
  const SFS = `precision highp float;varying vec2 u;uniform vec3 C1,C2;uniform vec4 X;float h1(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1.,0.)),f.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),f.x),f.y);}
    void main(){vec2 q=vec2(u.x*X.y,u.y);vec3 c=mix(C2,C1,smoothstep(X.z,1.,u.y));
      if(X.x>.5){vec2 w=q*2.4+vec2(X.w*.25,0.);float n=vn(w)*.6+vn(w*2.1+3.)*.3+vn(w*4.3)*.1;c=mix(c,vec3(.42,.20,.55),smoothstep(.45,.85,n)*.55);c=mix(c,vec3(.12,.42,.60),smoothstep(.5,.9,1.-n)*.35);
        for(float k=0.;k<3.;k++){vec2 g=q*(13.+k*8.)+vec2(X.w*(2.2-k*.6),k*3.);vec2 i=floor(g),f=fract(g)-.5-(vec2(h1(i),h1(i+7.))-.5)*.7;float r=h1(i+k*5.+2.);c+=vec3(1.,.94,.82)*smoothstep(.10*r,.02,length(f))*step(.62,r)*(1.-k*.22);}}
      else for(float k=0.;k<2.;k++){vec2 w=vec2(q.x*(1.5+k*.9)+X.w*(.018-k*.006)+k*3.7,(u.y-X.z)/(1.-X.z)*(3.2+k*1.2)+k*.35);float i=floor(w.y);w.x+=i*.47;float e=floor(w.x),r=h1(vec2(e,i+k*9.));if(r<.42||u.y<X.z)continue;vec2 f=fract(w)-vec2(.5,.36+.12*r);float s=.75+.35*r;f/=s;
          float d=min(min(length(f*vec2(1.,.95)-vec2(0.,.07))-.155,length(f-vec2(-.165,.0))-.105),min(length(f-vec2(.17,.01))-.120,length(f-vec2(.29,-.03))-.07));d=max(min(d,length(f-vec2(-.28,-.035))-.065),-f.y-.085);
          float o=smoothstep(.012,-.012,d)*(.95-k*.35);c=mix(c,mix(vec3(.93,.86,.84),vec3(1.,.98,.94),smoothstep(-.08,.08,f.y+.3*f.x*0.-.0)),o);}
      gl_FragColor=vec4(c,1.);}`;
  const ZVS = `attribute vec3 p;uniform mat4 S,M;varying float z;void main(){vec4 q=S*(M*vec4(p,1.));z=q.z*.5+.5;gl_Position=q;}`;
  const ZFS = `precision highp float;varying float z;void main(){vec4 e=fract(z*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
  const prog = (v, f) => {
    const g = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) console.warn('Mini3D', gl.getShaderInfoLog(x)); gl.attachShader(g, x); }
    ['p', 'n', 'c', 'w'].forEach((a, i) => gl.bindAttribLocation(g, i, a)); gl.linkProgram(g); if (!gl.getProgramParameter(g, gl.LINK_STATUS)) return null;
    const u = {}; for (let i = gl.getProgramParameter(g, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = gl.getActiveUniform(g, i).name; u[n] = gl.getUniformLocation(g, n); } return { g, u };
  };
  gl.getExtension('OES_standard_derivatives'); const PM = prog(VS, FS), PC = prog(CVS, CFS), PS = prog(SVS, SFS), PZ = prog(ZVS, ZFS); if (!PM || !PC || !PS || !PZ) return null;

  /* ---- formas simples ---- */
  function caixa(r) {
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
    return { P, N, X };
  }
  function esfera(a, b) {
    const P = [], N = [], X = [];
    for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const t = i / b * Math.PI, f = j / a * 2 * Math.PI, v = [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)]; N.push(...v); P.push(...v.map(q => q * .5)); }
    for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const k = i * (a + 1) + j; X.push(k, k + a + 1, k + a + 2, k, k + a + 2, k + 1); }
    return { P, N, X };
  }
  function cilindro(a, topo) {
    const P = [], N = [], X = [], ny = (1 - topo) * .5;
    for (let j = 0; j <= a; j++) { const f = j / a * 2 * Math.PI, s = Math.sin(f), c = Math.cos(f), h = Math.hypot(1, ny); P.push(s * .5, -.5, c * .5, s * .5 * topo, .5, c * .5 * topo); N.push(s / h, ny / h, c / h, s / h, ny / h, c / h); if (j < a) { const k = j * 2; X.push(k, k + 2, k + 3, k, k + 3, k + 1); } }
    for (const y of [-1, 1]) { const r = y > 0 ? topo : 1; if (!r) continue; const b = P.length / 3; P.push(0, y * .5, 0); N.push(0, y, 0); for (let j = 0; j <= a; j++) { const f = j / a * 2 * Math.PI * y; P.push(Math.sin(f) * .5 * r, y * .5, Math.cos(f) * .5 * r); N.push(0, y, 0); if (j < a) X.push(b, b + 1 + j, b + 2 + j); } }
    return { P, N, X };
  }
  const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
  const G = {}, F = { caixa: caixa(.09), esf: esfera(18, 12), cil: cilindro(26, 1), tronco: cilindro(20, .72), cone: cilindro(18, 0), cubo: caixa(.0001) };
  for (const k in F) { const m = F[k], n = m.P.length / 3, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { a[i * 6 + j] = m.P[i * 3 + j]; a[i * 6 + 3 + j] = m.N[i * 3 + j]; } G[k] = { b: buf(gl.ARRAY_BUFFER, a), x: buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.X)), q: m.X.length }; }
  const quad = buf(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]));

  /* ---- modelos esculpidos: abre uma vez e manda para a placa conforme o uso ---- */
  const MB = window.MODELOS && (Mini3D.abertos ??= abre(window.MODELOS)), mods = {};
  function modelo(k) {
    if (mods[k]) return mods[k]; const m = MB?.[k]; if (!m) return null;
    return mods[k] = { mod: 1, rosto: /^cab\d_/.test(k), s: m.s, b: buf(gl.ARRAY_BUFFER, m.v), x: buf(gl.ELEMENT_ARRAY_BUFFER, m.i), q: m.i.length };
  }

  /* ---- matrizes: rotação, translação e escala na pilha ---- */
  let raioS = 5, M = NEUTRA.slice(), V = null, S = null, olho = [0, 5, 9], atual = null, cam = null, lista = [], amb = {}, sombras = op.sombras !== false;
  const pilha = [], memo = {};
  const cor = h => memo[h] ??= (h.length === 4 ? [1, 2, 3].map(i => h[i] + h[i]) : [1, 3, 5].map(i => h.slice(i, i + 2))).map(x => parseInt(x, 16) / 255);
  const gira = (a, i, j) => { const c = Math.cos(a), s = Math.sin(a); for (let k = 0; k < 3; k++) { const x = M[i * 4 + k], y = M[j * 4 + k]; M[i * 4 + k] = x * c + y * s; M[j * 4 + k] = y * c - x * s; } };
  function liga(g, so) {
    if (atual === g) return; atual = g; gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.x);
    if (g.mod) { gl.vertexAttribPointer(0, 3, gl.SHORT, true, 16, 0); if (so) return; gl.vertexAttribPointer(1, 3, gl.BYTE, true, 16, 8); gl.enableVertexAttribArray(2); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12); gl.vertexAttribPointer(3, 1, gl.UNSIGNED_BYTE, true, 16, 6); }
    else { gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); if (so) return; gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.disableVertexAttribArray(2); gl.disableVertexAttribArray(3); gl.vertexAttrib4f(2, 1, 1, 1, 1); gl.vertexAttrib1f(3, 1); }
  }
  let zt = null, zf = null; const ZN = 1024;
  function mapa() {
    zt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, zt); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, ZN, ZN, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    zf = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, zf); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, zt, 0);
    const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, ZN, ZN); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) sombras = false; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /* vista ortográfica de quem está na luz, cobrindo o raio r em volta de (x,z) */
  function vistaLuz(x, z, r) {
    raioS = r;
    const f = LUZ, t = Math.hypot(f[0], f[2]), a = [f[2] / t, 0, -f[0] / t], b = [f[1] * a[2], f[2] * a[0] - f[0] * a[2], -f[1] * a[0]], q = (v, s) => [v[0] / s, v[1] / s, v[2] / s, -(v[0] * x + v[2] * z) / s], A = q(a, r), B = q(b, r), C = q(f, -(r + 7));
    S = [A[0], B[0], C[0], 0, A[1], B[1], C[1], 0, A[2], B[2], C[2], 0, A[3], B[3], C[3], 1];
  }

  const R = {
    gl, cor, temModelo: k => !!MB?.[k],
    perdido: () => gl.isContextLost(),
    fecha() { try { gl.getExtension('WEBGL_lose_context')?.loseContext(); } catch { } },
    sombras(l) { sombras = l; return R; }, temSombra: () => sombras,
    guarda() { pilha.push(M.slice()); return R; },
    volta() { M = pilha.pop(); return R; },
    vai(x, y, z) { for (let k = 0; k < 3; k++) M[12 + k] += M[k] * x + M[4 + k] * y + M[8 + k] * z; return R; },
    rx(a) { gira(a, 1, 2); return R; }, ry(a) { gira(a, 2, 0); return R; }, rz(a) { gira(a, 0, 1); return R; },
    esc(s, y = s, z = s) { for (let k = 0; k < 3; k++) { M[k] *= s; M[4 + k] *= y; M[8 + k] *= z; } return R; },
    /* forma simples centrada em (x,y,z), com lados (sx,sy,sz) */
    f(k, h, x, y, z, sx, sy, sz, alfa = 1, brilho = 0, liso = .7) {
      const m = M.slice(); for (let q = 0; q < 3; q++) { m[12 + q] += M[q] * x + M[4 + q] * y + M[8 + q] * z; m[q] *= sx; m[4 + q] *= sy; m[8 + q] *= sz; }
      lista.push({ g: G[k], m, h, a: alfa, e: brilho, l: liso }); return R;
    },
    /* modelo esculpido na posição atual; h pinta as partes tingíveis; sx=-1 espelha */
    m(k, h = '#ffffff', sx = 1, sy = 1, sz = 1, alfa = 1, liso = 1) {
      const g = modelo(k); if (!g) return R; const m = M.slice(), s = g.s; for (let q = 0; q < 3; q++) { m[q] *= sx * s; m[4 + q] *= sy * s; m[8 + q] *= sz * s; }
      lista.push({ g, m, h, a: alfa, e: 0, l: liso }); return R;
    },
    /* enquadra o retângulo larg×prof (altura alt) na área livre da tela, em pixels */
    camera(w, h, area, larg, prof, alt, ang = 1, raio) {
      const F0 = 3.4, ca = Math.cos(ang), sa = Math.sin(ang), asp = w / h, tx = larg / 2, tz = prof / 2;
      const pr = (D, x, y, z) => { const W = D - (y * sa + (z - tz) * ca); return [F0 * (x - tx) / asp / W, F0 * (y * ca - (z - tz) * sa) / W]; };
      const lw = (area.r - area.l) / w * 2, lh = (area.b - area.t) / h * 2; let D = 2.2, b;
      for (; D < 90; D *= 1.02) {
        const c = []; for (const x of [0, larg]) for (const z of [0, prof]) for (const y of [0, alt]) c.push(pr(D, x, y, z));
        const X = c.map(q => q[0]), Y = c.map(q => q[1]); b = [Math.min(...X), Math.max(...X), Math.min(...Y), Math.max(...Y)];
        if (b[1] - b[0] <= lw && b[3] - b[2] <= lh) break;
      }
      const ox = (area.l + area.r) / w - 1 - (b[0] + b[1]) / 2, oy = 1 - (area.t + area.b) / h - (b[2] + b[3]) / 2;
      const n = .4, f = 160, A = (f + n) / (f - n), B = -2 * f * n / (f - n), C = D + tz * ca;
      V = [F0 / asp, 0, 0, 0, -ox * sa, F0 * ca - oy * sa, -A * sa, -sa, -ox * ca, -F0 * sa - oy * ca, -A * ca, -ca, -F0 * tx / asp + ox * C, F0 * tz * sa + oy * C, A * C + B, C];
      cam = { w, h, D }; olho = [tx, D * sa, tz + D * ca]; vistaLuz(tx, tz, raio || Math.hypot(larg, prof) * .62 + alt * .7 + 1);
    },
    tela(x, y, z) {
      const q = i => V[i] * x + V[4 + i] * y + V[8 + i] * z + V[12 + i], W = q(3);
      return { x: (q(0) / W + 1) / 2 * cam.w, y: (1 - q(1) / W) / 2 * cam.h, e: V[0] / W * cam.w / 2 };
    },
    /* a = {ceu:[alto,baixo], espaco, chao, y, praca:[x,z,raio,tipo,achata], anda:[x,z], neblina:[perto,longe], horizonte, t} ou uma cor chapada */
    comeca(a) { amb = typeof a === 'string' ? { cor: a } : a; lista = []; M = NEUTRA.slice(); pilha.length = 0; },
    ambiente(a) { amb = a; return R; },
    fim() {
      const opacos = [], vidros = []; for (const c of lista) (c.a < 1 ? vidros : opacos).push(c);
      gl.enableVertexAttribArray(0); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true); atual = null;
      const Q = sombras && (zf || (mapa(), sombras));
      if (Q) {
        for (const i of [1, 2, 3]) gl.disableVertexAttribArray(i);
        gl.bindFramebuffer(gl.FRAMEBUFFER, zf); gl.viewport(0, 0, ZN, ZN); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(PZ.g); gl.uniformMatrix4fv(PZ.u.S, false, S);
        for (const c of opacos) { if (c.e || c.g.rosto) continue; liga(c.g, 1); gl.uniformMatrix4fv(PZ.u.M, false, c.m); gl.drawElements(gl.TRIANGLES, c.g.q, gl.UNSIGNED_SHORT, 0); }
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); atual = null;
      }
      gl.viewport(0, 0, canvas.width, canvas.height); const nev = cor(amb.horizonte || amb.ceu?.[1] || amb.cor || '#8fd8f2'), nd = amb.neblina || [60, 140]; gl.clearColor(...nev, op.vazio && !amb.ceu ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const fixa = p => { gl.useProgram(p.g); gl.uniformMatrix4fv(p.u.V, false, V); gl.uniformMatrix4fv(p.u.S, false, S); gl.uniform3fv(p.u.O, olho); gl.uniform3fv(p.u.Nv, nev); gl.uniform2f(p.u.Nd, nd[0] + cam.D, nd[1] + cam.D); gl.uniform1f(p.u.Q, Q ? 1 : 0); gl.uniform1i(p.u.Z, 0); if (p.u.Rs) gl.uniform1f(p.u.Rs, raioS * .0052 + .003); };
      if (Q) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, zt); }
      for (const i of [1, 2, 3]) gl.disableVertexAttribArray(i);
      const q4 = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); atual = null; };
      if (amb.ceu) { gl.useProgram(PS.g); gl.depthMask(false); gl.uniform3fv(PS.u.C1, cor(amb.ceu[0])); gl.uniform3fv(PS.u.C2, cor(amb.ceu[1])); gl.uniform4f(PS.u.X, amb.espaco ? 1 : 0, cam.w / cam.h, amb.linha ?? .5, amb.t || 0); q4(); gl.depthMask(true); }
      if (amb.chao != null) { fixa(PC); const p = amb.praca; gl.uniform4f(PC.u.D, amb.lado || 90, amb.y || 0, cam.w ? olho[0] : 0, olho[2] - (amb.lado || 90) * .55); gl.uniform3f(PC.u.T, amb.chao, p ? p[3] : -1, 0); gl.uniform4f(PC.u.P, p?.[0] || 0, p?.[1] || 0, p?.[2] || 0, p?.[4] || 1); { const k = amb.trilha; gl.uniform4f(PC.u.Tk, k?.[0] || 0, k?.[1] || 0, k?.[2] || 0, k?.[3] || 0); } gl.uniform2f(PC.u.Of, amb.anda?.[0] || 0, amb.anda?.[1] || 0); q4(); }
      gl.enableVertexAttribArray(1); fixa(PM); const u = PM.u;
      const pinta = c => { const m = c.m, d = i => 1 / Math.max(1e-9, m[i] * m[i] + m[i + 1] * m[i + 1] + m[i + 2] * m[i + 2]); liga(c.g); gl.uniformMatrix4fv(u.M, false, m); gl.uniform3f(u.I, d(0), d(4), d(8)); gl.uniform3fv(u.K, cor(c.h)); gl.uniform1f(u.A, c.a); gl.uniform1f(u.E, c.e); gl.uniform1f(u.G, c.l); gl.drawElements(gl.TRIANGLES, c.g.q, gl.UNSIGNED_SHORT, 0); };
      opacos.forEach(pinta); if (vidros.length) { gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); vidros.forEach(pinta); gl.depthMask(true); gl.disable(gl.BLEND); }
      R.pecas = lista.length;
    }
  };
  return R;

  /* descompacta o arquivo de modelos (deflate) e desfaz as diferenças entre vizinhos */
  function abre({ m, z }) {
    const s = atob(z), e = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) e[i] = s.charCodeAt(i);
    let tot = 0; for (const k in m) tot += m[k][1] * 13 + m[k][2] * 2; const d = infla(e, tot), r = {}; let o = 0;
    for (const k in m) {
      const [esc, n, ni] = m[k], v = new ArrayBuffer(n * 16), I = new Int16Array(v), B = new Int8Array(v), U = new Uint8Array(v);
      for (let c = 0; c < 3; c++) { let a = 0; for (let i = 0; i < n; i++) { a = (a + (d[o + i] | d[o + n + i] << 8)) << 16 >> 16; I[i * 8 + c] = a * 2; } o += 2 * n; }
      const canal = f => { let a = 0; for (let i = 0; i < n; i++) { a = (a + d[o + i]) & 255; f(i, a); } o += n; }, ox = new Float32Array(n);
      canal((i, a) => ox[i] = (a << 24 >> 24) / 127);
      canal((i, a) => { let x = ox[i], y = (a << 24 >> 24) / 127, w = 1 - Math.abs(x) - Math.abs(y); if (w < 0) { const t = x; x = (1 - Math.abs(y)) * (x >= 0 ? 1 : -1); y = (1 - Math.abs(t)) * (y >= 0 ? 1 : -1); } const h = 127 / Math.hypot(x, y, w); B[i * 16 + 8] = x * h; B[i * 16 + 9] = y * h; B[i * 16 + 10] = w * h; });
      canal((i, a) => U[i * 16 + 15] = a * 255 / 127); canal((i, a) => U[i * 16 + 6] = a * 255 / 127); for (let c = 0; c < 3; c++) canal((i, a) => U[i * 16 + 12 + c] = a * 255 / 127);
      const x = new Uint16Array(ni); let a = 0; for (let i = 0; i < ni; i++) { a = (a + (d[o + i] | d[o + ni + i] << 8)) & 65535; x[i] = a; } o += 2 * ni; r[k] = { s: esc, v, i: x };
    }
    return r;
  }
  function infla(e, tot) {
    const o = new Uint8Array(tot); let n = 0, p = 0, b = 0, nb = 0; const bits = k => { while (nb < k) { b |= e[p++] << nb; nb += 8; } const r = b & (1 << k) - 1; b >>>= k; nb -= k; return r; };
    const arv = L => { const c = new Uint16Array(16), f = new Uint16Array(16), s = new Uint16Array(L.length); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) f[i] = f[i - 1] + c[i - 1]; L.forEach((l, i) => { if (l) s[f[l]++] = i; }); return { c, s }; };
    const le = t => { let c = 0, f = 0, i = 0; for (let l = 1; l < 16; l++) { c |= bits(1); const q = t.c[l]; if (c - f < q) return t.s[i + c - f]; i += q; f = f + q << 1; c <<= 1; } throw Error('modelos'); };
    const LB = [], LE = [], DB = [], DE = []; for (let i = 0, a = 3; i < 28; i++) { const x = i < 8 ? 0 : (i >> 2) - 1; LB.push(a); LE.push(x); a += 1 << x; } LB.push(258); LE.push(0); for (let i = 0, a = 1; i < 30; i++) { const x = i < 4 ? 0 : (i >> 1) - 1; DB.push(a); DE.push(x); a += 1 << x; }
    for (let fim = 0; !fim;) {
      fim = bits(1); const t = bits(2); if (!t) { nb = b = 0; const l = e[p] | e[p + 1] << 8; p += 4; o.set(e.subarray(p, p + l), n); p += l; n += l; continue; }
      let A, D; if (t === 1) { A = arv(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)); D = arv(Array(30).fill(5)); }
      else { const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, C = Array(19).fill(0); for (let i = 0; i < hc; i++) C[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3); const T = arv(C), L = []; while (L.length < hl + hd) { const s = le(T); if (s < 16) L.push(s); else { const v = s === 16 ? L[L.length - 1] : 0; let r = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L.push(v); } } A = arv(L.slice(0, hl)); D = arv(L.slice(hl)); }
      for (; ;) { const s = le(A); if (s < 256) o[n++] = s; else if (s === 256) break; else { const l = LB[s - 257] + bits(LE[s - 257]), q = le(D), d = DB[q] + bits(DE[q]); for (let i = 0; i < l; i++, n++) o[n] = o[n - d]; } }
    }
    return o;
  }
};
