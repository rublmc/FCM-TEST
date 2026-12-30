"""Aggregate only. No raw careers or per-club results in the report."""
import json,sys,statistics as st
from collections import Counter
from pathlib import Path
p=Path(sys.argv[1])
d=json.loads((p/'checkpoint').read_text())
save=json.loads(d['resume']['save'])
res=d['result']
arch=save['statistics']['seasons']
stats=[f['sports'] for f in res['finance']]
n=len(stats)
def avg(hist):
 return round(sum(int(x)*y for x,y in hist.items())/sum(hist.values()),2)
def millions(v):return round(v/1e6,2)
print('## Langzeitmessung · Seed 4501')
print(f'\n{n} abgeschlossene Saisons, {len(arch)} archivierte Spielzeiten. {sum(s["matches"] for s in stats)} ausgewertete Ligapartien. {len(res["exceptions"])} protokollierte Seitenausnahmen. {len(res["clubActions"])} angenommene Trainerangebote.\n')
print('|Saison|Spieler gesamt|Alter¹|Stärke¹|≥9¹|Regens ≤21|Kader min–max|Tore/Spiel|Heim / Remis / Gast|JSON MB|JS-Heap MB²|')
print('|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|')
for i in [1,5,10,15,20]:
 if i>n:continue
 s=stats[i-1]; r=res['seasons'][i-1]['next']; sizes=[x[1] for x in s['squadSizes']]
 print('',i,r['players'],avg(s['ages']),round(avg(s['ratings'])/10,2),sum(v for k,v in s['ratings'].items() if int(k)>=90),s['generatedYouth'],f'{min(sizes)}–{max(sizes)}',round(s['goals']/s['matches'],3),f"{s['home']} / {s['draws']} / {s['matches']-s['draws']-s['home']}",millions(r['bytes']),millions(r['heap']),'',sep='|')
print('\n¹ Vereinsspieler vor Abschluss, Altersmittel ohne fehlende Werte, Rating vor Mittelung auf Zehntel gerundet. Gesamtbestand und JSON nach Wiederladen. ² performance.memory in Chromium mit neuem Browserkontext je Saison, keine Aussage zum Dauerbetrieb einer einzelnen offenen iPhone-App.\n')
print('|Saison|Median Kasse klein / mittel / groß (Mio.)|Ø Gehalt je Gruppe (€)|Ø Rating je Gruppe|Negativ nach Wechsel|Min / Max (Mio.)|Mind. 3 negative Abschlüsse³|')
print('|---|---|---|---|---:|---|---:|')
for i in [1,5,10,15,20]:
 if i>n:continue
 m=json.loads((p/f'summary{i}.json').read_text());g=m['groups']
 h=[arch[r['finished']]['clubs'] for r in res['seasons'][:i] if r['finished'] in arch]
 neg=[{k for k,v in t.items() if len(v)>1 and v[1]!=None and v[1]<0} for t in h]
 def vals(k):return ' / '.join(str(millions(x[k]) if k=='cash' else x[k]) for x in g)
 print('',i,vals('cash'),vals('salary'),vals('strength'),sum(x['debt'] for x in g),str(millions(m['minCash']))+' / '+str(millions(m['maxCash'])),len(set.intersection(*neg[-3:])) if len(neg)>=3 else '–','',sep='|')
print('\nDrittel nach Kontostand am ersten Übergang, 293/294/294 Vereine, danach feste Gruppen inklusive ROW. ³ Schnittmenge der letzten drei archivierten negativen Saisonabschlüsse für native Vereine einschließlich Manager. Negative Liquidität ist kein Nachweis einer Insolvenz.\n')
for k,title in zip(['promoted','relegated','qa_deals','qa_loans','qa_injuries','missingAge'],['Aufstiege','Abstiege','Einträge in Transfermeldungen','Leihzuordnungen','Verletzungszuweisungen','Alterswerte ohne Angabe in den Saisonmessungen']):
 print('-',title,sum(s[k] for s in stats))
print('- Anzahl verschiedener Meister über alle Ligen',len(set(t[0][0] for s in stats for t in s['table'].values() if t)))
print('- Pokalentscheidungen',sum(bool(v) for s in stats for _,v in s['cups']))
print('- Saisonabschlüsse mit mindestens einer Nationaltrainerofferte im Verlauf laut Angebotshistorie',sum(bool(s['next']['offered']) for s in res['seasons']))
print('- Posteingang nach Laden min/max',min(r['next']['news'] for r in res['seasons']),max(r['next']['news'] for r in res['seasons']))
print('- Kleinste Zahl vertretener Hauptpositionscodes',min(len(json.loads((p/f'summary{i}.json').read_text())['positions']) for i in range(1,n+1)))
print('- Ø je Managersaison in Mio. €')
for k in ['incomes','expenses']:
 print('  -',', '.join(a+' '+str(millions(st.mean(f[k].get(a,0) for f in res['finance']))) for a in sorted(set().union(*(f[k] for f in res['finance'])))))
print('- Kaderwert des betreuten Vereins in Mio. € nach Messsaisons', [millions(res['finance'][i-1]['squadValue']) for i in [1,5,10,15,20] if i<=n])
print('\n### Native Finanzhistorie')
hist=[arch[r['finished']]['clubs'] for r in res['seasons']]
def negative(k,window):
 return all(len(a.get(k,[]))>1 and (a[k][1] or 0)<0 for a in hist[-window:])
for y in [3,5,10]:
 if n>=y:print('-',y,'negative Abschlüsse in Folge',sum(negative(k,y) for k in save['clubs']))
for label,crit in [('Mindestens fünfmal negativ',True),('Übrige',False)]:
 group=[c for k,c in save['clubs'].items() if negative(k,5)==crit and c.get('aiFinanceHistory') and k!=save['activeClubId']]
 entries=[c['aiFinanceHistory'][0] for c in group]
 if entries:print('-',label,'mit KI-Historie',len(entries),'davon Kosten > Erlöse',sum(h['costs']>h['revenue'] for h in entries),'Mediane in Mio.',{k:millions(st.median(h[k] for h in entries)) for k in ['revenue','costs','investment','development','solidarity','closing']})
indebted=[k for k in save['clubs'] if negative(k,5)]
print('- Kadergrößen dieser dauerhaft negativen Gruppe am letzten Übergang vor Kaderumbau',sorted(Counter(c for k,c in stats[-1]['squadSizes'] if k in indebted).items()))
print('- Verteilung der Ligaebenen der Gruppe nach dem Wechsel',dict(Counter(save['leagues'][save['clubs'][k]['leagueId']].get('tier') for k in indebted)))
print('- Spielmodi der Managerpartien',dict(Counter(m['mode'] for m in res['matches'])))
print('- Vereins-Saisons ohne Torhüter',sum(s['noGK'] for s in stats))
