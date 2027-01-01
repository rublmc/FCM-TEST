from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import json
for kind,name in [('database','Datenbank'),('graphics','Grafik'),('sound','Sound'),('stadiums','Stadion')]:
 with ZipFile('/tmp/st48.zip' if kind=='stadiums' else f'fixtures/v2.3.0/neutral-{kind}.zip') as z:
  files={n:z.read(n) for n in z.namelist()}
 meta=json.loads(files['manifest.json'])
 meta.update(compatibleGameVersions=['4.9.1'],name='Muster '+name)
 files['manifest.json']=json.dumps(meta).encode()
 if kind=='stadiums':files['stadiums.json']=files['stadiums.json'].replace(b'"neutral"',b'"neutral-0"')
 if kind=='graphics':
  files.pop('graphics/players/neutral.png')
  files['graphicsmap.json']=b'{"clubs":{"neutral-0":"graphics/clubs/neutral.png"}}'
 with ZipFile(Path(__file__).parent/'muster'/f'FCM_Muster_{name}.zip','w') as z:
  for n,b in files.items():
   if n.endswith('.json'):b=json.dumps(json.loads(b),indent=2).encode()
   z.writestr(ZipInfo(n),b,compress_type=ZIP_DEFLATED)
