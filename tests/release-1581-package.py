"""Verify the fixed 1.58.0 baseline, cache manifest and the game-only ZIP."""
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
manifest_re = re.compile(r'const FILES = (\{.*?\n\});', re.S)
worker_path = source / 'sw.js'
worker = worker_path.read_text()
original = json.loads(manifest_re.search((baseline / 'sw.js').read_text())[1])
files = sorted(set(original) | {'matchreport.js', 'matchreport.css'})
manifest = {name: hashlib.sha256((source / name).read_bytes()).hexdigest() for name in files}
encoded = json.dumps(manifest, ensure_ascii=False, indent=2)
cache_id = '1581-' + hashlib.sha256(encoded.encode()).hexdigest()[:12]
expected_worker = (baseline / 'sw.js').read_text().replace("VERSION = '1.58.0'", "VERSION = '1.58.1'").replace("ASSET_VERSION = '61.0'", "ASSET_VERSION = '61.1'")
expected_worker = re.sub(r"CACHE_PREFIX \+ '1580-[^']+'", f"CACHE_PREFIX + '{cache_id}'", expected_worker)
expected_worker = manifest_re.sub(lambda _: f'const FILES = {encoded};', expected_worker)
if not args.verify_existing:
    worker_path.write_text(expected_worker)
    worker = expected_worker
assert worker == expected_worker
changed = {'appearance.js','clean.css','club.js','data.js','index.html','layout.js','liveticker_ui.js','matchmetrics.js',
           'matchplan.js','matchreport.css','matchreport.js','navigation.js','start.html','statistics.js','storage.js'}
assert set(files) - set(original) == {'matchreport.css', 'matchreport.js'}
assert {f for f in files if manifest[f] != original.get(f)} == changed
for name in ['index.html', 'start.html']:
    page = (source / name).read_text()
    urls = re.findall(r'(?:src|href)="([^"?#]+\.(?:js|css))\?v=([^"#]+)"', page)
    assert urls and all(file in manifest and version == '61.1' for file, version in urls), name
assert 'matchreport.js?v=61.1' in (source / 'index.html').read_text()
assert 'matchreport.css?v=61.1' in (source / 'index.html').read_text()
assert (source / 'data.js').read_text() == (baseline / 'data.js').read_text().replace('"1.58.0"','"1.58.1"',1).replace('"61.0"','"61.1"',1)
metrics = (baseline / 'matchmetrics.js').read_text().split('\nfunction buildMatchMetricsHtml',1)[0].rstrip()+'\n'
assert (source / 'matchmetrics.js').read_text() == metrics
old_plan = (baseline / 'matchplan.js').read_text().split('function buildMatchAnalysisHtml',1)
new_plan = (source / 'matchplan.js').read_text().split('function buildMatchAnalysisHtml',1)
assert new_plan[0] == old_plan[0]
assert new_plan[1].split('// CO-TRAINER: AUFSTELLUNG MIT ROTATION',1)[1] == old_plan[1].split('// CO-TRAINER: AUFSTELLUNG MIT ROTATION',1)[1]
for file in sorted([*source.glob('*.js'), *Path('tests').glob('release-1581-*.cjs')]):
    subprocess.run(['node', '--check', str(file)], check=True)

runtime = sorted([*files, 'sw.js'])
if not args.verify_existing:
    args.archive.parent.mkdir(parents=True, exist_ok=True)
    with ZipFile(args.archive, 'w', compression=ZIP_DEFLATED, compresslevel=9) as output:
        for name in runtime:
            info = ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            output.writestr(info, (source / name).read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
with ZipFile(args.archive) as archive:
    assert archive.testzip() is None and archive.namelist() == runtime
    for name in runtime:
        assert archive.read(name) == (source / name).read_bytes(), name
report = {'passed': True, 'file': args.archive.name, 'bytes': args.archive.stat().st_size,
          'sha256': hashlib.sha256(args.archive.read_bytes()).hexdigest(), 'cache': cache_id,
          'runtimeFiles': len(runtime), 'cacheEntries': len(files),
          'changedRuntimeFiles': sorted(changed | {'sw.js'}), 'identicalOtherAssets': len(files)-len(changed),
          'manifestIdentical': manifest['manifest.webmanifest'] == original['manifest.webmanifest']}
Path('reports/v1.58.1').mkdir(parents=True, exist_ok=True)
Path('reports/v1.58.1/package.json').write_text(json.dumps(report, indent=2)+'\n')
print(json.dumps(report, indent=2))
