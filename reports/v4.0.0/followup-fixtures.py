"""Add two neutral sound warnings and a playable >4 MB WAV to a neutral MP3 fixture."""
import io
import json
import math
import struct
import sys
import wave
from zipfile import ZipFile

source, warnings, large = sys.argv[1:]
with ZipFile(source) as package, ZipFile(warnings, "w") as archive:
    for name in package.namelist():
        if name != "soundmap.json":
            archive.writestr(name, package.read(name))
    data = json.loads(package.read("soundmap.json"))
    template = data["sounds"][0]
    archive.writestr("audio/trainer.mp3", package.read("audio/neutral.mp3"))
    data["sounds"].extend([
        dict(template, id="neutral-unsupported", event="not-a-game-event", category="unknown"),
        dict(template, id="neutral-excluded", file="audio/trainer.mp3", reviewed=False),
    ])
    archive.writestr("soundmap.json", json.dumps(data))

signal = io.BytesIO()
with wave.open(signal, "wb") as wav:
    wav.setparams((2, 2, 44100, 0, "NONE", "not compressed"))
    period = b"".join(struct.pack("<hh", sample, sample) for sample in
                      (round(2400 * math.sin(2 * math.pi * i / 200)) for i in range(200)))
    wav.writeframes(period * 5940)

with ZipFile(source) as package, ZipFile(large, "w") as archive:
    archive.writestr("manifest.json", package.read("manifest.json"))
    data = json.loads(package.read("soundmap.json"))
    base = next(sound for sound in data["sounds"] if sound["id"] == "sound-242")
    data["sounds"] = [dict(base, file="audio/neutral-large.wav", loopCrossfadeMs=650)]
    archive.writestr("soundmap.json", json.dumps(data))
    archive.writestr("audio/neutral-large.wav", signal.getvalue())
