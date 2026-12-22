"""Build and byte-check the standalone 3.6.2 candidate from the repository root."""
import hashlib
from pathlib import Path
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

root = Path("candidates/v3.6.2")
backup = Path("backups/FC_Manager_27_v3.6.2.zip")
files = sorted(p for p in root.rglob("*") if p.is_file())
assert not any(p.suffix.lower() in {".mp3", ".wav", ".zip"} or p.name.startswith(".") for p in files)
with ZipFile(backup, "w", compression=ZIP_DEFLATED, compresslevel=9) as archive:
    for resource in files:
        archive.write(resource, resource.relative_to(root))
with ZipFile(backup) as archive:
    assert archive.testzip() is None
    assert set(archive.namelist()) == {p.relative_to(root).as_posix() for p in files}
    restore = Path(tempfile.mkdtemp(prefix="fcm362-restore-"))
    archive.extractall(restore)
    assert all((restore / p.relative_to(root)).read_bytes() == p.read_bytes() for p in files)

digest = hashlib.sha256(backup.read_bytes()).hexdigest()
backup.with_suffix(".zip.sha256").write_text(f"{digest}  {backup.name}\n")
print(restore)
