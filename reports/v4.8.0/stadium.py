from PIL import Image
from zipfile import ZipFile
from io import BytesIO
from hashlib import sha256
import json,sys
buf=BytesIO()
Image.new('RGB',(960,540),'#295432').save(buf,'WEBP')
data=buf.getvalue()
with ZipFile(sys.argv[1],'w') as z:
 z.writestr('manifest.json',json.dumps(dict(schemaVersion=1,packageId='fcm27-stadiums',packageType='stadiums',version='1.0',compatibleGameVersions=['4.7.1'],entryPoint='stadiums.json')))
 z.writestr('stadiums.json',json.dumps(dict(stadiums={'neutral':dict(path='stadiums/test.webp',width=960,height=540,sha256=sha256(data).hexdigest())})))
 z.writestr('stadiums/test.webp',data)
