import hashlib,json,re,sys,urllib.request
url=sys.argv[1].rstrip('/')+'/test-v2302/'
def get(p):
    with urllib.request.urlopen(url+p,timeout=30) as r:
        assert r.status==200
        return r.read()
sw=get('sw.js').decode()
assert "const VERSION = '2.3.2'" in sw
files=json.loads(re.search(r'const FILES = (\{.*?\});',sw,re.S)[1])
for name,sha in files.items():
    assert hashlib.sha256(get(name)).hexdigest()==sha,name
print('HTTPS confirmed:',url+'start.html',len(files),'assets')
