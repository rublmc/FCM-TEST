"""Audit the local attachment folder and optionally build a test-only import in /tmp."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("attachments", type=Path)
parser.add_argument("--test-package", type=Path)
args = parser.parse_args()
audio = {p.name.split("-", 1)[-1]: p for p in args.attachments.glob("*.mp3")}
manifest_path, = args.attachments.glob("*-manifest.json")
soundmap_path, = args.attachments.glob("*-soundmap.json")
manifest = json.loads(manifest_path.read_text())
soundmap = json.loads(soundmap_path.read_text())
matches = [s for s in soundmap["sounds"] if Path(s["file"]).name in audio]

def probe(item):
    filename, path = item
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,codec_type:format=duration",
         "-of", "json", str(path)], capture_output=True, text=True, check=True
    )
    metadata = json.loads(result.stdout)
    stream = next(s for s in metadata["streams"] if s["codec_type"] == "audio")
    return filename, {"codec": stream["codec_name"], "duration": float(metadata["format"]["duration"])}

with ThreadPoolExecutor(max_workers=4) as executor:
    metadata = dict(executor.map(probe, sorted(audio.items())))
print(json.dumps({
    "mapped": len(soundmap["sounds"]), "available": len(audio), "matchingEntries": len(matches),
    "sound242Present": "242.mp3" in audio,
    "unmappedAttachments": sorted(set(audio) - {Path(s["file"]).name for s in matches}),
    "categories": Counter(s["category"] for s in matches),
    "codecs": Counter(x["codec"] for x in metadata.values()),
    "shortestSeconds": min(x["duration"] for x in metadata.values()),
    "longestSeconds": max(x["duration"] for x in metadata.values()),
    "sounds": [{k:s[k] for k in ("id","category","event") if k in s} |
               {"available": Path(s["file"]).name in metadata} |
               metadata.get(Path(s["file"]).name, {}) for s in soundmap["sounds"]]
}, indent=2, ensure_ascii=False))
if args.test_package:
    target = args.test_package.resolve()
    if not target.is_relative_to(Path("/tmp")):
        parser.error("The private test package must remain in /tmp")
    with ZipFile(target, "x") as archive:
        archive.writestr("manifest.json", manifest_path.read_bytes())
        archive.writestr(manifest["entryPoint"], json.dumps({**soundmap, "sounds": matches}))
        for resource in sorted({s["file"] for s in matches}):
            archive.write(audio[Path(resource).name], resource)
