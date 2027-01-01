"""Compare the deployed TEST site byte-for-byte with the selected candidate."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import quote
from urllib.request import urlopen


def verify(url, candidate):
    with urlopen(url, timeout=30) as response:
        if response.url != url or response.read() != candidate.read_bytes():
            raise ValueError(f"Unerwarteter Inhalt oder Weiterleitung: {url}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", help="HTTPS-URL der FCM-TEST GitHub Pages")
    parser.add_argument("candidate", type=Path)
    parser.add_argument("--build", choices=["4701g"], default="4701g")
    args = parser.parse_args()
    base = args.site.rstrip("/") + f"/test-v{args.build}/"
    files = sorted(path for path in args.candidate.rglob("*") if path.is_file())
    if not (args.candidate / "index.html").is_file() or not (args.candidate / "sw.js").is_file():
        raise ValueError("Unvollständiger Kandidat")
    verify(base, args.candidate / "index.html")
    with ThreadPoolExecutor(max_workers=4) as executor:
        list(executor.map(lambda path: verify(base + quote(path.relative_to(args.candidate).as_posix()), path), files))
    print(f"{base} – Startseite und {len(files)} Kandidatendateien stimmen überein.")


if __name__ == "__main__":
    main()
