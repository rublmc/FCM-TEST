"""Generate the public identity register from the reviewed club CSV."""
import csv
import json
from pathlib import Path

COUNTRIES = dict(item.split(":") for item in """
ALB:AL AND:AD ARM:AM AZE:AZ BIH:BA BUL:BG CRO:HR CYP:CY DEN:DK FIN:FI GEO:GE GER:DE
HUN:HU IRL:IE ISR:IL KAZ:KZ LTU:LT LVA:LV NIR:NI POL:PL ROU:RO SCO:SC SRB:RS SVN:SI SWE:SE
BLR:BY EST:EE FRO:FO GIB:GI ISL:IS KOS:XK LUX:LU MDA:MD MKD:MK MLT:MT MNE:ME SMR:SM WAL:WA
ARG:AR EGY:EG JPN:JP KOR:KR MAR:MA MEX:MX NZL:NZ RSA:ZA TUN:TN UAE:AE
""".split())
OTHER_CONFEDERATIONS = {
    "ARG": "CONMEBOL", "EGY": "CAF", "JPN": "AFC", "KOR": "AFC",
    "MAR": "CAF", "MEX": "CONCACAF", "NZL": "OFC", "RSA": "CAF", "TUN": "CAF", "UAE": "AFC",
}
root = Path(__file__).resolve().parents[2]
origin = root / "reports/v4.1.0/VEREINSLISTE.csv"
with origin.open(encoding="utf-8-sig", newline="") as stream:
    clubs = []
    for row in csv.DictReader(stream, delimiter=";"):
        association = row["Land"]
        clubs.append([
            row["Vorgeschlagene_ID"], row["Verein"], COUNTRIES[association], association,
            OTHER_CONFEDERATIONS.get(association, "UEFA"), row["Quelle"],
        ])
assert len(clubs) == len({row[0] for row in clubs}) == 211
assert all(row[0].startswith("row_") and row[1] and row[5] for row in clubs)
dest = root / "candidates/v4.1.0/world-catalog.js"
dest.write_text(
    "// Generated from the reviewed VEREINSLISTE.csv by build-world-clubs.py.\n"
    "export const entries = [\n" + "".join("    " + json.dumps(row, ensure_ascii=False) + ",\n" for row in clubs) + "];\n",
    encoding="utf-8",
)
