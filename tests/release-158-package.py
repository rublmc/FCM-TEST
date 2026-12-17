"""Verify the candidate and build the reproducible game-only release archive."""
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
source = Path('source')
baseline = Path('baseline')
manifest_re = re.compile(r'const FILES = (\{.*?\n\});', re.S)
worker = (source / 'sw.js').read_text()
manifest = json.loads(manifest_re.search(worker)[1])
original = json.loads(manifest_re.search((baseline / 'sw.js').read_text())[1])
assert set(manifest) - set(original) == {'layout.css', 'layout.js'}
assert set(original) <= set(manifest)
assert "const VERSION = '1.58.0';" in worker
assert "const ASSET_VERSION = '61.0';" in worker
assert hashlib.sha256(json.dumps(manifest, ensure_ascii=False, indent=2).encode()).hexdigest()[:12] in worker
changed = {'appearance.js','club.js','data.js','index.html','layout.css','layout.js','menu.js','navigation.js','settings.js',
           'squad.js','stadium.js','start.html','statistics.js','storage.js','sw.js','tactical.js','tactics.js','training.js'}
for name, checksum in manifest.items():
    runtime_file = source / name
    assert hashlib.sha256(runtime_file.read_bytes()).hexdigest() == checksum, name
    if name not in changed:
        assert original[name] == checksum and runtime_file.read_bytes() == (baseline / name).read_bytes(), name
for name in ['index.html', 'start.html']:
    page = (source / name).read_text()
    urls = re.findall(r'(?:src|href)="([^"?#]+\.(?:js|css))\?v=([^"#]+)"', page)
    assert urls and all(file in manifest and version == '61.0' for file, version in urls), name
    assert 'layout.css?v=61.0' in page
assert 'layout.js?v=61.0' in (source / 'index.html').read_text()
assert 'GAME_VERSION = "1.58.0"' in (source / 'data.js').read_text()
for file in sorted([*source.glob('*.js'), *Path('tests').glob('release-158-*.cjs')]):
    subprocess.run(['node', '--check', str(file)], check=True)

files = sorted([*manifest, 'sw.js'])
if not args.verify_existing:
    args.archive.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.archive, 'w', compression=ZIP_DEFLATED, compresslevel=9) as output:
        for name in files:
            info = ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            output.writestr(info, (source / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(args.archive) as archive:
    assert archive.testzip() is None
    assert archive.namelist() == files
    for name in files:
        assert archive.read(name) == (source / name).read_bytes(), name
report = {
    'passed': True,
    'file': args.archive.name,
    'bytes': args.archive.stat().st_size,
    'sha256': hashlib.sha256(args.archive.read_bytes()).hexdigest(),
    'runtimeFiles': len(files),
    'cacheEntries': len(manifest),
    'changedRuntimeFiles': sorted(changed),
    'baselineUnchangedRuntimeFiles': len(files) - len(changed),
    'countryPackages': len(list((source / 'Data').glob('update_*.json'))),
    'audioFiles': len(list((source / 'audio').glob('*.mp3'))),
    'manifestIdentityByteIdentical': manifest['manifest.webmanifest'] == original['manifest.webmanifest'],
}
report_file = Path('reports/v1.58.0/package.json')
report_file.parent.mkdir(parents=True, exist_ok=True)
report_file.write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
