"""python testes/familia.py [bomba|panela|corrida|equipes]: sem nome, roda os quatro, dois de cada vez; com nome, so aquele. panela = 5 celulares juntos; equipes = 7 celulares em duas panelas"""
import re,sys,time,random,http.server,threading,functools
JOGOS=sys.argv[1:]
if len(JOGOS)!=1:
  import subprocess
  from concurrent.futures import ThreadPoolExecutor
  r=list(ThreadPoolExecutor(2).map(lambda j:subprocess.run([sys.executable,__file__,j]).returncode,JOGOS or ["equipes","panela","bomba","corrida"]));sys.exit(max(r))
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
from robo import passo,le,aperta
N={'equipes':7,'panela':5}.get(JOGOS[0],4);errs=[]
with sync_playwright() as p:
  b=p.chromium.launch(args=['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  # BroadcastChannel exige o mesmo contexto; cada aba recebe identidade própria
  c=b.new_context(viewport={'width':384,'height':800},has_touch=True)
  c.route(re.compile('fonts\\.'),lambda r:r.abort())
  P=[]
  for i in range(N+1):
    g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type=='error' and 'ERR_FAILED' not in m.text and errs.append(m.text))
    g.add_init_script("(()=>{const m={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v}})})()")
    g.goto('http://127.0.0.1:%d/testes/mock.html'%srv.server_port);P.append(g)
  nm=['Victor','Maria','Zé','Tia Lúcia','Bia','Vô Chico','Duda'];H=P[0]
  H.screenshot(path='s_casa.png');H.fill('#nome',nm[0]);H.click('#cria');H.click('#mnao');cod=H.evaluate("location.hash.slice(1)")
  for i in range(1,N):P[i].fill('#nome',nm[i]);P[i].fill('#cod',cod);P[i].click('#ent')
  TV=P[N];TV.fill('#cod',cod);TV.click('#tv');time.sleep(1.5);H.screenshot(path='s_lobby.png',full_page=True)
  print('lobby',[g.locator('.pl>div').count() for g in P])
  T=[];JO=P[:N]
  def js(g,x,a=None): return g.evaluate(x,a)
  if 'bomba' in JOGOS:
    # ---- bomba
    H.click('[data-j=bomba]');H.click('#aj');H.click('[data-v=curto]');H.click('#mnao');H.click('#jogar');t=time.time();shots=set();boom=0;passes=0
    while time.time()-t<240:
      if H.locator('#dnovo').count():break
      for g in JO:
        try:
          r=js(g,"""()=>{const q=s=>[...document.querySelectorAll(s)],pd=e=>e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));
          if(document.body.dataset.g=='boom')return'boom';let e;
          if((e=q('[data-p]')).length){e[Math.floor(Math.random()*e.length)].click();return'passa'}
          const d=document.querySelector('#des');if(d){const h=d.querySelector('h2')?.textContent||'';
           if(e=d.querySelector('#tap')){pd(e);pd(e);return h}
           const f=q('#des .fila span'),n=f.findIndex(x=>x.className!='ok');
           if(h.includes('cores')){const c=f[n].style.background;pd(q('[data-c]').find(x=>x.style.background==c));return h}
           if(h.includes('setas')){pd(q('[data-a]').find(x=>x.textContent==f[n].textContent));return h}
           if(h.startsWith('Conta')){const s=eval(d.querySelector('h1').textContent);pd(d.querySelector(`[data-r="${s}"]`));return h}
           if(h.includes('1 a 9')){pd(q('[data-o]:not(.ok)').sort((a,b)=>a.dataset.o-b.dataset.o)[0]);return h}}
          if((e=q('[data-s]')).length&&Math.random()<.02)e[Math.floor(Math.random()*3)].click();return''}""")
          if r=='passa':passes+=1
          if r and r not in shots:shots.add(r);g.screenshot(path='s_b%d.png'%len(shots))
        except Exception as x:errs.append('T '+str(x)[:200])
      time.sleep(.12)
    print('bomba',round(time.time()-t),'s passes',passes,shots);
    if not H.locator('#dnovo').count():print('BOMBA NAO TERMINOU')
    TV.screenshot(path='s_bfim.png')
  def comeca(j,aj=None):
    H.locator('#outro').count() and H.click('#outro');time.sleep(.5);H.click('[data-j=%s]'%j)
    if aj:H.click('#aj');H.click(aj);H.click('#mnao')
    H.click('#jogar')
  if 'panela' in JOGOS:
    # ---- panela com uma equipe: acerta ate a panela 3, depois erra de proposito ate acabar
    comeca('panela','[data-v=dificil]');[g.wait_for_selector('#entendi') for g in JO];H.screenshot(path='s_p_ajuda.png');[g.click('#entendi') for g in JO];t=time.time();vis=set()
    while time.time()-t<150:
      T=passo(JO,'Panela 3' not in vis);tt=next((x['t'] for x in T if x.get('t')),'')
      if any(x['larga']>0 for x in T if 'larga' in x):errs.append('PANELA: tela mais larga que o celular')
      if tt and tt not in vis:
        vis.add(tt)
        for g,x in zip(JO,T):x.get('p') and tt in('Treino','Panela 2') and g.screenshot(path='s_p_%s_%s.png'%(tt[-1],x['p']))
        TV.screenshot(path='s_p_tv.png')
      if any(x.get('f')=='BUM!' for x in T) and 'bum' not in vis:vis.add('bum');time.sleep(.5);H.screenshot(path='s_p_bum.png')
      if H.locator('#dnovo').count():break
      time.sleep(.2)
    print('panela',round(time.time()-t),'s',sorted(vis),'|',js(H,"document.querySelector('.papel h2')?.textContent"));H.screenshot(path='s_p_fim.png')
    if not H.locator('#dnovo').count():errs.append('PANELA: nao terminou')
    if js(H,"document.querySelector('.papel h2')?.textContent")!='Vocês salvaram 2 panelas':errs.append('PANELA: contagem errada')
    H.click('#dnovo');time.sleep(1);js(H,"document.querySelector('.papel h1')?.textContent").startswith('Você') or errs.append('PANELA: jogar de novo')
    H.click('#sair');H.click('#msim')
  if 'equipes' in JOGOS:
    # ---- panela com 7: duas equipes, a primeira que o robo achar joga e vence
    comeca('panela');[g.wait_for_selector('#entendi') for g in JO];JO[1].screenshot(path='s_e_ajuda.png');e0=[js(g,'window.__env') for g in P];[g.click('#entendi') for g in JO];t=time.time();A=B=None
    while time.time()-t<150 and not H.locator('#dnovo').count():
      if not A:
        time.sleep(1);n=js(JO[0],"[...document.querySelectorAll('.papel .nm')].map(x=>x.textContent)")
        if len(n) in(3,4):A=[g for g,x in zip(JO,nm) if x in n];B=[g for g in JO if g not in A];print('equipes',n)
        continue
      T=passo(A)
      if len(str(T)) and not any('Panela 3' in x.get('t','') for x in le(B)):passo(B)
      elif 'tv' not in globals():tv=1;TV.screenshot(path='s_e_tv.png');A[0].screenshot(path='s_e_a.png')
      time.sleep(.15)
    d=time.time()-t;e1=[js(g,'window.__env') for g in P];print('equipes',round(d),'s env/s',[round((a-z)/d,1) for a,z in zip(e1,e0)],'max bytes',js(H,'window.__max'),js(H,"document.querySelector('.pend')?.textContent"))
    if not H.locator('#dnovo').count():errs.append('EQUIPES: nao terminou')
    time.sleep(.5);H.screenshot(path='s_e_fim.png');H.click('#outro');time.sleep(.6);v=js(H,"[...document.querySelectorAll('.pl i')].length")
    if v!=len(A):errs.append('EQUIPES: vitorias %s para equipe de %s'%(v,len(A)))
  if 'corrida' in JOGOS:
    # ---- corrida
    H.locator('#outro').count() and H.click('#outro');time.sleep(.5);e0=[js(g,'window.__env') for g in P];H.click('[data-j=corrida]');H.click('#jogar');t=time.time();time.sleep(3.3);P[1].screenshot(path='s_c0.png');k=0
    while time.time()-t<180 and not H.locator('#dnovo').count():
      for g in JO:js(g,"()=>{const c=document.querySelector('#cv');c&&c.dispatchEvent(new PointerEvent('pointerdown',{clientX:Math.random()*384}));const b=document.querySelector('#item');b&&b.style.display=='flex'&&Math.random()<.3&&b.click()}")
      k+=1
      if k in(12,30,45):P[k%N].screenshot(path=f's_c{k}.png');TV.screenshot(path='s_ctv.png')
      time.sleep(.5)
    if not re.search(r'\d,\d s',js(H,"document.body.innerText")):errs.append('CORRIDA: ninguem chegou ao fim')
    d=time.time()-t;e1=[js(g,'window.__env') for g in P]
    print('corrida',round(d),'s env/s',[round((a-z)/d,1) for a,z in zip(e1,e0)],'max bytes',[js(g,'window.__max') for g in P]);H.screenshot(path='s_cfim.png')
  P[1].evaluate("document.querySelector('#sair').click()");print('ERROS',set(errs));sys.exit(1 if errs else 0)
