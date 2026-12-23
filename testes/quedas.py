import re,time,http.server,threading,functools
from playwright.sync_api import sync_playwright
from robo import passo,le
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))))
http.server.SimpleHTTPRequestHandler.log_message=lambda *a:None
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
  # panela em tela pequena: nada pode passar da borda nem precisar rolar
  time.sleep(1);P[1].click('#bo');P[1].click('[data-bo="5"]');time.sleep(.4);P[1].screenshot(path='n7.png');P[1].click('#mnao');H.click('#bo');H.click('[data-bo="4"]');H.click('#mnao');time.sleep(.9)
  bo=[g.evaluate("JSON.parse(localStorage.getItem('fuzue-eu')).bo") for g in P];sa=H.evaluate("Object.values(JSON.parse(sessionStorage.x)).map(x=>{try{return JSON.parse(x).ps?.map(p=>[p.nome,p.bo])}catch{}}).find(x=>x)");print('bonecos',bo,sa)
  sorted(sa,key=str)==sorted([['Victor',4],['Maria',5],['Zé',None]],key=str) or errs.append('boneco nao chegou ao anfitriao')
  H.screenshot(path='n0.png');H.click('[data-j=panela]');H.click('#jogar');[g.wait_for_selector('#entendi') for g in P];P[1].screenshot(path='n1.png')
  if P[1].evaluate("document.documentElement.scrollHeight-innerHeight")>0:errs.append('AJUDA rola')
  [g.click('#entendi') for g in P];t=time.time();vis=set()
  while time.time()-t<100 and not {'Panela 4rolha','Panela 4abafador','Panela 4venda'}<=vis:
    T=passo(P)
    for g,x in zip(P,T):
      if x.get('sobra',0)>0 or x.get('larga',0)>0:errs.append('nao cabe: %s %s %s'%(x['t'],x['p'],x['sobra']))
      if x.get('t') and x['t'] not in vis or x.get('t') in('Panela 3','Panela 4') and x['t']+x['p'] not in vis:vis|={x['t'],x['t']+x['p']};g.screenshot(path='n2_%s_%s.png'%(x['t'][-1],x['p']))
    time.sleep(.2)
  print('telas',sorted(vis))
  # jogador recarrega no meio e volta na mesma panela
  P[1].reload();P[1].click('#vol');time.sleep(1.5);x=le(P)[1];print('voltou jogador',x.get('t') or x);x.get('p') or x.get('f','').startswith('Você') or errs.append('nao voltou: %s'%x)
  # um cai: os dois que sobram jogam sem ele; ele volta e entra na proxima
  P[2].evaluate("document.querySelector('#sair').click()");P[2].click('#msim');time.sleep(8);T=le(P[:2]);print('com dois',[x.get('p') for x in T]);{x.get('p') for x in T}=={'rolha','dois'} or errs.append('nao virou dupla: %s'%T)
  P[1].evaluate("document.querySelector('#sair').click()");P[1].click('#msim');time.sleep(1.5);x=H.evaluate("document.querySelector('h1').textContent");print('sozinho:',x);x=='Esperando alguém voltar' or errs.append('sozinho: '+x)
  for i in(1,2):P[i].fill('#cod',cod);P[i].click('#ent')
  time.sleep(8);print('voltaram',[x.get('p') or x.get('f') for x in le(P)])
  H.click('#sair');time.sleep(.2);H.click('#msim');time.sleep(.6)
  H.click('[data-j=bomba]');H.click('#jogar');[g.wait_for_selector('#des,[data-s]',timeout=15000) for g in P];time.sleep(.3)
  dono=[g for g in P if g.locator('#des').count()][0];o=[g for g in P if g is not dono]
  o[0].screenshot(path='n3.png');o[0].click('[data-s=fumaca]');time.sleep(.4);dono.screenshot(path='n4.png');o[1].click('[data-s=vira]');time.sleep(.4);dono.screenshot(path='n5.png')
  # dono cai: bomba deve passar em ~12 s
  if dono is H:dono=None
  else:
    dono.close();time.sleep(15);print('após queda do dono:',[g.evaluate("document.querySelector('.topo .t')?.textContent+' | '+(document.querySelector('h2')?.textContent||'')") for g in o])
  H.reload();H.click('#vol');time.sleep(4);v=[g for g in P if g is not H and not g.is_closed()]
  print('anfitrião recarregou; jogadores veem',[g.locator('.pl>div').count() for g in v],'anfitrião',H.locator('.pl>div').count());print('ERROS',set(errs))
  H.set_viewport_size({'width':360,'height':640});H.screenshot(path='n6.png')
  __import__('sys').exit(1 if errs else 0)
