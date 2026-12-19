"""Produce bounded negative fixtures for import validation."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
root = Path('tests/generated')
root.mkdir(exist_ok=True)
with ZipFile('fixtures-neutral/neutral-sound.zip') as archive:
    manifest=json.loads(archive.read('manifest.json'))
    sounds=json.loads(archive.read('soundmap.json'))
    data=archive.read('audio/neutral.wav')

def write(name, header, mapping, audio=True, extra=None):
    with ZipFile(root/(name+'.zip'),'w',ZIP_DEFLATED) as out:
        out.writestr('manifest.json',json.dumps(header))
        out.writestr('soundmap.json',mapping if isinstance(mapping,str) else json.dumps(mapping))
        if audio:
            out.writestr('audio/neutral.wav',data)
        if extra:
            out.writestr(extra,'Test')

write('json',manifest,'{not-json')
write('missing',manifest,sounds,audio=False)
write('ids',manifest,{'sounds':[sounds['sounds'][0],sounds['sounds'][0]]})
write('version',{**manifest,'compatibleGameVersions':['8.0.0']},sounds)
write('keys',manifest,'{"sounds":[],"sounds":[]}')
write('type',manifest,sounds,extra='notes.txt')
write('path',manifest,sounds,extra='original//notes.txt')
