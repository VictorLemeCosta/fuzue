"""python android/gerar.py: monta fuzue.apk na raiz do projeto, sem Gradle.
Precisa do Android SDK (build-tools e uma plataforma) e do JDK. A chave de assinatura fica em android/chave/,
fora do Git: guarde uma copia, porque sem ela nao da para atualizar o aplicativo ja instalado."""
import os,shutil,subprocess,secrets,tempfile,zipfile
from pathlib import Path
A=Path(__file__).resolve().parent;R=A.parent
SDK=Path(os.environ.get('ANDROID_HOME') or Path(os.environ.get('LOCALAPPDATA',''))/'Android/Sdk')
nova=lambda p,f=lambda d:True:max((d for d in p.iterdir() if f(d)),key=lambda d:[int(x) for x in d.name.split('-')[-1].split('.')])
BT=nova(SDK/'build-tools');JAR=nova(SDK/'platforms',lambda d:(d/'android.jar').exists())/'android.jar'
exe=lambda n:str(next(p for p in(BT/n,BT/(n+'.exe'),BT/(n+'.bat')) if p.exists() and (os.name!='nt' or p.suffix)))
def roda(*c):
  r=subprocess.run([str(x) for x in c],capture_output=True,text=True,encoding='utf-8',errors='replace')
  if r.returncode:raise SystemExit(f'{Path(str(c[0])).name} falhou:\n{r.stdout}{r.stderr}')
CH=A/'chave';K=CH/'fuzue.p12';P=CH/'senha.txt'
if not K.exists():
  CH.mkdir(exist_ok=True);P.write_text(secrets.token_urlsafe(24))
  roda('keytool','-genkeypair','-keystore',K,'-storetype','PKCS12','-storepass:file',P,'-alias','fuzue','-keyalg','RSA','-keysize','3072','-validity','20000','-dname','CN=Fuzue')
with tempfile.TemporaryDirectory() as t:
  t=Path(t);res=t/'res';shutil.copytree(A/'res',res)
  for d,n in(('drawable-nodpi/batata.png','512.png'),('mipmap-xxxhdpi/icone.png','192.png')):
    (res/d).parent.mkdir(exist_ok=True);shutil.copy(R/'icones'/n,res/d)
  j=t/'assets/jogo';j.mkdir(parents=True);shutil.copy(R/'index.html',j);shutil.copy(R/'app.webmanifest',j);shutil.copytree(R/'libs',j/'libs');shutil.copytree(R/'icones',j/'icones')
  roda(exe('aapt2'),'compile','--dir',res,'-o',t/'res.zip')
  roda(exe('aapt2'),'link','-o',t/'a.apk','-I',JAR,'--manifest',A/'AndroidManifest.xml','-A',t/'assets',t/'res.zip')
  roda('javac','-encoding','UTF-8','--release','11','-cp',JAR,'-d',t/'cls',*sorted((A/'src').rglob('*.java')))
  roda(exe('d8'),'--release','--min-api','24','--lib',JAR,'--output',t,*sorted((t/'cls').rglob('*.class')))
  with zipfile.ZipFile(t/'a.apk','a',zipfile.ZIP_DEFLATED) as z:z.write(t/'classes.dex','classes.dex')
  roda(exe('zipalign'),'-f','4',t/'a.apk',t/'b.apk')
  roda(exe('apksigner'),'sign','--ks',K,'--ks-pass','file:'+str(P),'--out',t/'c.apk',t/'b.apk')
  roda(exe('apksigner'),'verify',t/'c.apk');shutil.copy(t/'c.apk',R/'fuzue.apk')
print('fuzue.apk',round((R/'fuzue.apk').stat().st_size/1e6,2),'MB')
