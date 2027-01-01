"""Generate the complete, integrity-checked shell for the isolated 4701g PWA."""
from hashlib import sha256
import json
from pathlib import Path
import sys

root=Path(sys.argv[1]) if len(sys.argv)>1 else Path('candidates/v4.7.1-4701g')
worker=root/'sw.js'
files={p.relative_to(root).as_posix():sha256(p.read_bytes()).hexdigest()
       for p in sorted(root.rglob('*')) if p.is_file() and '.git' not in p.relative_to(root).parts and p.suffix!='.md' and p.name not in {'sw.js','.nojekyll'}}
release='4.7.1'
body=worker.read_text().split('const APP_VERSION=',1)[1].split(';',1)[1]
build=sha256(json.dumps([release,files]).encode()).hexdigest()[:16]
worker.write_text('const files='+json.dumps(files,indent=2)+';\nconst prefix="fcm-test-4701g:"+self.registration.scope+":";\n'+
                  'const version=prefix+"'+build+'";\nconst APP_VERSION='+repr(release)+';'+body)
