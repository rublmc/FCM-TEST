"""Write only aggregated neutral career results. Input order DE reference, candidate, BR reference, candidate."""
import json,sys
from pathlib import Path
assert len(sys.argv)==5
print('# Saisonvergleich 4.7.1 und 4.8.0')
print('Neutraler Hintergrundbestand von 669 KI-Vereinen, je ein Manager in Deutschland (erste Liga, Seed 4801) und Brasilien (zweite Liga, Seed 4802). Angaben nach Speichern und Wiederaufnahme. U22 nach Alter, Beträge in Euro. Transfers gemäß recordTransferNews, Wechsel anhand geänderter Trainerzuordnungen, beide kumulativ. Fehlbestand zählt Vereine unter der Sollbesetzung TW/DEF/MID/FWD von 1/4/4/2. Kein Nachweis einer perfekten Positionsverteilung auf jeder Nebenposition.')
for label,n,paths in [('DE',5,sys.argv[1:3]),('BR',3,sys.argv[3:])]:
 print('\n##',label)
 print('|Saison|Build|Spieler|U22|Alter|Stärke|Fehlbestand|Kontensumme|Negativ|Transfers|Trainerwechsel|Bytes|Dauer ab Start (s)|')
 print('|---:|---|'+ '---:|'*11)
 rows=[]
 for path in paths:
  data=[json.loads(line[3:]) for line in Path(path).read_text().splitlines() if line.startswith('QA {')]
  assert [r['n'] for r in data]==list(range(n+1))
  assert all(r['clubs']==669 for r in data)
  rows.append(data)
 for key in ['players','age','rating','cash','young','negative','uncovered']:assert rows[0][0][key]==rows[1][0][key]
 for pair in zip(*rows):
  for build,r in zip(['4701g','4800'],pair):
   print('',r['n'],build,*[r[k] for k in ['players','young','age','rating','uncovered','cash','negative','transfers','coaches','bytes']],round(r['ms']/1000),'',sep='|')
