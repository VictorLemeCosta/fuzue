"""python testes/familia.py [bomba|nave|corrida]: sem nome, joga os tres em seguida; com nome, so aquele (da para rodar os tres ao mesmo tempo)"""
import re,sys,time,random,http.server,threading,functools
JOGOS=sys.argv[1:] or ["bomba","nave","corrida"]
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))));h.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
N=4;errs=[]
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
  nm=['Victor','Maria','Zé','Tia Lúcia'];H=P[0]
  H.screenshot(path='s_casa.png');H.fill('#nome',nm[0]);H.click('#cria');H.click('#mnao');cod=H.evaluate("location.hash.slice(1)")
  for i in range(1,N):P[i].fill('#nome',nm[i]);P[i].fill('#cod',cod);P[i].click('#ent')
  TV=P[N];TV.fill('#cod',cod);TV.click('#tv');time.sleep(1.5);H.screenshot(path='s_lobby.png',full_page=True)
  print('lobby',[g.locator('.pl>div').count() for g in P])
  JO=P[:N]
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
  if 'nave' in JOGOS:
    # ---- nave
    H.locator('#outro').count() and H.click('#outro');time.sleep(.5);H.click('[data-j=nave]');H.click('#jogar');[g.click('#entendi') for g in JO];t=time.time();sh=0;lv='';
    while time.time()-t<90:
      ords=[js(g,"document.querySelector('#otx')?.textContent||''") for g in JO]
      ast=js(H,"getComputedStyle(document.querySelector('#ast')||document.body).display=='flex'&&!!document.querySelector('#ast')")
      if ast:
        if sh<2:sh=2;P[1].screenshot(path='s_ast.png')
        for g in JO:js(g,"for(let i=0;i<4;i++)document.querySelector('#asb')?.dispatchEvent(new PointerEvent('pointerdown'))")
      elif any(ords):
        if sh==0:sh=1;P[2].screenshot(path='s_nave.png')
        for o in ords:
          for g in JO:js(g,"""o=>{for(const c of document.querySelectorAll('.ctl')){const n=c.querySelector('h3').textContent;if(!o.includes(n))continue;const v=o.match(/no (\\d)!$/);if(v&&c.querySelector('.nv'))c.querySelector(`[data-n="${v[1]}"]`).click();else c.querySelector('button').click()}}""",o)
      lv=js(H,"document.querySelector('.topo .t')?.textContent+' '+(document.querySelector('#pg')?.textContent||'')")
      time.sleep(.35)
    print('nave',lv,'casco',js(H,"document.querySelector('#hp')?.style.width"))
    t=time.time()
    while time.time()-t<200 and not H.locator('#dnovo').count():time.sleep(1)
    print('nave parada morreu em',round(time.time()-t),'s');H.screenshot(path='s_nfim.png')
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
  P[1].evaluate("document.querySelector('#sair').click()");print('ERROS',set(errs))
