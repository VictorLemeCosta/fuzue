"""Esculpe os modelos do Fuzuê e grava libs/modelos.js.   Uso: python ferramentas/esculpir.py   (precisa só de numpy)
Duas maneiras de fazer uma peça:
 - exata: bola, cápsula, tubo por curva, caixa, torno, folha. A malha sai direto da fórmula, com contorno perfeito.
 - massinha: U (une macio), T (tira), I (interseção), inf (engorda). Vira função de distância e depois malha.
Cor chapada com borda limpa: passe uma lista [(região, cor), ..., cor_de_base]; a malha é cortada exatamente na borda da região.
casca() veste uma superfície com uma camada recortada e de borda arredondada (roupa, remendo, faixa)."""
import numpy as np,base64,json,os,sys,zlib
pi=np.pi
V=lambda *a:np.array(a,float)
nm=lambda v:np.sqrt((v*v).sum(-1))
un=lambda v:v/np.maximum(nm(v),1e-9)[...,None]
def rot(r):
  a,b,c=r;ca,sa,cb,sb,cc,sc=np.cos(a),np.sin(a),np.cos(b),np.sin(b),np.cos(c),np.sin(c)
  return np.array([[cc,-sc,0],[sc,cc,0],[0,0,1]])@np.array([[cb,0,sb],[0,1,0],[-sb,0,cb]])@np.array([[1,0,0],[0,ca,-sa],[0,sa,ca]])
def loc(P,c,r):
  Q=P-np.asarray(c,float);return Q@rot(r) if r is not None else Q
class Fo:  # forma: função de distância + (opcional) malha exata
  def __init__(s,f,par=None):s.f=f;s.par=par
  def __call__(s,P):return s.f(P)
def grade(nu,nv,fu=True):  # índices de uma grade nu×nv; fu = fecha em u
  i,j=np.meshgrid(np.arange(nu if fu else nu-1),np.arange(nv-1),indexing='ij');i,j=i.ravel(),j.ravel();k=(i+1)%nu
  a,b,c,d=i*nv+j,k*nv+j,k*nv+j+1,i*nv+j+1;return np.concatenate([np.stack([a,b,c],1),np.stack([a,c,d],1)])
seg=lambda c,cel,lo=10,hi=40:int(np.clip(round(c/cel),lo,hi))
def el(c,r,g=None):
  c=np.asarray(c,float);r=np.asarray(r,float)
  def f(P):
    Q=loc(P,c,g);a=nm(Q/r);b=nm(Q/(r*r));return a*(a-1)/np.maximum(b,1e-6)
  def par(cel):
    m=max(r);nu=seg(2*pi*m,cel*1.15,10,40);nv=max(6,nu//2+1);a=np.arange(nu)*2*pi/nu;b=np.linspace(0,pi,nv);e=int(np.argmin(r))
    A,B=np.meshgrid(a,b,indexing='ij');q=np.stack([np.sin(B)*np.cos(A),np.cos(B),np.sin(B)*np.sin(A)],-1).reshape(-1,3)
    if e==2:q=q[:,[0,2,1]]
    elif e==0:q=q[:,[1,0,2]]
    P=q*r;N=un(q/r)
    if g is not None:P,N=P@rot(g).T,N@rot(g).T
    return P+c,N,grade(nu,nv)
  return Fo(f,par)
def curva3(pts,n):  # Catmull-Rom
  p=np.asarray(pts,float)
  if len(p)<3:t=np.linspace(0,1,max(2,n))[:,None];return p[0]+(p[-1]-p[0])*t,np.linspace(0,len(p)-1,max(2,n))
  q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);u=np.linspace(0,len(p)-1,n);i=np.minimum(u.astype(int),len(p)-2);t=(u-i)[:,None];a,b,c,d=q[i],q[i+1],q[i+2],q[i+3]
  return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3),u
