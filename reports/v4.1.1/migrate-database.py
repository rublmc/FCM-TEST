"""Convert the private 2.0.2 archive into 2.0.3. Keep data and output outside Git."""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess
import unicodedata
from zipfile import ZIP_DEFLATED, ZipFile


ROOT = Path(__file__).resolve().parents[2]


def unique(pairs):
    record = dict(pairs)
    if len(record) != len(pairs):
        raise ValueError('Doppelter JSON-Schlüssel')
    return record


def parse(payload):
    return json.loads(payload, object_pairs_hook=unique)


def name_key(name):
    return ''.join(c for c in unicodedata.normalize('NFKD', name.casefold()) if c.isalnum())


def migrate(source, target):
    with ZipFile(source) as archive:
        if sorted(archive.namelist()) != ['database.json', 'manifest.json'] or archive.testzip():
            raise ValueError('Unerwartetes oder beschädigtes Originalarchiv')
        manifest = parse(archive.read('manifest.json'))
        data = parse(archive.read('database.json'))
    if (manifest.get('version'), manifest.get('packageId')) != ('2.0.2', 'fcm27-2026-27'):
        raise ValueError('Erwartet wird das Originalpaket 2.0.2')
    raw_players = data['players'] + [p for roster in data['worldRosters'].values() for p in roster]
    original = (len(data['leagues']), len(data['clubs']), len(data['worldClubs']),
                len(data['players']), len(raw_players)-len(data['players']))
    converted = parse(subprocess.run(
        ['node', '--input-type=module', '-e', '''
import {readFileSync} from "node:fs";
import {unifyDatabasePlayers,validateWorldDatabase} from "./candidates/v4.1.1/world-clubs.js";
const data=unifyDatabasePlayers(JSON.parse(readFileSync(0,"utf8")));
const positions=new Set("TW IV LV RV DM ZM OM LM RM LA RA ST".split(" "));
const error=validateWorldDatabase(data,positions);
if(error)throw Error(error);
const ids=new Set();
for(const p of data.players){
    if(ids.has(p.id)||typeof p.id!=="string"||!p.name||!positions.has(p.pos)||
        !Number.isFinite(p.rating)||!Number.isFinite(p.salary)||!Number.isInteger(p.contractUntil)||
        (p.clubId!=="free"&&!Object.hasOwn(data.clubs,p.clubId)&&!Object.hasOwn(data.worldClubs,p.clubId))){
        throw Error("Ungültiger oder nicht eindeutiger Spieler.");
    }
    ids.add(p.id);
}
process.stdout.write(JSON.stringify(data));
'''], cwd=ROOT, input=json.dumps(data).encode(), check=True, stdout=subprocess.PIPE).stdout)
    if converted['players'] != raw_players or 'worldRosters' in converted:
        raise ValueError('Abweichender Spielerbestand')
    if any(converted[key] != value for key, value in data.items() if key not in ('players','worldRosters')):
        raise ValueError('Abweichende Datenbankmetadaten')
    assigned = Counter(p['clubId'] for p in raw_players)
    empty = (data['clubs'].keys() | data['worldClubs'].keys()) - assigned.keys()
    if empty:
        raise ValueError('Mindestens ein Verein hat keinen Kader')
    same_club = Counter((p['clubId'], name_key(p['name'])) for p in raw_players)
    birthdates = Counter((name_key(p['name']), p['research']['birthDate']) for p in raw_players
                         if p.get('research', {}).get('birthDate'))
    matching_rows = Counter(json.dumps(p, sort_keys=True) for p in raw_players)
    manifest.update(version='2.0.3', compatibleGameVersions=['>=4.1.1 <4.2.0'])
    with target.open('xb') as handle, ZipFile(handle, mode='w', compression=ZIP_DEFLATED, compresslevel=9) as archive:
        for name, value in [('manifest.json',manifest), ('database.json',converted)]:
            archive.writestr(name,json.dumps(value,ensure_ascii=False,separators=(',',':')))
    with ZipFile(target) as archive:
        if archive.testzip() or parse(archive.read('database.json')) != converted or parse(archive.read('manifest.json')) != manifest:
            raise ValueError('Ausgabearchiv konnte nicht verifiziert werden')
    return {
        'before': original, 'after': [*original[:3],len(converted['players'])],
        'brondby': assigned['row_dk_br_ndby_if'], 'emptyClubs': len(empty),
        'freeAgents': assigned['free'], 'duplicateIds':0,
        'sameClubNameGroups': sum(n>1 for n in same_club.values()),
        'nameBirthdateGroups': sum(n>1 for n in birthdates.values()),
        'exactDuplicateGroups': sum(n>1 for n in matching_rows.values()),
        'missingAge':sum('age' not in p for p in raw_players),
        'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),
        'bytes':target.stat().st_size,
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('target',type=Path)
    args=parser.parse_args()
    print(json.dumps(migrate(args.source,args.target)))
