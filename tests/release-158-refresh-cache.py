"""Recompute the checked-in worker manifest after an application change."""
import hashlib
import json
import re
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else 'source')
worker = root / 'sw.js'
text = worker.read_text()
manifest = re.search(r'const FILES = (\{.*?\n\});', text, flags=re.S)
names = set(json.loads(manifest[1])) | {'layout.js', 'layout.css'}
files = {name: hashlib.sha256((root / name).read_bytes()).hexdigest() for name in sorted(names)}
serialized = json.dumps(files, ensure_ascii=False, indent=2)
text = text[:manifest.start(1)] + serialized + text[manifest.end(1):]
prefix = hashlib.sha256(serialized.encode()).hexdigest()[:12]
text = re.sub(r"const CACHE = CACHE_PREFIX \+ '[^']+';", f"const CACHE = CACHE_PREFIX + '1580-{prefix}';", text)
worker.write_text(text)
