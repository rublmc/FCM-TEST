"""Build or verify the standalone public game ZIP."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

parser=argparse.ArgumentParser()
parser.add_argument('archive',type=Path)
parser.add_argument('--verify-existing',action='store_true')
args=parser.parse_args()
source=Path('source')
worker=(source/'sw.js').read_text()
m=re.search(r'const FILES = (\{.*?\n\});',worker,re.S)
manifest=json.loads(m[1])
files=sorted([*manifest,'sw.js'])
assert all(not f.startswith(('Data/','audio/')) for f in files)
assert not any(f.lower().endswith(('.mp3','.wav','.zip')) for f in files)
assert 'VERSION = \'2.3.0\'' in worker and "ASSET_VERSION = '66.1'" in worker
assert '2300-'+hashlib.sha256(m[1].encode()).hexdigest()[:12] in worker
assert files==sorted(p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file())
for name,digest in manifest.items():
    assert hashlib.sha256((source/name).read_bytes()).hexdigest()==digest,name
for page in ('start.html','index.html'):
    urls=re.findall(r'(?:src|href)="([^"?#]+\.(?:js|css))\?v=([^"#]+)"',(source/page).read_text())
    assert urls and all(path in manifest and version=='66.1' for path,version in urls)
for file in source.glob('*.js'):
    subprocess.run(['node','--check',str(file)],check=True)
# Root of archive is the installable game. Only whitelisted neutral QA material follows.
testdir = Path(__file__).resolve().parent
repo = Path('repo') if Path('repo/candidates').is_dir() else Path('.')
payload = {name:source/name for name in files}
for pattern in ('*.cjs','*.py','neutral-stadium/*'):
    for path in testdir.glob(pattern):
        payload['qa/tests/'+path.relative_to(testdir).as_posix()]=path
for name in ('codecs','database','graphics','sound'):
    path=Path(f'fixtures-neutral/neutral-{name}.zip')
    payload['qa/'+path.as_posix()]=path
payload['qa/baseline-v2.2.1.zip']=repo/'backups/FC_Manager_27_v2.2.1.zip'
payload['qa/release-230.yml']=repo/'.github/workflows/release-230.yml'
for name in ('CHANGELOG.md','RESTORE.md'):
    payload[name]=Path('reports/v2.3.0')/name
assert hashlib.sha256(payload['qa/baseline-v2.2.1.zip'].read_bytes()).hexdigest()=='5ab192e291095bd1c3a231570e0fd1adb39759845b2fda812261d763bf5f7094'
if not args.verify_existing:
    with ZipFile(args.archive,'w',ZIP_DEFLATED,compresslevel=9) as output:
        for name,path in sorted(payload.items()):
            entry=ZipInfo(name,(2026,12,19,0,0,0))
            entry.create_system=3
            entry.external_attr=0o100644<<16
            output.writestr(entry,path.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
from tempfile import TemporaryDirectory
with ZipFile(args.archive) as z, TemporaryDirectory() as restored:
    assert z.testzip() is None and z.namelist()==sorted(payload)
    z.extractall(restored)
    for name,path in payload.items():
        assert (Path(restored)/name).read_bytes()==path.read_bytes(),name
report={'passed':True,'filename':args.archive.name,'files':sorted(payload),'cacheFiles':len(manifest),
        'runtimeFiles':len(files),'javascriptFiles':len(list(source.glob("*.js"))),
        'extractedByteIdentical':True,'bytes':args.archive.stat().st_size,
        'sha256':hashlib.sha256(args.archive.read_bytes()).hexdigest()}
Path('reports/v2.3.0/package.json').write_text(json.dumps(report,indent=2)+'\n')
print(f"{len(payload)} Dateien, SHA-256 {report['sha256']}")
