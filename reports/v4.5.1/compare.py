"""Read private full-world audits. Emit only anonymous group totals."""
import sys,json,hashlib,math,statistics
from pathlib import Path
src=Path(sys.argv[1])
versions=sys.argv[2:]
summary={}
def sha(b):return hashlib.sha256(b).hexdigest()
def by_id(a):
 rows={r[0]:r for r in a['rows']}
 assert len(rows)==len(a['rows'])==881
 ids=set()
 for r in rows.values():
  assert all(map(math.isfinite,r[2:4])) and len(r[7])>=11 and any(p[5]=='TW' for p in r[7])
  for p in r[7]:
   assert p[0] not in ids and 0<p[1]<=10 and all(map(math.isfinite,[p[6],p[7]]))
   ids.add(p[0])
 return rows
def stats(ids,rows):
 a=[rows[k] for k in ids]
 economies=[r for r in a if r[4] and r[5]]
 if not a:return {}
 def pct(i):
  return round(100*sum(r[i] for r in economies)/sum(r[4] for r in economies),2) if economies else None
 return dict(n=len(a),negative=sum(r[2]<0 for r in a),cash=sum(r[2] for r in a),
  medianCash=statistics.median(r[2] for r in a),payroll=round(sum(r[3] for r in a)),wagePct=pct(3),
  costsPct=pct(5),losses=sum(r[5]>r[4] for r in economies),
  funded=sum(r[6]>0 for r in a),amount=sum(r[6] for r in a),
  minSquad=min(len(r[7]) for r in a),maxSquad=max(len(r[7]) for r in a),
  singleKeeper=sum(sum(p[5]=='TW' for p in r[7])==1 for r in a))
for phase,seed in [('early',4511),('late',4512)]:
 ref=None
 for v in versions:
  data=json.loads((src/(v+'-'+phase+'.json')).read_text())
  assert len(data['seasons'])==len(data['finance'])==3 and not data['exceptions'] and data['end']
  identity=data['identity']
  assert identity['seed']==seed and identity['strategy']=='balanced'
  assert identity['kernel']==sha(Path('candidates/v4.5.'+v[-1]+'/kernel.js').read_bytes())
  if not ref:ref=data
  assert identity['sportsStart']==ref['identity']['sportsStart'] and identity['database']==ref['identity']['database']
  first=by_id(data['initial'])
  assert data['initial']==ref['initial']
  snapshots=[by_id(f['audit']) for f in data['finance']]
  managers={f['audit']['user'] for f in data['finance']}|{data['initial']['user']}
  native={k for k,r in first.items() if r[1]}-managers
  ordered=sorted(native,key=lambda k:(first[k][3],k))
  third=len(ordered)//3
  groups={'native':native,'ROW':{k for k,r in first.items() if not r[1]},
    'risk':{k for k in native if first[k][2]<0},'small':ordered[:third],'mid':ordered[third:2*third],'large':ordered[2*third:]}
  assert len(groups['ROW'])==211
  report=[]
  prev=first
  for i,rows in enumerate(snapshots):
   current={**groups,'down':{k for k in native if rows[k][1]>prev[k][1]},'up':{k for k in native if rows[k][1]<prev[k][1]}}
   for t in (1,2,3):current[str(t)]={k for k in native if rows[k][1]==t}
   f=data['finance'][i]
   entry={g:stats(ids,rows) for g,ids in current.items()}
   entry.update(renewals=f['audit']['renewed'],managed=f['audit']['managed'],deals=f['sports']['qa_deals'],loans=f['sports']['qa_loans'])
   report.append(entry)
   prev=rows
  out={'start':identity['sportsStart'],'initial':{g:stats(ids,first) for g,ids in groups.items()},'years':report,
       'threeNegative':sum(all(r[k][2]<0 for r in snapshots) for k in native),
       'twoNegative':sum(sum(r[k][2]<0 for r in snapshots)>=2 for k in native)}
  summary[v+'-'+phase]=out
  print(v,phase,out['threeNegative'],out['twoNegative'],[(r['native']['negative'],r['risk'].get('costsPct'),r['native']['wagePct'],r['renewals'],r['managed']) for r in report])
print('All checks passed')
Path(__file__).with_name('finance-'+versions[-1]+'.json').write_text(json.dumps(summary,ensure_ascii=False,separators=(',',':'))+'\n')
