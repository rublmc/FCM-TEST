#!/usr/bin/env python3
"""Build a test-only Pages copy of the exact approved CI ZIP.
The production candidate and existing root test site are never modified.
"""
import hashlib
import json
import re
import sys
import zipfile
from pathlib import Path, PurePosixPath

EXPECTED_ZIP = '294f0c77bca6d0e422711166223bf291e0f91cf22d90a600aa46a991f4ec22f0'
EXPECTED_GAME_FILES = 99
HASH = lambda b: hashlib.sha256(b).hexdigest()
archive, target = map(Path, sys.argv[1:3])
assert HASH(archive.read_bytes()) == EXPECTED_ZIP, 'Ungeprüftes ZIP'
assert not target.exists(), f'Ziel existiert bereits: {target}'
target.mkdir(parents=True)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for entry in z.infolist():
        parts = PurePosixPath(entry.filename).parts
        assert not entry.filename.startswith('/') and '..' not in parts
        assert (entry.external_attr >> 16) & 0o170000 != 0o120000
    z.extractall(target)
assert len([p for p in target.rglob('*') if p.is_file()]) == EXPECTED_GAME_FILES
assert 'GAME_VERSION = "1.57.0"' in (target/'data.js').read_text()
sw_path = target/'sw.js'
sw = sw_path.read_text()
match = re.search(r'const FILES = (\{.*?\});', sw, re.S)
assert match
original_files = json.loads(match.group(1))
assert len(original_files) == 94
for name, digest in original_files.items():
    assert HASH((target/name).read_bytes()) == digest, f'Originaldatei verändert: {name}'

# IndexedDB, localStorage and sessionStorage keys must be distinct even on the same origin.
changed = []
for p in target.glob('*.js'):
    if p.name == 'sw.js':
        continue
    old = p.read_text()
    new = re.sub(r"""(['"])fcm_(?!test157_)""", r'\1fcm_test157_', old)
    new = re.sub(r"""(['"])fcm27\1""", r'\1fcm27_test157\1', new)
    assert not re.search(r"""(['"])fcm_(?!test157_)""", new), p.name
    assert not re.search(r"""(['"])fcm27\1""", new), p.name
    if p.name == 'pwa.js':
        assert '<h2 id="fcm-app-title">FC MANAGER 27</h2>' in new
        new = new.replace('<h2 id="fcm-app-title">FC MANAGER 27</h2>', '<h2 id="fcm-app-title">FC MANAGER 27 TEST</h2>')
    if new != old:
        p.write_text(new)
        changed.append(p.name)
expected_js = {'appearance.js','data.js','navigation.js','settings.js','storage.js','pwa.js'}
assert set(changed) == expected_js, changed

storage = (target/'storage.js').read_text()
for key in ('fcm27_test157','fcm_test157_savegame_v1','fcm_test157_database_v1','fcm_test157_slots','fcm_test157_active_slot','fcm_test157_save_'):
    assert repr(key) in storage, key
assert "'fcm_test157_theme'" in (target/'appearance.js').read_text()
assert "'fcm_test157_navigation_tabs'" in (target/'navigation.js').read_text()
assert "'fcm_test157_settings'" in (target/'settings.js').read_text()
assert "'fcm_test157_crests_v1'" in (target/'settings.js').read_text()
assert "'fcm_test157_database_v1'" in (target/'data.js').read_text()

# Distinct Home Screen label and clearly visible header in both themes.
for name in ('start.html','index.html'):
    p = target/name
    t = p.read_text()
    t = re.sub(r'<title>.*?</title>', '<title>FC MANAGER 27 – TESTVERSION 1.57.0</title>', t, count=1)
    t = t.replace('<meta name="mobile-web-app-capable" content="yes">', '<meta name="mobile-web-app-capable" content="yes">\n    <meta name="apple-mobile-web-app-title" content="FCM 27 TEST">')
    assert '</header>' in t
    t = t.replace('</header>', '</header>\n        <div class="fcm-preview-banner" role="note">TESTVERSION 1.57.0 · GETRENNTE SPIELSTÄNDE</div>', 1)
    p.write_text(t)

p = target/'pwa.css'
p.write_text(p.read_text()+'\n.fcm-preview-banner { flex:0 0 auto; padding:6px max(8px,env(safe-area-inset-left)); background:#f4c94d; color:#201b0b; text-align:center; font:bold .72rem/1.35 system-ui,sans-serif; overflow-wrap:anywhere; }\n')
m = target/'manifest.webmanifest'
manifest = json.loads(m.read_text())
assert manifest['id'] == './start.html' and manifest['scope'] == './'
manifest['name']='FC MANAGER 27 – TESTVERSION 1.57.0'
manifest['short_name']='FCM 27 TEST'
manifest['description']='Isolierte Testversion für das Mobile & Offline Update; eigene Spielstände'
m.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')

# Recompute the *test copy's* cache manifest after the namespace and UI changes.
test_files = {name: HASH((target/name).read_bytes()) for name in original_files}
raw = json.dumps(test_files,ensure_ascii=False,indent=2)
digest = HASH(raw.encode())[:12]
sw = sw[:match.start(1)] + raw + sw[match.end(1):]
sw,n = re.subn(r"1570-[0-9a-f]{12}'",f"1570-{digest}'",sw,count=1)
assert n==1
sw_path.write_text(sw)
expected_diff = set(changed) | {'start.html','index.html','pwa.css','manifest.webmanifest'}
assert {name for name in original_files if original_files[name] != test_files[name]} == expected_diff
assert all(original_files[name] == test_files[name] for name in original_files if name.startswith(('Data/','audio/')))
print(json.dumps({'preview':'v1.57.0','files':EXPECTED_GAME_FILES,'cacheFiles':len(test_files),'sourceZipSHA256':EXPECTED_ZIP,'isolatedStorageNamespace':'fcm_test157_','isolatedIndexedDB':'fcm27_test157','previewCacheDigest':digest,'changed':sorted(expected_diff|{'sw.js'})},ensure_ascii=False))
