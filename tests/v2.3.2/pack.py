from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
from html.parser import HTMLParser
import re, json,subprocess
root=Path("source")
backups=Path("repo/backups")
report=Path("reports/v2.3.2")
name="FC_Manager_27_v2.3.2.zip"
out=backups/name
files={p.relative_to(root).as_posix():p.read_bytes() for p in root.rglob('*') if p.is_file()}
worker=files['sw.js'].decode()
assets=json.loads(re.search(r'const FILES = (\{.*?\n\});',worker,re.S)[1])
assert set(files)==set(assets)|{'sw.js'}
for key,data in files.items():
 assert key=='sw.js' or sha256(data).hexdigest()==assets[key],key
 assert Path(key).suffix in {'.html','.js','.css','.txt','.woff','.webmanifest','.webp','.svg','.png'}
 assert not key.endswith('.txt') or key.endswith('LICENSE.txt')
 if key.endswith('.js'):subprocess.run(['node','--check',str(root/key)],check=True)
class Verify(HTMLParser):
 def handle_starttag(self,tag,attrs):
  for key,val in attrs:
   if key not in ['src','href']:continue
   path=val.split('?')[0];assert path in files,val
   if path.endswith(('.css','.js')):assert val.endswith('?v=66.4'),val
for page in ('start.html','index.html'):
 s=files[page].decode();Verify().feed(s);assert '2.3.1' not in s
for m in json.loads(files['manifest.webmanifest'])['icons']:assert m['src'] in files
icons=set(re.findall(r'<symbol id="([\w-]+)"',files['symbols.svg'].decode()))
used=set(re.findall(r'symbols\.svg#([\w-]+)',b'\n'.join(data for fn,data in files.items() if fn.endswith(('.js','.html'))).decode()))
assert used<=icons
with ZipFile(out,'w') as archive:
 for k,v in sorted(files.items()):
  f=ZipInfo(k,(2026,12,19,0,0,0));f.external_attr=0o100644<<16
  archive.writestr(f,v,compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(out) as archive:
 assert archive.testzip() is None
 assert sorted(archive.namelist())==sorted(files)
 assert all(archive.read(k)==v for k,v in files.items())
 archive.extractall('restored')
for f in root.rglob('*'):
 if f.is_file():assert (Path('restored')/f.relative_to(root)).read_bytes()==f.read_bytes()
digest=sha256(out.read_bytes()).hexdigest()
(backups/(name+'.sha256')).write_text(digest+'  '+name+'\n')
result=dict(sha256=digest,files=len(files),compressed=out.stat().st_size,bytes=sum(map(len,files.values())),javascript=sum(k.endswith('.js') for k in files),icons=len(used),crc=True,hashMatch=len(assets),restoredByteIdentical=True,paths=sorted(files))
(report/'zip.json').write_text(json.dumps(result,indent=2)+'\n')
print(digest,len(files),out.stat().st_size,'bytes')
