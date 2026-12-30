"""Private sidecar. Retains only aggregates and checkpoint hashes, never player names."""
from pathlib import Path
from collections import Counter,defaultdict
from statistics import mean,median
from hashlib import sha256
import sys,time,json,math
root=Path(sys.argv[1])
last=None
while True:
    cp=root/'checkpoint'
    if not cp.exists() or last==cp.stat().st_mtime_ns:
        time.sleep(10);continue
    last=cp.stat().st_mtime_ns
    raw=cp.read_bytes()
    obj=json.loads(raw)
    n=obj['resume']['completed']
    s=json.loads(obj['resume']['save'])
    assert s['saveFmt']==2 and len(set(p[0] for p in s['players']))==len(s['players'])
    clubs={**s['clubs'],**s.get('worldClubs',{})}
    players=defaultdict(list)
    for p in s['players']:
        if p[1] in clubs: players[p[1]].append(p)
    cash={k:c.get('budget') for k,c in clubs.items() if isinstance(c.get('budget'),(int,float))}
    assert all(map(math.isfinite,cash.values()))
    bySize=root/'tiers.json'
    if not bySize.exists():
        keys=sorted(cash,key=cash.get)
        bySize.write_text(json.dumps([keys[i*len(keys)//3:(i+1)*len(keys)//3] for i in range(3)]))
    groups=[]
    for group in json.loads(bySize.read_text()):
        money=[cash[k] for k in group if k in cash]
        ps=[p for k in group for p in players[k]]
        groups.append(dict(count=len(money),cash=round(median(money)),mean=round(mean(money)),debt=sum(x<0 for x in money),
           salary=round(mean(p[6] or 0 for p in ps)),strength=round(mean(p[5] for p in ps),3)))
    f=obj['result']['finance'][-1]
    sp=f['sports']
    result=dict(n=n,sha=sha256(raw).hexdigest(),groups=groups,positions=Counter(p[2] for p in s['players']),
      sizes={k:len(json.dumps(v,ensure_ascii=False)) for k,v in s.items()},maxCash=max(cash.values()),minCash=min(cash.values()),
      news=len(s['inbox']),count=len(s['players']),bad=[len(v) for v in players.values() if len(v)<11],
      cupWins=sum(bool(c[1]) for c in sp['cups']),zero=sum(k not in players for k in clubs))
    (root/f'summary{n}.json').write_text(json.dumps(result))
    print(n,result['count'],result['zero'],len(result['bad']),flush=True)
    if n==20:break
