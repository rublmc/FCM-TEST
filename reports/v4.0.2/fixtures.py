"""Create neutral, local diagnostic ZIPs. No personal data or original assets."""
import io
import json
from pathlib import Path
import sys
import wave
import zipfile

output = Path(sys.argv[1])
output.mkdir(parents=True, exist_ok=True)

def write(kind, mapping, media):
    entry = 'soundmap.json' if kind == 'sound' else 'graphicsmap.json'
    manifest = dict(schemaVersion=1, packageType=kind, packageId=f'fixture-{kind}-4002',
                    name=f'Neutrales Testpaket {kind}', version='1.0.0',
                    compatibleGameVersions=['4.0.1'], entryPoint=entry)
    with zipfile.ZipFile(output / f'{kind}.zip', 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr('manifest.json', json.dumps(manifest))
        archive.writestr(entry, json.dumps(mapping))
        for name, data in media.items():
            archive.writestr(name, data)

with zipfile.ZipFile('fixtures/v2.3.0/neutral-sound.zip') as archive:
    neutral = archive.read('audio/neutral.wav')
def repeat_wave(times):
    output = io.BytesIO()
    with wave.open(io.BytesIO(neutral), 'rb') as source, wave.open(output, 'wb') as sound:
        sound.setparams(source.getparams())
        sound.writeframes(source.readframes(source.getnframes()) * times)
    return output.getvalue()

loop = repeat_wave(20)
long_talk = repeat_wave(8)

sounds, audio = [], {}
for category, events in {
    'teamTalk': ['humor', 'motivate', 'calm', 'tactical', 'wakeUp', 'praise'],
    'events': ['kickoff', 'goal', 'chance', 'card', 'halftime', 'fulltime'],
    'ambience': ['stadium.loop'],
}.items():
    for event in events:
        for variant in range(1 if category == 'ambience' else 3):
            sound_id = 'sound-242' if category == 'ambience' else f'{category}-{event}-{variant}'
            file = f'audio/{sound_id}.wav'
            route = ['humor', 'humour', 'Humor vor Anpfiff'][variant] if event == 'humor' else event
            sounds.append(dict(id=sound_id, file=file, name=sound_id, category=category, event=route,
                               enabled=True, cooldownMs=0, pauseTicker=event == 'praise',
                               loopCrossfadeMs=650 if category == 'ambience' else 0))
            audio[file] = loop if category == 'ambience' else long_talk if event == 'praise' else neutral
sounds.append({**sounds[0], 'id': 'excluded', 'file': 'audio/Quiz03.mp3'})
# Deliberately use a valid speech route with an excluded original name and a valid test file.
sounds[-1].update(file=sounds[0]['file'], originalFile='Quiz03.mp3')
write('sound', {'sounds': sounds}, audio)

with zipfile.ZipFile('fixtures/v2.3.0/neutral-graphics.zip') as archive:
    image = archive.read('graphics/clubs/neutral.png')
images = {'graphics/clubs/neutral.png':image}
mapping = {key:'graphics/clubs/neutral.png' for key in
           ['celtic_fc', 'x_bod_glimt', 'x_rangers', 'fr_hearts', 'x_sv_biberach']}
write('graphics', {'clubs':mapping}, images)
