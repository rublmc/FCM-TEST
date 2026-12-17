"""Check the offline release and build or recheck the game-only archive."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

parser = argparse.ArgumentParser()
parser.add_argument('archive', type=Path)
parser.add_argument('--verify-existing', action='store_true')
args = parser.parse_args()
source, baseline = Path('source'), Path('baseline')
worker = (source / 'sw.js').read_text()
pattern = re.compile(r'const FILES = (\{.*?\n\});', re.S)
manifest = json.loads(pattern.search(worker)[1])
old = json.loads(pattern.search((baseline / 'sw.js').read_text())[1])
assert set(manifest) == (set(old) - {'standard.css'}) | {'fresh.css'}
assert "VERSION = '2.0.0'" in worker and "ASSET_VERSION = '63.0'" in worker
cache_digest = hashlib.sha256(pattern.search(worker)[1].encode()).hexdigest()[:12]
assert f'2000-{cache_digest}' in worker
for name, checksum in manifest.items():
    assert hashlib.sha256((source / name).read_bytes()).hexdigest() == checksum, name
for name in ['index.html', 'start.html']:
    page = (source / name).read_text()
    urls = re.findall(r'(?:src|href)="([^"?#]+\.(?:js|css))\?v=([^"#]+)"', page)
    assert urls and all(file in manifest and version == '63.0' for file, version in urls), name
assert (source / 'data.js').read_text() == (baseline / 'data.js').read_text().replace('"1.59.0"','"2.0.0"',1).replace('"62.0"','"63.0"',1)
protected = [name for name in old if name.startswith(('Data/','audio/'))]
protected += ['sound.js','crowd.js','liveticker_engine.js','matchmetrics.js','matchplan.js','manifest.webmanifest',
              'league.js','intl.js','world.js','storage.js','transfers.js','finance.js','loans.js','academy.js']
for name in protected:
    assert manifest[name] == old[name], name
for path in sorted([*source.glob('*.js'), *Path('tests').glob('*.cjs'), *Path('tests/v2.0.0').glob('*.cjs')]):
    subprocess.run(['node', '--check', str(path)], check=True)
files = sorted([*manifest, 'sw.js'])
if not args.verify_existing:
    args.archive.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.archive, 'w', compression=ZIP_DEFLATED, compresslevel=9) as output:
        for name in files:
            entry = ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            output.writestr(entry, (source / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(args.archive) as archive:
    assert archive.testzip() is None and archive.namelist() == files
    for name in files:
        assert archive.read(name) == (source / name).read_bytes(), name
out = {'passed': True, 'file': args.archive.name, 'bytes': args.archive.stat().st_size,
       'sha256': hashlib.sha256(args.archive.read_bytes()).hexdigest(), 'cacheFiles': len(manifest),
       'archiveFiles': len(files), 'protectedFiles': len(protected),
       'changedRuntimeFiles': [name for name in files if manifest.get(name) != old.get(name) or name == 'sw.js']}
report = Path('reports/v2.0.0')
report.mkdir(parents=True, exist_ok=True)
(report/'package.json').write_text(json.dumps(out, indent=2)+'\n')
print(json.dumps(out, indent=2))
