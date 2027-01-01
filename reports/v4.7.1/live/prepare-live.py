from pathlib import Path
from hashlib import sha256
import zipfile, shutil, json,io
from PIL import Image
root=Path('test/candidates/v4.7.1-4701g'); dest=Path('live-new'); old=Path('live')
z=zipfile.ZipFile('test/backups/FC_Manager_27_v4.7.1-4701g.zip')
assert z.testzip() is None
for p in root.rglob('*'):
 if p.is_file(): assert z.read(p.relative_to(root).as_posix())==p.read_bytes(),p
shutil.copytree(root,dest,dirs_exist_ok=True)
def replace(name,a,b):
 p=dest/name; s=p.read_text(); assert s.count(a)==1,(name,a,s.count(a));p.write_text(s.replace(a,b))
replace('kernel.js','const FCM_TEST_MODE=true, FCM_TEST_BUILD=\'4701g\';','const FCM_TEST_MODE=false, FCM_TEST_BUILD=\'4701g\';')
for f in ['career.js','app.js']:replace(f,'TEST · 4.7.1 · 4701g','4.7.1')
for f in ['start.html','index.html']:replace(f,'FC Manager 27 · Test · 4.7.1 · 4701g','FC Manager 27 · 4.7.1')
# exact old LIVE manifest identity, unchanged relative to approved candidate except name, short_name and id
m=json.loads((dest/'manifest.webmanifest').read_text()); om=json.loads((old/'manifest.webmanifest').read_text())
for k in ['name','short_name','id']: m[k]=om[k]
assert m==om
shutil.copyfile(old/'manifest.webmanifest',dest/'manifest.webmanifest')
shutil.copyfile(old/'.nojekyll',dest/'.nojekyll')
(dest/'README.md').write_text((old/'README.md').read_text().replace('4.7.0','4.7.1').replace('4700','4701g'))
worker=dest/'sw.js'; files={p.relative_to(dest).as_posix():sha256(p.read_bytes()).hexdigest() for p in sorted(dest.rglob('*')) if p.is_file() and p.suffix!='.md' and p.name not in {'sw.js','.nojekyll'}}
body=worker.read_text().split('const APP_VERSION=',1)[1].split(';',1)[1]
build=sha256(json.dumps(['4.7.1',files]).encode()).hexdigest()[:16]
worker.write_text('const files='+json.dumps(files,indent=2)+';\nconst prefix="fcm-live-4:"+self.registration.scope+":";\nconst version=prefix+"'+build+'";\nconst APP_VERSION=\'4.7.1\';'+body)
changed=[p.relative_to(root).as_posix() for p in root.rglob('*') if p.is_file() and p.read_bytes()!=(dest/p.relative_to(root)).read_bytes()]
assert set(changed)=={'kernel.js','career.js','app.js','start.html','index.html','manifest.webmanifest','README.md','sw.js'},changed
print('approved archive matched candidate; LIVE-only differences:',changed,'hashes',len(files),'revision',build)
# neutral generated stadium image, never any original data
buf=io.BytesIO();Image.new('RGB',(80,40),(20,50,80)).save(buf,format='WEBP');img=buf.getvalue()
manifest=dict(schemaVersion=1,packageType='stadiums',packageId='fcm27-stadiums',name='Neutraler Test',version='1.0.0',compatibleGameVersions='>=4.2.0 <5.0.0',entryPoint='stadiums.json')
data={'stadiums':{'neutral-0':dict(path='stadiums/neutral.webp',sha256=sha256(img).hexdigest(),width=80,height=40)}}
with zipfile.ZipFile('neutral-stadium.zip','w') as w:
 w.writestr('manifest.json',json.dumps(manifest));w.writestr('stadiums.json',json.dumps(data));w.writestr('stadiums/neutral.webp',img)
