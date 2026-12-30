"""Aggregate club snapshots only. Missing potential stays missing."""
import hashlib, json, os, sys, zipfile
from collections import Counter, defaultdict
from pathlib import Path
from statistics import mean, median
db=Path(os.environ['FCM_DATABASE'])
assert hashlib.sha256(db.read_bytes()).hexdigest()=='eaf0facddb4741802c30e0ccdee2bd22f5be2d2d1327dd79fcebdcb992de40f6'
original={p['id'] for p in json.load(zipfile.ZipFile(db).open('database.json'))['players']}
def avg(xs):
 return round(mean(xs),4) if xs else None
def stats(players):
 ratings=[p[1] for p in players]
 potentials=[p[3] for p in players if p[3] is not None]
 return dict(n=len(players),mean=avg(ratings),median=median(ratings),max=max(ratings),
  elite=sum(x>=9 for x in ratings),bins=dict(sorted(Counter(int(x) for x in ratings).items())),
  potentialN=len(potentials),potential=avg(potentials),pot9=sum(x>=9 for x in potentials),
  salary=avg([p[6] for p in players]),market=avg([p[7] for p in players]))
def measure(data):
 start=sorted((r[3],r[0]) for r in data['initial']['rows'] if r[1])
 size={k:('small','mid','large')[i*3//len(start)] for i,(_,k) in enumerate(start)}
 prev={}
 report=[]
 for step,a in enumerate([data['initial']]+[f['audit'] for f in data['finance']]):
  groups=defaultdict(list)
  current={}
  changes=defaultdict(list)
  spread=[]
  for key,tier,*_,players in a['rows']:
   ratings=sorted((p[1] for p in players),reverse=True)
   spread.append(mean(ratings[:15])-mean(ratings))
   for p in players:
    pid,rating,age,pot,regen,pos,*_=p
    assert 0<rating<=10 and (age is None or 0<age<100) and pos and pid not in current
    current[pid]=p
    cohort='original' if pid in original else 'regen' if regen else 'generated' if str(pid).startswith('gen_') else 'other'
    band='unknown' if age is None else 'u21' if age<21 else '21-24' if age<25 else '25-29' if age<30 else '30+'
    for g in ['all',cohort,band,cohort+'_'+band,'tier'+str(tier),size.get(key,'ROW'),'pos_'+pos]:
     groups[g].append(p)
    if age is not None:groups['yearOffset'+str(step-age)].append(p)
    if pid in prev:
     for label in ('all',band,cohort):
      changes[label].append(rating-prev[pid][1])
    elif step:groups['enter_'+cohort].append(p)
  entry={g:stats(ps) for g,ps in groups.items() if len(ps)>=10}
  entry['top15Gap']=avg(spread)
  entry['continuing']={g:dict(n=len(ds),delta=avg(ds),gain=sum(x>0 for x in ds),loss=sum(x<0 for x in ds)) for g,ds in changes.items() if len(ds)>=10}
  report.append(entry)
  prev=current
 return report
result={}
for phase in ('early','late'):
 for v in sys.argv[2:]:
  k=v+'-'+phase
  series=measure(json.loads((Path(sys.argv[1])/(k+'.json')).read_text()))
  result[k]=series
  print(k,[(a['all']['mean'],a['all']['elite'],a.get('enter_generated',{}).get('mean')) for a in series])
Path(__file__).with_name('development.json').write_text(json.dumps(result,separators=(',',':'))+'\n')
