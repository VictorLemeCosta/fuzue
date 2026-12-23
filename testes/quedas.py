import re,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
  b=p.chromium.launch();c=b.new_context(viewport={'width':360,'height':640},has_touch=True);c.route(re.compile('fonts\\.'),lambda r:r.abort());errs=[]
  P=[]
  for i in range(3):
    g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)))
    g.add_init_script("(()=>{const m=JSON.parse(sessionStorage.x||'{}');Object.defineProperty(window,'localStorage',{value:{getItem:k=>m[k]??null,setItem:(k,v)=>{m[k]=v;sessionStorage.x=JSON.stringify(m)}}})})()")
    g.goto('http://127.0.0.1:8124/testes/mock.html');P.append(g)
  H=P[0];H.fill('#nome','Victor');H.click('#cria');H.click('#mnao');cod=H.evaluate("location.hash.slice(1)")
  for i,n in((1,'Maria'),(2,'Zé')):P[i].fill('#nome',n);P[i].fill('#cod',cod);P[i].click('#ent')
  time.sleep(1);H.click('[data-j=nave]');H.click('#jogar');[g.click('#entendi') for g in P];[g.wait_for_selector('#otx',timeout=15000) for g in P];time.sleep(.4);P[1].screenshot(path='n1.png')
  t=time.time();ok=False
  while time.time()-t<110:
    if P[1].evaluate("(document.querySelector('#ast')?.style.display)")=='flex':ok=True;break
    k=globals().get('k',0)+1;o=P[k%3].evaluate("document.querySelector('#otx')?.textContent||'~'")
    for q in P:q.evaluate("""o=>{for(const c of document.querySelectorAll('.ctl')){const n=c.querySelector('h3').textContent;if(!o.includes(n))continue;const v=o.match(/no (\\d)!$/);if(v&&c.querySelector('.nv'))c.querySelector(`[data-n="${v[1]}"]`).click();else c.querySelector('button').click()}}""",o)
    time.sleep(.5)
  print('asteroide',ok);P[1].screenshot(path='n2.png')
  [g.wait_for_selector('#asb',state='visible',timeout=3000) for g in P] if ok else print('SEM ASTEROIDE')
  for g in P:g.evaluate("for(let i=0;i<12;i++)document.querySelector('#asb').dispatchEvent(new PointerEvent('pointerdown'))")
  time.sleep(1.2);print('ast fechou',P[1].evaluate("getComputedStyle(document.querySelector('#ast')).display"),P[1].evaluate("document.querySelector('#aviso').textContent"))
  # jogador recarrega no meio e volta
  P[1].reload();P[1].click('#vol');time.sleep(1.5);print('voltou jogador',P[1].locator('.ctl').count())
  H.click('#sair');time.sleep(.2);H.click('#msim');time.sleep(.6)
  H.click('[data-j=bomba]');H.click('#jogar');[g.wait_for_selector('#des,[data-s]',timeout=15000) for g in P];time.sleep(.3)
  dono=[g for g in P if g.locator('#des').count()][0];o=[g for g in P if g is not dono]
  o[0].screenshot(path='n3.png');o[0].click('[data-s=fumaca]');time.sleep(.4);dono.screenshot(path='n4.png');o[1].click('[data-s=vira]');time.sleep(.4);dono.screenshot(path='n5.png')
  # dono cai: bomba deve passar em ~12 s
  if dono is H:dono=None
  else:
    dono.close();time.sleep(15);print('após queda do dono:',[g.evaluate("document.querySelector('.topo .t')?.textContent+' | '+(document.querySelector('h2')?.textContent||'')") for g in o])
  H.reload();H.click('#vol');time.sleep(4);v=[g for g in P if g is not H and not g.is_closed()]
  print('anfitrião recarregou; jogadores veem',[g.locator('.pl>div').count() for g in v],'anfitrião',H.locator('.pl>div').count());print('ERROS',errs)
  H.set_viewport_size({'width':360,'height':640});H.screenshot(path='n6.png')
