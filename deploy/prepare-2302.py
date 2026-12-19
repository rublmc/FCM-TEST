import hashlib, json, pathlib, re, shutil, sys
source, target = map(pathlib.Path, sys.argv[1:])
assert not target.exists(), "target already exists"
shutil.copytree(source, target)
sw = target/'sw.js'
s = sw.read_text()
match = re.search(r'const FILES = (\{.*?\});', s, re.S)
files = json.loads(match[1])
digest = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
for name, sha in files.items():
    assert digest(target/name)==sha, name
assert 'const VERSION = \'2.3.2\'' in s
m = target/'manifest.webmanifest'
manifest=json.loads(m.read_text())
assert manifest['id']==manifest['start_url']=='./start.html' and manifest['scope']=='./'
manifest['name']='FC Manager 27 – Test 2.3.2'
manifest['short_name']='FCM 2.3.2 Test'
m.write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
files['manifest.webmanifest']=digest(m)
s=s[:match.start(1)]+json.dumps(files,indent=2)+s[match.end(1):]
s=re.sub(r"const CACHE = CACHE_PREFIX \+ '2302-[0-9a-f]{12}'", "const CACHE = CACHE_PREFIX + '2302-"+hashlib.sha256(json.dumps(files,sort_keys=True).encode()).hexdigest()[:12]+"'",s)
sw.write_text(s)
print('Verified',len(files),'source assets; isolated test manifest prepared')
