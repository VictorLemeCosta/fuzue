"""Gera testes/mock.html: o app com a rede trocada por BroadcastChannel (sem internet)."""
import os
r=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s=open(r+'/index.html',encoding='utf-8').read()
a='<script src="libs/supabase.js"></script>'
assert a in s
mock='''<script>window.supabase={createClient(){const cs=[];return{channel(n){const b=new BroadcastChannel(n);let cb;const c={b,on(_,__,f){cb=f;b.onmessage=e=>setTimeout(()=>f({payload:e.data}),40+Math.random()*80);return c},subscribe(f){setTimeout(()=>f&&f('SUBSCRIBED'),50);return c},send(m){window.__env=(window.__env||0)+1;window.__max=Math.max(window.__max||0,JSON.stringify(m.payload).length);b.postMessage(JSON.parse(JSON.stringify(m.payload)))}};cs.push(c);return c},removeChannel(c){c.b.close()},removeAllChannels(){cs.forEach(c=>c.b.close())}}}}</script>'''
fim='\npinta();\n}\n</script>'
assert s.count(fim)==1
s=s.replace(fim,'\nwindow.__t={get S(){return S},get L(){return L},eu,MAPAS,PRATOS,CAIXAS,alvoCoz,hora};'+fim)  # só nos testes: o robô da cozinha lê o estado
open(r+'/testes/mock.html','w',encoding='utf-8').write(s.replace(a,mock).replace('src="libs/','src="../libs/'))
