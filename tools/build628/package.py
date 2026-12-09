"""Create the Build627 -> Build628 replacement archive without unrelated assets."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[2]
paths = [
    "index.html", "src/main.js", "src/core/NoticeSystem.js", "src/core/config.js",
    "src/worldRaid/WorldRaidOfflineCache430.js", "src/worldRaid/OfflineReadiness621.js",
    "src/Styles/build628-trial-status.css", "src/Styles/build628-player-name.css",
    "src/ui/components/PlayerNamePrompt628.js", "world-raid-offline628-sw.js",
    "world-raid-offline628-assets.json",
]
manifest = {
    "version": "3.1.307", "build": 628,
    "baseCommit": "a6ef136608f946a0168b0f05746f09b5c9fba913",
    "requiredBaseVersion": "3.1.306 / Build627",
    "saveKey": "abyss-dominion-remake-v001", "saveSchemaVersion": 84,
    "runtimeFileCount": len(paths),
    "includes": [
        "Approved home-screen name reminder for the default name, with same-session dismissal",
        "Daily challenge availability display and dossier return refresh with scroll preservation",
        "Archive outdated notice articles while preserving rewards and current guidance",
    ],
    "files": [],
}
for path in paths:
    data = (root / path).read_bytes()
    blob = b"blob " + str(len(data)).encode() + b"\0" + data
    manifest["files"].append({
        "path": path, "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "gitBlobSha": hashlib.sha1(blob).hexdigest(),
    })
(root / "BUILD628_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
documents = ["README_BUILD628.md", "BUILD628_MANIFEST.json", "AGENTS.md", "docs/build628/notice-publishing.md"]
if (root / "docs/build628/verification.json").exists():
    documents.append("docs/build628/verification.json")
output = root.parent / "ABYSS_Build628_replace_only.zip"
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path in paths + documents:
        archive.write(root / path, path)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    for entry in manifest["files"]:
        assert hashlib.sha256(archive.read(entry["path"])).hexdigest() == entry["sha256"]
    print(json.dumps({"zip": str(output), "entries": len(archive.namelist()), "bytes": output.stat().st_size, "runtime": len(paths)}))
