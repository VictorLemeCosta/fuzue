"""Robô da Panela de Pressão: joga só com o que aparece em cada tela, como a família faria."""
LE="""()=>{const o=document.querySelector('#ordem'),q=s=>[...document.querySelectorAll(s)];if(!o)return{f:document.querySelector('h1')?.textContent||''};
  const p=['rolha','abafador','venda','dois'].find(x=>o.classList.contains(x)),v=q('.val');
  return{p,t:document.querySelector('.topo .t').textContent,faz:o.querySelector('.grande')?o.querySelector('.t').textContent:'',ve:v.map(x=>x.classList.contains('ok')?'':x.querySelector('small')?.textContent||''),
   meu:v.map(x=>x.tagName==='BUTTON'&&!x.disabled),sobra:document.documentElement.scrollHeight-innerHeight,larga:document.documentElement.scrollWidth-innerWidth}}"""
def le(P):return [g.evaluate(LE) for g in P]
def aperta(P,T,i):  # quem tem a válvula i aperta
  for g,t in zip(P,T):
    if t.get('meu') and t['meu'][i]:g.evaluate("i=>document.querySelector(`button.val[data-i=\"${i}\"]`)?.click()",i);return True
  return False
def passo(P,certo=True):
  """uma jogada da equipe P; devolve as telas lidas"""
  T=le(P);faz=next((t['faz'] for t in T if t.get('faz')),'');ve=next((t['ve'] for t in T if t.get('ve') and any(t['ve'])),None)
  if faz and ve and faz in ve:
    i=ve.index(faz)
    if not certo:i=next(j for j,x in enumerate(ve) if x and x!=faz)
    aperta(P,T,i)
  return T
