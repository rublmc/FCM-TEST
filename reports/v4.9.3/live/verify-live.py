from pathlib import Path
import urllib.request,concurrent.futures,hashlib,time
root=Path('prepared');base='https://rublmc.github.io/FCM/'
files={f.relative_to(root).as_posix():f.read_bytes() for f in root.rglob('*') if f.is_file() and f.name not in {'.nojekyll','README.md'}}
files['']= (root/'index.html').read_bytes()
def check(item):
 name,want=item
 for i in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(base+name+'?verify=4903',headers={'Cache-Control':'no-cache'}),timeout=25) as r:
    got=r.read()
    if r.status==200 and got==want:return name,None
    err=f'HTTP {r.status} sha={hashlib.sha256(got).hexdigest()}'
  except Exception as e:err=str(e)
  time.sleep(1)
 return name,err
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex: result=list(ex.map(check,files.items()))
bad=[r for r in result if r[1]]
print(f'{len(result)-len(bad)}/{len(result)} byteidentisch',bad)
assert not bad
