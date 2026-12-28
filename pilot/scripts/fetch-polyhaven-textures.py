#!/usr/bin/env python3
"""Fetch four small CC0 diffuse maps from Poly Haven and convert to local WebP."""
import json, pathlib, subprocess, urllib.request

OUT = pathlib.Path("public/assets/materials")
OUT.mkdir(parents=True, exist_ok=True)
UA = "AuroraRPG/0.2 (https://github.com/Gabriels2000/aurora-rpg; local CC0 texture build)"
ASSETS = {
    "roof_slates_03": "slate-stone",
    "forrest_ground_01": "moss-ground",
    "weathered_planks": "weathered-wood",
    "brass_pan_01": "aged-brass",
}
def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as response:
        return response.read()
def find_diffuse(node):
    if isinstance(node, dict):
        for key, value in node.items():
            if isinstance(value, dict) and "url" in value and ("diff" in key.lower() or "diff" in value["url"].lower() or "basecolor" in key.lower()):
                return value["url"]
        for value in node.values():
            found = find_diffuse(value)
            if found: return found
    elif isinstance(node, list):
        for value in node:
            found = find_diffuse(value)
            if found: return found
    return None
for asset, output in ASSETS.items():
    meta = json.loads(get("https://api.polyhaven.com/files/" + asset))
    one_k = meta.get("1k") or meta.get("texture", {}).get("1k") or meta.get("blend", {}).get("1k")
    url = find_diffuse(one_k or meta)
    if not url:
        raise SystemExit(f"Poly Haven diffuse 1K not found for {asset}")
    raw = OUT / (output + ".source")
    raw.write_bytes(get(url))
    target = OUT / (output + ".webp")
    subprocess.run(["cwebp", "-quiet", "-q", "60", "-m", "6", "-resize", "1024", "1024", str(raw), "-o", str(target)], check=True)
    raw.unlink()
    if target.stat().st_size > 180 * 1024:
        raise SystemExit(f"{target} exceeds 180 KiB: {target.stat().st_size}")
    print(f"POLYHAVEN_CC0_TEXTURE_OK {asset} {target.stat().st_size} bytes")