def tubo(pts,r,achata=1.,cima=None,lados=None):  # traço liso pelos pontos; r por ponto; achata <1 = fita
  pts=np.asarray(pts,float);r=np.full(len(pts),float(r)) if np.isscalar(r) else np.asarray(r,float)
  C0,u0=curva3(pts,max(2,6*len(pts)-5));R0=np.interp(u0,np.arange(len(pts)),r)
  def f(P):
    d=None
    for i in range(len(C0)-1):
      a,b=C0[i],C0[i+1];w=b-a;t=np.clip(((P-a)@w)/max(w@w,1e-9),0,1);q=nm(P-a-t[...,None]*w)-(R0[i]+(R0[i+1]-R0[i])*t);d=q if d is None else np.minimum(d,q)
    return d
  def par(cel):
    L=nm(np.diff(C0,axis=0)).sum();n=2 if len(pts)<3 else int(np.clip(L/max(cel*1.3,1e-3),len(pts)*2,64));C,u=curva3(pts,n);R=np.interp(u,np.arange(len(pts)),r);T_=un(np.gradient(C,axis=0));k=lados or seg(2*pi*r.max(),cel,8,18)
    up=np.asarray(cima if cima is not None else (V(0,0,1) if abs(T_[0][2])<.8 else V(0,1,0)),float);fr=[]
    for t in T_:up=up-t*(up@t);up=up/max(np.linalg.norm(up),1e-9);fr.append((np.cross(t,up),up))
    A=np.arange(k)*2*pi/k;PP,NN=[],[];m=4
    an=[(0,b) for b in np.linspace(-pi/2,0,m)]+[(i,0) for i in range(1,n-1)]+[(n-1,b) for b in np.linspace(0,pi/2,m)]
    for i,b in an:
      s_,up_=fr[i];d=np.cos(A)[:,None]*s_+np.sin(A)[:,None]*up_*achata;dn=un(np.cos(A)[:,None]*s_*achata+np.sin(A)[:,None]*up_);PP.append(C[i]+R[i]*(np.cos(b)*d+np.sin(b)*T_[i]));NN.append(un(np.cos(b)*dn+np.sin(b)*T_[i]))
    P,N=np.stack(PP,1).reshape(-1,3),np.stack(NN,1).reshape(-1,3);return P,N,grade(k,len(an))
  return Fo(f,par)
