"""Robôs jogam uma partida da Cozinha em Apuros.
Uso: python testes/cozinha.py [celulares=3] [segundos=60]"""
import re,sys,time,http.server,threading,functools,os
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 3;DUR=int(sys.argv[2]) if len(sys.argv)>2 else 60
h=functools.partial(http.server.SimpleHTTPRequestHandler,directory=os.path.dirname(os.path.dirname(os.path.abspath(__file__))));h.log_message=lambda *a:None
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),h);threading.Thread(target=srv.serve_forever,daemon=True).start()
# O robô usa só o que um jogador tem: a alavanca (L.joy) e o botão da tela.
ROBO="""i=>{const T=window.__t,ROT={};let passos=[],pr=null,ult='',des=Date.now();window.__feitos=0;window.__preso=0;
 const W=()=>T.MAPAS[T.S.map][0].length,tp=c=>T.MAPAS[T.S.map][Math.floor(c/W())][c%W()];
 const casas=q=>{const l=[];T.MAPAS[T.S.map].forEach((r,z)=>[...r].forEach((k,x)=>k===q&&l.push(z*W()+x)));return l};
 const viz=c=>{const m=T.MAPAS[T.S.map],w=W(),x=c%w,z=Math.floor(c/w);return[[x,z-1],[x,z+1],[x-1,z],[x+1,z]].filter(([a,b])=>m[b]?.[a]==='.').map(([a,b])=>b*w+a)};
 const rota=(de,ate)=>{const q=[[de]],v=new Set([de]);while(q.length){const p=q.shift(),u=p[p.length-1];if(ate.includes(u))return p;for(const n of viz(u))if(!v.has(n)){v.add(n);q.push([...p,n])}}return null};
 const meu=(q,k=0)=>{const l=casas(q).filter(c=>viz(c).length);return l[(i+k)%l.length]};
 const receita=()=>{const S=T.S,p=S.ped[i%Math.max(1,S.ped.length)];if(!p)return;pr=p.r;const B=meu('B',1),K=meu('K'),l=[['R'],[B]];
   for(const g of T.PRATOS[p.r][1]){const b=g.replace('+','');l.push([Object.keys(T.CAIXAS).find(k=>T.CAIXAS[k]===b)]);if(b==='carne')l.push(['F','Fritar'],['F','Pegar carne']);else if(b!=='pao')l.push([K,'Pôr'],[K,'Cortar'],[K,'Pegar']);l.push([B,'Montar'])}
   l.push([B,'Pegar'],['E','Entregar']);passos=l};
 setInterval(()=>{const S=T.S,L=T.L;if(!S||S.g!=='cozinha'||S.f!=='vai'||L.x==null)return;const eu=T.eu.id,mao=S.h[eu]||'';
  if(!passos.length){if(mao){passos=[['X'],['R','Devolver']];if(!mao.startsWith('P:'))passos.pop()}else receita();des=Date.now();if(!passos.length)return}
  let [q,quer]=passos[0],alvo=typeof q==='number'?q:meu(q);
  if(q==='F'){if(quer==='Fritar')alvo=ROT.f=casas('F').find(c=>!S.cel[c])??meu('F');else alvo=ROT.f}
  if(Date.now()-des>25000){window.__preso++;window.__pq=JSON.stringify([passos[0],mao,S.cel[alvo]]);L.joy=null;passos=mao?[['X']]:[];des=Date.now();if(!mao&&S.cel[meu('B',1)])passos=[[meu('B',1),'Pegar'],['X']];return}
  const w=W(),de=Math.floor(L.z)*w+Math.floor(L.x),r=rota(de,viz(alvo));if(!r)return;
  const px=r.length>1?r[1]:de,tx=px%w+.5,tz=Math.floor(px/w)+.5,dx=tx-L.x,dz=tz-L.z,d=Math.hypot(dx,dz);
  if(r.length>1||d>.12){L.joy={id:-1,x0:78,y0:innerHeight-74,x:dx/Math.max(d,.3),z:dz/Math.max(d,.3)};return}
  const ax=alvo%w+.5-L.x,az=Math.floor(alvo/w)+.5-L.z,ang=Math.atan2(ax,az),e=Math.abs(Math.atan2(Math.sin(ang-L.dir),Math.cos(ang-L.dir)));
  if(e>.25){const a=Math.hypot(ax,az);L.joy={id:-1,x0:78,y0:innerHeight-74,x:ax/a*.3,z:az/a*.3};return}
  L.joy=null;const b=document.querySelector('#act'),t=b.textContent,a=T.alvoCoz(T.hora());if(a?.c!==alvo||b.classList.contains('of'))return;
  if(quer&&!t.startsWith(quer)){if(quer==='Entregar'||quer==='Montar')return;if(t==='Tirar queimado'||quer==='Pôr'&&t==='Pegar')0;else return}
  const antes=JSON.stringify([S.h[eu],S.cel[alvo]]);b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
  if(t==='Cortar!'){if(JSON.stringify([T.S.h[eu],T.S.cel[alvo]])!==antes){passos.shift();des=Date.now()}return}
  if(t==='Entregar!'){passos.shift();des=Date.now();window.__feitos++;passos.unshift(...[]);return}
  if(t==='Tirar queimado'){passos=[['X']];return}
  passos.shift();des=Date.now()},110)}"""
