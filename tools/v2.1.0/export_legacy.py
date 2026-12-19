#!/usr/bin/env python3
"""Offline exporter for an existing 2.0.2 game directory or backup ZIP."""
import argparse
import ast
import base64
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZIP_DEFLATED

ROOT_FIELDS = {
    "data.js": ["FREE_AGENT_POOL", "REGIONAL_FRIENDLY_CLUBS", "INTERNATIONAL_TOP_CLUBS"],
    "cups.js": ["EURO_CLUB_POOL", "AMATEUR_CLUBS"],
    "intl_data.js": ["NAT_STAR_LIST", "NAT_SUPERSTARS"],
    "skills.js": ["STAR_SECOND_POS"],
}
TOKEN = re.compile(r"""\s+|//[^\n]*|/\*[\s\S]*?\*/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|-?\d+(?:\.\d+)?|[A-Za-z_$][\w$]*|[\[\]{}:,]""")


def read_literal(text, name):
    """Only parse literals. Never run JavaScript from a legacy backup."""
    start = re.search(rf"\bconst\s+{name}\s*=\s*", text).end()
    stack, tokens = [], []
    while True:
        match = TOKEN.match(text, start)
        if not match:
            raise ValueError(f"{name}: unsupported literal at {start}")
        token, start = match[0], match.end()
        if token.isspace() or token.startswith(("//", "/*")):
            continue
        if token[0] in "'\"":
            tokens.append(repr(ast.literal_eval(token)))
        elif token in ("[", "{"):
            stack.append(token)
            tokens.append(token)
        elif token in ("]", "}"):
            if not stack or stack.pop() != {"]": "[", "}": "{"}[token]:
                raise ValueError(f"{name}: invalid brackets")
            tokens.append(token)
            if not stack:
                return ast.literal_eval(" ".join(tokens))
        elif re.fullmatch(r"[A-Za-z_$][\w$]*", token):
            tokens.append({"true":"True","false":"False","null":"None"}.get(token,repr(token)))
        else:
            tokens.append(token)


def write_package(target, package_type, package_id, name, entry, data, files=None):
    manifest = {
        "schemaVersion": 1, "packageType": package_type, "packageId": package_id,
        "name": name, "version": "1.0.0", "compatibleGameVersions": ["2.1.x"], "entryPoint": entry,
    }
    with target.open("xb") as output, ZipFile(output, "w", ZIP_DEFLATED) as archive:
        archive.writestr("manifest.json", json.dumps(manifest, ensure_ascii=False))
        archive.writestr(entry, json.dumps(data, ensure_ascii=False, separators=(",", ":")))
        for key, value in (files or {}).items():
            archive.writestr(key, value)
    with ZipFile(target) as archive:
        if archive.testzip() is not None:
            raise ValueError("ZIP CRC check failed")


def export_database(read, output):
    index = json.loads(read("Data/packs.json"))
    db = {"clubs": {}, "leagues": {}, "players": [], "updates": [], "referenceData": {},
          "nativePackManifest": index, "nativePacks": []}
    by_id = {}
    for entry in index["packs"]:
        filename = entry["file"]
        if not re.fullmatch(r"update_[\w-]+\.json", filename):
            raise ValueError("Invalid native package name")
        package = json.loads(read("Data/" + filename))
        db["nativePacks"].append(package)
        db["updates"].append(package["updateId"])
        for key in ("clubs", "leagues"):
            db[key].update(package[key])
        for player in package["players"]:
            by_id[player["id"]] = {**by_id.get(player["id"], {}), **player}
    db["players"] = list(by_id.values())
    for module, keys in ROOT_FIELDS.items():
        text = read(module).decode("utf-8")
        for key in keys:
            db["referenceData"][key] = read_literal(text, key)
    print(f"{len(db['leagues'])} Ligen, {len(db['clubs'])} Vereine, {len(db['players'])} eindeutige Spieler")
    write_package(output / "FCM27_Datenbank_2026-27.zip", "database", "fcm27-2026-27",
                  "Fußballdaten 2026/27", "database.json", db)


def export_graphics(crest_path, output):
    if not crest_path:
        print("Das Standardarchiv enthält App-Symbole, aber keine separaten Spielerbilder oder Vereinswappen.")
        return
    pack = json.loads(crest_path.read_text(encoding="utf-8"))
    # Before 2.1.0 imported crests could also be exported from a browser console as plain mapping.
    image_mapping = pack.get("crests", pack)
    maps, files = {}, {}
    for key, uri in image_mapping.items():
        if not re.fullmatch(r"[A-Za-z0-9_.:-]{1,120}", key):
            raise ValueError(f"Invalid club ID: {key}")
        match = re.fullmatch(r"data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)", uri)
        if not match:
            raise ValueError(f"Unsupported image: {key}")
        path = f"graphics/clubs/club-{len(files):04}.{match[1]}"
        maps[key] = path
        files[path] = base64.b64decode(match[2], validate=True)
    write_package(output / "FCM27_Grafikpack_v1.zip", "graphics", "fcm27-legacy-crests",
                  "Eigene bisherige Vereinswappen", "graphicsmap.json", {"clubs": maps}, files)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("legacy", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--crests", type=Path, help="optionale alte lokale Wappen-JSON-Datei")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    if args.legacy.is_dir():
        export_database(lambda path: (args.legacy / path).read_bytes(), args.output)
    else:
        with ZipFile(args.legacy) as legacy:
            export_database(legacy.read, args.output)
    export_graphics(args.crests, args.output)
