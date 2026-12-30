from pathlib import Path
import json,sys,statistics
root=Path(sys.argv[1])
def read(k):return json.loads((root/k).read_text())
a,b=[read('timing'+v+'.json') for v in ('4.4.0','4.5.0')]
print('equal matches,finance,sport',a['matches']==b['matches'],a['finance']==b['finance'],a['finance'][0]['sports']==b['finance'][0]['sports'])
for v in ('4.4.0','4.5.0'):
 rows=[json.loads(l[5:]) for l in (root/('time'+v)).read_text().splitlines() if l.startswith('perf ')]
 print(v)
 for k,field,cond in [('1d','advance',lambda x:x['days']==1),('7d','advance',lambda x:x['days']==7),('match','cycle',lambda x:x['pitch']>0),('live','live',lambda x:x['live']>0),('pitch','pitch',lambda x:x['pitch']>0),('season','cycle',lambda x:x['transition'])]:
  vs=[x[field] for x in rows if cond(x)]
  print(k,len(vs),round(statistics.median(vs),2) if vs else '-')
cp=read('checkpoint')
for i,f in enumerate(cp['result']['finance'],1):
 s=f['sports']; m=read(f'summary{i}.json'); r=cp['result']['seasons'][i-1]['next']
 print(i,s['matches'],s['noGK'],s['negative'],m['zero'],m['bad'][:3],r['bytes'],m['count'],s['promoted'],s['relegated'],m['cupWins'])