cap=lambda a,b,ra,rb=None:tubo([a,b],[ra,ra if rb is None else rb])
fio=tubo
def cx(c,h,r=.02,g=None):
  c=np.asarray(c,float);h=np.asarray(h,float);r=min(r,h.min()*.999)
  def f(P):
    q=np.abs(loc(P,c,g))-(h-r);return nm(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
  def par(cel):
    Ps,Ns,Fs,b=[],[],[],0
    for e in range(3):
      o=[(e+1)%3,(e+2)%3];ax=[]
      for k in o:
        d=r*(1-np.tan(np.linspace(pi/4,0,2 if r<=.014 else 3 if r<.035 else 4)));m=max(2,int((h[k]-r)*2/(cel*3.5))+2) if h[k]-r>1e-4 else 2;mid=np.linspace(-(h[k]-r),h[k]-r,m);ax.append(np.concatenate([-h[k]+d[:-1],mid,h[k]-d[:-1][::-1]]))
      for s in(-1,1):
        A,B=np.meshgrid(*ax,indexing='ij');q=np.zeros((A.size,3));q[:,e]=s*h[e];q[:,o[0]]=A.ravel();q[:,o[1]]=B.ravel();k=np.clip(q,-(h-r),h-r);d=un(q-k);Ps.append(k+d*r);Ns.append(d);Fs.append(grade(A.shape[0],A.shape[1],False)+b);b+=A.size
    P,N=np.concatenate(Ps),np.concatenate(Ns)
    if g is not None:P,N=P@rot(g).T,N@rot(g).T
    return P+c,N,np.concatenate(Fs)
  return Fo(f,par)
def torno(perfil,c=(0,0,0),g=None,macio=True,escx=1.,escz=1.):  # gira o perfil [(raio,y),...] em volta do eixo y
  c=np.asarray(c,float);p=np.asarray(perfil,float)
  if p[0,1]>p[-1,1]+1e-6:p=p[::-1]   # sempre de baixo para cima, para a face ficar virada para fora
  Q=curva3(np.c_[p,np.zeros(len(p))],8*len(p))[0][:,:2] if macio else p;Q[:,0]=np.maximum(Q[:,0],0)
  D0=np.array([escx,1,escz])
  def f(P):
    q=loc(P,c,g)/D0;x=np.stack([np.sqrt(q[...,0]**2+q[...,2]**2),q[...,1]],-1);d=np.full(x.shape[:-1],9.);dentro=np.zeros(x.shape[:-1],bool)
    W=np.vstack([[0,Q[0,1]],Q,[0,Q[-1,1]]])
    for a,b in zip(W[:-1],W[1:]):
      w=b-a;t=np.clip(((x-a)@w)/max(w@w,1e-12),0,1);d=np.minimum(d,nm(x-a-t[...,None]*w));cr=(a[1]>x[...,1])!=(b[1]>x[...,1])
      with np.errstate(divide='ignore',invalid='ignore'):dentro^=cr&(x[...,0]<(b[0]-a[0])*(x[...,1]-a[1])/(b[1]-a[1]+1e-15)+a[0])
    return np.where(dentro,-d,d)
  def par(cel):
    n=seg(2*pi*Q[:,0].max(),cel,14,56);L=np.r_[0,np.cumsum(nm(np.diff(Q,axis=0)))]
    if macio:k=int(np.clip(L[-1]/cel,8,48));t=np.linspace(0,L[-1],k);q=np.stack([np.interp(t,L,Q[:,i]) for i in(0,1)],1);tg=un(np.stack([np.interp(t,L,np.gradient(Q[:,i])) for i in(0,1)],1));nr=np.c_[tg[:,1],-tg[:,0]]
    else:
      q=np.repeat(Q,2,0)[1:-1];d=un(np.diff(Q,axis=0));nr=np.repeat(np.c_[d[:,1],-d[:,0]],2,0)
    A=np.arange(n)*2*pi/n;P=np.stack([np.outer(np.sin(A),q[:,0]),np.tile(q[:,1],(n,1)),np.outer(np.cos(A),q[:,0])],-1).reshape(-1,3)*D0;N=un(np.stack([np.outer(np.sin(A),nr[:,0]),np.tile(nr[:,1],(n,1)),np.outer(np.cos(A),nr[:,0])],-1).reshape(-1,3)/D0)
    if g is not None:P,N=P@rot(g).T,N@rot(g).T
    return P+c,N,grade(n,len(q))
  return Fo(f,par)
def cil(c,R,h,r=.02,g=None,topo=None):  # cilindro de quinas arredondadas
  t=R if topo is None else topo;r=min(r,h*.99,min(R,t)*.99);a=np.linspace(0,pi/2,5);p=[(0,-h)]+[(R-r+r*np.sin(x),-h+r-r*np.cos(x)) for x in a]+[(t-r+r*np.cos(x),h-r+r*np.sin(x)) for x in a]+[(0,h)]
  s=torno(p,c,g,False)
  def par(cel):  # normal macia nas quinas
    P,N,F=s.par(cel);q=np.array(p);k=len(q);d=un(np.diff(q,axis=0));e=np.c_[d[:,1],-d[:,0]];v=np.r_[[e[0]],un(e[:-1]+e[1:]),[e[-1]]];v[0]=(0,-1);v[1]=(0,-1);v[-1]=(0,1);v[-2]=(0,1)
    nr=np.repeat(v,2,0)[1:-1];n=len(P)//len(nr);A=np.arange(n)*2*pi/n;N=un(np.stack([np.outer(np.sin(A),nr[:,0]),np.tile(nr[:,1],(n,1)),np.outer(np.cos(A),nr[:,0])],-1).reshape(-1,3));return P,N@rot(g).T if g is not None else N,F
  return Fo(s.f,par)
def toro(c,R,r,g=None,ax=1.):
  c=np.asarray(c,float)
  def f(P):
    Q=loc(P,c,g);return np.sqrt((np.sqrt(Q[...,0]**2+Q[...,2]**2)-R)**2+(Q[...,1]/ax)**2)-r
  def par(cel):
    nu=seg(2*pi*R,cel*1.2,16,48);nv=seg(2*pi*r,cel,8,16);a=np.arange(nu)*2*pi/nu;b=np.linspace(0,2*pi,nv+1);A,B=np.meshgrid(a,b,indexing='ij');w=R+r*np.cos(B)
    P=np.stack([np.sin(A)*w,r*np.sin(B)*ax,np.cos(A)*w],-1).reshape(-1,3);N=un(np.stack([np.sin(A)*np.cos(B),np.sin(B)/ax,np.cos(A)*np.cos(B)],-1).reshape(-1,3))
    if g is not None:P,N=P@rot(g).T,N@rot(g).T
    return P+c,N,grade(nu,nv+1)
  return Fo(f,par)
def folha(fn,nu,nv,esp,fecha=False,sdf=None,orla=True):
  """chapa de espessura esp pela superfície fn(u,v)->pontos, u e v de 0 a 1, com borda arredondada"""
  def par(cel):
    e=1e-3;u=np.linspace(0,1,nu+1)[:nu+(not fecha)];v=np.linspace(0,1,nv+1);U_,W=np.meshgrid(u,v,indexing='ij');P=fn(U_,W);N=un(np.cross(fn(U_+e,W)-fn(U_-e,W),fn(U_,W+e)-fn(U_,W-e)));n,m=P.shape[:2];Ps,Ns,Fs=[],[],[];b=0
    G=grade(n,m,fecha)
    for s in(1,-1):Ps.append((P+N*s*esp/2).reshape(-1,3));Ns.append((N*s).reshape(-1,3));Fs.append(G+b);b+=n*m
    if not orla:return np.concatenate(Ps),np.concatenate(Ns),np.concatenate(Fs)
    def borda(p,nn,fora,fec):
      nonlocal b;k=5;a=np.linspace(-pi/2,pi/2,k);q=np.stack([p+nn*np.sin(x)*esp/2+fora*np.cos(x)*esp/2 for x in a],1);w=np.stack([un(nn*np.sin(x)+fora*np.cos(x)) for x in a],1);Ps.append(q.reshape(-1,3));Ns.append(w.reshape(-1,3));Fs.append(grade(len(p),k,fec)+b);b+=q.shape[0]*k
    for j,s in((0,-1),(m-1,1)):borda(P[:,j],N[:,j],un((fn(U_[:,j:j+1],W[:,j:j+1]+e)-fn(U_[:,j:j+1],W[:,j:j+1]-e))[:,0])*s,fecha)
    if not fecha:
      for i,s in((0,-1),(n-1,1)):borda(P[i],N[i],un((fn(U_[i:i+1]+e,W[i:i+1])-fn(U_[i:i+1]-e,W[i:i+1]))[0])*s,False)
    return np.concatenate(Ps),np.concatenate(Ns),np.concatenate(Fs)
  return Fo(sdf or (lambda P:np.full(P.shape[:-1],9.)),par)
def junta(*s):  # várias peças exatas numa só, sem fundir
  s=[q for x in s for q in (x if isinstance(x,(list,tuple)) else [x])]
  def par(cel):
    o=[(q.par(cel) if q.par else rede(q,cel)) for q in s];b=np.cumsum([0]+[len(x[0]) for x in o]);return np.concatenate([x[0] for x in o]),np.concatenate([x[1] for x in o]),np.concatenate([x[2]+b[i] for i,x in enumerate(o)])
  return Fo(lambda P:np.minimum.reduce([q(P) for q in s]),par)
def esp(s):  # espelha em x
  E=np.array([-1,1,1.])
  def par(cel):
    P,N,F=s.par(cel) if s.par else rede(Fo(lambda Q:np.maximum(s(Q),-Q[...,0]-.2)),cel);return np.concatenate([P,P*E]),np.concatenate([N,N*E]),np.concatenate([F,F+len(P)])
  return Fo(lambda P:s(np.concatenate([np.abs(P[...,:1]),P[...,1:]],-1)),par if s.par else None)
def smin(a,b,k):
  h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def U(k,*s):
  def f(P):
    d=s[0](P)
    for q in s[1:]:d=smin(d,q(P),k)
    return d
  return Fo(f)
T=lambda k,a,b:Fo(lambda P:-smin(-a(P),b(P),k))
I=lambda k,a,b:Fo(lambda P:-smin(-a(P),-b(P),k))
inf=lambda s,d:Fo(lambda P:s(P)-d)
plano=lambda n,c:Fo(lambda P:(P@(np.asarray(n,float)/np.linalg.norm(n)))-c)   # dentro = lado contrário de n
H=lambda h:np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
def grad(f,P,e=.003):return un(np.stack([f(P+e*np.eye(3)[i])-f(P-e*np.eye(3)[i]) for i in range(3)],-1))
def rede(f,cel):  # massinha -> malha
  g=np.arange(-2.5,2.51,.1);G=np.stack(np.meshgrid(g,g,g,indexing='ij'),-1);D=f(G);ok=np.argwhere(D<.17)
  lo,hi=g[ok.min(0)]-.06,g[ok.max(0)]+.06;ax=[np.arange(lo[i]-cel,hi[i]+2*cel,cel)+.137*cel for i in range(3)]
  D=f(np.stack(np.meshgrid(*ax,indexing='ij'),-1));n=np.array(D.shape)-1;soma=np.zeros((*n,3));q=np.zeros(n);quads=[]
  for e in range(3):
    o=[i for i in range(3) if i!=e];A=np.moveaxis(D,e,0);a,b=A[:-1],A[1:];cr=(a<0)!=(b<0);t=np.where(cr,a/np.where(cr,a-b,1),0)
    for u in(0,1):
      for w in(0,1):
        sl=[slice(None)]*3;sl[o[0]]=slice(u,u+n[o[0]]);sl[o[1]]=slice(w,w+n[o[1]]);C=np.moveaxis(cr,0,e)[tuple(sl)];q+=C;pt=np.zeros((*n,3));pt[...,e]=np.moveaxis(t,0,e)[tuple(sl)];pt[...,o[0]]=u;pt[...,o[1]]=w;soma+=pt*C[...,None]
    I0=np.argwhere(np.moveaxis(cr,0,e));I0=I0[(I0[:,o[0]]>0)&(I0[:,o[1]]>0)&(I0[:,o[0]]<n[o[0]])&(I0[:,o[1]]<n[o[1]])];d0,d1=np.zeros(3,int),np.zeros(3,int);d0[o[0]]=1;d1[o[1]]=1;quads.append(np.stack([I0,I0-d0,I0-d0-d1,I0-d1],1))
  at=np.argwhere(q>0);idx=-np.ones(n,int);idx[tuple(at.T)]=np.arange(len(at));P=soma[tuple(at.T)]/q[tuple(at.T)][:,None];P=np.stack([ax[i][at[:,i]]+P[:,i]*cel for i in range(3)],-1);Q=np.concatenate(quads);Q=idx[Q[...,0],Q[...,1],Q[...,2]]
  # relaxa a grade sobre a superfície: triângulos regulares, sem degrau
  E=np.concatenate([Q[:,[0,1]],Q[:,[1,2]],Q[:,[2,3]],Q[:,[3,0]]]);E=np.concatenate([E,E[:,::-1]]);gr=np.bincount(E[:,0],minlength=len(P))[:,None]
  for _ in range(5):
    m=np.stack([np.bincount(E[:,0],P[E[:,1],i],len(P)) for i in range(3)],1)/np.maximum(gr,1);nn=grad(f,P);d=m-P;P=P+.55*(d-nn*(d*nn).sum(1)[:,None]);nn=grad(f,P);P=P-nn*np.clip(f(P),-cel*.5,cel*.5)[:,None]
  P=P-grad(f,P)*np.clip(f(P),-cel*.4,cel*.4)[:,None]
  a=nm(P[Q[:,0]]-P[Q[:,2]])<nm(P[Q[:,1]]-P[Q[:,3]]);F=np.concatenate([Q[a][:,[0,1,2]],Q[a][:,[0,2,3]],Q[~a][:,[0,1,3]],Q[~a][:,[1,2,3]]]);return P,grad(f,P),F
def corta(P,N,F,g):  # separa a malha na linha exata g=0; devolve (dentro, fora, aresta) com vértices próprios
  d=g(P);d=np.where(np.abs(d)<1e-5,1e-5,d);s=d[F]<0;k=s.sum(1);mix=(k>0)&(k<3);M=F[mix];sm=s[mix];so=np.where((k[mix]==1)[:,None],sm,~sm);r=np.argmax(so,1);i=np.arange(len(M));a,b,c=M[i,r],M[i,(r+1)%3],M[i,(r+2)%3]
  E=np.sort(np.concatenate([np.stack([a,b],1),np.stack([a,c],1)]),1);U1,inv=np.unique(E,axis=0,return_inverse=True);inv=inv.ravel();t=(d[U1[:,0]]/(d[U1[:,0]]-d[U1[:,1]]))[:,None];pm,nmm=P[U1[:,0]]*(1-t)+P[U1[:,1]]*t,un(N[U1[:,0]]*(1-t)+N[U1[:,1]]*t);n=len(P);e1,e2=inv[:len(M)]+n,inv[len(M):]+n
  PP,NN=np.concatenate([P,pm]),np.concatenate([N,nmm]);t1=np.stack([a,e1,e2],1);t2=np.concatenate([np.stack([e1,b,c],1),np.stack([e1,c,e2],1)]);um=k[mix]==1;um2=np.concatenate([um,um])
  Fi=np.concatenate([F[k==3],t1[um],t2[~um2]]);Fo_=np.concatenate([F[k==0],t1[~um],t2[um2]])
  def limpa(F_):
    if not len(F_):return np.zeros((0,3)),np.zeros((0,3)),np.zeros((0,3),int)
    u,v=np.unique(F_,return_inverse=True);return PP[u],NN[u],v.reshape(-1,3)
  return limpa(Fi),limpa(Fo_),(PP[np.stack([e1,e2],1)],NN[np.stack([e1,e2],1)])
def casca(base,desl,g,cel=None,lab=.35):
  """camada a 'desl' da superfície base, só onde g<0, com a borda arredondada descendo até a base"""
  ext=inf(base,desl)
  def par(c):
    P,N,F=rede(ext,cel or c);(P,N,F),_,(ep,en)=corta(P,N,F,g);q=ep.reshape(-1,3);n=en.reshape(-1,3);t=grad(g,q);t=un(t-n*(t*n).sum(1)[:,None]);b=max(desl*.9,.006)
    an=np.linspace(0,pi/2,4);R=[q+t*np.sin(x)*b-n*(1-np.cos(x))*b for x in an]+[q+t*b-n*(b+desl*.8)];NR=[un(n*np.cos(x)+t*np.sin(x)) for x in an]+[t];m=len(q);k=len(R);PR,NR=np.stack(R,1).reshape(-1,3),np.stack(NR,1).reshape(-1,3);i=np.arange(0,m,2)[:,None]*k+np.arange(k-1)[None];i=i.ravel();j=i+k
    FR=np.concatenate([np.stack([i,j,j+1],1),np.stack([i,j+1,i+1],1)]);return np.concatenate([P,PR]),np.concatenate([N,NR]),np.concatenate([F,FR+len(P)])
  return Fo(lambda P:np.maximum(ext(P),g(P)),par)
MOD={};DADOS=[];PARTE=[int(q) for q in os.environ.get('PARTE','0/1').split('/')];VEZ=[0]
def modelo(nome,*pecas,ao=1.0,chao=False,extra=None):
  """peça = (forma, cor, célula, tinta=0). cor: '#hex', função(P)->rgb, ou lista [(região, cor), ..., base]. cor (c, tinta) também vale"""
  VEZ[0]+=1
  if (VEZ[0]-1)%PARTE[1]!=PARTE[0]:return
  fs=[p[0] for p in pecas];tudo=lambda P:np.minimum.reduce([f(P) for f in fs]+([extra(P)] if extra else [])+([P[...,1]] if chao else []));vs,ix,b=[],[],0
  for p in pecas:
    m=p[0].par(p[2]) if p[0].par else rede(p[0],p[2]);w0=float(p[3]) if len(p)>3 else 0.;ped=[]
    def pinta(m,c):  # listas dentro de listas cortam de novo o pedaço (xadrez)
      if isinstance(c,list):
        for g,q in c[:-1]:
          d,m,_=corta(*m,g);pinta(d,q)
        c=c[-1]
        if isinstance(c,list):return pinta(m,c)
      if len(m[2]):ped.append((m,c))
    pinta(m,p[1])
    for (P,N,F),c in ped:
      if not len(P):continue
      w=np.full(len(P),w0)
      if isinstance(c,tuple):c,w1=c;w=np.full(len(P),float(w1))
      C=c(P) if callable(c) else np.tile(H(c),(len(P),1));oc=sum((t-np.minimum(tudo(P+N*t),t))*k for t,k in((.02,5),(.05,3.4),(.1,1.9),(.18,.9),(.3,.4)));A=np.clip(1-ao*oc*.95,.16,1);vs.append((P,N,np.clip(C,0,1),A,w));ix.append(F+b);b+=len(P)
  P,N,C,A,w=[np.concatenate(q) for q in zip(*vs)];F=np.concatenate(ix);s=np.abs(P).max();assert b<65535,(nome,b);assert np.isfinite(P).all() and np.isfinite(N).all(),nome
  # vizinhos parecidos: guarda só a diferença para o anterior, separado por canal, e comprime tudo junto no fim
  o=N/np.abs(N).sum(1)[:,None];ne=o[:,2]<0;o2=o[:,:2].copy();o2[ne]=((1-np.abs(o[:,[1,0]]))*np.where(o[:,:2]>=0,1,-1))[ne];dif=lambda x,t:np.diff(x.astype(np.int64),axis=0,prepend=0).astype(t).tobytes();q=np.round(P/s*16383).astype(int);bs=[]
  for i in range(3):d=np.diff(q[:,i],prepend=0).astype('<i2').view('u1').reshape(-1,2);bs+=[d[:,0].tobytes(),d[:,1].tobytes()]
  bs+=[dif(np.round(o2[:,i]*127),'u1') for i in(0,1)]+[dif(np.round(A*127),'u1'),dif(np.round(w*127),'u1')]+[dif(np.round(C[:,i]*127),'u1') for i in range(3)];d=np.diff(F.ravel(),prepend=0).astype('<i2').view('u1').reshape(-1,2);bs+=[d[:,0].tobytes(),d[:,1].tobytes()]
  MOD[nome]=(round(float(s),5),b,int(F.size));DADOS.append(b''.join(bs));MOD[nome]+=(VEZ[0],)
def dg(a,b,y0,y1):  # cor que clareia de baixo para cima
  a,b=H(a),H(b);return lambda P:a+(b-a)*np.clip((P[:,1]-y0)/(y1-y0),0,1)[:,None]

if __name__=='__main__':
  import pickle,subprocess
  aqui=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,aqui)
  if 'PARTE' in os.environ:   # um dos trabalhadores: faz só a sua parte
    import modelos_fuzue
    from esculpir import MOD as M,DADOS as D
    sys.stdout.buffer.write(pickle.dumps([(m[3],k,m[:3],d) for (k,m),d in zip(M.items(),D)]));sys.exit()
  n=max(1,min(6,(os.cpu_count() or 2)-2));w=[subprocess.Popen([sys.executable,__file__],env={**os.environ,'PARTE':f'{i}/{n}','OPENBLAS_NUM_THREADS':'1'},stdout=subprocess.PIPE) for i in range(n)]
  t=sorted(q for p in w for q in pickle.loads(p.communicate()[0]));M={k:m for _,k,m,_ in t}
  for i,(k,m) in enumerate(M.items()):print(f'{k:10s}{m[1]:6d}',end='  ' if i%7<6 else '\n')
  R=os.path.dirname(aqui);z=zlib.compressobj(9,zlib.DEFLATED,-15);z=z.compress(b''.join(q[3] for q in t))+z.flush()
  open(R+'/libs/modelos.js','w',encoding='utf-8',newline='\n').write('/* Gerado por ferramentas/esculpir.py: não edite à mão. */\nwindow.MODELOS={m:'+json.dumps(M,separators=(',',':'))+',z:"'+base64.b64encode(z).decode()+'"};\n')
  print('\n',sum(m[1] for m in M.values()),'vértices,',os.path.getsize(R+'/libs/modelos.js')//1024,'KB')
