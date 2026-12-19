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
assert 'VERSION = \'2.1.0\'' in worker and "ASSET_VERSION = '64.0'" in worker
assert '2100-'+hashlib.sha256(m[1].encode()).hexdigest()[:12] in worker
assert files==sorted(p.relative_to(source).as_posix() for p in source.rglob('*') if p.is_file())
for name,digest in manifest.items():
    assert hashlib.sha256((source/name).read_bytes()).hexdigest()==digest,name
for page in ('start.html','index.html'):
    urls=re.findall(r'(?:src|href)="([^"?#]+\.(?:js|css))\?v=([^"#]+)"',(source/page).read_text())
    assert urls and all(path in manifest and version=='64.0' for path,version in urls)
for file in source.glob('*.js'):
    subprocess.run(['node','--check',str(file)],check=True)
if not args.verify_existing:
    with ZipFile(args.archive,'w',ZIP_DEFLATED,compresslevel=9) as output:
        for name in files:
            entry=ZipInfo(name,(2026,12,19,0,0,0))
            entry.create_system=3
            entry.external_attr=0o100644<<16
            output.writestr(entry,(source/name).read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
with ZipFile(args.archive) as z:
    assert z.testzip() is None and z.namelist()==files
    for name in files:
        assert z.read(name)==(source/name).read_bytes(),name
report={'passed':True,'filename':args.archive.name,'files':files,'cacheFiles':len(manifest),
        'bytes':args.archive.stat().st_size,'sha256':hashlib.sha256(args.archive.read_bytes()).hexdigest()}
Path('reports/v2.1.0/package.json').write_text(json.dumps(report,indent=2)+'\n')
print(f"{len(files)} Dateien, SHA-256 {report['sha256']}")
