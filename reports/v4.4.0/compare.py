"""Publish aggregate metrics only. Keep input JSON and checkpoints outside Git."""
import json,sys,statistics
from pathlib import Path
src=Path(sys.argv[1])
rows=[]
for version in sys.argv[2:]:
 for profile in (1,3,6):
    path=src/f'{version}-{profile}'
    run=json.loads(path.with_suffix(path.suffix+'.json').read_text())
    assert len(run['finance'])==len(run['seasons'])==3 and not run['exceptions']
    assert run['seed']==4400+profile and run['strategy']=='balanced'
    previous={}
    for year,(f,season) in enumerate(zip(run['finance'],run['seasons']),1):
        save=json.loads(json.loads(Path(str(path)+'.cp'+str(year)).read_text())['resume']['save'])
        assert save['meta']['season']==season['next']['season']
        players={p[0]:p for p in save['players']}
        assert len(players)==len(save['players'])
        renewed=sum(p[1]==previous[k][1] and p[1]!='free' and p[7]>previous[k][7] for k,p in players.items() if k in previous and p[7] and previous[k][7])
        previous=players
        s=f['sports']
        table=s['table'][f['league']]
        sizes=[v for k,v in s['squadSizes']]
        assert min(sizes)>0 and s['matches'] and s['noGK']==0
        assert all(sum(r[2]-r[3] for r in t)==0 for t in s['table'].values())
        row={key:s[key] for key in ('matches','goals','home','draws','nil','big','outsiderWins','rankedDecisions','promoted','relegated','low','injured','qa_injuries','qa_loans','qa_deals','missingAge','noGK','generatedYouth','negative')}
        teams=[set(c['teams']) for c in save['cups']['comps'].values() if c['type']=='euro']
        assert len(set.union(*teams))==sum(map(len,teams))
        row.update(version=version,seed=run['seed'],club=f['club'],season=f['season'],league=f['league'],
          away=s['matches']-s['home']-s['draws'],fitness=round(s['fitness'],2),avgSquad=round(statistics.mean(sizes),2),
          minSquad=min(sizes),maxSquad=max(sizes),avgAge=round(sum(int(k)*v for k,v in s['ages'].items())/sum(s['ages'].values()),2),
          longerSameClub=renewed if year>1 else None,first=table[0][0],rank=next(i for i,t in enumerate(table,1) if t[0]==f['club']),
          points=next(t[1] for t in table if t[0]==f['club']),cups=dict(s['cups']),
          europeNext=[c['id'] for c in save['cups']['comps'].values() if c['type']=='euro' and f['club'] in c['teams']],
          cash=f['closing'],opening=f['opening'],payroll=-f['expenses'].get('salaries',0),received=f['incomes'].get('transfersIn',0),spent=-f['expenses'].get('transfersOut',0))
        rows.append(row)
 current=rows[-9:]
 totals={k:sum(r[k] for r in current) for k in current[0] if type(current[0][k]) in (int,float)}
 print(version,totals)
 for r in current:print(r['club'],r['rank'],r['low'],r['cash'],r['negative'],r['europeNext'])
Path(__file__).with_name('results.json').write_text(json.dumps(rows,ensure_ascii=False,indent=1)+'\n')
