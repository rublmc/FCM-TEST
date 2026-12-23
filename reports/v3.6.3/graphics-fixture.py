"""Build a graphics fixture with neutral test art and real-shaped keys."""
import json
import sys
from pathlib import Path
from zipfile import ZipFile

with ZipFile(Path(__file__).parents[2] / 'fixtures/v2.3.0/neutral-graphics.zip') as source, ZipFile(sys.argv[1], 'w') as archive:
    manifest = json.loads(source.read('manifest.json'))
    image = 'graphics/clubs/neutral.png'
    ids = ['celtic_fc', 'x_bod_glimt', 'fiction-bl1-1', 'fiction-bl1-2']
    archive.writestr('manifest.json', json.dumps(manifest))
    archive.writestr('graphicsmap.json', json.dumps({'clubs': dict.fromkeys(ids, image)}))
    archive.writestr(image, source.read(image))
