from pathlib import Path
import tempfile,hashlib,zipfile,json,subprocess,sys
version=sys.argv[1]
assert version=='4.7.1'
build='4701g'
root=Path('candidates/v'+version+'-4701g')
out=Path('backups/FC_Manager_27_v'+version+'-4701g.zip')
assert not out.exists()
sha=lambda data:hashlib.sha256(data).hexdigest()
files={f.relative_to(root).as_posix():f for f in root.rglob('*') if f.is_file()}
ref=Path('candidates/v4.7.1-final')
images={n for n in files if n.startswith('assets/privatleben/') and n.endswith('.webp')}
assert len(images)==140 and max(files[n].stat().st_size for n in images)<=80000 and sum(files[n].stat().st_size for n in images)<=8000000
new={f'assets/privatleben/{k}/{i}.webp' for k,n in [('fahrzeuge',40),('uhren',10)] for i in range(1,n+1)}
assert set(files)-new=={p.relative_to(ref).as_posix() for p in ref.rglob('*') if p.is_file()}
for name,f in files.items():
 if name not in new and f.suffix not in ['.js','.html','.md','.webmanifest','.css']:assert f.read_bytes()==(ref/name).read_bytes()
worker=files['sw.js'].read_text()
manifest=json.loads(files['manifest.webmanifest'].read_bytes())
assert manifest['id']=='./test-'+build and version in manifest['name']
assert 'fcm-test-'+build+':' in worker and f"FCM_TEST_MODE=true, FCM_TEST_BUILD='{build}'" in files['kernel.js'].read_text()
assert json.loads(worker.split('=',1)[1].split(';',1)[0])=={n:sha(f.read_bytes()) for n,f in files.items() if n not in ['sw.js','README.md']}
subprocess.run(['git','archive','--format=zip','-o',str(out),'HEAD:'+str(root)],check=True)
files['FCM_KI_UEBERGABE.md']=Path('FCM_KI_UEBERGABE.md')
with zipfile.ZipFile(out,'a',compression=zipfile.ZIP_DEFLATED) as z:
 z.write('FCM_KI_UEBERGABE.md')
with zipfile.ZipFile(out) as z,tempfile.TemporaryDirectory() as tmp:
 assert not z.testzip() and sorted(n for n in z.namelist() if not n.endswith('/'))==sorted(files)
 z.extractall(tmp)
 assert all((Path(tmp)/n).read_bytes()==f.read_bytes() for n,f in files.items())
print(len(files),'validated',out.stat().st_size,sha(out.read_bytes()))
Path(str(out)+'.sha256').write_text(sha(out.read_bytes())+'  '+out.name+'\n')
