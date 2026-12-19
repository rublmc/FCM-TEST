from pathlib import Path
import json,re,hashlib
p=Path('source/sw.js');s=p.read_text();m=re.search(r'const FILES = (\{.*?\n\});',s,re.S)
names=sorted(n.relative_to('source').as_posix() for n in Path('source').rglob('*') if n.is_file() and n.name!='sw.js')
new=json.dumps({n:hashlib.sha256((p.parent/n).read_bytes()).hexdigest() for n in names},ensure_ascii=False,indent=2)
s=s[:m.start(1)]+new+s[m.end(1):]
s=re.sub(r"CACHE_PREFIX \+ '[^']+'",f"CACHE_PREFIX + '2300-{hashlib.sha256(new.encode()).hexdigest()[:12]}'",s)
p.write_text(s)
