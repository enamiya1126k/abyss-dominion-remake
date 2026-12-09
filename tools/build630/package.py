"""Package the exact Build629 -> Build630 runtime delta and documentation."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[2]
paths = [
    "index.html", "src/Styles/build630-lightning-background.css",
    "src/core/NoticeSystem.js", "src/core/config.js",
    "src/worldRaid/WorldRaidOfflineCache430.js", "src/worldRaid/OfflineReadiness621.js",
    "world-raid-offline630-sw.js", "world-raid-offline630-assets.json",
]
manifest = {
    "build": 630, "version": "3.1.309",
    "baseCommit": "51aecc3d67fc88b70197b7765fefa193679485a5",
    "requiredBaseVersion": "3.1.308 / Build629",
    "saveKey": "abyss-dominion-remake-v001", "saveSchemaVersion": 84,
    "runtimeFileCount": len(paths),
    "includes": ["Correct lightning arena background sizing and centering",
                 "Existing artwork, battle UI, gameplay and saves preserved",
                 "Player-facing notice and offline stylesheet registration"],
    "files": [],
}
for name in paths:
    data = (root / name).read_bytes()
    manifest["files"].append({
        "path": name, "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "gitBlobSha": hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest(),
    })
(root / "BUILD630_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
output = root.parent / "ABYSS_Build630_replace_only.zip"
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in paths + ["README_BUILD630.md", "BUILD630_MANIFEST.json"]:
        archive.write(root / name, name)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    for item in manifest["files"]:
        assert hashlib.sha256(archive.read(item["path"])).hexdigest() == item["sha256"]
print(json.dumps({"zip": str(output), "runtimeFiles": len(paths), "bytes": output.stat().st_size}))
