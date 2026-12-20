from pathlib import Path
import json
p=Path('reports/v2.3.3')
labels='''Live-Ersatzbank|Kalender|Zentrale und Ziele|Einwechslung nach Spielerauswahl|Vereinschronik|Vereinsmenü|Vereinswahl|Konferenz|Vertragsverlängerung|Spielerverträge|Land auswählen|Landespokal|Wahl der Datenbank|Verhandlungen|Europapokale|Transfersuche mit Filtern|Abpfiff|Finanzen|Spielplan|Noten|Halbzeit|Datenverwaltung|Postfach|Interview|Nationalteam|Trainerangebote|Layout bearbeiten|Mannschaftsführung|Ligatabelle|Vereinsleben|Aufstellungen|Blitztabelle|Live-Taktik|Leihgeschäfte|Transfermarkt|Wettbewerbsmenü|Spielvorbereitung|Geöffneter Spielbericht|Navigation|Ablöseverhandlung|App und Offline|Gegneraufstellung|Live-Überblick|Transfermenü|Spielerprofil|Vorbesprechung|Trainerkarriere|Spielbericht nach Abpfiff|Berichtsarchiv|Ersatzbank in der Aufstellung|Scouting|Funktionssuche|Einstellungen|Spielstände|Sound|Sponsoren|Kader|Stadion|3D-Stadion|Personal|Standards|Start|Statistikzentrum|Spielstatistik|Taktik|Aufgaben|Teammenü|Liveticker|Erfolge|Manager-Zentrale|Trainingsplan|Training und Spielerwerte|Trainingseinheiten|Spielwelt|Jugend'''.split('|')
names=sorted(n.name[:-8] for n in (p/'after').glob('*-390.jpg'))
assert len(names)==len(labels)==75
lines=['# Bildvergleich 2.3.2 und 2.3.3','','Chromium mit fiktiver Testkarriere. Die Links führen zu einzelnen JPG-Aufnahmen im jeweiligen Ordner. Jeweils 390 × 844 , 1366 × 768 und 1440 × 900 CSS-Pixel. Testuhr, Datum, Animationen und simulierte Spielszenen können abweichen. Die Vergleichsbilder zeigen den sichtbaren Ausschnitt der jeweiligen Ansicht.','','| Spielbereich | Mobil vorher | Mobil nachher | PC vorher | PC nachher | 1440 vorher | 1440 nachher |','|---|---|---|---|---|---|---|']
for label,name in zip(labels,names):
 row=[]
 for width in [390,1366,1440]:
  for folder,title in [('before','2.3.2'),('after','2.3.3')]:
   f=f'{folder}/{name}-{width}.jpg'
   assert (p/f).stat().st_size>5000
   row.append(f'[{title}]({f})')
 lines.append('| '+' | '.join([label]+row)+' |')
(p/'BILDER.md').write_text('\n'.join(lines)+'\n')
for k in ['before','after']:
 d=json.loads((p/k/'checks.json').read_text())
 assert len(d['checks'])==225 and not d['errors'] and not any(i['clip'] or i['overflow'] for i in d['checks'])
print('450 Screenshots und 450 Messungen')
