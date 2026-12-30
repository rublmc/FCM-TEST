from pathlib import Path
import tempfile,hashlib,zipfile,json,subprocess
root=Path('candidates/v4.5.0')
out=Path('backups/FC_Manager_27_v4.5.0.zip')
out.parent.mkdir(exist_ok=True)
sha=lambda data:hashlib.sha256(data).hexdigest()
files={f.relative_to(root).as_posix():f for f in root.rglob('*') if f.is_file()}
assert set(files)=={p.relative_to('candidates/v4.4.0').as_posix() for p in Path('candidates/v4.4.0').rglob('*') if p.is_file()}
worker=files['sw.js'].read_text()
manifest=json.loads(files['manifest.webmanifest'].read_bytes())
assert manifest['id']=='./test-4500' and '4.5.0' in manifest['name']
assert json.loads(worker.split('=',1)[1].split(';',1)[0])=={n:sha(f.read_bytes()) for n,f in files.items() if n not in ['sw.js','README.md']}
for n in ['FCM_KI_UEBERGABE.md','FCM_TESTBERICHT_4.5.0.md','FCM_KONZEPT_5.0.0.md']:
 files[n]=Path(n)
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for name,path in sorted(files.items()):
  assert not path.is_symlink() and path.suffix not in ['.zip','.json','.mp3','.wav']
  z.write(path,name)
with zipfile.ZipFile(out) as z,tempfile.TemporaryDirectory() as tmp:
 assert not z.testzip() and sorted(z.namelist())==sorted(files)
 z.extractall(tmp)
 assert all((Path(tmp)/n).read_bytes()==f.read_bytes() for n,f in files.items())
print(len(files),'validated',out.stat().st_size)
Path(str(out)+'.sha256').write_text(sha(out.read_bytes())+'  '+out.name+'\n')
