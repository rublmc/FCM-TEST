#!/usr/bin/env python3
"""Verify the deployed Pages copy over HTTPS, using the same URLs and hashes as its SW."""
import concurrent.futures
import hashlib
import json
import re
import sys
import time
import urllib.parse
import urllib.request

base=sys.argv[1].rstrip('/')+'/'
parsed=urllib.parse.urlparse(base)
assert parsed.scheme=='https' and parsed.hostname=='rublmc.github.io' and parsed.path.lower()=='/fcm-test/', base
url=urllib.parse.urljoin(base,'v1.57.1/')
def get(name):
    uri=urllib.parse.urljoin(url,name)
    req=urllib.request.Request(uri,headers={'User-Agent':'FCM-TEST deployment verifier','Cache-Control':'no-cache','Accept-Encoding':'identity'})
    with urllib.request.urlopen(req,timeout=25) as response:
        assert response.status==200, (uri,response.status)
        return response.read()
def verify():
    sw=get('sw.js').decode()
    files=json.loads(re.search(r'const FILES = (\{.*?\});',sw,re.S).group(1))
    assert len(files)==94
    def check(entry):
        name,expected=entry
        requested=name+'?v=60.1' if name.endswith(('.js','.css')) or name=='logo.png' else name
        actual=hashlib.sha256(get(requested)).hexdigest()
        assert actual==expected, 'Hash mismatch: '+name
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(check,files.items()))
    start=get('start.html').decode()
    manifest=json.loads(get('manifest.webmanifest'))
    storage=get('storage.js?v=60.1').decode()
    assert 'TESTVERSION 1.57.1 · GETRENNTE SPIELSTÄNDE' in start
    assert manifest['short_name']=='FCM 27 TEST' and manifest['scope']=='./' and manifest['display']=='standalone'
    assert "'fcm27_test1571'" in storage and "'fcm27'" not in storage
    print(json.dumps({'passed':True,'preview':url+'start.html','verifiedFiles':len(files),'testNamespace':'fcm27_test1571','manifest':manifest['short_name']},ensure_ascii=False))
for attempt in range(1,7):
    try:
        verify()
        break
    except Exception as e:
        print(f'Versuch {attempt}: {e}',flush=True)
        if attempt==6: raise
        time.sleep(10)