with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows'])
  c=b.new_context(viewport={'width':360,'height':640},has_touch=True);c.route(re.compile('fonts\\.'),lambda r:r.abort());errs=[];P=[]
  for i in range(N+1):
    g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));g.on('console',lambda m:m.type in('error','warning') and 'ERR_FAILED' not in m.text and 'GPU stall' not in m.text and errs.append(m.text[:200]))
    g.add_init_script("(()=>{const m={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>m[k]??null,setItem:(k,v)=>m[k]=v}})})()")
    g.goto('http://127.0.0.1:%d/testes/mock.html'%srv.server_port);P.append(g)
  H,TV,JO=P[0],P[N],P[:N];H.fill('#nome','Victor');H.click('#cria');cod=H.evaluate('location.hash.slice(1)')
  for i in range(1,N):P[i].fill('#nome',['Maria','Zé','Tia Lúcia','João','Bia'][(i-1)%5]);P[i].fill('#cod',cod);P[i].click('#ent')
  TV.fill('#cod',cod);TV.click('#tv');H.wait_for_function('n=>document.querySelectorAll(".pl>div").length==n',arg=N)
  H.screenshot(path='z_saguao.png',full_page=True);H.click('[data-j=cozinha]');P[N-1].wait_for_selector('.rk');P[N-1].screenshot(path='z_intro.png')
  for g in P:g.wait_for_selector('#cz',timeout=20000)
  # uma volta com o dedo de verdade: a alavanca precisa mover o cozinheiro
  g=P[N-1];a=g.evaluate('[__t.L.x,__t.L.z]');g.mouse.move(90,560);g.mouse.down();g.mouse.move(130,560);time.sleep(.7);g.mouse.move(90,520);time.sleep(.7);g.mouse.up();d=g.evaluate('[__t.L.x,__t.L.z]')
  print('alavanca moveu',a,'->',d,'ok' if a!=d and g.evaluate('__t.L.joy===null') else 'FALHOU')
  e0=[g.evaluate('window.__env||0') for g in P];t=time.time()
  for i,g in enumerate(JO):g.evaluate(ROBO,i)
  k=0
  while time.time()-t<DUR:
    time.sleep(DUR/4);k+=1;P[k%N].screenshot(path=f'z_{k}.png')
    if k==2:TV.set_viewport_size({'width':1280,'height':720});time.sleep(.6);TV.screenshot(path='z_tv.png')
  d=time.time()-t;e1=[g.evaluate('window.__env||0') for g in P];r=[(y-x)/d for x,y in zip(e0,e1)]
  # cada envio conta uma vez, mais uma por celular que recebe: o do anfitrião vai a todos, o dos outros só ao anfitrião
  print('mensagens/s contando entregas: %.0f'%(r[0]*(1+N)+sum(r[1:N])*2),'(limite do projeto: 100)')
  est=[g.evaluate("JSON.stringify([__t.S.pts,__t.S.ok,Object.keys(__t.S.cel).length])") for g in P];s=H.evaluate('({pts:__t.S.pts,ok:__t.S.ok,pd:__t.S.pd})')
  print('pontos',s,'telas',est);print('robôs presos',[(g.evaluate('window.__preso'),g.evaluate('window.__pq||""')) for g in JO])
  H.evaluate('__t.S.fim=Date.now()-1')
  for g in P:g.wait_for_selector('h1[aria-label*=estrelas]',timeout=8000)
  P[1%N].screenshot(path='z_fim.png');H.click('#dnovo');[g.wait_for_selector('.rk',timeout=8000) for g in P];[g.wait_for_selector('#cz',timeout=20000) for g in P];time.sleep(1)
  print('segunda partida',[g.evaluate('__t.S.pts+"/"+__t.S.f') for g in P])
  H.click('#sair');H.click('#msim');[g.wait_for_selector('.pl',timeout=8000) for g in P]
  print('ERROS',set(errs));assert not errs and s['ok']>0
