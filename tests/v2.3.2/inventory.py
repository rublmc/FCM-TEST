from pathlib import Path
import re, json,sys
def scan(root):
    scripts={p.name:p.read_text() for p in Path(root).glob('*.js')}
    names={f:sorted(set(re.findall(r'^\s*(?:async )?function (\w+)\(',s,re.M))) for f,s in scripts.items()}
    result={}
    for file,s in scripts.items():
        calls=set(re.findall(r'\b(\w+)\s*\(',s))
        result[file]=dict(functions=names[file],references=sorted(f for f,k in names.items() if f!=file and calls.intersection(k)),
          actions=sorted(set(re.findall(r'\b(?:id="([a-z][\w-]+)"|data-([\w-]+)=)',s))),
          dialogs=len(re.findall(r'\b(?:confirm|prompt|alert|showModal)\(',s)),events=sorted(set(re.findall(r"addEventListener\(['\"](\w+)",s))),
          routes=sorted(set(re.findall(r"(?:switchToView|openNavigationItem|renderView)\(['\"](\w+)",s))))
    return result
report=Path('reports/v2.3.2')
base=scan('baseline')
if len(sys.argv)>1:
    after=scan('source')
    print({f:sorted(set(b['functions'])-set(after.get(f,{}).get('functions',[]))) for f,b in base.items() if set(b['functions'])-set(after.get(f,{}).get('functions',[]))})
    (report/'after.json').write_text(json.dumps(after,indent=1))
else:
    (report/'before.json').write_text(json.dumps(base,indent=1))
    print(len(base),sum(len(b['functions']) for b in base.values()),sum(b['dialogs'] for b in base.values()))
