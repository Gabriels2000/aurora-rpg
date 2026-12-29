"""Read exact GLB and local WebP pixels; no model, browser, fetch or asset edit.
Proxy measures linear diffuse texture*material gain + existing emissive tint.
It is NOT measured scene irradiance, screenshot brightness or physical FPS.
Requires existing Pillow; no installation/network is needed for this audit.
"""
from pathlib import Path
from PIL import Image
from io import BytesIO
import json, struct, re, hashlib, statistics

P = Path(__file__).resolve().parent
source = (P / "src/court-surface-calibration.js").read_text()
def read_profile(name):
    match = re.search(r"const " + name + r"\s*=\s*(\{.*?\});", source, re.S)
    assert match, name
    return json.loads(match.group(1))
profiles=read_profile("SURFACE_PROFILE_JSON")
arrival=read_profile("ARRIVAL_PROFILE_JSON")
data=(P/"public/assets/aurora_academy_courtyard.glb").read_bytes()
n=struct.unpack_from("<I",data,12)[0]
doc=json.loads(data[20:20+n])
bin_data=data[20+n+8:]
lut=[x/255/12.92 if x/255<=.04045 else ((x/255+.055)/1.055)**2.4 for x in range(256)]
W=(.2126,.7152,.0722)
def report(raw,profile,extension=False):
    assert hashlib.sha256(raw).hexdigest()==profile["textureSha256"],"source map changed"
    image=Image.open(BytesIO(raw)).convert("RGB")
    if not extension: assert image.size==(profile["size"],profile["size"])
    else: assert image.size==(1024,1024)
    pixels=[(lut[r],lut[g],lut[b]) for r,g,b in image.getdata()]
    def measure(gain,emission):
        lum=[];max_diffuse=0.0
        for rgb in pixels:
            d=[rgb[i]*gain[i] for i in range(3)]
            max_diffuse=max(max_diffuse,*d)
            lum.append(sum((d[i]+emission[i])*W[i] for i in range(3)))
        lum.sort()
        return {"median":statistics.median(lum),"p10":lum[int((len(lum)-1)*.1)],"p90":lum[int((len(lum)-1)*.9)],"maxDiffuse":max_diffuse}
    before=measure(profile["oldGain"],profile.get("oldEmission",profile["emission"]))
    after=measure(profile["gain"],profile["emission"])
    assert after["maxDiffuse"]<1,"physical diffuse reflectance exceeds 1"
    return {"before":before,"after":after,"size":image.size}
results={}
for name,profile in profiles.items():
    material=next(m for m in doc["materials"] if m["name"]==name)
    tex=doc["textures"][material["pbrMetallicRoughness"]["baseColorTexture"]["index"]]
    idx=tex.get("source")
    if idx is None: idx=tex["extensions"]["EXT_texture_webp"]["source"]
    image=doc["images"][idx];view=doc["bufferViews"][image["bufferView"]];offset=view.get("byteOffset",0)
    results[name]=report(bin_data[offset:offset+view["byteLength"]],profile)
    assert all(a<=b for a,b in zip(profile["emission"],profile["oldEmission"]))
results["Alameda moss"]=report((P/"public/assets/materials/moss-ground.webp").read_bytes(),arrival,True)
for name in ["Deep evergreen","Evergreen highlight"]:
    r=results[name]
    assert r["before"]["median"]<.002, name+" near-black double tint not present"
    assert .015<r["after"]["median"]<.055, name+" conservative readable muted-green target"
    assert r["after"]["maxDiffuse"]<.12
r=results["Autumn amber foliage"];assert r["after"]["median"]>r["before"]["median"] and r["after"]["maxDiffuse"]<.4
old,ext=results["Deep moss ground"],results["Alameda moss"]
ratio=lambda a,b:max(a,b)/min(a,b)
assert ratio(old["before"]["median"],ext["before"]["median"])>1.4
assert ratio(old["after"]["median"],ext["after"]["median"])<1.12
assert old["after"]["p90"]-old["after"]["p10"]>old["before"]["p90"]-old["before"]["p10"]
print("COURTYARD_REAL_WEBP_LUMINANCE_PROXY_AND_SEAM_BALANCE_PASS",json.dumps(results,separators=(",",":")))
