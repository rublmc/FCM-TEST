from pathlib import Path
from urllib.request import urlopen
from urllib.parse import quote
from concurrent.futures import ThreadPoolExecutor
from hashlib import sha256
import json
base='https://rublmc.github.io/FCM/'
root=Path('live-new')
files=json.loads((root/'sw.js').read_text().split('const files=')[1].split(';',1)[0])
assert len(files)==182
def verify(name):
 url=base+quote(name)
 with urlopen(url,timeout=30) as r:
  data=r.read()
  assert r.status==200 and r.url==url,name
  assert data==(root/name).read_bytes(),name
  if name in files:assert sha256(data).hexdigest()==files[name],name
 return name
with ThreadPoolExecutor(max_workers=12) as pool:
 names=list(pool.map(verify,list(files)+['sw.js']))
with urlopen(base,timeout=30) as r:assert r.read()==(root/'index.html').read_bytes()
print('HTTPS byte-identical:',len(names),'runtime resources including worker; root entry matches index.html')
