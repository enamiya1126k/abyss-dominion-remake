"""Package the exact Build628 -> Build629 runtime delta and its documentation."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[2]
paths = [
    "index.html", "src/ui/screens/BattleScreen.js",
    "src/ui/components/CampaignHeroBattleHeader629.js",
    "src/Styles/build629-hero-battle-header.css",
    "src/core/NoticeSystem.js", "src/core/config.js",
    "src/worldRaid/WorldRaidOfflineCache430.js", "src/worldRaid/OfflineReadiness621.js",
    "world-raid-offline629-sw.js", "world-raid-offline629-assets.json",
    "assets/ui/build629/hero-castle.png", "assets/ui/build629/hero-frame.png",
]
manifest = {
    "build": 629, "version": "3.1.308",
    "baseCommit": "23cf87823c2ce92b1bfc7098c2140db1d0ebb203",
    "requiredBaseVersion": "3.1.307 / Build628",
    "saveKey": "abyss-dominion-remake-v001", "saveSchemaVersion": 84,
    "runtimeFileCount": len(paths),
    "includes": ["Approved campaign hero battle header with original character images",
                 "Existing battle controls and gameplay behavior preserved",
                 "Player-facing notice and offline-ready header assets"],
    "files": [],
}
for name in paths:
    data = (root / name).read_bytes()
    manifest["files"].append({
        "path": name, "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "gitBlobSha": hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest(),
    })
(root / "BUILD629_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
documents = ["README_BUILD629.md", "BUILD629_MANIFEST.json"]
output = root.parent / "ABYSS_Build629_replace_only.zip"
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in paths + documents:
        archive.write(root / name, name)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    for item in manifest["files"]:
        assert hashlib.sha256(archive.read(item["path"])).hexdigest() == item["sha256"]
print(json.dumps({"zip": str(output), "runtimeFiles": len(paths), "bytes": output.stat().st_size}))
