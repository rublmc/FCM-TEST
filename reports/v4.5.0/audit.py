from pathlib import Path
import collections,subprocess,re,sys
root=Path(sys.argv[1])
files=list(root.rglob('*.js'))
for p in files:
    subprocess.run(['node','--input-type=module','--check'],input=p.read_bytes(),check=True)
    s=p.read_text()
    for ref in re.findall(r"""(?:from\s*|import\s*\(?)['"](\.[^'"]+\.js)['"]""",s):
        assert (p.parent/ref).is_file(),ref
    if 'vendor' in p.parts:continue
    names=collections.Counter(re.findall(r'^function (\w+)\(',s,re.M))
    for k,n in names.items():
        if n>1:print('duplicate',p,k,n)
    if 'console.log(' in s:print('logs',p,s.count('console.log('))
css=(root/'design.css').read_text()
rules=collections.Counter(re.findall(r'[^{}]+\{[^{}]+\}',css))
print('JS',len(files),'CSS exact duplicates',sum(n-1 for n in rules.values()))
