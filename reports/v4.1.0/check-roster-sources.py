"""Validate private research without copying player records into Git."""
import argparse
from collections import Counter
import csv
from datetime import date
import json
from pathlib import Path
from urllib.parse import urlparse


def is_https_url(value):
    if not isinstance(value, str):
        return False
    url = urlparse(value)
    return url.scheme == "https" and bool(url.hostname) and not url.username and not url.password


def check_sources(players, as_of, clubs):
    used_ids = set()
    counts = Counter()
    coverage = Counter()
    for line, player in enumerate(players, 1):
        try:
            player_id = player["sourcePlayerId"]
            club = player["clubId"]
            entry_date = date.fromisoformat(player["asOf"])
            assert isinstance(player_id, str) and player_id and player_id not in used_ids
            assert club in clubs and entry_date <= as_of
            assert isinstance(player["name"], str) and player["name"].strip()
            assert is_https_url(player["rosterSource"]) and is_https_url(player["profileSource"])
            birth_date = player.get("birthDate")
            if birth_date is not None:
                assert date.fromisoformat(birth_date) <= entry_date
            position = player.get("position")
            if position is not None:
                assert isinstance(position, str) and position.strip()
            for field in ("nationality", "eligibility"):
                value = player.get(field)
                if value is not None:
                    assert isinstance(value, list) and value
                    assert all(
                        isinstance(fact, dict) and isinstance(fact.get("association"), str)
                        and len(fact["association"]) == 3 and fact["association"].isupper()
                        and is_https_url(fact.get("source"))
                        for fact in value
                    )
                coverage[field] += value is not None
        except (AssertionError, KeyError, TypeError, ValueError):
            raise SystemExit(f"Ungültiger oder doppelter Quelldatensatz in Zeile {line}.") from None
        used_ids.add(player_id)
        counts[club] += 1
        coverage["birthDate"] += birth_date is not None
        coverage["position"] += position is not None
    return counts, coverage


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("research", type=Path, help="Private JSON-Datei mit Forschungsdaten")
parser.add_argument("--as-of", type=date.fromisoformat, default=date.today())
args = parser.parse_args()
with Path(__file__).with_name("VEREINSLISTE.csv").open(encoding="utf-8-sig", newline="") as stream:
    clubs = {row["Vorgeschlagene_ID"] for row in csv.DictReader(stream, delimiter=";")}
research = json.loads(args.research.read_text(encoding="utf-8"))
counts, coverage = check_sources(research["players"], args.as_of, clubs)
print(json.dumps({
    "clubsWithProfiles": len(counts),
    "clubsWithoutProfiles": len(clubs - counts.keys()),
    "clubsAtTargetSize": sum(20 <= count <= 30 for count in counts.values()),
    "profiles": sum(counts.values()),
    "documentedFields": dict(coverage),
    "fetchErrors": len(research.get("errors", [])),
}, sort_keys=True))
