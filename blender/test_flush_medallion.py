"""Asset regression; optional source path proves all unselected bytes unchanged."""
import pathlib,sys,struct,math,json
from flatten_courtyard_medallion import unpack_glb,flatten,vertices,pointer,EXPECTED
asset=pathlib.Path(__file__).resolve().parent.parent/"pilot/public/assets/aurora_academy_courtyard.glb"
data,buf=unpack_glb(asset.read_bytes())
assert len(data["materials"])==18 and len(data["meshes"])==18
assert data["materials"][8]["name"]=="Teal rune glass" and data["materials"][8]["emissiveFactor"]==[0,0,0]
assert data["materials"][8]["pbrMetallicRoughness"]["roughnessFactor"]>=.9
def inspect(data,buf,ni):
 n=data["nodes"][ni];p=data["meshes"][n["mesh"]]["primitives"][0];q,po,ps=vertices(data,buf,p["attributes"]["POSITION"]);w=[tuple(v[i]/32767*n["scale"][i]+n["translation"][i] for i in range(3)) for v in q]
 a,v,start=pointer(data,p["indices"]);idx=struct.unpack_from("<"+"H"*a["count"],buf,start)
 return w,idx,p
floor,_,_=inspect(data,buf,0)
top=max(y for x,y,z in floor if math.hypot(x,z-8.4)<1.62 and 0<y<.4)
assert .119<top<.122
for ni,expected in EXPECTED.items():
 w,idx,p=inspect(data,buf,ni);selected={i for i,(x,y,z) in enumerate(w) if math.hypot(x,z-8.4)<1.62 and 0<y<.4};assert len(selected)==expected[0]
 mask=[sum(k in selected for k in idx[i:i+3]) for i in range(0,len(idx),3)]
 assert set(mask)<={0,3} and mask.count(3)==expected[1]
 ys=[w[i][1] for i in selected];assert min(ys)>.103 and max(ys)<.143
 assert max(ys)-top<.023
 if ni==7:assert min(ys)<.137 and max(ys)>.137  # stars seated into enamel, not floating
 if ni==8:
  remaining={idx[i+k] for i in range(0,len(idx),3) if mask[i//3]==0 for k in range(3)}
  assert mask.count(0)==216 and all(math.hypot(w[i][0],w[i][2]-1.5)<1.75 and -.005<w[i][1]<.125 for i in remaining)
if len(sys.argv)>1:
 original=pathlib.Path(sys.argv[1]).read_bytes();old,raw=unpack_glb(original)
 assert flatten(original)[0]==asset.read_bytes()
 assert len(raw)==len(buf)
 assert old["nodes"]==data["nodes"] and old["meshes"]==data["meshes"] and old["images"]==data["images"] and old["textures"]==data["textures"] and old["bufferViews"]==data["bufferViews"]
 assert all(a==b for i,(a,b) in enumerate(zip(old["materials"],data["materials"])) if i!=8)
 allowed=set()
 for ni in EXPECTED:
  w,_,p=inspect(old,raw,ni);selected={i for i,(x,y,z) in enumerate(w) if math.hypot(x,z-8.4)<1.62 and 0<y<.4}
  for attrib in ("POSITION","NORMAL"):
   _,start,stride=vertices(old,raw,p["attributes"][attrib])
   for i in selected:
    for byte in range(6):allowed.add(start+i*stride+byte)
 changed={i for i,(x,y) in enumerate(zip(raw,buf)) if x!=y}
 assert changed<=allowed
 print("UNSELECTED_BINARY_BYTES_AND_ALL_TEXTURES_INDEX_UV_NODES_IDENTICAL",len(changed),len(raw))
print("THRESHOLD_MEDALLION_FLUSH_PAVING_1628_TRIANGLES_NO_ADDITIONAL_DRAWS_OR_LIGHTS_PASS",json.dumps({"floorTop":top,"maxMedallionTop":.143,"parts":EXPECTED}))
