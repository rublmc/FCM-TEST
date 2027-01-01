from pathlib import Path
import shutil,json,hashlib,zipfile
source=Path('test/candidates/v4.9.1')
old=Path('live')
dest=Path('prepared')
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
archive=Path('test/backups/FC_Manager_27_v4.9.1.zip')
assert sha(archive)=='0d674e8afcd136e6b3beb7feba67052051b5bfd9177a0a804af8afd9ad1ed660'
with zipfile.ZipFile(archive) as z:
 assert not z.testzip()
 files={p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file()}
 assert {n for n in z.namelist() if not n.endswith('/')}==files|{'FCM_KI_UEBERGABE.md'}
 for n in files: assert z.read(n)==(source/n).read_bytes(),n
assert {p.relative_to(source).as_posix() for p in (source/'assets/privatleben').rglob('*.webp')}=={p.relative_to(old).as_posix() for p in (old/'assets/privatleben').rglob('*.webp')}
for p in (source/'assets/privatleben').rglob('*.webp'):assert sha(p)==sha(old/p.relative_to(source))
shutil.copytree(source,dest,dirs_exist_ok=True)
def patch(name,a,b):
 p=dest/name;s=p.read_text();assert s.count(a)==1,(name,a,s.count(a));p.write_text(s.replace(a,b))
for name in ['app.js','career.js']:patch(name,'TEST · 4.9.1 · 4901','4.9.1 · 4901')
for name in ['index.html','start.html']:patch(name,'FC Manager 27 · Test · 4.9.1 · 4901','FC Manager 27 · 4.9.1')
patch('kernel.js','FCM_TEST_MODE=true','FCM_TEST_MODE=false')
patch('release.js',"channel:'TEST'","channel:'LIVE'")
patch('app-update.js',"fcm-test-4901:deferred","fcm-live-4:deferred")
patch('manual.js','Öffne die TEST-Adresse online in Safari.','Öffne die Spieladresse online in Safari.')
patch('manual.js','../muster-v4901/','./muster-v4901/')
shutil.copyfile(old/'manifest.webmanifest',dest/'manifest.webmanifest')
(dest/'README.md').write_text('# FC MANAGER 27 · LIVE 4.9.1 · Build 4901\n\nFußballmanager für den Browser und als installierbare App. Spielstände und Datenpakete werden lokal gespeichert.\n')
shutil.copyfile(old/'.nojekyll',dest/'.nojekyll')
patch('sw.js',"channel:'TEST'","channel:'LIVE'")
# One-time compatibility with the actual LIVE 4900 predecessor: it sends no target.
# Only before any approved-shell record exists and with known predecessor cache.
# Keep complete integrity, exact target for all new clients, one-window and sender guards.
patch('sw.js',"if(event.data.target!==release.version+'-'+release.build||!await intact())return reply({accepted:false,reason:'incomplete'});", """const legacy=event.data.target===undefined&&!await selected()&&
     await caches.has(prefix+'f3978d9cad26d4cf');
   if((!legacy&&event.data.target!==release.version+'-'+release.build)||!await intact())
     return reply({accepted:false,reason:'incomplete'});""")
worker=dest/'sw.js'
body=worker.read_text().split('const APP_VERSION=',1)[1].split(';',1)[1]
runtime={p.relative_to(dest).as_posix():sha(p) for p in sorted(dest.rglob('*')) if p.is_file() and p.name not in {'sw.js','.nojekyll','README.md'}}
rev=hashlib.sha256(json.dumps(['4.9.1',runtime]).encode()).hexdigest()[:16]
worker.write_text('const files='+json.dumps(runtime,indent=2)+';\nconst prefix="fcm-live-4:"+self.registration.scope+":";\nconst version=prefix+"'+rev+'";\nconst APP_VERSION=\'4.9.1\';'+body)
shutil.copytree('test/reports/v4.9.1/muster',dest/'muster-v4901',dirs_exist_ok=True)
assert len(list((dest/'muster-v4901').glob('*.zip')))==4
print('verified TEST ZIP; prepared LIVE',len(runtime),'runtime files; revision',rev)
