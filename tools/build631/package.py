"""Package the exact Build630 -> Build631 runtime delta and documentation."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[2]
paths = [
    "index.html", "src/main.js", "src/battle/BattleRules.js", "src/battle/EnemyAI.js",
    "src/battle/CombatRules631.js", "src/battle/OrdinaryEnemyTactics631.js",
    "src/core/OrdinaryEnemyLoadout631.js", "src/core/NoticeSystem.js", "src/core/config.js",
    "src/worldRaid/WorldRaidOfflineCache430.js", "src/worldRaid/OfflineReadiness621.js",
    "world-raid-offline631-sw.js", "world-raid-offline631-assets.json",
]
manifest = {
    "build": 631, "version": "3.1.310",
    "baseCommit": "5b2a51483b44d457ff3fcc19b5c0511fc37dd9a0",
    "requiredBaseVersion": "3.1.309 / Build630",
    "saveKey": "abyss-dominion-remake-v001", "saveSchemaVersion": 84,
    "runtimeFileCount": len(paths),
    "includes": ["Real role-based ordinary enemy combat equipment, bounded affixes/sets/mastery",
                 "Resource-limited enemy tactics based on observed battle state",
                 "Shared ordinary critical/resistance rules and timed effects",
                 "Enemy role and elemental synergy, existing detail-dialog information",
                 "Versioned checkpoint compatibility and same-release player notice"],
    "files": [],
}
for name in paths:
    data = (root / name).read_bytes()
    manifest["files"].append({
        "path": name, "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "gitBlobSha": hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest(),
    })
(root / "BUILD631_MANIFEST.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
output = root.parent / "ABYSS_Build631_replace_only.zip"
with zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for name in paths + ["README_BUILD631.md", "BUILD631_MANIFEST.json"]:
        archive.write(root / name, name)
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
    for item in manifest["files"]:
        assert hashlib.sha256(archive.read(item["path"])).hexdigest() == item["sha256"]
print(json.dumps({"zip": str(output), "runtimeFiles": len(paths), "bytes": output.stat().st_size}))
