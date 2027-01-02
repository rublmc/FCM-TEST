from pathlib import Path
import shutil,json,hashlib,zipfile
source=Path('test/candidates/v4.9.3')
old=Path('live')
dest=Path('prepared')
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
archive=Path('test/backups/FC_Manager_27_v4.9.3.zip')
assert sha(archive)=='953f583ee069956c8458308fac63822716656ff241251463394b32cc48a52457'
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
for name in ['app.js','career.js']:patch(name,'TEST · 4.9.3 · 4903','4.9.3 · 4903')
for name in ['index.html','start.html']:patch(name,'FC Manager 27 · Test · 4.9.3 · 4903','FC Manager 27 · 4.9.3')
patch('kernel.js','FCM_TEST_MODE=true','FCM_TEST_MODE=false')
patch('release.js',"channel:'TEST'","channel:'LIVE'")
patch('app-update.js',"fcm-test-4903:deferred","fcm-live-4:deferred")
patch('manual.js','Öffne die TEST-Adresse online in Safari.','Öffne die Spieladresse online in Safari.')
patch('manual.js','../muster-v4901/','./muster-v4901/')
shutil.copyfile(old/'manifest.webmanifest',dest/'manifest.webmanifest')
(dest/'README.md').write_text('# FC MANAGER 27 · LIVE 4.9.3 · Build 4903\n\nFußballmanager für den Browser und als installierbare App. Spielstände und Datenpakete werden lokal gespeichert.\n')
shutil.copyfile(old/'.nojekyll',dest/'.nojekyll')
patch('sw.js',"channel:'TEST'","channel:'LIVE'")
worker=dest/'sw.js'
body=worker.read_text().split('const APP_VERSION=',1)[1].split(';',1)[1]
runtime={p.relative_to(dest).as_posix():sha(p) for p in sorted(dest.rglob('*')) if p.is_file() and p.name not in {'sw.js','.nojekyll','README.md'}}
rev=hashlib.sha256(json.dumps(['4.9.3',runtime]).encode()).hexdigest()[:16]
worker.write_text('const files='+json.dumps(runtime,indent=2)+';\nconst prefix="fcm-live-4:"+self.registration.scope+":";\nconst version=prefix+"'+rev+'";\nconst APP_VERSION=\'4.9.3\';'+body)
shutil.copytree('test/reports/v4.9.1/muster',dest/'muster-v4901',dirs_exist_ok=True)
assert len(list((dest/'muster-v4901').glob('*.zip')))==4
assert all((old/'muster-v4901'/p.name).read_bytes()==p.read_bytes() for p in (dest/'muster-v4901').glob('*.zip'))
assert sha(Path('previous.zip'))=='a15880eab21c167dc37ad3d6da1c9d6b7ca81a8c95ace4cb6c3d5d33550eb34b'
with zipfile.ZipFile('previous.zip') as z:
 assert not z.testzip()
 for p in old.rglob('*'):
  if p.is_file() and '.git' not in p.parts:
   assert z.read(p.relative_to(old).as_posix())==p.read_bytes(),p
print('verified TEST ZIP; prepared LIVE',len(runtime),'runtime files; revision',rev)
