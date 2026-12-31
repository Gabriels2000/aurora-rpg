"""Pack original local still-life PNG renders into tiny WebP UI images."""
import sys,json,hashlib
from pathlib import Path
from PIL import Image
from PIL.ImageOps import contain
src=Path(sys.argv[1])
root=Path(__file__).resolve().parents[1]
dest=root/"public/assets/ui-art"
dest.mkdir(parents=True,exist_ok=True)
names=("magia","pocoes","transfiguracao","historia","herbologia","defesa","astronomia","musica_arcana","criaturas","caligrafia_runica","quest","floor","exterior","library","tower","residence")
records=[]
for name in names:
    im=Image.open(src/(name+".png")).convert("RGBA")
    assert im.size==(320,320), (name,im.size)
    assert im.getchannel("A").getextrema()[0]==0 and im.getchannel("A").getextrema()[1]==255
    # Trim only transparent margins and preserve every prop, without
    # rescaling the physical scene or changing its proportions.
    content=contain(im.crop(im.getchannel("A").getbbox()),(292,292),Image.Resampling.LANCZOS)
    canvas=Image.new("RGBA",(320,320),(0,0,0,0));canvas.paste(content,((320-content.width)//2,(320-content.height)//2));im=canvas
    out=dest/(name+".webp")
    for quality in (88,85,82,78):
        im.save(out,format="WEBP",quality=quality,method=6,exact=True)
        if out.stat().st_size<=55*1024:break
    data=out.read_bytes()
    assert len(data)<=55*1024,(name,len(data))
    records.append({"name":name,"path":f"pilot/public/assets/ui-art/{name}.webp","width":320,"height":320,"bytes":len(data),"sha256":hashlib.sha256(data).hexdigest(),"kind":"original symbolic rendered still life; not a screenshot"})
assert sum(r["bytes"] for r in records)<=700*1024
manifest={"version":1,"source":"pilot/scripts/render-academic-ui-art.py","pack":"pilot/scripts/pack-academic-ui-art.py","generator":"Blender 4.3.2 Cycles original geometry; Pillow WebP","externalDownloads":0,"costBRL":0,"entries":records}
(root.parent/"docs/ui-art-original.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n")
print("AURORA_UI_ORIGINAL_ICON_PACK",len(records),sum(r["bytes"] for r in records),flush=True)
